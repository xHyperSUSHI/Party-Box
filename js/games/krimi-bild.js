/* Karten, Gegenstände und Porträts als flache, saubere Druckgrafik, komplett selbst gezeichnet (SVG, 100 Einheiten je Feld) */
const KAH=(()=>{
/* Farbhelfer: alles leicht abdämpfen, Seitenflächen dunkler */
const hex=f=>m=>'#'+[1,3,5].map((i,k)=>Math.max(0,Math.min(255,Math.round(f(parseInt(m.slice(i,i+2),16),k,m)))).toString(16).padStart(2,'0')).join('');
const RX=/#[0-9a-fA-F]{6}/g,grau=m=>.3*parseInt(m.slice(1,3),16)+.59*parseInt(m.slice(3,5),16)+.11*parseInt(m.slice(5,7),16);
const matt=t=>t.replace(RX,hex((v,k,m)=>(v*.88+grau(m)*.12)*.95+[13,9,7][k])),dunkel=t=>t.replace(RX,hex(v=>v*.58)),schwarz=t=>t.replace(RX,'#1a1022');
/* Möbel mit Höhe h: weicher Schatten, Vorderkante, Oberseite */
const hoch=(t,h)=>`<g opacity=".13" transform="translate(5 ${h+7})">${schwarz(t)}</g><g opacity=".16" transform="translate(3 ${h+3})">${schwarz(t)}</g>${h?`<g transform="translate(0 ${h})">${dunkel(matt(t))}</g><g transform="translate(0 ${h/2})">${dunkel(matt(t))}</g>`:''}${matt(t)}`;
const r=(x,y,w,h,f,q=6,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${o}/>`;
const ci=(x,y,q,f,o='')=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${o}/>`;
const pa=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`;
/* Karte eines Schauplatzes: gezeichnetes Bild (siehe werkzeug/druck.py) plus Raumschilder; scene = aufgelöster Tatort */
function schilder(K,scene){
  const {N,ort}=K,G=N*100,z=N/6;
  const schild=k=>{const [n,,c,o]=ort.raum[k],w=n.length*10.2+14,rot=k===scene;   // der Tatort bekommt in der Auflösung ein rotes Schild
    return `<g transform="translate(${c%N*100+12} ${(c/N|0)*100+(o?20:92-25*z)}) scale(${z})"><rect width="${w}" height="25" rx="6" fill="${rot?'#a8323c':'#e3c27c'}"/><text x="${w/2}" y="18.5" text-anchor="middle" font-size="17.5" font-weight="700" fill="${rot?'#fff':'#241829'}">${n}</text></g>`};
  return `<svg class="kas" viewBox="-9 -9 ${G+18} ${G+18}" aria-hidden="true">${Object.keys(ort.raum).map(schild).join('')}</svg>`}
/* Felder, über deren unterem Rand ein Schild liegt: Buchstaben rücken dort nach oben */
const unter=K=>{const s=new Set();for(const k in K.ort.raum){const [n,,c,o]=K.ort.raum[k];if(!o)for(let i=0;i<=(2+(n.length*10.2+14)*K.N/6)/100&&c%K.N+i<K.N;i++)s.add(c+i)}return s};
const PX={6:1236,7:1292,8:1309,9:1331};   // Kantenlänge von karte.webp je Kartengröße
const draw=K=>`<canvas class="kam" width="${PX[K.N]}" height="${PX[K.N]}" data-km="${K.ort.bild.split('/').pop()}" aria-hidden="true"></canvas>`;
/* Die Karte malt jedes Gerät selbst auf canvas.kam, und zwar aus Bildern, die im Speicher bleiben: Safari holte sie sonst bei jedem neuen Bildschirm
   wieder über das Netz, und die Personen standen sekundenlang ohne Karte da. [data-kv=id] lädt eine Karte schon vorher.
   Solange eine Karte fehlt, trägt der body „kawarte“ (steht außerhalb der Spiegelung), dann ist das ganze Brett verdeckt. Hier nie Attribute in #app ändern. */
const BI={};
function hol(id){
  if(BI[id])return BI[id];
  const o=KAO[id],b=BI[id]=new Image();b.onload=mal;b.onerror=()=>setTimeout(()=>{delete BI[id];mal()},2000);b.src=o.bild+'/karte.webp';
  b.leg=Object.keys(o.ding).map(k=>{const i=new Image();i.src=`${o.bild}/${k}.webp`;return i});return b}
function mal(){
  let w=false;
  document.querySelectorAll('canvas.kam').forEach(cv=>{const id=cv.getAttribute('data-km');if(cv.km===id||!KAO[id])return;
    const b=hol(id);if(b.complete&&b.naturalWidth){cv.getContext('2d').drawImage(b,0,0,cv.width,cv.height);cv.km=id}else w=true});
  document.querySelectorAll('[data-kv]').forEach(e=>{const id=e.getAttribute('data-kv');if(KAO[id])hol(id)});
  if(document.body)document.body.classList.toggle('kawarte',w)}
new MutationObserver(mal).observe(document.documentElement,{childList:true,subtree:true});
/* Neun Porträts: flache Flächen, klare Gesichter */
const D='#33213f',ln=(d,w=2.4,c=D)=>pa(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const leib=(c,d='')=>pa('M8 104Q10 82 34 78L66 78Q90 82 92 104Z',c)+d;
const ge=(h,s,br,o={})=>pa('M41 66H59V80Q50 88 41 80Z',s)+pa('M28 40Q28 74 50 76Q72 74 72 40Q72 18 50 18Q28 18 28 40Z',h)+ci(28,47,5,h)+ci(72,47,5,h)+pa('M50 18Q72 18 72 40Q72 74 50 76Q60 60 58 40Z',s,'opacity=".45"')+ci(41,46,2.9,D)+ci(59,46,2.9,D)+ln('M36 38.5Q41 36 45 38.5M55 38.5Q59 36 64 38.5',o.bw||3,br)+ln('M50 48L48 56H52',2,D)+(o.m??ln('M43 64Q50 69 57 64',2.6,o.l||D));
const HD=[
 ()=>leib('#e0523f',pa('M38 78L50 90L62 78L66 84L52 97L50 91L48 97L34 84Z','#f58a72'))+ge('#f6c9a4','#e3a77c','#6e4226')+pa('M27 43Q22 24 34 16Q42 6 58 9Q76 8 75 26Q76 36 72 43Q71 32 64 29Q50 33 38 27Q30 32 27 43Z','#8b5631'),
 ()=>pa('M50 8Q22 8 20 42Q20 70 14 88Q30 94 40 84H60Q70 94 86 88Q80 70 80 42Q78 8 50 8Z','#c4513a')+leib('#7a5cc0',pa('M38 78Q50 92 62 78L59 77H41Z','#f0b63f'))+ge('#fbdcc4','#eab99a','#9c3b28',{l:'#b23a48'})+pa('M27 46Q32 30 47 20Q64 28 73 46Q78 14 50 13Q22 14 27 46Z','#c4513a')+[[35,54],[39,56],[61,56],[65,54]].map(([x,y])=>ci(x,y,1.2,'#d98a62')).join(''),
 ()=>leib('#2f9c90',pa('M34 78Q50 96 66 78L62 74H38Z','#5cc4b8')+ln('M44 88V98M56 88V98',2.4,'#fff'))+ge('#a86a42','#8a5232','#2b2130',{m:''})+pa('M28 48Q27 80 50 81Q73 80 72 48Q68 60 59 59Q50 56 41 59Q32 60 28 48Z','#2b2130')+ln('M44 66Q50 69 56 66',3,'#d98a78')+pa('M27 40Q22 30 28 24Q28 14 38 14Q44 6 52 10Q62 6 66 15Q75 17 73 27Q77 33 73 40Q70 28 60 27Q50 30 40 27Q30 29 27 40Z','#2b2130'),
 ()=>pa('M50 9Q20 9 21 44V72Q30 76 36 70H64Q70 76 79 72V44Q80 9 50 9Z','#33304a')+leib('#fff4e6',ln('M12 92H88M17 85H83',4.5,'#e0523f'))+ge('#f7d3ae','#e5b188','#33304a',{l:'#b23a48'})+pa('M26 42Q22 12 50 12Q78 12 74 42Q62 33 50 34Q38 33 26 42Z','#33304a'),
 ()=>ci(50,9,11,'#e9b23c')+pa('M50 12Q22 10 21 42Q21 62 27 70H73Q79 62 79 42Q78 10 50 12Z','#e9b23c')+leib('#f0a83a',pa('M34 79L50 92L66 79L60 76H40Z','#fff'))+ge('#fbdcc4','#eab99a','#b07c1c',{l:'#b23a48'})+pa('M27 44Q26 14 50 14Q75 14 73 44Q68 30 58 24Q46 36 27 44Z','#e9b23c')+[41,59].map(x=>ci(x,47,7.6,'none','stroke="#3f7cbf" stroke-width="3"')).join('')+ln('M48.4 46H51.6',3,'#3f7cbf'),
 ()=>leib('#3f8a58',pa('M36 78Q50 92 64 78L60 76H40Z','#f0b63f'))+ge('#f3c5a5','#dfa27d','#fff',{m:'',bw:4.5})+pa('M27 47Q18 44 21 34Q19 25 30 24Q26 32 30 40ZM73 47Q82 44 79 34Q81 25 70 24Q74 32 70 40Z','#e8e6ee')+pa('M50 58Q40 55 32 66Q42 70 50 64Q58 70 68 66Q60 55 50 58Z','#fff')+ln('M45 70Q50 72 55 70',2.4)+[41,59].map(x=>ci(x,47,7.6,'none','stroke="#8a5230" stroke-width="3"')).join('')+ln('M48.4 46H51.6',3,'#8a5230'),
 ()=>leib('#c98a2e',pa('M36 78Q50 88 64 78L61 74H39Z','#8a5a1c')+ln('M50 88V104',2.4,'#8a5a1c'))+ge('#f3c5a5','#dfa27d','#b5541f')+pa('M27 44Q24 30 30 24H70Q76 30 73 44Q69 34 66 32H34Q31 34 27 44Z','#b5541f')+pa('M26 29Q26 6 50 6Q74 6 74 29Z','#3f7cbf')+pa('M22 27H78Q84 27 83 32Q70 36 50 35Q30 36 17 32Q16 27 22 27Z','#2f5f96')+ci(50,7,3.5,'#2f5f96')+pa('M40 61Q50 55 60 61Q57 65 50 62Q43 65 40 61Z','#b5541f'),
 ()=>pa('M50 6Q12 4 13 44Q10 62 22 70Q34 76 38 70H62Q66 76 78 70Q90 62 87 44Q88 4 50 6Z','#4a2a26')+[[17,30],[14,46],[17,61],[83,30],[86,46],[83,61],[30,13],[50,8],[70,13]].map(([x,y])=>ci(x,y,9,'#4a2a26')).join('')+leib('#d95f8a',pa('M36 79Q50 95 64 79L60 76H40Z','#f7b8cc'))+ge('#8a5534','#6f4128','#2b1a18',{l:'#c23a4a'})+pa('M27 44Q26 20 50 19Q74 20 73 44Q66 28 50 29Q34 28 27 44Z','#4a2a26')+pa('M25 32Q50 12 75 32L73 25Q50 6 27 25Z','#f0b63f')+ci(27,57,3.5,'#f0b63f')+ci(73,57,3.5,'#f0b63f'),
 ()=>leib('#4a5568',pa('M36 78L50 96L64 78L60 75H40Z','#f4efe6')+pa('M47 86H53L55 104H45Z','#b8433c')+pa('M36 78L46 100L34 88ZM64 78L54 100L66 88Z','#39424f'))+ge('#d9a274','#bd8456','#1f1c28',{bw:4,m:''})+pa('M43 70Q50 67 57 70Q56 77 50 77Q44 77 43 70Z','#1f1c28')+ln('M44 64Q50 68 56 64',2.6)+pa('M27 45Q25 34 28 27Q27 14 42 10Q60 3 74 12Q79 17 74 25Q75 35 73 45Q71 36 68 30Q58 28 52 21Q44 29 33 29Q29 35 27 45Z','#1f1c28')+ln('M44 13Q56 10 66 15M40 17Q50 14 58 17',2,'#4b475c')];
const BG=['#c9a88a','#93a08a','#c9b27e','#9aa5a8','#9d92b2','#bd9896','#8fa6b0','#a9b48a','#b3a7a0'];
const kopf=HD.map((h,i)=>matt(`<svg class="kopf" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="k${i}"><rect x="2" y="2" width="96" height="96" rx="16"/></clipPath></defs><rect x="2" y="2" width="96" height="96" rx="16" fill="${BG[i]}"/><g clip-path="url(#k${i})"><g transform="translate(6 9) scale(.88)">${h()}</g></g><rect x="2" y="2" width="96" height="96" rx="16" fill="none" stroke="#2a1c30" stroke-width="2.5"/></svg>`));
const kreuz=()=>'<svg class="kr" viewBox="0 0 100 100"><path d="M28 28L72 72M72 28L28 72"/></svg>';
const kringel=()=>'<svg class="kl" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg>';
/* Legende: kleines Bild eines Gegenstands */
const bild=(K,k)=>`<img src="${K.ort.bild}/${k}.webp" alt="">`;
return{draw,schilder,unter,kopf,kreuz,kringel,bild}})();
