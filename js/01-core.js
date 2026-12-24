/* ================= Core ================= */
const $=id=>document.getElementById(id);
const app=$('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d)=>n.toLocaleString('de-DE',{minimumFractionDigits:d||0,maximumFractionDigits:d==null?3:d});
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const pad=n=>String(n).padStart(2,'0');
const dec=n=>{const s=String(n);return s.includes('.')?s.split('.')[1].length:0};

let C={days:15,fx:true,vib:true,sound:true,theme:'feuer',drink:true,sips:true,fam:false};
let S={names:['Spieler 1','Spieler 2','Spieler 3'],mode:'solo',nt:2,P:null,tm:null,tmKey:''};
let G={},CUR=null,HF=null,TH=['var(--red2)','var(--red)'];
const NET={on:false,host:false,client:false,code:'',m:[],inGame:false,scr:null,peer:null,conn:null,perm:true,idx:-1,localNames:null,syn:false};
try{const c=JSON.parse(localStorage.getItem('pb_cfg')||'null');if(c){Object.assign(C,c.C||{});if(c.names&&c.names.length>=1)S.names=c.names}}catch(e){}
function saveCfg(){try{localStorage.setItem('pb_cfg',JSON.stringify({C,names:(NET.on&&NET.localNames)?NET.localNames:S.names}))}catch(e){}}
function applyTheme(){document.body.dataset.theme=C.theme;document.body.classList.toggle('calm',!C.fx)}

/* ---------- Verlauf: Wiederholungssperre ---------- */
const HC={};
const HNS=['q','w','l','s','b','c','m','t','h','n','g'];
const hGet=ns=>{if(!HC[ns]){try{HC[ns]=JSON.parse(localStorage.getItem('pb_h_'+ns)||'{}')}catch(e){HC[ns]={}}}return HC[ns]};
const lim=()=>C.days*864e5;
/* Verlauf der anderen Geräte im Raum (HX, nur im Speicher): Stunde je Kurzschlüssel. So kennt der Gastgeber auch, was die anderen schon hatten. */
const HX={};let HNEW=[];   // HNEW: gerade Gespieltes, geht nach dem Spiel an die Mitspieler (seenFlush)
const hKey=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(36)};
const KH={};   // Verlauf aus dem Account (js/65-konto.js), gleiche Form wie HX: was auf den eigenen anderen Geräten schon dran war
const lastSeen=(ns,key)=>{const k=hKey(key);return Math.max(hGet(ns)[key]||0,((HX[ns]||{})[k]||0)*36e5,((KH[ns]||{})[k]||0)*36e5)};
const known=(ns,key)=>lim()>0&&lastSeen(ns,key)>0;
function recent(ns,key){const t=lastSeen(ns,key);return t>0&&lim()>0&&Date.now()-t<lim()}
function hPack(){   // eigener Verlauf fürs Mitschicken beim Beitritt: die neuesten 1500 Einträge
  const a=[];HNS.forEach(ns=>{const h=hGet(ns),x={...KH[ns]};for(const k in h){const q=hKey(k);x[q]=Math.max(x[q]||0,Math.floor(h[k]/36e5))}for(const q in x)a.push([ns,q,x[q]])});
  const o={};a.sort((x,y)=>y[2]-x[2]||(x[0]+x[1]<y[0]+y[1]?-1:1)).slice(0,1500).forEach(([ns,k,t])=>{(o[ns]=o[ns]||{})[k]=t});return o;
}
function hTake(o,ziel=HX){   // Verlauf eines Mitspielers übernehmen (fremde Daten: nur bekannte Listen, kurze Schlüssel, ganze Stunden)
  if(!o||typeof o!=='object')return;const now=Math.floor(Date.now()/36e5);let n=0;
  HNS.forEach(ns=>{
    const h=o[ns];if(!h||typeof h!=='object')return;const x=ziel[ns]=ziel[ns]||Object.create(null);
    for(const k in h){if(++n>1500)return;const t=h[k];if(/^[0-9a-z]{1,7}$/.test(k)&&Number.isInteger(t)&&t>0&&t<=now+1)x[k]=Math.max(x[k]||0,Math.min(t,now))}
  });
}
function mark(ns,key){
  if(NET.host&&HNEW.length<400)HNEW.push([ns,key]);
  const h=hGet(ns);h[key]=Date.now();const ks=Object.keys(h);
  if(ks.length>4000)ks.sort((a,b)=>h[a]-h[b]).slice(0,800).forEach(k=>delete h[k]);
  try{localStorage.setItem('pb_h_'+ns,JSON.stringify(h))}catch(e){}
}
// Erst alles, was noch nie dran war, dann was länger als die Sperre her ist (jeweils gemischt), zuletzt das am längsten Zurückliegende.
function ordered(list,key,ns){
  const fresh=[],again=[],old=[];
  list.forEach(x=>{const k=key(x);if(!known(ns,k))fresh.push(x);else if(!recent(ns,k))again.push(x);else old.push([lastSeen(ns,k),x])});
  old.sort((a,b)=>a[0]-b[0]);
  return shuffle(fresh).concat(shuffle(again),old.map(o=>o[1]));
}
function clearHist(){kClear();HNS.forEach(ns=>{HC[ns]={};delete HX[ns];delete KH[ns];try{localStorage.removeItem('pb_h_'+ns)}catch(e){}})}
function blocked(){return HNS.reduce((n,ns)=>n+Object.keys(hGet(ns)).filter(k=>recent(ns,k)).length,0)}

/* ---------- Haptik, Ton ---------- */
function vib(p){if(!C.vib)return;try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
let AC=null;
function ac(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume().catch(()=>{});return AC}catch(e){return null}}
/* Browser erlauben Ton erst nach einem Tipp: gleich beim ersten freischalten, sonst bleiben die Geräte der Mitspieler stumm (dort kommen die Töne vom Gastgeber, nicht aus einem Tipp).
   Auf dem iPhone kann der Ton auch später wieder angehalten werden (Anruf, andere App), darum bei jedem Tipp prüfen. */
['pointerup','touchend','keydown'].forEach(t=>addEventListener(t,()=>{if(C.sound&&(!AC||AC.state!=='running'))ac()},{capture:true,passive:true}));
function tone(f,d,type,vol,when){const a=ac();if(!a||!C.sound)return;try{const t=a.currentTime+(when||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d)}catch(e){}}
function noise(d,vol){const a=ac();if(!a||!C.sound)return;try{const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=vol||.4;s.connect(g);g.connect(a.destination);s.start()}catch(e){}}
const sfx={
  tick:()=>tone(900,.05,'square',.05),
  ok:()=>{tone(660,.1,'triangle',.15);tone(990,.15,'triangle',.15,.09)},
  bad:()=>tone(150,.3,'sawtooth',.14),
  go:()=>tone(1200,.2,'sine',.2),
  win:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.28,'triangle',.15,i*.11)),
  boom:()=>{noise(.9,.5);tone(70,.7,'sawtooth',.25)},
  pop:()=>tone(520,.08,'triangle',.12)
};

/* ---------- Effekte ---------- */
const cv=$('fx'),cx=cv.getContext('2d');let parts=[],raf=0;
function sizeCv(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio}
sizeCv();addEventListener('resize',sizeCv);
const GOLD=['#f0b63f','#fbe3a6','#e0574f','#58c39a','#8a76c4','#f7f2ea'];
function confetti(n,colors){
  if(!C.fx)return;
  const W=cv.width,H=cv.height;
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2,sp=(6+Math.random()*12)*devicePixelRatio;
    parts.push({x:W/2,y:H*.4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-8*devicePixelRatio,w:(6+Math.random()*7)*devicePixelRatio,h:(8+Math.random()*10)*devicePixelRatio,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:colors[i%colors.length],life:1});
  }
  if(!raf)loop();
}
function loop(){
  cx.clearRect(0,0,cv.width,cv.height);
  parts=parts.filter(p=>p.life>0);
  parts.forEach(p=>{p.vy+=.35*devicePixelRatio;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.life-=.007;
    cx.save();cx.globalAlpha=Math.max(p.life,0);cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);cx.restore()});
  raf=parts.length?requestAnimationFrame(loop):0;
  if(!raf)cx.clearRect(0,0,cv.width,cv.height);
}
function flash(color){
  vib([60,40,120]);if(!C.fx)return;
  const f=document.createElement('div');f.className='flash';if(color)f.style.background=color;document.body.appendChild(f);setTimeout(()=>f.remove(),900);
  document.body.classList.add('quake');setTimeout(()=>document.body.classList.remove('quake'),520);
}
function countUp(el,to,d,ms){
  if(!el)return;const t0=performance.now();
  (function f(t){const k=Math.min((t-t0)/ms,1),e=1-Math.pow(1-k,4);el.textContent=fmt(to*e,d);if(k<1&&document.body.contains(el))requestAnimationFrame(f);else el.textContent=fmt(to,d)})(t0);
}
/* Strich-Symbole für Knöpfe und Hinweise (statt Emojis, die neben den 3D-Gegenständen fremd wirken); nur in HTML verwenden, nicht in toast()/textContent */
const IC={tv:'<rect x="3.5" y="5" width="17" height="11.5" rx="2.5"/><path d="M9 20h6"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',no:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',home:'<path d="M4 11.5L12 5l8 6.5M6.5 10v9h11v-9"/>',
  pen:'<path d="M5 19l1-4L16 5l3 3L9 18z"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',door:'<path d="M13 5H6v14h7M10 12h10M17 9l3 3-3 3"/>',sync:'<path d="M19 12a7 7 0 1 1-2-4.9M19 4v4h-4"/>',
  wifi:'<path d="M4 10a12 12 0 0 1 16 0M7 13.5a7.5 7.5 0 0 1 10 0M10 17a3 3 0 0 1 4 0"/>',flag:'<path d="M6 20V5M6 5h11l-2.5 3.5L17 12H6"/>',dice:'<rect x="5" y="5" width="14" height="14" rx="3.5"/><path d="M9 9h.01M15 15h.01M12 12h.01"/>',copy:'<rect x="9" y="9" width="10" height="10" rx="2"/><path d="M15 9V5H5v10h4"/>',
  hand:'<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M12 8v5M12 16h.01"/>',eye:'<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.5"/>',drink:'<path d="M7 4h10l-1.5 16h-7zM7.7 11h8.6"/>',bulb:'<path d="M9 17h6M10 20h4M9 17c0-2-3-3.5-3-7a6 6 0 0 1 12 0c0 3.5-3 5-3 7"/>',
  help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.5 10a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5M12 16.5h.01"/>',warn:'<path d="M12 4.5l8.5 15h-17zM12 10v4M12 16.7h.01"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',bot:'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4.5M9.5 13h.01M14.5 13h.01M10 16.2h4"/>',
  boom:'<path d="M12 3l2 5 5-2-2 5 4 2-5 1.5 1 5-4.5-3L8 20l.5-5L3 13l5-2-2-5 5 2z"/>',user:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>'};
const ic=n=>`<svg class="ic ic-${n}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const oe=s=>s.replace(/\s*\p{Extended_Pictographic}[\s\S]*$/u,'');   // Kategorienamen ohne das Emoji am Ende (es bleibt Teil des gespeicherten Schlüssels)
function toast(m){document.querySelectorAll('.toast').forEach(x=>x.remove());const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2200)}
/* Lange Wörter kleiner schreiben, statt sie mitten im Wort umzubrechen (Rettungshubschrauber auf schmalen Handys); halb = nur die halbe Breite ist frei */
const wf=(t,halb)=>{const n=Math.max(...String(t).split(/[\s-]+/).map(w=>w.length));return n<10?'':` style="--wf:calc((${halb?'50vw - 42px':'100vw - 64px'})/${(n*.62).toFixed(1)})"`};
function stopAll(){tmrHide();if(NET.tmA)tmAll();['iv','iv2'].forEach(k=>{if(G&&G[k]){clearInterval(G[k]);clearTimeout(G[k]);G[k]=0}})}

/* ---------- Menü während eines Spiels: weiterspielen, Regeln, Ton, beenden (auf Mitspieler-Geräten „Raum verlassen“) ---------- */
let LIVE=false;
function setLive(v){if(!v&&HNEW.length)seenFlush();LIVE=!!v;document.body.classList.toggle('live',LIVE||NET.client);wake()}
let HMT=0;
function hmAsk(){
  if(document.getElementById('hmc'))return;
  const d=document.createElement('div');d.className='pk';d.id='hmc';d.style.zIndex=70;
  const id=NET.client?NET.gid:G.id,g=typeof id==='string'&&Object.prototype.hasOwnProperty.call(GAMES,id)?GAMES[id]:null;
  d.innerHTML=`<div><h2>${g?g.name:'Menü'}</h2><button class="hmw" onclick="hmNo()">Weiter spielen</button>
  <button class="sec" id="hmt" onclick="hmTon()">${hmTonTxt()}</button>
  ${g?`<details class="hmr"><summary>Regeln nachlesen</summary><div>${g.rules}</div></details>`:''}
  <p class="sm hmx">${NET.client?'Du verlässt den Raum, die anderen spielen weiter:':(G.cup?'Dieses Spiel wird abgebrochen und zählt nicht, das Turnier geht weiter:':'Das laufende Spiel wird beendet'+(NET.host?', für alle Mitspieler':'')+':')}</p><button class="sec hme2" onclick="hmGo()">${NET.client?'Raum verlassen':(G.cup?'Zurück zur Turniertabelle':'Beenden und ins Hauptmenü')}</button></div>`;
  d.addEventListener('click',e=>{if(e.target===d)hmNo()});
  document.body.appendChild(d);
  setTimeout(()=>{const b=d.querySelector('.hmw');if(b)b.focus()},30);   // Standard: Weiter spielen (Enter beendet nichts aus Versehen)
  // Auf einem einzelnen Gerät stehen die Uhren still, solange das Menü offen ist (im Raum spielen die anderen weiter)
  if(!NET.on){let t=Date.now();clearInterval(HMT);HMT=setInterval(()=>{const n=Date.now(),x=n-t;t=n;if(TM)TM.end+=x;if(G&&G.end)G.end+=x},40)}
}
const hmTonTxt=()=>'Ton auf diesem Handy: <b>'+(C.sound?'an':'aus')+'</b>';
function hmTon(){C.sound=!C.sound;saveCfg();const b=$('hmt');if(b)b.innerHTML=hmTonTxt();if(C.sound)sfx.ok()}
function hmNo(){clearInterval(HMT);const d=document.getElementById('hmc');if(d)d.remove()}
function hmGo(){hmNo();if(NET.client)netLeave();else{const c=G.cup;stopAll();G={};c?cupTable():home()}}   // G leeren: Verzögertes aus dem Spiel (Rad, Computerzug) prüft G===g und verfällt

/* ---------- Timer-Anzeige (oben mittig, auch auf den Handys der Mitspieler) ---------- */
let TM=null;
function tmrHide(){if(TM){clearInterval(TM.iv);TM=null}const e=document.getElementById('tmr');if(e){e.style.display='none';e.classList.remove('hot')}}
function tmrShow(ms,onEnd){tmrHide();TM={end:Date.now()+Math.max(0,ms),onEnd:onEnd||null,fired:false,last:-1};TM.iv=setInterval(tmrTick,200);tmrTick()}
function tmrTick(){
  if(!TM)return;
  const left=Math.max(0,TM.end-Date.now()),sec=Math.ceil(left/1000),e=document.getElementById('tmr');
  e.style.display='block';e.textContent=sec+' s';e.classList.toggle('hot',left<=5000);
  if(left>0&&left<=5000&&sec!==TM.last){TM.last=sec;if(C.vib)try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}tone(900,.05,'square',.05)}
  if(left<=0&&!TM.fired){TM.fired=true;const f=TM.onEnd;if(f)f()}
}

/* ---------- Statistik (pro Gerät, localStorage pb_stats; nach Spielername) ---------- */
function stGet(){try{return JSON.parse(localStorage.getItem('pb_stats')||'{}')||{}}catch(e){return {}}}
function stPut(o){try{localStorage.setItem('pb_stats',JSON.stringify(o))}catch(e){}}
function statRecord(name,gid,r){
  name=String(name||'').trim().slice(0,16);if(!name||!GAMES[gid]||/^Spieler \d+$/i.test(name))return;   // Standardnamen werden nicht gezählt
  const all=stGet(),k='n:'+name.toLowerCase(),P=(all[k]=all[k]||{n:name,g:{}});P.n=name;
  const g=(P.g[gid]=P.g[gid]||{n:0,w:0,p:0,s:{},m:{}});
  g.n++;g.w+=r.w?1:0;g.p+=Number(r.p)||0;g.t=Date.now();
  const x=r.x||{},ok=q=>/^[a-z]{1,10}$/.test(q);
  if(x.s&&typeof x.s==='object')for(const q in x.s)if(ok(q)&&isFinite(+x.s[q]))g.s[q]=(g.s[q]||0)+(+x.s[q]);
  if(x.m&&typeof x.m==='object')for(const q in x.m)if(ok(q)&&isFinite(+x.m[q]))g.m[q]=g.m[q]==null?+x.m[q]:Math.min(g.m[q],+x.m[q]);
  stPut(all);
}

