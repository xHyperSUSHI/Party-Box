/* Fragezeichen: Info ein-/ausblenden (rein lokal auf dem jeweiligen Gerät) */
document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-tg="qi"]');if(!t)return;
  const c=t.closest('.card'),i=c&&c.querySelector('.qinfo');if(!i)return;
  i.hidden=!i.hidden;t.classList.toggle('on',!i.hidden);
});

/* Der Spion im Raum: Jedes Gerät merkt sich seine eigene Karte (nur im Speicher) und kann sie nochmal zeigen. Es wird nichts verschickt. */
const KARTE={};
function karteMerken(root){root.querySelectorAll('[data-p] [data-keep]').forEach(e=>{KARTE[e.closest('[data-p]').getAttribute('data-p')]=e.outerHTML})}
function karteZu(){const d=$('krt');if(d)d.remove()}
document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-tg="karte"]');if(!t||$('krt'))return;
  const h=KARTE[NET.client?NET.idx:0],d=document.createElement('div');d.className='pk';d.id='krt';d.style.zIndex=69;
  d.innerHTML=`<div>${h||'<p>Deine Karte ist nach dem Neuladen nicht mehr da. In der nächsten Runde bekommst du eine neue.</p>'}<button class="ok">Verdecken</button></div>`;
  d.addEventListener('click',x=>{if(x.target===d||x.target.closest('button'))karteZu()});
  document.body.appendChild(d);
});

/* Schieberegler auf dem eigenen Handy (Wellenlänge): Tippen und Ziehen an jeder Stelle, auch auf dem iPhone, wo sonst nur der Knopf selbst greift */
let WRG=null;
const wrgSet=x=>{const r=WRG.getBoundingClientRect();if(!r.width)return;WRG.value=Math.max(0,Math.min(100,(x-r.left)/r.width*100));WRG.dispatchEvent(new Event('input',{bubbles:true}))};
document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('input.wrg');if(!t)return;WRG=t;try{t.setPointerCapture(e.pointerId)}catch(_){}wrgSet(e.clientX);e.preventDefault()});
document.addEventListener('pointermove',e=>{if(WRG)wrgSet(e.clientX)});
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,()=>{WRG=null}));

/* Zahlenfeld (npad): Tasten schreiben rein lokal ins Eingabefeld der Karte, das Handy zeigt dafür keine eigene Tastatur (inputmode=none) */
const npad=()=>`<div class="np">${['1','2','3','4','5','6','7','8','9',',','0','del'].map(k=>`<button type="button" class="kx npk" data-np="${k}"${k==='del'?' aria-label="Löschen"':''}>${k==='del'?'⌫':k}</button>`).join('')}</div>`;
function npType(v,k){
  let neg=v.startsWith('-'),s=v.replace(/[^\d,]/g,'');
  if(k==='neg')neg=!neg;
  else if(k==='del')s=s.slice(0,-1);
  else if(k===','){if(!s.includes(','))s=(s||'0')+','}
  else if(s.replace(',','').length<15)s=(s==='0'?'':s)+k;
  const [g,d]=s.split(',');
  return (neg?'-':'')+g.replace(/\B(?=(\d{3})+$)/g,'.')+(d==null?'':','+d);
}
document.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('[data-np]'))e.preventDefault()});   // Eingabefeld behält den Fokus
document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-np]');if(!t)return;
  const c=t.closest('.card'),i=c&&c.querySelector('input.num');if(!i)return;
  i.value=npType(i.value,t.getAttribute('data-np'));vib(8);i.dispatchEvent(new Event('input',{bubbles:true}));
});

/* Eigene Screens (parallele Eingaben): Buttons mit data-sub, Felder mit data-f, Container mit data-p (Spielerindex) */
function subGo(t){
  const box=t.closest('[data-p]');if(!box)return;
  const f={};box.querySelectorAll('[data-f]').forEach(e=>{f[e.getAttribute('data-f')]=String(e.value).slice(0,200)});
  const d={p:+box.getAttribute('data-p'),k:t.getAttribute('data-sub'),v:t.getAttribute('data-v'),f};
  if(NET.host){if(hwEl.contains(t))parSub(0,d)}
  else if(NET.client&&app.contains(t))sendC(Object.assign({ty:'sub'},d));
}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-sub]');if(t)subGo(t)});
let DRT=null;
function draftSend(){   // Mitspieler-Gerät: aktuellen Stand der Eingabefelder an den Host melden
  if(!NET.client)return;
  const box=app.querySelector('[data-p]');if(!box)return;
  const fs=[...box.querySelectorAll('input[data-f]')];if(!fs.length)return;
  const f={};fs.forEach(e=>{f[e.getAttribute('data-f')]=String(e.value).slice(0,200)});
  const b=box.querySelector('[data-sub]'),k=fs[fs.length-1].getAttribute('data-enter')||(b?b.getAttribute('data-sub'):null);
  if(k==null)return;
  sendC({ty:'draft',p:+box.getAttribute('data-p'),k,f});
}
document.addEventListener('input',e=>{
  if(!NET.client||!e.target||!e.target.closest||!e.target.closest('[data-p]')||!e.target.hasAttribute('data-f'))return;
  clearTimeout(DRT);DRT=setTimeout(draftSend,350);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(DRT);draftSend()}});
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;const t=e.target;
  if(!t||!t.getAttribute||!t.getAttribute('data-enter'))return;
  const box=t.closest('[data-p]'),b=box&&box.querySelector('[data-sub="'+t.getAttribute('data-enter')+'"]');
  if(b)subGo(b);
});

