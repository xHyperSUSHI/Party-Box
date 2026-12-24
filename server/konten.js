/* Party Box – Accounts: Anmelden mit Passkey oder Passwort, gleicher Spielstand auf allen Geräten. Gegenstück: js/65-konto.js, Zugang: server/Caddyfile.
   Eigener Dienst neben relay.js (Neustart oder Fehler hier stören kein laufendes Spiel). Je Account eine Datei k/<id>.json im Datenordner
   (systemd: StateDirectory), nie im Repo. Passwörter nur als scrypt-Hash, Sitzungen nur als SHA-256. Kein Protokoll über Namen oder IP-Adressen.
   Der Spielstand („data“) ist für den Dienst undurchsichtig: Zusammenführen und Prüfen macht das Spiel, hier zählen nur Größe und Reihenfolge (rev).
   Start: KONTEN_LISTEN=<socket|port> STATE_DIRECTORY=<ordner> node server/konten.js · Verwaltung zweiter Socket KONTEN_ADMIN, nur für root (konto.sh) und den Dienst server/verwaltung.js */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const LISTEN=process.env.KONTEN_LISTEN||'8091',ADMIN=process.env.KONTEN_ADMIN||'',DIR=path.join(process.env.STATE_DIRECTORY||'','k');
if(!process.env.STATE_DIRECTORY){console.error('STATE_DIRECTORY fehlt');process.exit(1)}
const MAX_ACC=500,MAX_DATA=200*1024,MAX_BODY=300*1024,MAX_SES=20,MAX_PK=10,OPS=100,TAGE=400,DAY=864e5;
const SC={N:2**15,r:8,p:3},SCMEM=64*1024*1024;   // OWASP-Empfehlung für scrypt mit 32 MB
const DEV=['iPhone','iPad','Mac','Android','Windows','Gerät'];
const rnd=n=>crypto.randomBytes(n).toString('base64url'),sha=t=>crypto.createHash('sha256').update(t).digest('hex');
const b64=(v,max)=>typeof v==='string'&&v.length<=max&&/^[\w-]+$/.test(v)?Buffer.from(v,'base64url'):null;
class No extends Error{constructor(code,err){super(err);this.code=code}}   // Ablehnung mit Meldungsschlüssel für die App

/* ---------- Speicher ---------- */
const acc=new Map(),byName=new Map(),bySes=new Map(),byPk=new Map();
const nkey=n=>n.normalize('NFKC').toLowerCase();
function nameOk(v){
  const n=typeof v==='string'?v.normalize('NFC').replace(/\s+/g,' ').trim():'';
  if(!n||n.length>16||!/^[\p{L}\p{M}\p{N} ._-]+$/u.test(n)||!/[\p{L}\p{N}]/u.test(n)||/^spieler \d+$/i.test(n))throw new No(400,'name');
  return n;
}
function index(a){
  byName.set(nkey(a.n),a);a.ses.forEach(s=>bySes.set(s.h,a));a.pk.forEach(p=>byPk.set(p.id,a));acc.set(a.id,a);
}
function unindex(a){for(const m of [byName,bySes,byPk,acc])for(const [k,v] of m)if(v===a)m.delete(k)}
function save(a){   // erst vollständig daneben schreiben, dann umbenennen: nie eine halbe Datei
  const f=path.join(DIR,a.id+'.json'),t=f+'.neu';
  try{
    const h=fs.openSync(t,'w',0o600);
    try{fs.writeFileSync(h,JSON.stringify(a));fs.fsyncSync(h)}finally{fs.closeSync(h)}   // writeFileSync schreibt alles oder meldet einen Fehler (writeSync nicht)
    fs.renameSync(t,f);
  }catch(e){try{fs.unlinkSync(t)}catch(_){}throw e}
}
/* Änderung nur übernehmen, wenn sie auch auf der Platte steht */
function change(a,f){
  const alt=JSON.stringify(a);unindex(a);
  try{f(a);save(a)}catch(e){for(const k of Object.keys(a))delete a[k];Object.assign(a,JSON.parse(alt));throw e}finally{index(a)}
}
function remove(a){fs.unlinkSync(path.join(DIR,a.id+'.json'));unindex(a)}
fs.mkdirSync(DIR,{recursive:true,mode:0o700});
for(const f of fs.readdirSync(DIR)){
  if(!/^[0-9a-f]{32}\.json$/.test(f))continue;
  try{const a=JSON.parse(fs.readFileSync(path.join(DIR,f),'utf8'));if(a.id+'.json'!==f||!a.n||!a.ses||!a.pk)throw 0;index(a)}
  catch(e){console.log('Eine Account-Datei ist beschädigt und wird ausgelassen');}
}

/* ---------- Bremsen gegen Raten (nur im Speicher) ---------- */
const hits=new Map();
const full=(k,max)=>{const e=hits.get(k);return !!e&&e.t>Date.now()&&e.n>=max};
const hit=(k,ms)=>{const e=hits.get(k);if(e&&e.t>Date.now())e.n++;else hits.set(k,{n:1,t:Date.now()+ms})};
const less=k=>{const e=hits.get(k);if(e&&e.n>0)e.n--};
const limit=(k,max,ms)=>{if(full(k,max))throw new No(429,'zuviel');hit(k,ms)};

/* ---------- Passwort ---------- */
let busy=0;const wait=[];
async function scrypt(pw,salt){   // höchstens zwei gleichzeitig (je 32 MB)
  if(busy>=2){if(wait.length>=20)throw new No(429,'zuviel');await new Promise(r=>wait.push(r))}else busy++;
  try{return await new Promise((r,j)=>crypto.scrypt(pw.normalize('NFKC'),salt,32,{...SC,maxmem:SCMEM},(e,k)=>e?j(e):r(k)))}
  finally{const n=wait.shift();if(n)n();else busy--}
}
function pwOk(v,n){if(typeof v!=='string'||[...v].length<8||v.length>200)throw new No(400,'pwkurz');if(nkey(v)===nkey(n))throw new No(400,'pwname');return v}
async function pwHash(pw){const s=crypto.randomBytes(16);return {s:s.toString('base64url'),h:(await scrypt(pw,s)).toString('base64url')}}
const LEER={s:rnd(16),h:rnd(32)};   // Vergleich auch bei unbekanntem Namen, damit die Dauer nichts verrät
async function pwCheck(pw,p){
  const x=p||LEER,k=await scrypt(typeof pw==='string'?pw.slice(0,200):'',Buffer.from(x.s,'base64url'));
  return crypto.timingSafeEqual(k,Buffer.from(x.h,'base64url'))&&!!p;
}

/* ---------- Passkey (WebAuthn) ---------- */
const chal=new Map();   // laufende Anmeldungen, 5 Minuten, nur einmal gültig
const oldChal=()=>{const now=Date.now();for(const [k,v] of chal)if(v.t<now)chal.delete(k)};
function challenge(o){
  const now=Date.now();oldChal();
  if(chal.size>=2000)throw new No(429,'zuviel');
  const c=rnd(32);chal.set(c,{...o,t:now+5*60000});return c;
}
function take(c,art){const v=typeof c==='string'?chal.get(c):null;if(v)chal.delete(c);if(!v||v.t<Date.now()||v.art!==art)throw new No(400,'abgelaufen');return v}
function client(q,j,type,c){   // clientDataJSON: richtige Seite, richtige Aufgabe
  const raw=b64(j,4000);let d;try{d=JSON.parse(raw)}catch(e){throw new No(400,'passkey')}
  const host=q.headers.host||'',local=/^([\w-]+\.)*localhost(:\d+)?$/.test(host);
  if(!d||d.type!==type||d.challenge!==c||d.crossOrigin===true||(d.origin!=='https://'+host&&!(local&&d.origin==='http://'+host)))throw new No(400,'passkey');
  return crypto.createHash('sha256').update(raw).digest();
}
function authData(q,v){   // richtige Domain, Person anwesend und per Gesicht/Finger/Code geprüft
  const a=b64(v,4000),rp=(q.headers.host||'').replace(/:\d+$/,'');
  if(!a||a.length<37||!a.subarray(0,32).equals(crypto.createHash('sha256').update(rp).digest())||(a[32]&5)!==5)throw new No(400,'passkey');
  return a;
}
function newKey(q,m,c){
  client(q,m.cd,'webauthn.create',c);const a=authData(q,m.ad),id=b64(m.id,1400),pub=b64(m.pub,1400);
  if(!id||!id.length||!pub||!(a[32]&64)||a.length<55+id.length||a.readUInt16BE(53)!==id.length||!a.subarray(55,55+id.length).equals(id))throw new No(400,'passkey');
  let k;try{k=crypto.createPublicKey({key:pub,format:'der',type:'spki'})}catch(e){throw new No(400,'passkey')}
  const ec=m.alg===-7&&k.asymmetricKeyType==='ec'&&k.asymmetricKeyDetails.namedCurve==='prime256v1',rsa=m.alg===-257&&k.asymmetricKeyType==='rsa'&&k.asymmetricKeyDetails.modulusLength>=2048;
  if((!ec&&!rsa)||byPk.has(m.id))throw new No(400,'passkey');
  return {id:m.id,pub:m.pub,t:Date.now()};
}
function useKey(q,m,c){
  const h=client(q,m.cd,'webauthn.get',c),a=authData(q,m.ad),sig=b64(m.sig,2000),k=typeof m.id==='string'?byPk.get(m.id):null,p=k&&k.pk.find(x=>x.id===m.id);
  if(!p)throw new No(403,'unbekannt');
  let ok=false;try{ok=crypto.verify('sha256',Buffer.concat([a,h]),{key:Buffer.from(p.pub,'base64url'),format:'der',type:'spki'},sig)}catch(e){}
  if(!ok)throw new No(403,'passkey');
  return k;
}

/* ---------- Sitzungen ---------- */
const cookieOf=q=>(/(?:^|; ?)pb_kto=([\w-]{43})(?:;|$)/.exec(q.headers.cookie||'')||[])[1];
const setCookie=(r,v,sec)=>r.setHeader('Set-Cookie',`pb_kto=${v}; Path=/; Max-Age=${sec}; HttpOnly; Secure; SameSite=Lax`);
function session(q){
  const c=cookieOf(q);if(!c)return null;const h=sha(c),a=bySes.get(h);if(!a||a.off)return null;
  const s=a.ses.find(x=>x.h===h);return s&&s.l>Date.now()-TAGE*DAY?{a,s,c}:null;
}
function need(q,r){
  const x=session(q);if(!x)throw new No(401,'abgemeldet');
  if(tag(x.s.l)!==tag(Date.now()))change(x.a,a=>{a.ses.find(s=>s.h===x.s.h).l=Date.now()});
  return {...x,s:x.a.ses.find(s=>s.h===sha(x.c))};
}
function login(r,a,dev){
  const c=rnd(32),now=Date.now();
  change(a,a=>{a.ses=a.ses.filter(s=>s.l>now-TAGE*DAY).sort((x,y)=>y.l-x.l).slice(0,MAX_SES-1);a.ses.push({h:sha(c),i:rnd(6),t:now,l:now,d:DEV.includes(dev)?dev:'Gerät'})});
  setCookie(r,c,TAGE*86400);
}
const view=(a,s)=>({ok:true,id:a.id,n:a.n,rev:a.rev,ops:a.ops,data:a.data,pw:!!a.pw,pk:a.pk.map(p=>({i:sha(p.id).slice(0,12),t:p.t})),ses:a.ses.map(x=>({i:x.i,d:x.d,l:x.l,me:x.h===s.h})).sort((x,y)=>y.me-x.me||y.l-x.l)});

/* ---------- Aufgaben ---------- */
const DO={
  // Läuft der Dienst, und darf dieses Gerät einen Account anlegen (Einladung)?
  async status(q){const x=session(q);return {ok:true,in:!!x,neu:q.headers['x-frei']==='1'}},
  async start(q,r,m){
    limit('start '+q.ip,120,10*60000);
    if(m.art==='rein')return {ok:true,c:challenge({art:'rein'})};
    if(m.art==='dazu'){const {a}=need(q);return {ok:true,c:challenge({art:'dazu',id:a.id}),uid:Buffer.from(a.id,'hex').toString('base64url'),n:a.n,hat:a.pk.map(p=>p.id)}}
    if(m.art!=='neu')throw new No(400,'anfrage');
    invited(q);const n=nameOk(m.n);if(byName.has(nkey(n)))throw new No(409,'vergeben');
    const id=crypto.randomBytes(16).toString('hex');return {ok:true,c:challenge({art:'neu',id,n}),uid:Buffer.from(id,'hex').toString('base64url'),n};
  },
  async neu(q,r,m){
    invited(q);limit('neu '+q.ip,20,36e5);
    if(acc.size>=MAX_ACC)throw new No(503,'voll');
    const a={v:1,id:'',n:'',t:Date.now(),pw:null,pk:[],ses:[],rev:0,ops:[],data:null};
    if(m.c!==undefined){const v=take(m.c,'neu');a.id=v.id;a.n=v.n;a.pk=[newKey(q,m,m.c)]}
    else{a.id=crypto.randomBytes(16).toString('hex');a.n=nameOk(m.n);const pw=pwOk(m.pw,a.n);if(byName.has(nkey(a.n)))throw new No(409,'vergeben');a.pw=await pwHash(pw)}
    if(byName.has(nkey(a.n)))throw new No(409,'vergeben');
    index(a);try{login(r,a,m.d)}catch(e){unindex(a);throw e}
    return {ok:true,id:a.id,n:a.n};
  },
  async rein(q,r,m){
    if(full('falsch '+q.ip,30))throw new No(429,'zuviel');
    let a;
    if(m.c!==undefined){take(m.c,'rein');try{a=useKey(q,m,m.c)}catch(e){hit('falsch '+q.ip,15*60000);throw e}}
    else{
      // Je Name eng pro Anschluss, insgesamt weiter: So sperrt niemand von außen die Person selbst aus
      const n=typeof m.n==='string'?nkey(m.n.replace(/\s+/g,' ').trim().slice(0,40)):'',k='name '+n+'|'+q.ip,all='alle '+n;
      if(full(k,10)||full(all,60))throw new No(429,'zuviel');
      hit(k,15*60000);hit(all,15*60000);hit('falsch '+q.ip,15*60000);   // vorab zählen, damit gleichzeitige Versuche nicht durchrutschen
      a=byName.get(n);const p=a&&a.pw;
      if(!await pwCheck(m.pw,p)||!acc.has(a.id)||a.pw.h!==p.h)throw new No(403,'falsch');
      hits.delete(k);less(all);less('falsch '+q.ip);
    }
    if(a.off)throw new No(403,'gesperrt');
    login(r,a,m.d);return {ok:true,id:a.id,n:a.n};
  },
  async daten(q,r){const {a,s,c}=need(q);setCookie(r,c,TAGE*86400);return view(a,s)},
  async speichern(q,r,m){
    const {a,s}=need(q);limit('sp '+a.id,300,10*60000);
    if(!m.data||typeof m.data!=='object'||Array.isArray(m.data)||typeof m.op!=='string'||!/^[\w-]{16,40}$/.test(m.op))throw new No(400,'anfrage');
    if(JSON.stringify(m.data).length>MAX_DATA)throw new No(413,'gross');
    if(m.rev!==a.rev)throw new No(409,'veraltet');
    change(a,a=>{a.data=m.data;a.rev++;a.ops=[...a.ops,m.op].slice(-OPS)});return {ok:true,rev:a.rev};
  },
  async name(q,r,m){
    const {a}=need(q),n=nameOk(m.n),b=byName.get(nkey(n));limit('nm '+a.id,20,36e5);
    if(b&&b!==a)throw new No(409,'vergeben');
    if(n!==a.n)change(a,a=>{a.n=n});return {ok:true,n};
  },
  async passwort(q,r,m){   // ein geändertes Passwort meldet alle anderen Geräte ab
    const {a,s}=need(q);limit('pw '+a.id,10,36e5);const p=await pwHash(pwOk(m.pw,a.n));if(!acc.has(a.id))throw new No(401,'abgemeldet');change(a,a=>{if(a.pw)a.ses=a.ses.filter(x=>x.h===s.h);a.pw=p});return {ok:true};
  },
  async passkey(q,r,m){const {a}=need(q),v=take(m.c,'dazu');if(v.id!==a.id||a.pk.length>=MAX_PK)throw new No(400,'passkey');const p=newKey(q,m,m.c);change(a,a=>{a.pk.push(p)});return {ok:true}},
  async passkeyweg(q,r,m){
    const {a}=need(q),l=a.pk.filter(p=>sha(p.id).slice(0,12)!==m.i);
    if(l.length===a.pk.length)return {ok:true};if(!l.length&&!a.pw)throw new No(400,'letzter');
    change(a,a=>{a.pk=l});return {ok:true};
  },
  async raus(q,r,m){   // dieses Gerät oder (i) ein anderes abmelden
    const x=session(q);if(!m.i)setCookie(r,'',0);if(!x)return {ok:true};
    change(x.a,a=>{a.ses=a.ses.filter(s=>m.i?s.i!==m.i:s.h!==x.s.h)});return {ok:true};
  },
  async loeschen(q,r){const {a}=need(q);remove(a);setCookie(r,'',0);return {ok:true}}
};
function invited(q){if(q.headers['x-frei']!=='1')throw new No(403,'einladung')}   // setzt Caddy nur bei gültigem Familien-Cookie

const send=(r,code,o)=>{r.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});r.end(JSON.stringify(o))};
const body=q=>new Promise((ok,no)=>{let n=0;const l=[];q.on('data',d=>{n+=d.length;if(n>MAX_BODY){no(new No(413,'gross'));q.destroy()}else l.push(d)});q.on('end',()=>ok(Buffer.concat(l).toString()));q.on('error',no)});
const server=http.createServer(async (q,r)=>{
  q.ip=String(q.headers['x-forwarded-for']||'lokal').split(',').pop().trim();
  const u=q.url.split('?')[0];
  if(u==='/konto/pruefen'){   // Frage von Caddy: Darf dieses Gerät ohne Familien-Link ins Spiel? Sonst zeigt Caddy diese Antwort.
    if(session(q)){r.writeHead(204);return r.end()}
    let t='Privates Spiel';try{t=fs.readFileSync(path.join(__dirname,'gesperrt.html'))}catch(e){}
    r.writeHead(403,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return r.end(t);
  }
  const w=u.startsWith('/konto/')?u.slice(7):'';
  try{
    if(!Object.hasOwn(DO,w))throw new No(404,'anfrage');
    if(q.method!=='POST'||!/^application\/json\b/.test(q.headers['content-type']||''))throw new No(405,'anfrage');
    let oh='';try{oh=new URL(q.headers.origin).host}catch(e){}   // nur die eigene Seite
    if(!oh||oh!==q.headers.host)throw new No(403,'anfrage');
    let m;try{m=JSON.parse(await body(q)||'{}')}catch(e){if(e instanceof No)throw e;throw new No(400,'anfrage')}
    if(!m||typeof m!=='object')throw new No(400,'anfrage');
    send(r,200,await DO[w](q,r,m));
  }catch(e){
    if(!(e instanceof No))console.log('Fehler bei '+w+': '+(e.code||e.message));
    if(!r.headersSent)send(r,e instanceof No?e.code:500,{ok:false,err:e instanceof No?e.message:'server'});
  }
});
server.headersTimeout=10000;server.requestTimeout=30000;

/* ---------- Verwaltung: eigener Socket, nur für root (konto.sh, Antworten als Text) und server/verwaltung.js (json=1, Account über id) ---------- */
/* Für die Übersicht: nur Zahlen, nie Figur, eigene Fragen, Verlauf oder Einstellungen */
function kurz(a){
  const N=v=>typeof v==='number'&&isFinite(v)&&v>0?Math.round(v):0,st=a.data&&typeof a.data.st==='object'&&a.data.st||{},g=[];
  for(const k in st)if(/^[a-z0-9]{1,12}$/.test(k)&&st[k]&&N(st[k].n))g.push([k,N(st[k].n),N(st[k].w)]);
  return {id:a.id,n:a.n,t:a.t,off:!!a.off,pw:!!a.pw,pk:a.pk.length,ses:a.ses.map(s=>({d:s.d,l:s.l})).sort((x,y)=>y.l-x.l),g:g.sort((x,y)=>y[1]-x[1])};
}
const tag=t=>new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Europe/Berlin'});
const admin=http.createServer(async (q,r)=>{
  const u=new URL(q.url,'http://x'),n=u.searchParams.get('name')||'',js=u.searchParams.get('json')==='1',a=js?acc.get(u.searchParams.get('id')):byName.get(nkey(n.trim())),J=o=>{r.writeHead(200,{'Content-Type':'application/json'});r.end(JSON.stringify(o))},t=(c,s)=>{r.writeHead(c,{'Content-Type':'text/plain; charset=utf-8'});r.end(s+'\n')};
  try{
    if(u.pathname==='/gesund')return t(200,'ok');
    if(u.pathname==='/daten')return J([...acc.values()].map(kurz));
    if(u.pathname==='/liste'){
      const l=[...acc.values()].sort((x,y)=>x.n.localeCompare(y.n,'de'));
      return t(200,l.map(a=>`${a.n}${a.off?'  (GESPERRT)':''}  angelegt ${tag(a.t)}, ${a.ses.length?'zuletzt '+tag(Math.max(...a.ses.map(s=>s.l))):'nirgends angemeldet'}, Geräte ${a.ses.length}, Passkeys ${a.pk.length}, Passwort ${a.pw?'ja':'nein'}`).concat(l.length===1?'1 Account':l.length+' Accounts').join('\n'));
    }
    if(q.method!=='POST'||!['/passwort','/sperren','/entsperren','/loeschen'].includes(u.pathname))return t(404,'Unbekannt');
    if(!a)return t(404,'Diesen Namen gibt es nicht.');
    if(u.pathname==='/sperren'){change(a,a=>{a.off=true;a.ses=[]});if(js)return J({ok:true});return t(200,`${a.n} ist gesperrt und überall abgemeldet.\nMit dem Einladungslink geht das Spiel ohne Account trotzdem noch. Soll auch das aufhören, brauchst du einen neuen Einladungscode (setup.sh mit dem Zusatz neuer-code).`)}
    if(u.pathname==='/entsperren'){change(a,a=>{delete a.off});if(js)return J({ok:true});return t(200,`${a.n} kann sich wieder anmelden.`)}
    if(u.pathname==='/loeschen'){remove(a);if(js)return J({ok:true});return t(200,`${a.n} ist gelöscht. In den Sicherungen verschwindet der Account nach 14 Tagen.`)}
    const ohne=u.searchParams.get('passkeys')==='weg',pk=a.pk.map(p=>tag(p.t));
    const pw=Array.from({length:10},()=>'abcdefghjkmnpqrstuvwxyz23456789'[crypto.randomInt(31)]).join(''),p=await pwHash(pw);
    change(a,a=>{a.pw=p;a.ses=[];if(ohne)a.pk=[]});for(const k of hits.keys())if(k==='alle '+nkey(a.n)||k.startsWith('name '+nkey(a.n)+'|'))hits.delete(k);
    if(js)return J({ok:true,pw,pk:ohne?0:pk.length});
    t(200,(!pk.length?'':ohne?'Alle Passkeys sind entfernt.\n':`Achtung: ${pk.length===1?'Ein Passkey gilt':pk.length+' Passkeys gelten'} weiter (angelegt ${pk.join(', ')}). Kommt jemand Fremdes rein, dann auch die entfernen: sudo partybox-konto passwort NAME ohne-passkeys\n`)+`Neues Passwort für ${a.n}: ${pw}`);
  }catch(e){t(500,'Fehler: '+(e.code||e.message))}
});
const listen=(s,where,mode)=>{if(/^\d+$/.test(where))return s.listen(+where,'127.0.0.1');try{fs.unlinkSync(where)}catch(e){}s.listen(where,()=>fs.chmodSync(where,mode))};
listen(server,LISTEN,0o666);if(ADMIN)listen(admin,ADMIN,0o600);
setInterval(()=>{oldChal();const now=Date.now();for(const [k,v] of hits)if(v.t<now)hits.delete(k)},60000);

/* Neue Version aus dem Repo: beenden, systemd startet den Dienst sofort neu (Accounts liegen auf der Platte) */
const born=fs.readFileSync(__filename,'utf8');let seit=0;   // laufende Anmeldungen abwarten, aber höchstens 10 Minuten
setInterval(()=>{try{if(fs.readFileSync(__filename,'utf8')===born){seit=0;return}seit=seit||Date.now();if(!busy&&!chal.size||Date.now()-seit>6e5)process.exit(0)}catch(e){}},30000);
console.log('Accounts bereit');
