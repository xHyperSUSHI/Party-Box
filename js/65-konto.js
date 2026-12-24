/* ================= Account: gleicher Spielstand auf allen Geräten =================
   Nur mit eigenem Server (server/konten.js, Adresse /konto/…); ohne ihn bleibt alles unsichtbar und das Spiel läuft wie bisher nur auf dem Gerät.
   Das Spiel arbeitet weiter mit seinen normalen Speichern (pb_prof, pb_cfg, pb_own, pb_stats, pb_h_*). kSync gleicht sie mit dem Account ab:
   Dreier-Vergleich aus „zuletzt abgeglichen“ (K.base), „jetzt hier“ (kLocal) und „auf dem Server“. Bei der Statistik zählt nur der Zuwachs, darum
   wird nichts doppelt gezählt, auch wenn zwei Geräte offline gespielt haben oder eine Antwort des Servers verloren ging (K.pend).
   K (localStorage pb_kto) = {i:Kennung, n:Name, base, op+rev: dessen Kennung auf dem Server, pend:{op,snap,rev}, out:abgemeldet durch den Server}. */
let K=null,KST={on:false,neu:false};   // KST: Dienst da? Darf dieses Gerät einen Account anlegen (Einladung)?
let KD=null,KBUSY=null,KERR=false,KF={};   // KD: letzte Antwort (Geräte, Passkeys), KF: Eingaben der Account-Bildschirme
try{K=JSON.parse(localStorage.getItem('pb_kto')||'null');hTake(JSON.parse(localStorage.getItem('pb_kh')||'null'),KH)}catch(e){}
const kIn=()=>!!(K&&!K.out);
const kPut=()=>{try{if(K)localStorage.setItem('pb_kto',JSON.stringify(K));else localStorage.removeItem('pb_kto')}catch(e){}};
const kStat=n=>'n:'+String(n).trim().toLowerCase();

/* ---------- Verbindung ---------- */
const KERRS={name:'Dieser Name geht nicht. Nimm Buchstaben oder Zahlen.',vergeben:'Den Namen gibt es schon. Nimm einen anderen.',pwkurz:'Das Passwort braucht mindestens 8 Zeichen.',pwname:'Das Passwort darf nicht dein Name sein.',falsch:'Name oder Passwort stimmt nicht.',
  zuviel:'Zu viele Versuche. Warte eine Viertelstunde.',gesperrt:'Dieser Account ist gesperrt.',unbekannt:'Zu diesem Passkey gibt es keinen Account mehr.',einladung:'Einen Account gibt es nur mit Einladung.',letzter:'Leg zuerst ein Passwort fest, sonst kommst du nicht mehr rein.',voll:'Gerade sind keine neuen Accounts möglich.'};
class KErr extends Error{constructor(err,code){super(KERRS[err]||(code?'Das hat nicht geklappt. Versuch es nochmal.':'Keine Verbindung. Versuch es gleich nochmal.'));this.err=err;this.code=code||0}}
async function kPost(w,o){
  let r,j;try{r=await fetch('/konto/'+w,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o||{})});j=await r.json()}catch(e){throw new KErr('netz')}
  if(!j||!j.ok)throw new KErr(j&&j.err,r.status);return j;
}
const kDev=()=>{const u=navigator.userAgent;return /iPhone/.test(u)?'iPhone':/iPad/.test(u)||(/Mac/.test(u)&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Windows/.test(u)?'Windows':'Gerät'};
const kB=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),kU=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const kCan=()=>!!window.PublicKeyCredential;
async function kMake(s){   // neuen Passkey anlegen (Face ID, Touch ID, Fingerabdruck)
  const k=await navigator.credentials.create({publicKey:{rp:{name:'Party Box'},user:{id:kU(s.uid),name:s.n,displayName:s.n},challenge:kU(s.c),pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
    excludeCredentials:(s.hat||[]).map(id=>({type:'public-key',id:kU(id)})),authenticatorSelection:{residentKey:'required',requireResidentKey:true,userVerification:'required'},attestation:'none',timeout:120000}}),r=k.response;
  return {c:s.c,id:kB(k.rawId),cd:kB(r.clientDataJSON),ad:kB(r.getAuthenticatorData()),pub:kB(r.getPublicKey()),alg:r.getPublicKeyAlgorithm()};
}
async function kUse(s){
  const k=await navigator.credentials.get({publicKey:{challenge:kU(s.c),userVerification:'required',timeout:120000}}),r=k.response;
  return {c:s.c,id:kB(k.rawId),cd:kB(r.clientDataJSON),ad:kB(r.authenticatorData),sig:kB(r.signature)};
}

/* ---------- Abgleich ---------- */
const kSort=v=>Array.isArray(v)?v.map(kSort):v&&typeof v==='object'?Object.keys(v).sort().reduce((o,k)=>{if(v[k]!==undefined)o[k]=kSort(v[k]);return o},{}):v;
const kEq=(a,b)=>JSON.stringify(kSort(a))===JSON.stringify(kSort(b));
const KCFG={days:v=>[0,3,7,15,30].includes(v),theme:v=>['feuer','neon','ozean'].includes(v)};['fx','vib','sound','drink','sips','fam'].forEach(k=>KCFG[k]=v=>typeof v==='boolean');
const kHc=()=>{try{return +localStorage.getItem('pb_khc')||0}catch(e){return 0}};
function kClear(){try{if(K)localStorage.setItem('pb_khc',Math.floor(Date.now()/36e5)+1);localStorage.removeItem('pb_kh')}catch(e){}}   // „Verlauf zurücksetzen“ gilt für alle Geräte
function kLocal(){
  const cfg={};for(const k in KCFG)cfg[k]=C[k];
  return JSON.parse(JSON.stringify({av:profGet().av,cfg,own:ownGet(),st:(stGet()[kStat(K.n)]||{}).g||{},h:hPack(),hc:kHc()}));
}
/* zurueck: Der Server hat eine ältere Sicherung bekommen und kennt „zuletzt abgeglichen“ nicht mehr. Dann gilt je Spiel der weitere Stand (lieber
   ein Spiel zu wenig als doppelt), Fragen von beiden Seiten, Figur und Einstellungen von hier. */
function kMerge(b,l,t,zurueck){   // b = zuletzt abgeglichen (null: dieses Gerät ist neu im Account), l = hier, t = Server (null: Account ist noch leer)
  if(zurueck)b=null;const B=b||{},T=t||{},o={...T};   // Unbekanntes aus neueren Versionen bleibt erhalten
  const av=x=>x?charOk(x):null;
  o.av=l.av&&(zurueck||(b?!kEq(l.av,av(B.av)):!T.av))?{...T.av,...l.av}:T.av||l.av||null;
  o.cfg={...T.cfg};for(const k in l.cfg)if(zurueck||o.cfg[k]===undefined||(b&&l.cfg[k]!==(B.cfg||{})[k]))o.cfg[k]=l.cfg[k];
  const map=a=>new Map((a||[]).map(x=>[ownKey(x.q),x])),mb=map(B.own),ml=map(l.own),mt=map(T.own),add=[];
  for(const [k,x] of ml)if(!mt.has(k)){if(!mb.has(k))add.push(x)}else if(mb.has(k)&&!kEq(x,mb.get(k)))mt.set(k,x);
  for(const k of mb.keys())if(!ml.has(k))mt.delete(k);
  o.own=add.concat([...mt.values()]).slice(0,OWN_MAX);
  const num=(x,y,z)=>Math.max(0,Math.round(((z||0)+(y||0)-(x||0))*1e4)/1e4);o.st={};
  for(const g of new Set([...Object.keys(l.st),...Object.keys(T.st||{}),...Object.keys(B.st||{})])){
    let x=(B.st||{})[g]||{},y=l.st[g]||{},z=(T.st||{})[g]||{};
    if(zurueck){const m=(y.n||0)>=(z.n||0)?y:z;[x,y,z]=[{},{...m,m:y.m},{m:z.m}]}
    const r={n:num(x.n,y.n,z.n),w:num(x.w,y.w,z.w),p:num(x.p,y.p,z.p),s:{},m:{},t:Math.max(y.t||0,z.t||0)};
    if(!r.n)continue;
    for(const q of new Set([...Object.keys(y.s||{}),...Object.keys(z.s||{})]))r.s[q]=num((x.s||{})[q],(y.s||{})[q],(z.s||{})[q]);
    for(const q of new Set([...Object.keys(y.m||{}),...Object.keys(z.m||{})]))r.m[q]=Math.min(...[(y.m||{})[q],(z.m||{})[q]].filter(v=>v!=null));
    o.st[g]=r;
  }
  o.hc=Math.max(l.hc||0,T.hc||0);const all={};
  [l.h,T.h].forEach(h=>{for(const ns in h||{})for(const k in h[ns]){const v=h[ns][k];if(v>=o.hc)all[ns+' '+k]=Math.max(all[ns+' '+k]||0,v)}});
  o.h={};Object.entries(all).sort((x,y)=>y[1]-x[1]||(x[0]<y[0]?-1:1)).slice(0,1500).forEach(([q,v])=>{const [ns,k]=q.split(' ');(o.h[ns]=o.h[ns]||{})[k]=v});
  return JSON.parse(JSON.stringify(o));
}
function kApply(d){   // Stand des Accounts auf dieses Gerät schreiben; alles wird geprüft wie fremde Daten
  const p=profGet();profSet({n:K.n,av:charOk(d.av)||p.av});setMyName(K.n);
  for(const k in KCFG)if(d.cfg&&KCFG[k](d.cfg[k]))C[k]=d.cfg[k];applyTheme();
  ownSet(ownOk(d.own));
  const st=stGet(),g={},N=v=>typeof v==='number'&&isFinite(v)&&v>=0?v:0,M=o=>{const r={};for(const q in o||{})if(/^[a-z]{1,10}$/.test(q)&&typeof o[q]==='number'&&isFinite(o[q]))r[q]=o[q];return r};
  for(const id in d.st||{}){const x=d.st[id];if(x&&/^[a-z0-9]{1,12}$/.test(id))g[id]={n:N(x.n),w:N(x.w),p:N(x.p),s:M(x.s),m:M(x.m),t:N(x.t)}}
  if(Object.keys(g).length)st[kStat(K.n)]={n:K.n,g};else delete st[kStat(K.n)];stPut(st);
  if((d.hc||0)>kHc()){   // auf einem anderen Gerät zurückgesetzt
    HNS.forEach(ns=>{const h=hGet(ns);for(const k in h)if(h[k]/36e5<d.hc)delete h[k];try{localStorage.setItem('pb_h_'+ns,JSON.stringify(h))}catch(e){}});
    try{localStorage.setItem('pb_khc',d.hc)}catch(e){}
  }
  HNS.forEach(ns=>delete KH[ns]);hTake(d.h,KH);try{localStorage.setItem('pb_kh',JSON.stringify(KH))}catch(e){}
  if(!NET.on)profSync();saveCfg();
}
function kRen(n){   // Name hat sich geändert: Statistik und Spielerliste ziehen mit
  const st=stGet(),a=kStat(K.n),b=kStat(n);if(a!==b&&st[a]){st[b]=st[a];delete st[a]}if(st[b])st[b].n=n;stPut(st);
  if(!NET.on)S.names=S.names.map(x=>kStat(x)===a?n:x);K.n=n;kPut();const p=profGet();profSet({n,av:p.av});setMyName(n);
}
const kSync=()=>KBUSY||(KBUSY=kSync0().then(()=>{KERR=false;return true},e=>{KERR=true;if(e.code===401&&K){K.out=true;kPut()}return false}).finally(()=>{KBUSY=null;kTop()}));
async function kSync0(){
  if(!kIn())return;
  const pn=profGet().n;
  if(pn&&pn!==K.n){
    try{const r=await kPost('name',{n:pn}),st=stGet(),neu=kStat(pn);if(neu!==kStat(K.n))delete st[neu];stPut(st);if(K)kRen(r.n)}
    catch(e){if(!e.code||e.code===401)throw e;toast(e.message);kRen(K.n)}
  }
  for(let i=0;i<5&&kIn();i++){
    const d=await kPost('daten');if(!kIn())return;
    if(d.id!==K.i){kAdopt(d,false);continue}
    KD=d;if(d.n!==K.n)kRen(d.n);
    if(K.pend){if(d.ops.includes(K.pend.op)){K.base=K.pend.snap;K.op=K.pend.op;K.rev=K.pend.rev}K.pend=null}   // letzte Übertragung kam doch an, nur die Antwort ging verloren
    const weg=!!K.base&&(d.rev<K.rev||(!!K.op&&d.rev-K.rev<d.ops.length&&!d.ops.includes(K.op)));   // Sicherung zurückgespielt?
    const snap=kLocal(),neu=kMerge(K.base,snap,d.data,weg);let op=d.ops[d.ops.length-1]||'',rev=d.rev;
    if(!d.data||!kEq(neu,d.data)){
      op=kB(crypto.getRandomValues(new Uint8Array(16)));rev++;K.pend={op,snap,rev};kPut();
      try{await kPost('speichern',{rev:d.rev,op,data:neu})}catch(e){if(e.err==='veraltet'){K.pend=null;continue}throw e}
      if(!kIn())return;
    }
    const jetzt=kLocal();kApply(kEq(jetzt,snap)?neu:kMerge(snap,jetzt,neu));K.base=neu;K.op=op;K.rev=rev;K.pend=null;kPut();return;
  }
}
/* Dieses Gerät mit dem Account verbinden. neu = gerade hier angelegt. Gehört das Gerät jemand anderem (anderer Profilname), bleibt dessen Stand
   unberührt beiseite (pb_kvor) und kommt beim Abmelden zurück. */
function kAdopt(d,neu){
  if(K&&K.i===d.id){K.out=false;K.n=K.n||d.n;kPut();return}   // wieder angemeldet: weiter vom letzten Abgleich
  if(K)kWipe();
  const p=profGet(),fremd=!neu&&p.n&&kStat(p.n)!==kStat(d.n);
  if(fremd){try{localStorage.setItem('pb_kvor',JSON.stringify({p,own:ownGet(),cfg:C}))}catch(e){}ownSet([])}
  if(neu&&p.n&&kStat(p.n)!==kStat(d.n)){const st=stGet();if(st[kStat(p.n)]&&!st[kStat(d.n)]){st[kStat(d.n)]=Object.assign(st[kStat(p.n)],{n:d.n});delete st[kStat(p.n)];stPut(st)}}
  if(p.n&&!NET.on)S.names=S.names.map(x=>kStat(x)===kStat(p.n)?d.n:x);
  K={i:d.id,n:d.n,base:null};kPut();profSet({n:d.n,av:fremd?null:p.av});setMyName(d.n);if(!NET.on)profSync();saveCfg();
}
function kWipe(){   // Account-Stand von diesem Gerät nehmen
  const st=stGet(),n=K.n;delete st[kStat(n)];stPut(st);ownSet([]);let v=null;
  try{v=JSON.parse(localStorage.getItem('pb_kvor')||'null');['pb_kvor','pb_prof','pb_my','pb_kh','pb_khc'].forEach(k=>localStorage.removeItem(k))}catch(e){}
  HNS.forEach(ns=>delete KH[ns]);K=null;KD=null;kPut();
  if(v){profSet(v.p);setMyName(v.p.n);ownSet(ownOk(v.own));for(const k in KCFG)if(v.cfg&&KCFG[k](v.cfg[k]))C[k]=v.cfg[k];applyTheme()}
  if(!NET.on)S.names=S.names.map((x,i)=>kStat(x)===kStat(n)?(i===0&&v&&v.p.n)||'Spieler '+(i+1):x);saveCfg();
}
/* ---------- Start und laufender Abgleich ---------- */
async function kBoot(){
  if(!RELAY)return;
  try{const s=await kPost('status');KST={on:true,neu:s.neu};if(s.in&&!kIn()){kAdopt(await kPost('daten'),false);await kSync()}else if(kIn()){if(!s.in){K.out=true;kPut()}else await kSync()}}catch(e){}
  kTop();
  setInterval(()=>{if(kIn()&&!LIVE&&!KBUSY&&!document.hidden&&(KERR||K.pend||!K.base||profGet().n!==K.n||!kEq(kMerge(K.base,kLocal(),K.base),K.base)))kSync()},15000);
  document.addEventListener('visibilitychange',()=>{if(kIn()&&!LIVE)kSync()});
}
function kTop(){const e=$('kbtn');if(e)e.innerHTML=kBtn();const s=$('ksync');if(s)s.innerHTML=kState()}
const kBtn=()=>!KST.on&&!kIn()||NET.on?'':kIn()?`<button class="sec kacc" onclick="kontoScreen()">${profGet().av?charAv(profGet().av,'',34):ic('user')}<b>${esc(K.n)}</b></button>`
  :K||!KST.neu?`<button class="sec kacc" onclick="kLogin('startScreen()')">${ic('user')}<b>Anmelden</b></button>`:`<button class="sec kacc" onclick="kNeu('startScreen()')">${ic('user')}<b>Account</b></button>`;
const kRow=()=>!KST.on||kIn()||NET.on?'':`<div class="hme" onclick="${K||!KST.neu?'kLogin':'kNeu'}('home()')"><div class="av kico">${ic('sync')}</div><div class="hmt"><b>${K||!KST.neu?'Anmelden':'Account anlegen'}</b><small>Gleicher Spielstand auf jedem Gerät</small></div><em>›</em></div>`;

/* ---------- Bildschirme ---------- */
const kScr=h=>{setLive(false);stopAll();TH=['var(--red2)','var(--red)'];scr(`<div class="kto">${h}</div>`)};
const kKey='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="14.5" r="4"/><path d="M11 11.5L19.5 3M16 6.5l3 3"/></svg>';
const kI=(p)=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const KI={stat:kI('<path d="M5 20v-7M12 20V5M19 20v-10"/>'),phone:kI('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>'),mac:kI('<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2.5 19.5h19"/>'),
  face:kI('<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9.5V11M15 9.5V11M12 9.5V13h-1M9 15.5q3 2 6 0"/>'),srv:kI('<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>'),bin:kI('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>')};
const kLine=(i,t,s,r,f)=>`<${f?`button class="krow" onclick="${f}"`:'div class="krow"'}>${i}<span><b>${t}</b>${s?`<small>${s}</small>`:''}</span>${r||(f?'<em>›</em>':'')}</${f?'button':'div'}>`;
/* Knöpfe sperren, Aufgabe ausführen, Fehler unter den Feldern anzeigen */
async function kRun(f){
  if(kRun.on)return;kRun.on=true;const bs=[...app.querySelectorAll('.kto button')],e=$('kmsg');bs.forEach(b=>b.disabled=true);if(e)e.textContent='';
  try{await f()}
  catch(x){const m=x.name==='NotAllowedError'?'Abgebrochen. Du kannst auch ein Passwort nehmen.':x.name==='InvalidStateError'?'Für dieses Gerät gibt es schon einen Passkey.':x instanceof KErr?x.message:'Der Passkey klappt hier nicht. Nimm ein Passwort.';const n=$('kmsg');if(n)n.textContent=m;else toast(m)}
  finally{kRun.on=false;bs.forEach(b=>b.disabled=false)}
}
const kMsg='<p class="err" id="kmsg" role="alert"></p>';
/* Anlegen */
function kNeu(back,pw){
  const p=profGet(),g=Object.values((stGet()[kStat(p.n)]||{}).g||{}),sp=g.reduce((a,x)=>a+x.n,0),w=g.reduce((a,x)=>a+x.w,0),o=ownGet().length,z=(n,a,b)=>n+' '+(n===1?a:b);
  if(back)KF={back,n:p.n||(chDefault(myName())?'':myName())};KF.pw=pw!=null?pw:!kCan();
  const mit=(p.av?kLine(ic('user'),'Deine Figur','',ic('ok')):'')+(sp?kLine(KI.stat,'Statistik',`${z(sp,'Spiel','Spiele')}, ${z(w,'Sieg','Siege')}`,ic('ok')):'')+(o?kLine(ic('pen'),'Eigene Fragen',o+' Stück',ic('ok')):'')+kLine(ic('sync'),'Schon gespielte Fragen','Damit nichts doppelt kommt',ic('ok'));
  kScr(`${topb(KF.back,'Account anlegen')}<p class="klead">Damit hast du auf jedem Gerät die gleiche Figur und den gleichen Spielstand.</p>
  <form class="card" onsubmit="event.preventDefault();kNeuGo()"><label>Dein Name im Spiel<input id="kn" maxlength="16" value="${esc(KF.n)}" autocomplete="username" autocorrect="off" spellcheck="false" oninput="KF.n=this.value"></label>
  ${KF.pw?'<label>Passwort<input id="kp" type="password" maxlength="100" placeholder="Mindestens 8 Zeichen" autocomplete="new-password" enterkeyhint="go"></label>':''}<p class="sm">Mit dem Namen meldest du dich auch an.</p></form>
  <div class="card klist"><h2>Kommt von diesem Gerät mit</h2>${mit}</div>${kMsg}
  <button onclick="kNeuGo()">${KF.pw?'':kKey+' '}${KF.pw?'Account anlegen':'Mit Passkey anlegen'}</button>
  ${kCan()?`<button class="sec" onclick="kNeu(null,${!KF.pw})">${KF.pw?'Lieber mit Passkey':'Lieber mit Passwort'}</button>`:''}
  <div class="klinks"><button class="klink" onclick="kLogin()">Ich habe schon einen</button><button class="klink" onclick="kInfo('kNeu(null,${KF.pw})')">Was wird gespeichert?</button></div>`);
}
const kNeuGo=()=>kRun(async()=>{
  const n=cleanName(KF.n,'');if(!n||chDefault(n))throw new KErr('name');const d=kDev();let r;
  if(KF.pw){const pw=$('kp').value;if(pw.length<8)throw new KErr('pwkurz');r=await kPost('neu',{n,pw,d})}
  else{const m=await kMake(await kPost('start',{art:'neu',n}));r=await kPost('neu',{...m,d})}
  const mitPw=KF.pw;KF={};kAdopt(r,true);await kSync();confetti();kFertig(mitPw);
});
function kFertig(pw){
  kScr(`<div class="kdone"><div class="kfig">${figSVG(profGet().av,{pose:'wave',ini:K.n})}</div><h1>Hallo ${esc(K.n)}!</h1><p>${KERR?'Dein Account ist angelegt. Der Spielstand wird übertragen, sobald die Verbindung wieder da ist.':'Dein Account ist fertig. Ab jetzt ist überall alles dabei.'}</p></div>
  ${pw?'':`<form class="card" onsubmit="event.preventDefault();kPw('kFertigPw()')"><h2>Passwort für fremde Geräte</h2><p class="sm">Für Geräte ohne deinen Passkey. Geht auch später.</p><input type="text" value="${esc(K.n)}" autocomplete="username" hidden><label>Passwort<input id="kp" type="password" maxlength="100" placeholder="Mindestens 8 Zeichen" autocomplete="new-password" enterkeyhint="go"></label>${kMsg}<button class="sec">Passwort speichern</button></form>`}
  <button onclick="startScreen()">Losspielen</button>`);
}
const kFertigPw=()=>{toast('Passwort gespeichert');kFertig(true)};
const kPw=f=>kRun(async()=>{const d0=KD&&KD.pw,pw=$('kp').value;if(pw.length<8)throw new KErr('pwkurz');await kPost('passwort',{pw});await kSync();f==='kFertigPw()'?kFertigPw():(toast(d0?'Gespeichert, andere Geräte sind abgemeldet':'Passwort gespeichert'),kZugang())});
/* Anmelden (im Spiel; ohne Freischaltung übernimmt das server/gesperrt.html) */
function kLogin(back){
  if(back)KF={back,n:K?K.n:''};
  kScr(`${topb(KF.back||'startScreen()','Anmelden')}<p class="klead">Danach ist alles da: deine Figur, deine Siege und deine Fragen.</p>
  ${kCan()?`<button onclick="kLoginGo(true)">${kKey} Mit Passkey anmelden</button><p class="sm kc">Mit Face ID, Touch ID oder Fingerabdruck</p><div class="stor"><span>oder mit Passwort</span></div>`:''}
  <form class="card" onsubmit="event.preventDefault();kLoginGo()"><label>Dein Name<input id="kn" maxlength="16" value="${esc(KF.n||'')}" autocomplete="username" autocorrect="off" spellcheck="false"></label>
  <label>Passwort<input id="kp" type="password" maxlength="100" autocomplete="current-password" enterkeyhint="go"></label><button class="sec">Anmelden</button></form>${kMsg}
  <p class="sm kc"><b>Passwort vergessen?</b><br>Sag der Person Bescheid, die dich eingeladen hat.</p>${KST.neu?'<button class="klink" onclick="kNeu(KF.back||\'startScreen()\')">Noch keinen Account? Anlegen</button>':''}`);
}
const kLoginGo=pk=>kRun(async()=>{
  let r;const d=kDev();
  if(pk)r=await kPost('rein',{...await kUse(await kPost('start',{art:'rein'})),d});
  else{const n=$('kn').value,pw=$('kp').value;if(!n.trim()||!pw)throw new KErr('falsch');r=await kPost('rein',{n,pw,d})}
  kAdopt(r,false);await kSync();KF={};toast('Hallo '+K.n+'!');startScreen();
});
/* Dein Profil */
const kState=()=>KBUSY?`${ic('sync')} Wird abgeglichen`:KERR?`${ic('warn')} Gerade keine Verbindung, wird nachgeholt`:`${ic('ok')} Auf allen deinen Geräten gespeichert`;
const kWann=t=>{const d=Math.round((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/864e5);return d<=0?'heute':d===1?'gestern':'vor '+d+' Tagen'};
function kontoScreen(alt){
  if(!kIn()){kLogin('startScreen()');return}
  const p=profGet(),g=Object.values((stGet()[kStat(K.n)]||{}).g||{}),sp=g.reduce((a,x)=>a+x.n,0),w=g.reduce((a,x)=>a+x.w,0),o=ownGet().length,d=KD||{ses:[],pk:[],pw:false};
  kScr(`${topb('startScreen()','Dein Profil')}
  <div class="khero"><div class="kpic">${figSVG(p.av,{bust:1,ini:K.n})}</div><div><h1>${esc(K.n)}</h1><button class="sec" onclick="profOpen('konto')">Figur ändern</button></div></div>
  <div id="ksync" class="ksync">${kState()}</div>
  <div class="card klist">${kLine(KI.stat,'Statistik',sp?`${sp} ${sp===1?'Spiel':'Spiele'}, ${w} ${w===1?'Sieg':'Siege'}`:'Noch nichts gespielt','','statsScreen()')}${kLine(ic('pen'),'Eigene Fragen',o?o+' Stück':'Noch keine','',"ownScreen('konto')")}${kLine(kKey,'Passkey und Passwort',!KD?'':d.pk.length&&d.pw?'Beides eingerichtet':d.pw?'Nur Passwort':'Nur Passkey','','kZugang()')}</div>
  ${d.ses.length?`<div class="card klist">${d.ses.map(s=>kLine(/Mac|Win/.test(s.d)?KI.mac:KI.phone,esc(s.d),s.me?'Dieses Gerät':'Zuletzt '+kWann(s.l),s.me?'':`<button class="sec ksm" onclick="kWeg('${esc(s.i)}')">Abmelden</button>`)).join('')}</div>`:''}
  <button class="sec kpan" onclick="kRaus()">Abmelden</button><div class="klinks"><button class="klink" onclick="kInfo('kontoScreen()')">Was wird gespeichert?</button><button class="klink kred" onclick="kDel()">Account löschen</button></div>`);
  if(alt!==true)kSync().then(()=>{if(document.querySelector('.khero')&&!document.querySelector('.pk'))keepScroll(()=>kontoScreen(true))});
}
const kWeg=i=>kRun(async()=>{await kPost('raus',{i});await kSync();keepScroll(()=>kontoScreen(true))});
function kAsk(t,p,ja,f){
  const d=document.createElement('div');d.className='pk';d.id='kask';d.innerHTML=`<div role="dialog" aria-label="${t}"><h2>${t}</h2><p style="margin-top:-4px">${p}</p><button class="sec">Abbrechen</button><button>${ja}</button></div>`;
  const [a,b]=d.querySelectorAll('button');a.onclick=()=>d.remove();b.onclick=()=>{d.remove();f()};document.body.appendChild(d);a.focus();
}
const kRaus=()=>kAsk('Abmelden?','Dein Spielstand bleibt im Account. Auf diesem Gerät verschwinden deine Figur, deine Statistik und deine Fragen, bis du dich wieder anmeldest.','Ja, abmelden',()=>kRun(async()=>{
  if(!await kSync()&&kIn())throw new KErr('netz');   // erst alles sichern
  if(kIn())await kPost('raus');kWipe();toast('Abgemeldet');startScreen();
}));
const kDel=()=>kAsk('Account löschen?','Dein Account verschwindet vom Server und alle anderen Geräte werden abgemeldet. Auf diesem Gerät bleibt dein Spielstand. Das lässt sich nicht rückgängig machen.','Ja, endgültig löschen',()=>kRun(async()=>{
  await kPost('loeschen');K=null;KD=null;kPut();try{['pb_kvor','pb_kh','pb_khc'].forEach(k=>localStorage.removeItem(k))}catch(e){}toast('Account gelöscht');startScreen();
}));
/* Passkey und Passwort */
function kZugang(){
  const d=KD||{pk:[],pw:false};
  kScr(`${topb('kontoScreen(true)','Passkey und Passwort')}
  <div class="card klist"><h2>Passkey</h2>${d.pk.map((k,i)=>kLine(kKey,'Passkey'+(d.pk.length>1?' '+(i+1):''),'Angelegt '+kWann(k.t),`<button class="sec ksm" onclick="kPkWeg('${esc(k.i)}')">Entfernen</button>`)).join('')||'<p class="sm">Mit einem Passkey meldest du dich per Face ID, Touch ID oder Fingerabdruck an.</p>'}
  ${kCan()&&d.pk.length<10?`<button class="sec" onclick="kPkNeu()">Passkey ${d.pk.length?'für ein weiteres Gerät ':''}anlegen</button>`:''}</div>
  <form class="card" onsubmit="event.preventDefault();kPw()"><h2>Passwort</h2><p class="sm">${d.pw?'Ist eingerichtet. Änderst du es, werden alle anderen Geräte abgemeldet.':'Für Geräte ohne deinen Passkey.'}</p><input type="text" value="${esc(K.n)}" autocomplete="username" hidden><label>${d.pw?'Neues Passwort':'Passwort'}<input id="kp" type="password" maxlength="100" placeholder="Mindestens 8 Zeichen" autocomplete="new-password" enterkeyhint="go"></label><button class="sec">Speichern</button></form>${kMsg}`);
}
const kPkNeu=()=>kRun(async()=>{const m=await kMake(await kPost('start',{art:'dazu'}));await kPost('passkey',m);await kSync();toast('Passkey angelegt');kZugang()});
const kPkWeg=i=>kAsk('Passkey entfernen?','Damit kannst du dich dann nicht mehr anmelden. In den Einstellungen deines Geräts kannst du ihn danach auch löschen.','Ja, entfernen',()=>kRun(async()=>{await kPost('passkeyweg',{i});await kSync();kZugang()}));
/* Datenschutz in einfachen Worten */
function kInfo(back){
  const z=(i,t,s)=>`<div class="kinf">${i}<div><h2>${t}</h2><p>${s}</p></div></div>`;
  kScr(`${topb(back,'Was wird gespeichert?')}<div class="card">${z(ic('user'),'Das liegt in deinem Account','Name, Figur, Einstellungen, Statistik, schon gespielte Fragen und deine eigenen Fragen. Dazu deine angemeldeten Geräte. Keine Mailadresse, keine Telefonnummer.')}
  ${z(KI.face,'Dein Gesicht bleibt bei dir','Den Passkey prüft nur dein Gerät. Auf den Server kommt kein Bild, und dein Passwort kann dort niemand lesen.')}
  ${z(KI.srv,'Wo es liegt','Auf Sushis eigenem Server, gemietet bei Hetzner. Keine Werbung, keine Weitergabe.')}
  ${z(ic('eye'),'Wer was sieht','Im Raum sehen alle deinen Namen und deine Figur. Sushi sieht zu jedem Account Namen, Geräte, wann er zuletzt da war und wie viele Spiele und Siege er hat, und kann Accounts sperren und löschen.')}
  ${z(KI.stat,'Was gezählt wird','Wie oft welches Spiel gespielt wird und zu wievielt, als Summe pro Tag. Ohne Namen, auch wenn du keinen Account hast.')}
  ${z(KI.bin,'Löschen','Geht jederzeit selbst im Profil. Sicherungen verschwinden nach 14 Tagen.')}</div><p class="sm kc">Fragen dazu? Melde dich einfach bei Sushi.</p>`);
}
/* Aus Figur und eigenen Fragen zurück ins Profil */
{const f=profBack,g=ownBack;
 profBack=function(b){if(b==='konto'&&kIn())kontoScreen();else f(b)};
 ownBack=function(){if(OWB==='konto'&&kIn())kontoScreen();else g()}}
