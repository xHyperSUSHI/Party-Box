/* ================= Runde übersteht ein Neuladen =================
   Lädt das Handy, auf dem das Spiel läuft, mitten in der Runde neu, geht es an derselben Stelle weiter (Raum und „Ein Handy“).
   So geht es: Jedes Spiel nennt in GAMES.<id>.weiter die Funktionen, die einen Bildschirm aufbauen. Bei jedem Aufruf wird der Spielstand
   von VOR dem Aufruf gemerkt (RUN.g); nach dem Neuladen wird genau dieser Aufruf wiederholt, Punkte zählen also nie doppelt.
   Ändert sich danach noch etwas, ohne dass ein neuer Bildschirm kommt (laufende Uhr, Treffer, Spielstein), steht statt null eine Funktion
   dabei: Sie bekommt den letzten Stand schon in G und passt nur noch die Anzeige an (Parameter: Restzeit in ms, wie lange die Seite weg war in ms).
   Gespeichert wird alles in einem Eintrag (pb_run), auch Zusätze anderer Teile der App (runTeil). Die Uhren stehen, solange die Seite weg ist. */
const RUN_KEY='pb_run',RUN_MAX=3*36e5,RUNN=Object.create(null),RUNT={};
let RUN=null,RUNW=null,RUNEND=false,RUNHP=null,runTi=0,runLetzt='';
/* Zusätzlichen Zustand mitspeichern (z. B. Turnier): holen() liefert JSON-Daten oder null, setzen(x) bekommt sie beim Start zurück. Bleibt auch zwischen zwei Spielen erhalten. */
function runTeil(k,holen,setzen){RUNT[k]={holen,setzen}}

/* ---------- Spielstand ein- und auspacken (JSON kennt weder Infinity noch Set noch Listen mit Zusatzfeldern) ---------- */
const RUNLOS=['def','o','iv','iv2','reelNext'];   // gehört nicht in den Speicher bzw. wird neu gesetzt
function runPack(g){
  const x={};for(const k in g)if(!RUNLOS.includes(k))x[k]=k==='ents'?g.ents.map(e=>({name:e.name,sub:e.sub,emoji:e.emoji})):g[k];
  return JSON.stringify(x,(k,v)=>{
    if(v===Infinity)return {$:'inf'};
    if(v instanceof Set)return {$:'set',v:[...v]};
    if(Array.isArray(v)){const z=Object.keys(v).filter(q=>!/^\d+$/.test(q));if(z.length){const o={};z.forEach(q=>o[q]=v[q]);return {$:'arr',v:v.slice(),o}}}
    return v;
  });
}
function runAus(s,id,opt){
  const g=JSON.parse(s,(k,v)=>v&&typeof v==='object'&&v.$?(v.$==='inf'?Infinity:v.$==='set'?new Set(v.v):v.$==='arr'?Object.assign(v.v,v.o):v):v);
  g.id=id;g.def=GAMES[id];g.o=g.cup?opt:Object.assign(OPT[id],opt);   // Turnierrunden spielen mit eigenen Einstellungen (js/42-turnier.js)
  g.ents.forEach((e,i)=>{const p=g.pi?g.pi[i]:i;e.av=g.team?(sz,c)=>tb(i,sz,c):p<0?(sz,c)=>botAv(sz,c):(sz,c)=>av(p,c,sz)});
  return g;
}

/* ---------- Merken ---------- */
const runGeht=()=>!NET.client&&!RUNW&&G&&G.id&&GAMES[G.id]&&G.ents&&S.P;
function runMerk(f,a){RUN={f,a,g:runPack(G),act:ACT,w:WAIT,pf:PUBN,hp:RUNHP};runBald()}
function runBald(){if(RUN&&!runTi)runTi=setTimeout(runSave,80)}
function runTeile(){const o={};let n=0;for(const k in RUNT){let v=null;try{v=RUNT[k].holen()}catch(e){}if(v!=null){o[k]=v;n++}}return n?o:null}
function runSave(){
  clearTimeout(runTi);runTi=0;
  if(NET.client||RUNW)return;   // beim Warten auf die Mitspieler bleibt der gespeicherte Stand, wie er ist
  const teile=runTeile(),t=Date.now();let r=null;
  if(RUN&&runGeht()){
    const j=runPack(G);
    r=Object.assign({},RUN,{id:G.id,j:j===RUN.g?null:j,P:S.P,names:S.names,mode:S.mode,nt:S.nt,tm:S.tm,tmKey:S.tmKey,opt:G.o,rest:TM?Math.max(0,TM.end-t):null});
    if(PAR){
      const dr=Object.assign({},PAR.dr);for(let p=0;p<PAR.st.length;p++)if(PAR.st[p]<PAR.steps.length&&devIdx(p)===0){const d=parDomDraft(p);if(d)dr[p]=d;break}
      r.par={st:PAR.st,k:PAR.k,dur:PAR.dur||null,rest:PAR.dur?Math.max(0,PAR.end-t):null,dr};
    }
    if(NET.host){r.m=NET.m.map(m=>({name:m.name,cid:m.cid,av:m.av,l:m.last}));r.neu=HNEW;r.karte=KARTE[0]}
  }
  try{
    if(!r&&!teile){localStorage.removeItem(RUN_KEY);runLetzt='';return}
    const s=JSON.stringify(Object.assign({room:NET.host?NET.code:null,teile},r));
    if(s===runLetzt&&!(r&&(r.par||r.rest!=null||G.end)))return;   // nichts Neues und keine Uhr läuft
    localStorage.setItem(RUN_KEY,JSON.stringify(Object.assign({t},JSON.parse(s))));runLetzt=s;
  }catch(e){}
}
function runClear(){RUN=null;RUNW=null;runSave()}
function runGet(){try{const r=JSON.parse(localStorage.getItem(RUN_KEY)||'null');if(r&&r.t&&Date.now()-r.t<RUN_MAX)return r}catch(e){}return null}

/* Hüllen: jede genannte Funktion merkt sich vor dem Aufruf den Stand */
function runHuelle(n,nach){
  const f=window[n];if(typeof f!=='function')return;RUNN[n]=nach||null;
  const ende=n==='finish'||n==='kiEnd',einmal=ende||n==='kaResult';   // einmal: zählt beim Aufbauen Statistik oder Punkte und merkt sich das in G
  const w=function(){
    if(!runGeht())return f.apply(this,arguments);
    if(PUBW.includes(n)||PERMS[n])RUNHP=null;
    runMerk(n,Array.from(arguments));
    if(!einmal)return f.apply(this,arguments);
    RUNEND=ende;try{f.apply(this,arguments)}finally{RUNEND=false}
    if(RUN){RUN.g=runPack(G);runBald()}   // jetzt gezählt (G.rec) und darf es nach dem Neuladen nicht nochmal werden
  };
  w.rn=n;window[n]=w;
}
Object.keys(GAMES).forEach(id=>{const w=GAMES[id].weiter||{};for(const n in w)runHuelle(n,w[n])});
runHuelle('finish');
{const f=window.hand;window.hand=function(pi,msg,go,pr,tag){   // ein Handy: der Bildschirm „Gerät weitergeben“
  if(!NET.host){RUNHP=pi;if(runGeht()&&go&&go.rn)runMerk('hand',[pi,msg,{rn:go.rn},pr,tag])}
  return f.apply(this,arguments);
}}
{const f=window.setLive;window.setLive=function(v){f(v);if(v)RUNHP=null;else if(!RUNEND)runClear()}}   // zurück im Menü: Die Runde ist vorbei
['click','pointerup','input'].forEach(t=>document.addEventListener(t,runBald));
setInterval(()=>{if(RUN)runSave()},2000);
addEventListener('pagehide',()=>{if(RUN)runSave()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&RUN)runSave()});

/* ---------- Weiterspielen ---------- */
const runEnde=r=>r.f==='finish'||r.f==='kiEnd';
/* Beim Start der App: gehört der gemerkte Stand hierher? Zusätze (Turnier) gleich zurückgeben. code = wiederhergestellter Raum oder null */
function runHolen(code){
  const r=runGet();
  if(!r||(r.room||null)!==(code||null)){try{localStorage.removeItem(RUN_KEY)}catch(e){}return null}
  for(const k in r.teile||{})if(RUNT[k])try{RUNT[k].setzen(r.teile[k])}catch(e){}
  if(!r.f||!GAMES[r.id]||!OPT[r.id]||typeof window[r.f]!=='function'||(r.n||0)>=3)return null;   // dreimal hintereinander gescheitert: aufgeben
  try{localStorage.setItem(RUN_KEY,JSON.stringify(Object.assign({},r,{n:(r.n||0)+1})))}catch(e){}
  return r;
}
function runBau(r){   // alles bis auf den Bildschirm
  S.P=r.P;S.names=r.names.slice();S.mode=r.mode;S.nt=r.nt;S.tm=r.tm;S.tmKey=r.tmKey;
  CUR=r.id;TH=GAMES[r.id].c;G=runAus(r.g,r.id,r.opt);
}
function runLos(r){
  RUNW=null;
  try{
    const jetzt=Date.now(),weg=jetzt-r.t,frist=ms=>Math.max(3000,ms);
    G=runAus(r.g,r.id,r.opt);
    if(!runEnde(r))setLive(true);
    RUNHP=r.hp;PUBN=r.pf;
    if(NET.host){NET.inGame=true;NET.setup=false;NET.scr=null}
    ACT=r.act;WAITF=null;WAIT=r.w||'';PERM=ACT==null&&PERMS[r.pf]?PERMS[r.pf]():null;
    const a=(r.a||[]).slice();if(r.f==='hand')a[2]=window[a[2].rn];
    window[r.f].apply(window,a);
    const nach=RUNN[r.f],j=runAus(r.j||r.g,r.id,r.opt);
    if(r.par||nach)for(const k in j)if(k!=='def'&&k!=='o'&&k!=='ents')G[k]=j[k];
    if(j.end)G.end=jetzt+frist(j.end+weg-jetzt);
    if(r.par&&PAR&&PAR.st.length===r.par.st.length)runPar(r.par,frist);
    else if(r.rest!=null&&TM){TM.end=jetzt+frist(r.rest);if(NET.tmA&&ACT==null)tmAll(TM.end-jetzt)}
    if(nach)nach(Math.max(0,(G.end||0)-Date.now()),weg);
    if(NET.host)syncViews();
    runBald();
  }catch(e){runKaputt(e)}
}
function runKaputt(e){   // passt nicht mehr zusammen (z. B. neue Version): lieber ins Menü als ein kaputter Bildschirm
  console.warn('Runde nicht wiederherstellbar',e);stopAll();G={};ACT=null;S.P=null;
  if(NET.host)lobbyScreen();else home();
  toast('Die Runde ließ sich leider nicht fortsetzen');
}
function runPar(p,frist){   // alle tippen gleichzeitig: wer war schon fertig, was war getippt, wie viel Zeit blieb
  PAR.st=p.st;PAR.dr=p.dr;NET.m.forEach(m=>{m.tmId=null});
  if(p.dur&&!PAR.dur){PAR.dur=p.dur;PAR.id=++PARID;PAR.iv=setInterval(parTick,250)}   // Zeitlimit begann erst während der Eingabe (Kein Alibi)
  if(PAR.dur){PAR.k=p.k;PAR.end=Date.now()+frist(p.rest);tmrShow(PAR.end-Date.now(),()=>autoSub('#hw'))}
  scr(parScreen());syncViews();
  const box=hwEl.querySelector('[data-p]'),d=box&&p.dr[box.getAttribute('data-p')];
  if(d&&d.f)box.querySelectorAll('input[data-f]').forEach(e=>{const v=d.f[e.getAttribute('data-f')];if(v!=null)e.value=v});
}
/* Raum: Erst wenn alle wieder verbunden sind, geht es weiter. Sonst zeigte das Handy des Gastgebers die geheimen Bildschirme der anderen. */
function runRaum(r){
  try{runBau(r)}catch(e){runKaputt(e);return}
  NET.inGame=true;NET.setup=false;NET.scr=null;ACT=null;PERM=null;HNEW=r.neu||[];if(r.karte)KARTE[0]=r.karte;
  const da=Date.now();
  NET.m=r.m.map((m,i)=>({name:m.name,cid:m.cid,av:charOk(m.av),conn:null,last:da,view:i?'none':'mirror',perm:i?null:true,muss:i>0&&i<r.P.length&&r.t-m.l<NET_GRACE}));   // wer schon länger weg war, auf den wird nicht gewartet
  S.names=NET.m.map(m=>m.name);
  if(runEnde(r)){runLos(r);return}
  RUNW=r;setLive(true);runWarte();
}
function runWarte(){
  if(!RUNW)return;const r=RUNW,fehlt=NET.m.filter(m=>m.muss&&!isOpen(m));
  scr(`<div class="card hand gh" style="${gbg(r.id)}">${gico(r.id,110)}<div class="big">Gleich geht's weiter</div><p>${fehlt.length?'Eure Runde ist gesichert. Es fehlen noch:':'Alle sind wieder da!'}</p></div>
  <div class="card">${NET.m.slice(0,r.P.length).map((m,i)=>`<div class="row" style="align-items:center;margin:4px 0">${av(i,'',34)}<b style="flex:1">${esc(m.name)}</b><span>${i===0||isOpen(m)?ic('ok'):m.muss?ic('clock'):ic('no')}</span></div>`).join('')}</div>
  ${fehlt.length?`<button class="sec honly" onclick="runOhne()">Ohne ${fehlt.length>2?fehlt.length+' Spieler':fehlt.map(m=>esc(m.name)).join(' und ')} weiter</button>`:''}`);
  syncViews();
  if(!fehlt.length)setTimeout(()=>{if(RUNW===r&&NET.m.every(m=>!m.muss||isOpen(m)))runLos(r)},900);
}
function runOhne(){if(RUNW)runLos(RUNW)}
{const f=window.netMembersChanged;window.netMembersChanged=function(){f();if(RUNW)runWarte()}}
/* Ein Handy: kurz fragen, damit keine Uhr losläuft und niemand etwas Geheimes sieht */
function runLokal(){
  const r=runHolen(null);if(!r)return false;
  if(runEnde(r)&&Date.now()-r.t>6e5){runClear();return false}
  try{runBau(r)}catch(e){runKaputt(e);return true}
  if(runEnde(r)){runLos(r);return true}
  RUNW=r;
  scr(`<div class="card hand gh" style="${gbg(r.id)}">${gico(r.id,130)}<div class="big">Weiter geht's!</div><p>Eure Runde ${esc(GAMES[r.id].name)} läuft noch.${r.hp!=null&&r.P.length>1?` Dran ist <b>${esc(r.P[r.hp])}</b>, die anderen schauen weg.`:''}</p><button onclick="runOhne()">Weiterspielen</button></div>
  <button class="sec" onclick="runWeg()">Runde beenden</button>`);
  return true;
}
function runWeg(){RUNW=null;G={};home()}
