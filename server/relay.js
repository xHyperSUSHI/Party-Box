/* Party Box – Verbindungsdienst: reicht Nachrichten zwischen Host und Mitspielern einer Lobby weiter (WebSocket).
   Speichert nichts und schreibt keine Namen, Inhalte oder IP-Adressen ins Protokoll. Gegenstück: js/49-net-relay.js.
   Start:  RELAY_LISTEN=/run/partybox/relay.sock node server/relay.js   (oder eine Portnummer, dann nur auf 127.0.0.1) */
'use strict';
const http=require('http'),fs=require('fs'),crypto=require('crypto');
const {WebSocketServer}=require('ws');
const LISTEN=process.env.RELAY_LISTEN||'8090';
const MAX_SOCKETS=1000,MAX_PER_IP=60,MAX_LINKS=20;      // eine Party hinter einem Anschluss teilt sich eine IP
const MAX_MSG=64*1024,MAX_BUF=4*1024*1024;
const RATE=300,BURST=900;                                // Nachrichten pro Sekunde und Verbindung (Marker ziehen erzeugt viele)
const MISS_MAX=200,MISS_MS=60000;                        // falsche Codes pro IP und Minute (wartende Mitspieler klopfen auch an)
const HOLD_MS=3*60000;                                   // so lange bleibt ein Code nach einem Abbruch für seinen Host reserviert
const PING_MS=+process.env.RELAY_PING||15000;
const ID=/^pbox-[A-Z0-9]{5}$/,KEY=/^[0-9a-f]{32}$/,CID=/^[0-9a-f]{16}$/;

const peers=new Map(),links=new Map(),held=new Map(),ips=new Map(),miss=new Map();
const tx=(s,o)=>{if(s.readyState!==1)return;if(s.bufferedAmount>MAX_BUF){s.terminate();return}s.send(JSON.stringify(o))};
const hash=k=>crypto.createHash('sha256').update(k).digest('hex');

function unlink(cid,not){
  const l=links.get(cid);if(!l)return;links.delete(cid);
  for(const s of [l.a,l.b]){s.links.delete(cid);if(s!==not)tx(s,{k:'close',cid})}
}
function leave(s,bye){
  for(const cid of [...s.links])unlink(cid,s);
  if(s.id&&peers.get(s.id)===s){peers.delete(s.id);if(s.key&&!bye)held.set(s.id,{key:s.key,t:Date.now()+HOLD_MS})}
}
function handle(s,m){
  if(!s.id){
    if(m.k!=='hello')return s.terminate();
    if(m.id===undefined){s.id='c-'+crypto.randomUUID();peers.set(s.id,s);return tx(s,{k:'open',id:s.id})}
    if(!ID.test(m.id)||!KEY.test(m.key))return s.terminate();
    const key=hash(m.key),old=peers.get(m.id),h=held.get(m.id);
    if((old&&old.key!==key)||(h&&h.t>Date.now()&&h.key!==key)){tx(s,{k:'err',type:'unavailable-id'});return s.close()}
    if(old){leave(old,true);old.close()}
    held.delete(m.id);s.id=m.id;s.key=key;peers.set(s.id,s);return tx(s,{k:'open',id:s.id});
  }
  if(m.k==='bye'){leave(s,true);return s.close()}
  if(!CID.test(m.cid))return;
  if(m.k==='req'){
    const e=miss.get(s.ip),n=e&&e.t>Date.now()?e.n:0,t=n<MISS_MAX&&typeof m.to==='string'&&ID.test(m.to)?peers.get(m.to):null;
    if(!t){if(!n)miss.set(s.ip,{n:1,t:Date.now()+MISS_MS});else e.n++;return tx(s,{k:'err',type:'peer-unavailable',cid:m.cid})}
    if(t===s||links.has(m.cid)||t.links.size>=MAX_LINKS||s.links.size>=MAX_LINKS)return tx(s,{k:'err',type:'peer-unavailable',cid:m.cid});
    links.set(m.cid,{a:s,b:t});s.links.add(m.cid);t.links.add(m.cid);
    return tx(t,{k:'req',cid:m.cid,from:s.id});
  }
  const l=links.get(m.cid);if(!l||(l.a!==s&&l.b!==s))return;   // nur eigene Verbindungen
  const o=l.a===s?l.b:l.a;
  if(m.k==='ack'){if(l.b===s)tx(o,{k:'ack',cid:m.cid})}
  else if(m.k==='data')tx(o,{k:'data',cid:m.cid,d:m.d});
  else if(m.k==='close')unlink(m.cid,s);
}

const server=http.createServer((q,r)=>{r.writeHead(q.url==='/ws/health'?200:404,{'Content-Type':'text/plain'});r.end(q.url==='/ws/health'?'ok':'')});
const wss=new WebSocketServer({noServer:true,maxPayload:MAX_MSG,perMessageDeflate:false});
server.on('upgrade',(q,sock,head)=>{
  sock.on('error',()=>{});
  const no=c=>sock.end(`HTTP/1.1 ${c}\r\nConnection: close\r\n\r\n`);
  // Nur die eigene Seite darf den Dienst benutzen
  let oh='';try{oh=new URL(q.headers.origin).host}catch(e){}
  if(q.url!=='/ws'||!oh||oh!==q.headers.host)return no('403 Forbidden');
  const ip=String(q.headers['x-forwarded-for']||'lokal').split(',').pop().trim();   // setzt Caddy davor
  if(wss.clients.size>=MAX_SOCKETS||(ips.get(ip)||0)>=MAX_PER_IP)return no('503 Service Unavailable');
  wss.handleUpgrade(q,sock,head,s=>{
    s.ip=ip;s.links=new Set();s.alive=true;s.tok=BURST;s.tt=Date.now();ips.set(ip,(ips.get(ip)||0)+1);
    s.hello=setTimeout(()=>{if(!s.id)s.terminate()},10000);
    s.on('pong',()=>{s.alive=true});s.on('error',()=>{});
    s.on('message',(b,bin)=>{
      const now=Date.now();s.tok=Math.min(BURST,s.tok+(now-s.tt)*RATE/1000);s.tt=now;s.alive=true;
      if(bin||--s.tok<0)return s.terminate();
      let m;try{m=JSON.parse(b)}catch(e){return s.terminate()}
      if(m&&typeof m==='object')handle(s,m);
    });
    s.on('close',()=>{clearTimeout(s.hello);leave(s,false);const n=ips.get(ip)-1;if(n>0)ips.set(ip,n);else ips.delete(ip)});
  });
});
setInterval(()=>{
  for(const s of wss.clients){if(!s.alive){s.terminate();continue}s.alive=false;s.ping()}
  const now=Date.now();
  for(const [k,v] of held)if(v.t<now)held.delete(k);
  for(const [k,v] of miss)if(v.t<now)miss.delete(k);
},PING_MS);

/* Neue Version aus dem Repo: beenden, sobald niemand spielt – systemd startet den Dienst sofort neu */
const born=fs.readFileSync(__filename,'utf8');
setInterval(()=>{try{if(!links.size&&fs.readFileSync(__filename,'utf8')!==born)process.exit(0)}catch(e){}},30000);

if(/^\d+$/.test(LISTEN))server.listen(+LISTEN,'127.0.0.1');
else{try{fs.unlinkSync(LISTEN)}catch(e){}server.listen(LISTEN,()=>fs.chmodSync(LISTEN,0o666))}
console.log('Verbindungsdienst bereit');
