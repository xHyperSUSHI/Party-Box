/* ================= Neue Version in offenen Tabs =================
   Ein offener Tab merkt sonst nie, dass es eine neue Version gibt. Geprüft wird alle 10 Minuten, beim Zurückkehren in den Tab und nach jedem Spiel.
   Ohne Raum lädt sich die Seite selbst neu, aber nur beim Wechsel auf Einstieg oder Spieleübersicht bzw. wenn man nach einer Pause dorthin zurückkommt.
   Im Raum und im Turnier erscheint nur ein Hinweis. Nie mitten in einer Runde. pb_nv verhindert, dass dieselbe Version zweimal geladen wird. */
let NEUV='',NEUT=Date.now(),NEUX='',NEUE=Date.now(),NEUH=0;
const NEU_MIN=60e3;
const neuSpielt=()=>LIVE||(NET.client&&!!NET.gid)||!!PAR;                       // läuft gerade eine Runde?
const neuMenue=()=>!!document.querySelector('#app .start,#app .hgrid')&&!document.querySelector('.pk');   // Einstieg oder Spieleübersicht
const neuAllein=()=>!NET.on&&!NET.client&&!cupOn()&&!TVM;
async function neuCheck(sofort){
  if(TVM||document.hidden||Date.now()-NEUT<NEU_MIN)return;
  NEUT=Date.now();
  try{
    const m=(await (await fetch(location.pathname+'?c='+Date.now(),{cache:'no-store'})).text()).match(/const APP_VERSION='([^']+)'/);
    if(!m||m[1]===APP_VERSION||m[1]===sessionStorage.getItem('pb_nv'))return;
    NEUV=m[1];
    if(sofort&&NEUE<sofort&&neuAllein()&&!neuSpielt()&&neuMenue())neuLos();else neuZeig();
  }catch(e){}   // offline: später nochmal
}
function neuLos(){   // neu laden und danach wieder auf demselben Menü landen
  if(!NEUV||neuSpielt())return;
  saveCfg();
  try{sessionStorage.setItem('pb_nv',NEUV);sessionStorage.setItem('pb_wo',document.querySelector('#app .hgrid')?'home':'')}catch(e){return}
  location.replace(location.pathname+'?u='+Date.now()+(NET.client?location.hash:''));
}
function neuWo(){try{const w=sessionStorage.getItem('pb_wo');sessionStorage.removeItem('pb_wo');return w}catch(e){return ''}}
function neuZeig(){
  let d=$('neu');const an=!!NEUV&&NEUX!==NEUV&&!TVM&&!neuSpielt();
  if(!d&&an){d=document.createElement('div');d.id='neu';d.innerHTML='<span>Neue Version ist da</span><button onclick="neuLos()">Aktualisieren</button><button onclick="NEUX=NEUV;neuZeig()">Später</button>';document.body.appendChild(d)}
  if(d)d.classList.toggle('an',an);
}
for(const n of ['home','startScreen']){const f=window[n];window[n]=function(){const r=f.apply(this,arguments);if(NEUV&&neuAllein()&&!neuSpielt()&&neuMenue())neuLos();return r}}
{const f=setLive;setLive=function(v){const vor=LIVE;f(v);if(vor&&!v)neuCheck();if(NEUV)neuZeig()}}
for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{NEUE=Date.now()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)NEUH=Date.now();else neuCheck(Date.now())});
setInterval(()=>neuCheck(),10*60e3);
setInterval(()=>{if(NEUV)neuZeig()},1500);
