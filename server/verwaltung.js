/* Party Box – Verwaltung: Übersicht über Accounts, gespielte Spiele und gemeldete Fragen (Seite: verwaltung.html).
   Nur über Tailscale erreichbar (setup.sh: „tailscale serve“ auf Port 8443 → Unix-Socket, den nur root und der Dienst selbst öffnen können), nie über Caddy.
   Hinein darf nur VERWALTUNG_WER: Tailscale setzt den Anmeldenamen selbst in die Kopfzeile und entfernt mitgeschickte. Über Funnel oder ohne Namen: zu.
   Speichert nichts. Accounts ändert server/konten.js über seinen Verwaltungs-Socket, Zahlen und Meldungen kommen von server/relay.js. */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
const LISTEN=process.env.VERWALTUNG_LISTEN||'8092',WER=(process.env.VERWALTUNG_WER||'').trim().toLowerCase();
const KONTEN=process.env.KONTEN_ADMIN||'',RELAY=process.env.RELAY_LISTEN||'',DATEN=process.env.RELAY_DATEN||'',ROOT=path.join(__dirname,'..');
const TUN=['sperren','entsperren','loeschen','passwort'];

/* Anfrage an einen Nachbardienst (Socket-Pfad oder Portnummer) */
const ruf=(wo,p,o={})=>new Promise((ok,no)=>{
  const q=http.request({...(/^\d+$/.test(wo)?{host:'127.0.0.1',port:+wo}:{socketPath:wo}),path:p,method:o.m||'GET',headers:o.h||{},timeout:10000},s=>{const l=[];s.on('data',d=>l.push(d));s.on('end',()=>ok({s:s.statusCode,b:Buffer.concat(l).toString()}));s.on('error',no)});
  q.on('timeout',()=>q.destroy(new Error('Zeit')));q.on('error',no);q.end();
});
const lies=(f,sonst)=>{try{return JSON.parse(fs.readFileSync(path.join(DATEN,f),'utf8'))}catch(e){return e.code==='ENOENT'?sonst:null}};   // null = nicht lesbar
let namen=null;   // Spielnamen direkt aus den Spieldateien, neue Spiele tauchen so von selbst auf
function spiele(){
  if(namen)return namen;const o={},d=path.join(ROOT,'js/games');
  for(const f of fs.readdirSync(d)){const m=/GAMES\.(\w+)=\{name:'([^']+)'/.exec(fs.readFileSync(path.join(d,f),'utf8'));if(m)o[m[1]]=m[2]}
  return namen=o;
}
async function daten(){
  const soll=async(f)=>{try{return await f()}catch(e){return null}};   // fällt ein Dienst aus, bleibt der Rest sichtbar
  const [konten,jetzt]=await Promise.all([soll(async()=>JSON.parse((await ruf(KONTEN,'/daten')).b)),soll(async()=>JSON.parse((await ruf(RELAY,'/intern/stand')).b))]);
  const z=lies('zahlen.json',{d:{}}),m=lies('meldungen.json',[]);
  const platz=await soll(async()=>{const s=fs.statfsSync(ROOT);return Math.round(s.bavail/s.blocks*100)});
  const version=await soll(async()=>/const APP_VERSION='([^']+)'/.exec(fs.readFileSync(path.join(ROOT,'index.html'),'utf8'))[1]);
  return {heute:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}),konten,jetzt,tage:z&&z.d,meld:m&&m.slice().sort((a,b)=>b.t-a.t),spiele:spiele(),version,platz};
}
async function tun(m){
  if(m.was==='erledigt'&&/^[0-9a-f]{12}$/.test(m.id)){
    const k=fs.readFileSync(path.join(DATEN,'listen-schluessel'),'utf8').trim();
    return {ok:(await ruf(RELAY,'/intern/erledigt?id='+m.id,{m:'POST',h:{'X-Schluessel':k}})).s===200};
  }
  if(!TUN.includes(m.was)||!/^[0-9a-f]{32}$/.test(m.id))return {ok:false};
  const r=await ruf(KONTEN,`/${m.was}?json=1&id=${m.id}${m.was==='passwort'&&m.ohne===true?'&passkeys=weg':''}`,{m:'POST'});
  return r.s===200?JSON.parse(r.b):{ok:false};
}
const TYP={'.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
const body=q=>new Promise((ok,no)=>{let b='';q.on('data',d=>{b+=d;if(b.length>2000){no(new Error('groß'));q.destroy()}});q.on('end',()=>ok(b));q.on('error',no)});
const server=http.createServer(async(q,r)=>{
  const out=(c,t,b)=>{r.writeHead(c,{'Content-Type':t+(/^text|json/.test(t)?'; charset=utf-8':''),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex',
    'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"});r.end(b)};
  const u=q.url.split('?')[0];
  try{
    if(u==='/gesund')return out(200,'text/plain','ok');
    if(!WER||String(q.headers['tailscale-user-login']||'').toLowerCase()!==WER||q.headers['tailscale-funnel-request'])return out(403,'text/plain','Kein Zugriff');
    if(u==='/tun'){
      // Nur die eigene Seite: Bei einem Unix-Socket steht die echte Adresse in X-Forwarded-Host (setzt Tailscale)
      let oh='';try{oh=new URL(q.headers.origin).host}catch(e){}
      if(q.method!=='POST'||!/^application\/json\b/.test(q.headers['content-type']||'')||!oh||oh!==(q.headers['x-forwarded-host']||q.headers.host))return out(403,'text/plain','Kein Zugriff');
      return out(200,'application/json',JSON.stringify(await tun(Object(JSON.parse(await body(q))))));
    }
    if(q.method!=='GET')return out(405,'text/plain','');
    if(u==='/')return out(200,'text/html',fs.readFileSync(path.join(__dirname,'verwaltung.html')));
    if(u==='/daten')return out(200,'application/json',JSON.stringify(await daten()));
    if(/^\/(css\/(fonts|bild)\/[a-z0-9-]+\.(woff2|webp)|apple-touch-icon\.png|favicon-32\.png)$/.test(u)&&fs.existsSync(ROOT+u))return out(200,TYP[path.extname(u)],fs.readFileSync(ROOT+u));
    out(404,'text/plain','Nicht gefunden');
  }catch(e){console.log('Fehler: '+(e.code||e.name));if(!r.headersSent)out(500,'application/json','{"ok":false}')}
});
server.headersTimeout=10000;server.requestTimeout=30000;
if(/^\d+$/.test(LISTEN))server.listen(+LISTEN,'127.0.0.1');
else{try{fs.unlinkSync(LISTEN)}catch(e){}process.umask(0o177);server.listen(LISTEN)}

/* Neue Version aus dem Repo: beenden, systemd startet den Dienst sofort neu */
const born=fs.readFileSync(__filename,'utf8');
setInterval(()=>{namen=null;try{if(fs.readFileSync(__filename,'utf8')!==born)process.exit(0)}catch(e){}},30000);
console.log('Verwaltung bereit');
