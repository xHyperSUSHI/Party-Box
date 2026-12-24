/* ================= Fernseher-Ansicht =================
   Ein großer Bildschirm (Browser am Mac, per AirPlay auf dem Fernseher) schaut nur zu: Er ist kein Mitspieler, steht nicht in NET.m,
   hat keinen Spielerindex und darf nichts bedienen. Alle im Zimmer sehen ihn, darum gilt: Dort steht nur, was ohnehin alle sehen dürfen.
   Was er zeigt, entscheidet allein der Gastgeber in tvView():
     kein Spiel läuft        → Wohnzimmer mit QR-Code, beim Einstellen eines Spiels dessen Regeln
     alle tippen (PAR)       → Frage und wer schon fertig ist (GAMES[id].tvq liefert die Frage, nie Lösung oder Eingaben)
     jemand ist allein dran  → wer dran ist und der Punktestand (nie der private Bildschirm)
     öffentlicher Bildschirm → normale Spiegelung (Ergebnis, Brett, Siegerehrung …)
   Beitritt über den Raum-Code (tvOpen) oder den Link #tv=CODE. */
let TVM=false;           // dieses Gerät ist der Fernseher
let TVC='',TVT=0;        // Raum-Code und Wiederhol-Zeitgeber des Fernsehers
NET.tvs=[];              // Gastgeber: verbundene Fernseher
const TV_MAX=3;

/* ---------- Gastgeber: Verbindung ---------- */
function tvJoin(c,d){
  const cid=typeof d.id==='string'?d.id.slice(0,40):'';
  let m=cid&&NET.tvs.find(x=>x.cid===cid);
  if(m){const oc=m.conn;m.conn=null;try{oc&&oc.close()}catch(e){}}
  else{
    if(NET.tvs.length>=TV_MAX){try{c.send({t:'bye'})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},400);return null}
    m={tv:true,cid};NET.tvs.push(m);toast('Fernseher verbunden');
  }
  m.conn=c;m.last=Date.now();m.view=m.th=m.tmId=null;
  sendTo(m,{t:'welcome',idx:-1,name:'Fernseher',code:NET.code});
  if(NET.tmA&&TM)sendTo(m,{t:'tm',ms:Math.max(0,TM.end-Date.now())});
  tvLobby();tvSync();return m;
}
function tvGone(m){NET.tvs=NET.tvs.filter(x=>x!==m);tvLobby()}
function tvLobby(){if(NET.host&&NET.scr==='lobby')lobbyScreen();const b=$('tvst');if(b)b.innerHTML=tvStand()}
function tvTick(){NET.tvs.slice().forEach(m=>{sendTo(m,{t:'hb'});if(!isOpen(m)||Date.now()-m.last>16000){try{m.conn&&m.conn.close()}catch(e){}tvGone(m)}})}
function tvStop(){const l=NET.tvs;NET.tvs=[];l.forEach(m=>{sendTo(m,{t:'bye'});setTimeout(()=>{try{m.conn.close()}catch(e){}},300)})}
const tvSend=o=>NET.tvs.forEach(m=>sendTo(m,o));

/* ---------- Gastgeber: Bild ---------- */
const tvCup=()=>NET.scr==='cup'&&typeof CUPV!=='undefined'&&CUPV!=='setup';   // Turniertabelle und Turniersieger (js/42-turnier.js) stehen zwischen den Spielen, also ohne NET.inGame
const tvPublic=()=>(NET.inGame||tvCup())&&ACT==null&&!PAR;
const tvMirror=()=>tvPublic()?NET.tvs.filter(m=>m.view==='mirror'&&isOpen(m)):[];   // Empfänger der laufenden Spiegelung (flush, fxSend)
function tvView(){   // fertiges HTML oder null = Spiegelung
  if(tvCup())return null;
  if(!NET.inGame)return NET.setup&&CUR&&NET.scr!=='cup'?tvSetup():tvRoom();
  if(PAR)return tvPar();
  if(ACT!=null)return WAITF?WAITF(99):tvTurn();   // 99 = niemand aus der Runde: bekommt nur, was alle wissen dürfen
  if(app.querySelector('[data-krimi]'))return tvScr('krimi','tvpar',`<div class="tvq" data-kv="${G.ort}"><div class="tvqi">${gico('krimi',150)}</div><div class="tvqt">${tvH(KAO[G.ort].n,'Kein Alibi')}</div></div><div class="tvc">Gerätselt wird auf dem Handy</div>`);   // das Brett malt jedes Gerät selbst
  return null;
}
function tvSync(){
  if(!NET.host||!NET.tvs.some(isOpen))return;
  const h=tvView();
  NET.tvs.forEach(m=>{
    if(!isOpen(m))return;
    if(h==null){if(m.view!=='mirror'){tagAll();sendTo(m,{t:'full',html:app.innerHTML});m.view='mirror';m.th=null}}
    else if(m.th!==h){sendTo(m,{t:'wait',html:h});m.view='tv';m.th=h}
    if(PAR&&PAR.dur&&m.tmId!==PAR.id+':'+PAR.k){sendTo(m,{t:'tm',ms:Math.max(0,PAR.end-Date.now())});m.tmId=PAR.id+':'+PAR.k}
  });
}
const tvScr=(key,cls,h)=>`<div class="screen tvs ${cls}" data-sk="tv-${key}" style="--g1:${TH[0]};--g2:${TH[1]};${G&&NET.inGame&&GF[G.id]?gbg(G.id):CUR&&GF[CUR]?gbg(CUR):''}">${h}</div>`;
const tvQR=()=>{const l=roomLink();if(tvQR.l!==l){tvQR.l=l;try{const q=qrcode(0,'M');q.addData(l);q.make();tvQR.s=q.createSvgTag({cellSize:6,margin:0,scalable:true})}catch(e){tvQR.s=''}}return tvQR.s};
function tvRoom(){
  const h=esc(NET.m[0].name),n=NET.m.length;
  const st=NET.scr==='lobby'?(n<2?'Scannt den Code mit der Handy-Kamera':'Alle da? Dann kann es losgehen.'):NET.scr==='settings'?`${h} ist in den Einstellungen`:NET.scr==='cup'?`${h} bereitet ein Turnier vor`:`${h} sucht ein Spiel aus`;
  return tvScr('raum','tvr',`${roomScene(-1)}<div class="tvrs">${logo('Party Box')}<div class="qrbox">${tvQR()}</div><div class="sm">Raum-Code</div><div class="tvcode">${esc(NET.code)}</div><p>${st}</p></div>`);
}
function tvSetup(){
  const d=GAMES[CUR];
  return tvScr('setup-'+CUR,'tvg',`<div class="gpan">${gico(CUR,220)}<h1>${d.name}</h1><p>${d.tag}</p></div><div class="tvrg"><p class="tvd">${d.desc}</p><div class="tvre">${d.rules}</div></div>`);
}
/* Alle Mitspieler nebeneinander: fertig = jubelt mit Haken */
function tvFigs(){
  return `<div class="tvf" style="--n:${S.P.length}">${S.P.map((n,i)=>{
    const au=i===PAR.skip,ok=!au&&PAR.st[i]>=PAR.steps.length;
    return `<div class="tvp${ok?' fer':''}"><div class="tvb"><div class="tvi">${figSVG(charOf(i),{pose:ok?'cheer':'stand',ini:n})}</div></div><span>${ok?ic('ok'):au?ic('pen'):''}${esc(n)}</span>${G.def&&G.def.tvn?`<small>${ok||au?'&nbsp;':G.def.tvn(i)}</small>`:''}</div>`}).join('')}</div>`;
}
function tvPar(){
  const open=PAR.st.filter(x=>x<PAR.steps.length),k=PAR.steps[Math.min(PAR.steps.length-1,open.length?Math.min(...open):0)].k;
  const f=G.def&&G.def.tvq;let q='';
  if(f)try{q=f(k)}catch(e){}
  return tvScr('par','tvpar',`${PAR.head()}<div class="tvq"><div class="tvqi">${gico(G.id,150)}</div><div class="tvqt">${q||`<div class="tvh">${esc(PAR.msg)}</div>`}</div></div>
  <div class="tvc">${open.length?`${S.P.length-open.length-(PAR.skip!=null?1:0)} von ${S.P.length-(PAR.skip!=null?1:0)} fertig`:'Alle fertig'}</div>${tvFigs()}`);
}
function tvTurn(){
  const pts=G.pts&&G.pts.some(Boolean),t=G.team&&G.tof?`Team ${TN[G.tof[ACT]][1]}`:'';
  return tvScr('dran'+ACT,'tvt'+(pts?'':' solo'),`<div class="gpan"><div class="tvi">${figSVG(charOf(ACT),{pose:'wave',ini:S.P[ACT],px:900})}</div><div class="tvtn"><p>${t||'Jetzt dran'}</p><h1>${esc(S.P[ACT])}</h1><p>${t?'ist dran':'schaut aufs eigene Handy'}</p></div></div>${pts?boardHTML(G.pts,G.id==='code'?{label:'Versuche',unit:''}:{}):''}`);
}
/* Was beim gleichzeitigen Tippen auf dem Fernseher steht. k = Schritt (PAR.steps[].k). Neue Spiele: eigenes tvq in GAMES.<id>; ohne steht dort nur der Hinweistext. */
const tvH=(t,s)=>`${s?`<small>${s}</small>`:''}<div class="tvh${t.length>110?' l':t.length>60?' m':''}">${esc(t)}</div>`;
const tvO=l=>`<div class="tvo">${l.map(o=>`<span>${esc(o)}</span>`).join('')}</div>`;
Object.entries({
  arsch:k=>tvH(G.q[0],k==='t'?'Wer liegt am weitesten daneben?':'Schätzt auf eurem Handy'),
  bluff:k=>k==='v'?tvH(G.q[0],'Welche Antwort ist echt?')+tvO(G.opts.map(o=>o.text)):tvH(G.q[0],'Erfindet eine falsche Antwort'),
  hilo:()=>tvH(G.d.q)+tvO([G.d.a[0],G.d.b[0]]),
  most:()=>tvH(G.st,'Wer würde am ehesten …'),
  never:()=>tvH(G.st,'Ich hab noch nie …'),
  spy:k=>k==='v'?tvH('Wer ist der Spion?','Stimmt geheim ab'):tvH('Schaut heimlich auf eure Karte','Einer von euch ist der Spion'),
  wave:()=>tvH(`Wo liegt der Hinweis von ${S.P[G.a]}?`)+`<div class="tvw"><b>${esc(G.pair[0])}</b><i></i><b>${esc(G.pair[1])}</b></div>`,
  krimi:()=>tvH(KAO[G.ort].n,'Wer löst den Fall zuerst?')+`<i data-kv="${G.ort}" hidden></i>`,   // data-kv: Karte für die Auflösung schon laden
  slf:k=>k==='s'?tvH('Zählt eure Punkte zusammen','Stopp!'):`<div class="tvl">${esc(G.lt)}</div>`+tvO(G.cats)
}).forEach(([id,f])=>{if(GAMES[id]&&!GAMES[id].tvq)GAMES[id].tvq=f});
if(GAMES.krimi)GAMES.krimi.tvn=i=>`${Math.max(0,G.prog[i])}/${KAO[G.ort].N}`;   // tvn: kleiner Zwischenstand neben dem Namen (hier: gesetzte Personen)

/* ---------- Gastgeber: Anleitung (Knopf im Raum) ---------- */
const tvStand=()=>NET.tvs.some(isOpen)?`${ic('ok')} Fernseher ist verbunden`:`${ic('clock')} Noch kein Fernseher verbunden`;
const tvLink=()=>roomLink().replace(/#.*$/,'')+'#tv='+NET.code;
function tvHilfe(){
  tvZu();const d=document.createElement('div');d.className='pk';d.id='tvd';d.style.zIndex=70;
  const addr=(location.host+location.pathname).replace(/(index\.html)?$/,'').replace(/\/$/,'');
  d.innerHTML=`<div><h2>Auf dem Fernseher zeigen</h2><ol class="tvan"><li>Öffne <b>${esc(addr)}</b> am Mac oder iPad.</li><li>Tippe dort auf <b>„Auf dem Fernseher zeigen“</b> und gib den Code <b>${esc(NET.code)}</b> ein.</li><li>Übertrage den Bildschirm per AirPlay auf den Fernseher.</li></ol>
  <p class="sm">Der Fernseher zeigt nur, was alle sehen dürfen. Getippt wird weiter auf den Handys.</p><p id="tvst">${tvStand()}</p><button class="sec" onclick="tvShare()">${ic('link')} Link für den Mac teilen</button><button onclick="tvZu()">Fertig</button></div>`;
  d.addEventListener('click',e=>{if(e.target===d)tvZu()});document.body.appendChild(d);
}
function tvZu(){const d=$('tvd');if(d)d.remove()}
function tvShare(){
  const url=tvLink();
  try{if(navigator.share){navigator.share({title:'Party Box auf dem Fernseher',url}).catch(()=>{});return}}catch(e){}
  try{navigator.clipboard.writeText(url).then(()=>toast('Link kopiert'),()=>toast(url))}catch(e){toast(url)}
}

/* ---------- Fernseher ---------- */
function tvOpen(){   // Code eingeben
  setLive(false);stopAll();TH=['var(--red2)','var(--red)'];
  scr(`${topb('startScreen()','Auf dem Fernseher zeigen')}<div class="card"><h2>Raum-Code</h2><input id="tvi" class="jc" maxlength="${APP_CODE_LEN}" placeholder="${'•'.repeat(APP_CODE_LEN)}" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-label="Raum-Code" onkeydown="if(event.key==='Enter')tvGo()">
  <button onclick="tvGo()">Anzeigen</button></div><p class="sm">Öffnet zuerst am Handy einen Raum, dort steht der Code. Dieser Bildschirm zeigt dann Fragen, Ergebnisse und Siegerehrung für alle. Per AirPlay kommt er auf den Fernseher.</p>`);
  const e=$('tvi');if(e)e.focus();
}
function tvGo(){
  const c=(($('tvi')||{}).value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(c.length!==APP_CODE_LEN){toast('Bitte den '+APP_CODE_LEN+'-stelligen Code eingeben');return}
  if(!window.Peer){toast('Online ist hier nicht verfügbar');return}
  if(!fsOn())toggleFs();
  tvStart(c);
}
function tvBoot(){
  const m=/^#tv=([a-z0-9]+)$/i.exec(location.hash||'');
  if(!m||m[1].length!==APP_CODE_LEN||!window.Peer)return false;
  tvStart(m[1].toUpperCase());return true;
}
function tvStart(code){
  TVM=true;TVC=code;history.replaceState(null,'','#tv='+code);
  tvMasse();tvConnect();
}
function tvConnect(quiet){
  clearTimeout(TVT);netJoin(TVC,'Fernseher',quiet);NET.perm=false;
  document.body.classList.add('tv');$('lv').textContent='Mitspielen: '+TVC;
}
function tvLost(){   // Raum (noch) nicht da: still weiter versuchen, der Fernseher soll nie bedient werden müssen
  netCleanup();document.body.classList.remove('tv');app.style.zoom='';
  if(!$('tvweg'))scr(`${logo('Party Box')}<div class="card" id="tvweg" style="text-align:center">${gico('boxs',120)}<p style="margin:8px 0 0">Raum <b>${esc(TVC)}</b> ist gerade nicht erreichbar.<br><span class="sm">Ich versuche es weiter. Ist die Party Box auf dem Handy des Gastgebers offen?</span></p></div><button onclick="tvNeu()">Anderen Code eingeben</button>`);
  clearTimeout(TVT);TVT=setTimeout(()=>{if(TVM)tvConnect(true)},5000);
}
function tvClosed(){netCleanup();tvNeu();toast('Der Raum wurde geschlossen')}
function tvNeu(){   // zurück zur Code-Eingabe
  clearTimeout(TVT);TVM=false;netCleanup();document.body.classList.remove('tv');app.style.zoom='';
  history.replaceState(null,'',location.pathname);tvOpen();
}
function tvLeave(){tvNeu();startScreen()}

/* Größe: Grundmaß ist eine Fläche von rund 1100 × 620, die auf den ganzen Bildschirm vergrößert wird. Jeder Bildschirm wird danach so groß wie möglich
   gezeigt, ohne dass man scrollen müsste (das kann am Fernseher niemand). dvh/vh zählen beim Vergrößern nicht mit, darum werden sie auf --tvh umgestellt. */
let TVB=1,TVS=1,TVKEY='';
function tvRegeln(l){
  for(const r of l){
    if(r.style&&/[\d.]d?v[hw]\b/.test(r.style.cssText))r.style.cssText=r.style.cssText.replace(/(\d*\.?\d+)d?v([hw])\b/g,(_,n,a)=>`calc(${n}*var(--tv${a},1v${a}))`);
    if(r.cssRules)tvRegeln(r.cssRules);
  }
}
function tvMasse(){
  if(!tvMasse.ok){tvMasse.ok=true;for(const s of document.styleSheets)try{tvRegeln(s.cssRules)}catch(e){}addEventListener('resize',()=>{if(TVM&&document.body.classList.contains('tv')){TVKEY='';tvFit()}})}
}
function tvZoom(s){
  TVS=s;const z=TVB*s;app.style.zoom=z;
  app.style.setProperty('--tvh',innerHeight/z/100+'px');app.style.setProperty('--tvw',innerWidth/z/100+'px');
}
/* offsetHeight statt scrollHeight der Seite: Einblendungen verschieben die Karten am Anfang und sähen sonst wie Überlauf aus */
const tvPasst=()=>{const e=app.firstElementChild;return !e||(e.classList.contains('tvs')?e.scrollHeight<=e.clientHeight+1:e.offsetHeight<=app.clientHeight+1)};
function tvFit(d){
  if(d&&!/^(full|wait|mut|part)$/.test(d.t)||!document.body.classList.contains('tv'))return;
  const e=app.firstElementChild;if(!e)return;
  TVB=Math.min(innerWidth/1100,innerHeight/620);
  const own=e.classList.contains('tvs'),neu=!d||d.t!=='mut';
  if(own&&d&&TVKEY===scrKey()&&tvPasst())return;
  TVKEY=own?scrKey():'';
  let s=neu?(own?1:1.35):TVS;tvZoom(s);
  while(s>.5&&!tvPasst()){s*=.94;tvZoom(s)}
}
/* Mauszeiger und Menü nur zeigen, wenn jemand die Maus bewegt; Tasten bedienen hier nichts außer dem Menü */
let TVMT=0;
addEventListener('mousemove',()=>{if(!TVM)return;document.body.classList.add('tvm');clearTimeout(TVMT);TVMT=setTimeout(()=>document.body.classList.remove('tvm'),2500)});
addEventListener('keydown',e=>{if(TVM&&document.body.classList.contains('tv')&&e.key!=='Escape'&&!$('hmc'))e.stopImmediatePropagation()},true);
