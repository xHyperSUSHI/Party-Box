/* Party Box – Verbindungsdienst: reicht Nachrichten zwischen Host und Mitspielern einer Lobby weiter (WebSocket).
   Schreibt keine Namen, Inhalte oder IP-Adressen ins Protokoll. Gespeichert werden nur gemeldete Fragen und Tagessummen je Spiel (beides ohne Namen), siehe unten. Gegenstück: js/49-net-relay.js.
   Start:  RELAY_LISTEN=/run/partybox/relay.sock node server/relay.js   (oder eine Portnummer, dann nur auf 127.0.0.1) */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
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

/* „Frage stimmt nicht“ (js/64-melden.js): Meldungen liegen als meldungen.json im Datenordner des Dienstes (systemd: StateDirectory), nie im Repo.
   Lesen und abhaken nur mit dem Schlüssel aus listen-schluessel, den der Dienst beim ersten Start selbst erzeugt. Ohne Datenordner ist alles aus. */
const DATA=process.env.STATE_DIRECTORY||'',REP_MAX=500,REP_IP=60,REP_MS=36e5,KEY_IP=20;
const REP_F=path.join(DATA,'meldungen.json'),KEY_F=path.join(DATA,'listen-schluessel');
const repN=new Map(),keyN=new Map();   // Zähler pro IP und Stunde, nur im Speicher
let reps=[],listKey='';
const save=(f,t)=>{fs.writeFileSync(f+'.neu',t,{mode:0o600});fs.renameSync(f+'.neu',f)};
if(DATA)try{
  try{listKey=fs.readFileSync(KEY_F,'utf8').trim()}catch(e){if(e.code!=='ENOENT')throw e}
  if(!KEY.test(listKey)){const k=crypto.randomBytes(16).toString('hex');save(KEY_F,k+'\n');listKey=k}
  try{reps=JSON.parse(fs.readFileSync(REP_F,'utf8'))}catch(e){if(e.code!=='ENOENT'){fs.renameSync(REP_F,REP_F+'.kaputt');reps=[]}}
}catch(e){listKey='';console.log('Meldungen sind aus: '+e.code)}
/* Spiele zählen (js/66-zaehlen.js): nur Summen pro Tag in zahlen.json, für die Verwaltung (server/verwaltung.js). Kein Name, keine IP, keine Uhrzeit.
   {v:1,d:{'2026-12-24':{r:Räume,g:{arsch:{s:gestartet,f:zu Ende,p:Mitspieler zusammen,o:davon im Raum}}}}} */
const CNT_F=path.join(DATA,'zahlen.json'),CNT_IP=400,CNT_TAGE=800,cntN=new Map();
let cnt=null;
if(DATA)try{cnt=JSON.parse(fs.readFileSync(CNT_F,'utf8'));if(!cnt||typeof cnt.d!=='object'||!cnt.d)throw {code:'KAPUTT'}}
catch(e){try{if(e.code!=='ENOENT')fs.renameSync(CNT_F,CNT_F+'.kaputt');cnt={v:1,d:{}}}catch(x){cnt=null;console.log('Zählung ist aus: '+x.code)}}
const tagVon=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'});
function tally(s,m){
  if(!cnt||!Array.isArray(m.l)||m.l.length>20)return false;
  const alt=tagVon(Date.now()-14*864e5),neu=tagVon(Date.now()+864e5);let da=false;   // nachgereicht wird höchstens 14 Tage
  for(const x of m.l){
    if(!x||typeof x.d!=='string'||!/^\d{4}-\d\d-\d\d$/.test(x.d)||x.d<alt||x.d>neu||many(cntN,s.ip,CNT_IP))continue;
    const spiel=x.e==='s'||x.e==='f';
    if(spiel?!(typeof x.g==='string'&&/^[a-z][a-z0-9]{0,11}$/.test(x.g)&&Number.isInteger(x.n)&&x.n>0&&x.n<=10):x.e!=='r')continue;
    const t=cnt.d[x.d]=cnt.d[x.d]||{r:0,g:{}};
    if(spiel&&!Object.hasOwn(t.g,x.g)&&Object.keys(t.g).length>=60)continue;
    count(cntN,s.ip);da=true;
    if(!spiel){t.r++;continue}
    if(!Object.hasOwn(t.g,x.g))t.g[x.g]={s:0,f:0,p:0,o:0};
    const g=t.g[x.g];if(x.e==='f')g.f++;else{g.s++;g.p+=x.n;if(x.o===1)g.o++}
  }
  if(da){const k=Object.keys(cnt.d).sort();while(k.length>CNT_TAGE)delete cnt.d[k.shift()];save(CNT_F,JSON.stringify(cnt))}
  return true;   // Unbrauchbares gilt als erledigt, sonst schickt das Gerät es ewig
}
const many=(map,ip,max)=>{const e=map.get(ip);return !!e&&e.t>Date.now()&&e.n>=max};
const count=(map,ip)=>{const e=map.get(ip);if(e&&e.t>Date.now())e.n++;else map.set(ip,{n:1,t:Date.now()+REP_MS})};
const str=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n):'';
function report(s,m){
  const g=str(m.g,12),q=str(m.q,300),a=str(m.a,200),x=str(m.x,200),r=m.r;
  if(!listKey||!/^[a-z0-9]+$/.test(g)||!q||!a||many(repN,s.ip,REP_IP))return false;
  count(repN,s.ip);
  let e=reps.find(i=>i.g===g&&i.q===q&&i.a===a);
  if(!e){if(reps.length>=REP_MAX)return false;e={id:crypto.randomBytes(6).toString('hex'),g,q,a,n:0,r:[0,0,0,0],x:[]};reps.push(e)}
  e.n++;e.t=Date.now();if(Number.isInteger(r)&&r>=0&&r<4)e.r[r]++;if(x&&e.x.length<10&&!e.x.includes(x))e.x.push(x);
  save(REP_F,JSON.stringify(reps));return true;
}
function owner(s,m){   // geheimer Schlüssel richtig? Falsche Versuche sind begrenzt
  if(!listKey||many(keyN,s.ip,KEY_IP))return false;
  const ok=typeof m.key==='string'&&KEY.test(m.key)&&crypto.timingSafeEqual(Buffer.from(m.key),Buffer.from(listKey));
  if(!ok)count(keyN,s.ip);return ok;
}
function lists(s,m){
  let ok=false,items;
  try{
    if(m.k==='cnt')ok=tally(s,m);
    else if(m.k==='rep')ok=report(s,m);
    else if(owner(s,m)){
      if(m.k==='list')items=reps.slice().sort((a,b)=>b.t-a.t);
      else{reps=reps.filter(i=>i.id!==m.id);save(REP_F,JSON.stringify(reps))}
      ok=true;
    }
  }catch(e){ok=false;console.log('Meldung nicht gespeichert: '+e.code)}
  tx(s,{k:m.k,ok,items});
}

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
  if(m.k==='cnt'||m.k==='rep'||m.k==='list'||m.k==='done')return lists(s,m);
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

const server=http.createServer((q,r)=>{
  const out=(c,t)=>{r.writeHead(c,{'Content-Type':'text/plain'});r.end(t)},u=new URL(q.url,'http://x');
  if(u.pathname==='/ws/health')return out(200,'ok');
  // /intern/…: nur für server/verwaltung.js auf demselben Rechner, Caddy leitet ausschließlich /ws weiter
  if(u.pathname==='/intern/stand'){let raum=0;for(const id of peers.keys())if(ID.test(id))raum++;return out(200,JSON.stringify({raum,gast:links.size}))}
  if(u.pathname==='/intern/erledigt'&&q.method==='POST'){
    if(!owner({ip:'intern'},{key:q.headers['x-schluessel']}))return out(403,'');
    try{reps=reps.filter(i=>i.id!==u.searchParams.get('id'));save(REP_F,JSON.stringify(reps));return out(200,'ok')}catch(e){return out(500,'')}
  }
  out(404,'');
});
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
  for(const map of [miss,repN,keyN,cntN])for(const [k,v] of map)if(v.t<now)map.delete(k);
},PING_MS);

/* Neue Version aus dem Repo: beenden, sobald niemand spielt – systemd startet den Dienst sofort neu */
const born=fs.readFileSync(__filename,'utf8');
setInterval(()=>{try{if(!links.size&&fs.readFileSync(__filename,'utf8')!==born)process.exit(0)}catch(e){}},30000);

if(/^\d+$/.test(LISTEN))server.listen(+LISTEN,'127.0.0.1');
else{try{fs.unlinkSync(LISTEN)}catch(e){}server.listen(LISTEN,()=>fs.chmodSync(LISTEN,0o666))}
console.log('Verbindungsdienst bereit');
