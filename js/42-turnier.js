/* ================= Turnier: mehrere Spiele hintereinander, eine Tabelle, ein Gesamtsieger =================
   CUP = laufendes Turnier, nach jedem Schritt in pb_cup gespeichert (übersteht Neuladen; verloren geht nur das gerade laufende Spiel).
   {v,t,code (Raum-Code, '' = ein Gerät),ids (Spielfolge),k (nächstes Spiel),fin (letztes zählt doppelt),pl:[{n Name,c Figur,g:[Punkte je Spiel],w Spielsiege}]}
   Spieler werden am Namen wiedererkannt: Wer geht, behält seine Punkte, wer dazukommt, startet bei 0. Immer jeder gegen jeden. */
/* Turnierfähige Spiele mit kurzen Einstellungen; duel = nur zu zweit (sonst säßen die anderen herum). Neue Spiele hier eintragen. */
const CUPO={
  arsch:{rounds:5,timer:30},bluff:{rounds:3,timer:60},hilo:{rounds:8},most:{rounds:8},pant:{rounds:1,secs:60},taboo:{rounds:1,secs:60},wave:{rounds:1},
  spy:{rounds:3,mins:4},slf:{rounds:3,mode:'digital'},react:{rounds:3},bomb:{rounds:5},memo:{pairs:8},hang:{rounds:5},code:{rounds:1},dots:{size:4},
  c4:{best:3,vs:'mensch',a:0,b:1,duel:1},ttt:{best:3,vs:'mensch',a:0,b:1,duel:1},bs:{best:1,size:'klein',vs:'mensch',a:0,b:1,duel:1}};
const CUPLEN=[[3,'Kurz'],[5,'Mittel'],[7,'Lang']],CUP_MAX=12*3600e3;
let CUP=null,CUPGO=false,CUPS={n:5,ids:[],fin:true,add:false},CUPV=null,CUPOLD=null;
const cupOpt=id=>Object.assign({},OPT[id],CUPO[id],{drink:false});
const cupCan=id=>!!GAMES[id]&&!!CUPO[id]&&S.names.length>=Math.max(2,GAMES[id].min)&&(!CUPO[id].duel||S.names.length===2);
const cupAll=()=>ORDER.filter(cupCan);
const cupMin=id=>DAU[id]?DAU[id](S.names.length,cupOpt(id),NET.on)/60:5;
const cupKey=n=>String(n).trim().toLowerCase();
const cupSum=p=>p.g.reduce((a,x)=>a+(x||0),0);

/* ---------- Speichern ---------- */
function cupSave(){try{if(CUP){CUP.t=Date.now();localStorage.setItem('pb_cup',JSON.stringify(CUP))}else localStorage.removeItem('pb_cup')}catch(e){}}
function cupLoad(){
  let x=null;try{x=JSON.parse(localStorage.getItem('pb_cup')||'null')}catch(e){}
  if(!x||x.v!==1||!Array.isArray(x.ids)||!Array.isArray(x.pl)||!(Date.now()-x.t<CUP_MAX)||!x.ids.length||!x.ids.every(id=>CUPO[id]&&GAMES[id])||!Number.isInteger(x.k)||x.k<0||x.k>x.ids.length)return;
  if(!x.pl.every(p=>p&&typeof p.n==='string'&&Array.isArray(p.g)))return;
  CUP={v:1,t:x.t,code:String(x.code||''),ids:x.ids,k:x.k,fin:!!x.fin,pl:x.pl.map(p=>({n:p.n.slice(0,20),c:charOk(p.c),g:p.g.slice(0,x.ids.length).map(v=>Number.isFinite(v)?v:null),w:p.w|0}))};
}
const cupOn=()=>!!CUP&&CUP.code===(NET.on?NET.code:'');   // gehört das Turnier zu diesem Raum bzw. zu diesem einen Gerät?
function cupClear(){CUP=null;cupSave()}
function cupBoot(){if(!CUP||CUP.code||Date.now()-CUP.t>3*3600e3)return false;cupTable();return true}   // ein Gerät, Seite neu geladen: gleich zurück zur Tabelle

/* ---------- Vorbereiten ---------- */
function cupOpen(){
  if(cupOn()){cupTable();return}
  if(S.names.length<2){toast('Ein Turnier geht ab 2 Spielern');vib(60);return}
  CUPS.ids=cupMix(CUPS.n);CUPS.add=false;cupSetup();
}
/* Bunte Mischung: reihum aus den Kategorien, Knobelspiele zuletzt; sehr lange Spiele nur, wenn sonst zu wenige da sind */
function cupMix(n){
  const all=shuffle(cupAll().slice()),ok=all.filter(id=>cupMin(id)<=12),out=[];
  const cats=shuffle(['quiz','party','group','action']).concat('brain'),by=cats.map(c=>ok.filter(id=>GAMES[id].cat===c));
  while(out.length<n&&by.some(l=>l.length))for(const l of by)if(l.length&&out.length<n)out.push(l.pop());
  for(const id of all)if(out.length<n&&!out.includes(id))out.push(id);
  return shuffle(out);
}
function cupSetLen(n){CUPS.n=n;CUPS.ids=cupMix(n);keepScroll(cupSetup)}
function cupDel(i){CUPS.ids.splice(i,1);keepScroll(cupSetup)}
function cupAdd(id){if(CUPS.ids.length>=10){toast('Mehr als 10 Spiele gehen nicht');return}CUPS.ids.push(id);keepScroll(cupSetup)}
function cupSwapS(i){const l=cupAll().filter(id=>!CUPS.ids.includes(id));if(!l.length){toast('Es sind schon alle Spiele dabei');return}CUPS.ids[i]=pick(l);keepScroll(cupSetup)}
const cupRule='Der letzte Platz bekommt 1 Punkt, jeder Platz davor einen mehr. Wer ein Spiel gewinnt, bekommt noch 1 Punkt extra. Bei Gleichstand gibt es gleich viele Punkte.';
function cupSetup(){
  setLive(false);stopAll();CUR=null;S.P=null;CUPV='setup';TH=['var(--red2)','var(--red)'];
  CUPS.ids=CUPS.ids.filter(cupCan);
  const ids=CUPS.ids,rest=cupAll().filter(id=>!ids.includes(id)),m=Math.round(ids.reduce((a,id)=>a+cupMin(id),0)/5)*5;
  scr(`${topb('home()','Turnier')}
  <div class="two top"><div><div class="cuph">${gico('pokal',84)}<p>Mehrere Spiele hintereinander. Nach jedem gibt es Punkte für die Tabelle, am Ende steht der Turniersieger fest.</p></div>
  <button class="go cupb st" onclick="cupStart()"${ids.length<2?' disabled':''}>Turnier starten</button>
  <p class="sm gdau">${ic('clock')} <span>${ids.length} Spiele, ungefähr ${Math.max(5,m)} Minuten mit ${S.names.length} Spielern.</span></p>
  <div class="card"><h2>Wie lange?</h2><div class="row">${CUPLEN.map(([k,t])=>`<button class="${CUPS.n===k&&ids.length===k?'':'sec'} sg" onclick="cupSetLen(${k})">${t}<small class="cupl">${k} Spiele</small></button>`).join('')}</div>
  <div class="trow cupf" onclick="CUPS.fin=!CUPS.fin;keepScroll(cupSetup)"><span>Letztes Spiel zählt doppelt<br><span class="sm">So bleibt es bis zum Schluss spannend</span></span><i class="sw ${CUPS.fin?'on':''}"></i></div></div>
  <div class="card grule" style="padding:14px 18px"><details><summary>So gibt es Punkte</summary><p style="margin-bottom:0">${cupRule} Gespielt wird jeder gegen jeden, mit kurzen Runden.</p></details></div>
  </div><div><div class="card"><h2>Diese Spiele</h2>${ids.map((id,i)=>`<div class="srow cups"><span class="cupn">${i+1}.</span>${gico(id,42)}<div class="cupg"><b>${GAMES[id].name}</b><div class="sm">etwa ${Math.max(1,Math.round(cupMin(id)))} Min.${CUPS.fin&&i===ids.length-1?' · zählt doppelt':''}</div></div><button class="sec ib" onclick="cupSwapS(${i})" aria-label="${GAMES[id].name} austauschen">${ic('sync')}</button><button class="sec ib" onclick="cupDel(${i})" aria-label="${GAMES[id].name} entfernen">${ic('no')}</button></div>`).join('')||'<p>Noch kein Spiel ausgewählt.</p>'}
  <button class="sec" onclick="CUPS.ids=cupMix(CUPS.n);keepScroll(cupSetup)">${ic('dice')} Neu mischen</button>
  ${rest.length?`<button class="sec" onclick="CUPS.add=!CUPS.add;keepScroll(cupSetup)">${CUPS.add?'Fertig':'+ Spiel dazu'}</button>${CUPS.add?`<div class="chips cupa">${rest.map(id=>`<span class="chip" onclick="cupAdd('${id}')">${GAMES[id].name}</span>`).join('')}</div>`:''}`:''}</div></div></div>`);
}
function cupStart(){
  if(CUPS.ids.length<2)return;
  const ks=S.names.map(cupKey),d=S.names.find((n,i)=>ks.indexOf(ks[i])!==i);
  if(d){toast('Zwei von euch heißen '+d.trim()+'. Bitte gebt euch verschiedene Namen.');return}
  CUP={v:1,t:0,code:NET.on?NET.code:'',ids:CUPS.ids.slice(),k:0,fin:CUPS.fin,pl:[]};CUPOLD=null;
  saveCfg();cupPlayers();cupSave();cupTable();
}

/* ---------- Tabelle ---------- */
function cupPlayers(){   // alle Anwesenden stehen in der Tabelle; die Figur merken, falls jemand später geht
  S.names.forEach((n,i)=>{const nm=n.trim()||'Spieler '+(i+1);let p=CUP.pl.find(x=>cupKey(x.n)===cupKey(nm));if(!p)CUP.pl.push(p={n:nm,c:null,g:[],w:0});p.c=charByName(nm)||p.c});
}
const cupHere=p=>S.names.some((n,i)=>cupKey(n.trim()||'Spieler '+(i+1))===cupKey(p.n));
const cupSort=l=>l.slice().sort((a,b)=>cupSum(b)-cupSum(a)||b.w-a.w);
const cupSame=(a,b)=>cupSum(a)===cupSum(b);   // punktgleich = gleicher Platz, mehr Spielsiege stehen nur weiter oben
const cupRank=(l,p)=>l.findIndex(x=>cupSame(x,p))+1;
function cupAv(p,sz){
  const c=charByName(p.n)||p.c||(chDefault(p.n)?null:charAuto(p.n));
  return c?charAv(c,'',sz):avIni(Math.max(0,(S.P||S.names).findIndex(n=>cupKey(n)===cupKey(p.n))),'',sz);
}
/* old = Reihenfolge vor dem letzten Spiel: Die Zeilen rutschen von dort auf ihren neuen Platz. Feste Zahlen statt var() in @keyframes (Safari). */
const CUPH=54;
function cupRows(l,old){
  let css='';const id=Date.now()%1e6,last=CUP.k-1;
  const h=l.map((p,i)=>{
    const o=old?old.indexOf(p.n):-1,mv=o<0?0:o-i,r=cupRank(l,p),g=p.g[last],weg=!cupHere(p)&&CUPV==='table';let st='';
    if(mv){css+=`@keyframes cup${id}x${i}{0%,35%{transform:translateY(${mv*CUPH}px)}100%{transform:none}}`;st=` style="animation:cup${id}x${i} 1.5s cubic-bezier(.3,.9,.3,1) both"`}
    return `<div class="cupz${r===1&&cupSum(p)?' top':''}${weg?' weg':''}"${st}><span class="cupn">${CUP.k?r+'.':'–'}</span>${cupAv(p,38)}<div class="cupg"><b>${esc(p.n)}</b><small>${weg?'macht Pause':p.w?p.w+(p.w===1?' Sieg':' Siege'):'noch kein Sieg'}</small></div>${mv?`<span class="cupm ${mv>0?'up':'dn'}">${mv>0?'▲':'▼'}${Math.abs(mv)}</span>`:''}${last>=0&&g!=null?`<span class="cupp">+${g}</span>`:''}<strong>${cupSum(p)}</strong></div>`}).join('');
  return `<div class="card cupt">${css?`<style>${css}</style>`:''}<div class="cupk"><span>Platz</span><span>Punkte</span></div>${h}</div>`;
}
function cupMatrix(l){
  const ids=CUP.ids.slice(0,CUP.k);if(!ids.length)return '';
  return `<div class="card cupx"><h2>Punkte je Spiel</h2><table><thead><tr><th></th>${ids.map((id,i)=>`<th>${gico(id,26)}${CUP.fin&&i===CUP.ids.length-1?'<i>×2</i>':''}</th>`).join('')}</tr></thead><tbody>${l.map(p=>`<tr><td>${esc(p.n)}</td>${ids.map((_,i)=>{const v=p.g[i],mx=Math.max(...CUP.pl.map(q=>q.g[i]||0));return `<td${v!=null&&v===mx?' class="b"':''}>${v==null?'–':v}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function cupTable(){
  if(!cupOn()){home();return}
  if(CUP.k>=CUP.ids.length){cupEnd();return}
  setLive(false);stopAll();CUR=null;S.P=null;G={};CUPV='table';TH=['var(--red2)','var(--red)'];cupPlayers();
  let id=CUP.ids[CUP.k];
  if(!cupCan(id)){   // Spielerzahl hat sich geändert: passendes Spiel nehmen
    const l=cupAll(),n=l.filter(x=>!CUP.ids.includes(x));id=l.length?pick(n.length?n:l):null;
    if(id){toast(GAMES[CUP.ids[CUP.k]].name+' passt nicht zu '+S.names.length+' Spielern, dafür kommt '+GAMES[id].name);CUP.ids[CUP.k]=id}
  }
  cupSave();
  const l=cupSort(CUP.pl),old=CUPOLD,k=CUP.k,n=CUP.ids.length,fin=k===n-1;CUPOLD=null;
  const next=id?`<div class="cupw" style="${gbg(id)}">${gico(id,104)}<div><small>${fin?'Finale':`Spiel ${k+1} von ${n}`}${fin&&CUP.fin?' · zählt doppelt':''}</small><h2>${GAMES[id].name}</h2><p>${GAMES[id].tag}</p></div></div>
  <button class="go cupb" onclick="cupPlay()">Los geht's</button>
  <div class="card grule" style="padding:14px 18px"><details><summary>Regeln</summary>${GAMES[id].rules}</details></div>
  <div class="row honly"><button class="sec sg" onclick="cupSwap()">Anderes Spiel</button><button class="sec sg" onclick="cupSkip()">Überspringen</button></div>`
  :`<div class="card"><p style="margin:0">Für das nächste Spiel braucht ihr mindestens 2 Spieler. Der Stand bleibt gespeichert.</p></div>`;
  scr(`${topb('home()','Turnier')}<div class="two top"><div>${k?cupRows(l,old):next}</div><div>${k?next+cupMatrix(l):cupRows(l)}<button class="sec honly" onclick="cupAsk()">Turnier beenden</button></div></div>`);
}
function cupPlay(){
  const id=CUP&&CUP.ids[CUP.k];if(!id||!cupCan(id)){cupTable();return}
  CUPGO=true;try{startSession(id)}finally{CUPGO=false}
}
function cupSwap(){
  const l=cupAll().filter(id=>!CUP.ids.includes(id)),m=l.length?l:cupAll().filter(id=>id!==CUP.ids[CUP.k]);
  if(!m.length){toast('Kein anderes Spiel passt zu eurer Spielerzahl');return}
  CUP.ids[CUP.k]=pick(m);cupTable();
}
function cupSkip(){
  if(CUP.ids.length-CUP.k<2){cupAsk();return}   // das letzte Spiel auslassen heißt: Turnier beenden
  CUP.ids.splice(CUP.k,1);cupTable();
}
/* Aus finish(): Platzierung in Punkte umrechnen. vals gehört zu G.ents, bei Duellen steht der Spieler in G.pi. */
function cupScore(vals,asc){
  if(!CUP||G.cupd)return;G.cupd=true;
  const k=CUP.k,n=vals.length,x2=CUP.fin&&k===CUP.ids.length-1?2:1;
  CUPOLD=k?cupSort(CUP.pl).map(p=>p.n):null;
  vals.forEach((v,i)=>{
    const r=1+vals.filter(w=>asc?w<v:w>v).length,p=CUP.pl.find(q=>cupKey(q.n)===cupKey(S.P[G.pi?G.pi[i]:i]));if(!p)return;
    while(p.g.length<k)p.g.push(null);
    p.g[k]=(n-r+1+(r===1?1:0))*x2;if(r===1)p.w++;
  });
  CUP.k++;cupSave();
}

/* ---------- Ende ---------- */
function cupAsk(){
  if(document.getElementById('cupq'))return;
  const d=document.createElement('div');d.className='pk';d.id='cupq';d.style.zIndex=70;
  d.innerHTML=`<div><h2>Turnier beenden?</h2><p style="margin-top:-4px">${CUP.k?'Dann zählt der jetzige Stand, und es folgt die Siegerehrung.':'Es wurde noch nichts gespielt, das Turnier wird verworfen.'}</p><button class="sec" onclick="cupNo()">Weiter spielen</button><button onclick="cupYes()">Turnier beenden</button></div>`;
  d.addEventListener('click',e=>{if(e.target===d)cupNo()});
  document.body.appendChild(d);setTimeout(()=>{const b=d.querySelector('button.sec');if(b)b.focus()},30);
}
function cupNo(){const d=document.getElementById('cupq');if(d)d.remove()}
function cupYes(){cupNo();if(!CUP||!CUP.k){cupClear();home();return}CUP.ids=CUP.ids.slice(0,CUP.k);CUP.fin=false;   // das Doppelspiel kam nicht mehr dran
  cupSave();cupEnd()}
function cupEnd(){
  if(!CUP){home();return}
  setLive(false);stopAll();CUR=null;CUPV='end';TH=['var(--red2)','var(--red)'];
  const l=cupSort(CUP.pl),top=l.filter(p=>cupSame(p,l[0])),old=CUPOLD;CUPOLD=null;
  S.P=l.map(p=>p.n);G={id:'cup',team:false,pts:l.map(cupSum),ents:l.map(p=>({name:p.n,sub:'',av:sz=>cupAv(p,sz)}))};   // für podiumHTML
  const n=Math.min(3,l.length),d=podTimes(n)[0]+.3;   // Sieger und Tabelle erst nennen, wenn Platz 1 aufgedeckt ist
  scr(`${logo('Turnier beendet',1)}<div class="two top"><div><div class="card win buehne">${podiumHTML(l.map((_,i)=>i),G.pts,' P')}<div class="late" style="--d:${d}s"><div class="sm">${top.length>1?'Turniersieger, punktgleich':'Turniersieger'}</div><div class="big">${top.map(p=>esc(p.n)).join(' und ')}</div></div></div></div>
  <div><div class="late" style="--d:${d+.3}s">${cupRows(l,old)}${cupMatrix(l)}</div><div class="fin"><button onclick="cupAgain()">Neues Turnier</button><button class="sec" onclick="cupClear();home()">Alle Spiele</button></div></div></div>`);
  podRun(n,()=>{confetti(180,GOLD);setTimeout(()=>confetti(140,GOLD),800);sfx.win();vib([50,50,50,50,200])});
}
function cupAgain(){cupClear();S.P=null;cupOpen()}
/* Raum: Jemand kommt oder geht, während ein Turnier-Bildschirm offen ist */
function cupRe(){if(CUPV==='setup')keepScroll(cupSetup);else if(CUPV==='table')keepScroll(cupTable)}
const cupRow=()=>{const on=cupOn();return `<div class="cupr${on?' on':''}" onclick="cupOpen()">${gico('pokal',38)}<div><b>${on?'Turnier fortsetzen':'Turnier'}</b><small>${on?(CUP.k<CUP.ids.length?`Spiel ${CUP.k+1} von ${CUP.ids.length}`:'Siegerehrung'):'Mehrere Spiele, eine Tabelle'}</small></div><em>›</em></div>`};
