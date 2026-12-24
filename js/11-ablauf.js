/* ================= Rund ums Spielen: Einstellungen merken, geschätzte Dauer ================= */
/* Spieleinstellungen (Runden, Zeiten, Kategorien …) bleiben auf dem Gerät gespeichert, sobald ein Spiel damit gestartet wurde (pb_opt).
   Nicht gemerkt: Trink-Variante (bewusst jedes Mal neu), wer mitspielt (a/b) und die Kategorien von Stadt, Land, Fluss (eigener Speicher pb_slfc). */
const OPTNO=['drink','own','a','b','sel','custom','more','memOpen'];
function optSave(){
  const o={};for(const g in OPT){o[g]={};for(const k in OPT[g])if(!OPTNO.includes(k))o[g][k]=OPT[g][k]}
  try{localStorage.setItem('pb_opt',JSON.stringify(o))}catch(e){}
}
function optLoad(){   // beim Start (js/99-boot.js): nur bekannte Werte gleicher Art übernehmen
  let o=null;try{o=JSON.parse(localStorage.getItem('pb_opt')||'null')}catch(e){}
  if(!o||typeof o!=='object')return;
  for(const g in OPT){const x=o[g];if(!x||typeof x!=='object')continue;
    for(const k in OPT[g])if(!OPTNO.includes(k)&&x[k]!=null&&typeof x[k]===typeof OPT[g][k]&&(typeof x[k]!=='number'||(x[k]>=0&&x[k]<=120)))OPT[g][k]=x[k]}
}
/* Geschätzte Dauer in Sekunden: n = Mitspieler, o = Einstellungen, r = im Raum (alle gleichzeitig). Erfahrungswerte, bewusst grob. */
const DAU={
  arsch:(n,o,r)=>o.rounds*(r?55:n*25+25),bluff:(n,o,r)=>o.rounds*(r?75:n*45+30),hilo:(n,o,r)=>o.rounds*(r?18:n*10+12),most:(n,o,r)=>o.rounds*(r?25:n*12+15),never:(n,o,r)=>o.rounds*(r?20:n*10+12),
  pant:(n,o)=>o.rounds*n*(o.secs+25),taboo:(n,o)=>o.rounds*n*(o.secs+20),wave:(n,o)=>o.rounds*n*60,spy:(n,o,r)=>o.rounds*(o.mins*40+(r?45:n*10+30)),react:(n,o)=>o.rounds*(n*12+10),
  bomb:(n,o)=>o.rounds*(FUSE[o.fuse][0]/2+FUSE[o.fuse][1]/2+20),slf:(n,o,r)=>o.rounds*(o.mode==='digital'?(r?o.dtimer:n*o.dtimer*.7)+60:(o.timer||90)+75),
  c4:(n,o)=>(o.best+1)*75,ttt:(n,o)=>(o.best+1)*20,bs:(n,o)=>(o.size==='klein'?300:600)*(o.best+1)/2,memo:(n,o)=>o.pairs*25,hang:(n,o)=>o.rounds*75,code:(n,o)=>o.rounds*n*150,dots:(n,o)=>o.size*o.size*14,krimi:(n,o)=>[300,480,720,900,1200][KAST.indexOf(KAO[o.ort].stufe)],kings:(n,o)=>o.cards*25};
const DAUPAR=['arsch','bluff','hilo','most','never'];   // im Raum deutlich schneller, weil alle gleichzeitig spielen
function dauMin(id){const f=DAU[id];if(!f)return 0;const m=f(S.names.length,OPT[id],NET.on)/60;return m<10?Math.max(1,Math.round(m)):Math.round(m/5)*5}
function dauHTML(id){
  const m=dauMin(id);if(!m)return '';
  return `<p class="sm gdau">${ic('clock')} <span>Dauert ungefähr ${m} Minute${m===1?'':'n'}.${!NET.on&&m>=20&&DAUPAR.includes(id)?' In einem Raum geht es schneller, weil alle gleichzeitig spielen.':''}</span></p>`;
}
