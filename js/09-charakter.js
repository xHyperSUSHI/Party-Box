/* ================= Profil & Charakter (Stufe 1: nur auf dem Gerät, kein Server) =================
   Charakter = kleines Objekt aus ganzzahligen Indizes in feste Listen (CH_PARTS), z. B. {f:1,h:2,c:0,…}.
   Eigenes Profil: localStorage pb_prof = {v:1,n:Name,av:{…}} · weitere Namen: pb_chars = {"name klein":{…}}.
   Fremde Daten (Online-Paket, localStorage) laufen IMMER durch charOk(): nur bekannte Schlüssel, ganze Zahlen im
   erlaubten Bereich, JSON < 200 Bytes – sonst verworfen. Gezeichnet wird nur mit Farben/Bildern aus den festen Listen. */
const CH_SKIN=['#e3b397','#daa27d','#c69069','#a97650','#825037','#5a3a28','#f0c9b2','#3f281c'];
const CH_HAIR=['#1c1618','#41281a','#6f4527','#a77d4b','#dfba7a','#a8441f','#b3b6bb','#ff5fa2','#7a6bff','#2ec4b6','#efebe2','#c2632c','#2f62d9','#3f9a5a'];
const CH_EYE=['#6e4426','#4c86b4','#4c8c58','#7d8893','#a8762f','#38241a'];
const CH_TOP=['#2f8a57','#f4f2ee','#24242a','#74492d','#2a68ad','#b02638','#e0a838','#7458bd','#dd7b34','#8d959e','#df93ad','#1f958b','#26375f','#8dbfe4','#cbb391','#6f2338','#a5d9c1','#c3a9dd'];
const CH_PANT=['#456690','#2b3a55','#26262b','#c4b08a','#6b7280','#e6e4e0','#4d6148','#7f3a42','#b02638','#df93ad','#8dbfe4','#74492d','#7458bd','#e0a838','#1f958b','#2f8a57'];
const CH_BG=[['#ff7a45','#ff2e4d'],['#8f6cff','#3f7bff'],['#2ec4b6','#167a8a'],['#ffc145','#ff7a45'],['#ff5fa2','#b13cff'],['#34d399','#0e8f68'],['#6b7590','#2a2f45'],['#5ad1ff','#2f6bff']];
const CH_FARBE=['Grün','Weiß','Schwarz','Braun','Blau','Rot','Gelb','Lila','Orange','Grau','Rosa','Türkis','Marine','Hellblau','Beige','Weinrot','Mint','Flieder'];
/* ab Nummer 11 Einzelmotive, nur fürs Oberteil */
const CH_MUSTER=['Ohne','Streifen','Nadelstreifen','Punkte','Karo','Blumen','Sterne','Herzen','Tarnmuster','Zickzack','Schneeflocken','Brustring','Farbblock','Großes Herz','Großer Stern','Blitz','Smiley','Nummer 10'];
/* [Schlüssel, Bezeichnung, Varianten, Bereich im Editor] – die Länge der Variantenliste ist der erlaubte Wertebereich.
   Erweitern: nur hinten anhängen (alte Profile behalten ihre Indizes). */
const CH_PARTS=[
  ['f','Hautton',['Hell','Hell-warm','Mittel','Oliv','Braun','Dunkel','Sehr hell','Sehr dunkel'],'kopf'],
  ['h','Frisur',['Wuschelig','Zurückgegelt','Dutt','Lang','Locken','Bob','Pferdeschwanz','Glatze','Afro','Seitenscheitel','Kurz','Zöpfe','Haarkranz','Mittelscheitel','Lang mit Pony','Zwei Dutts','Irokese','Lange Locken'],'haar'],
  ['c','Haarfarbe',['Schwarz','Dunkelbraun','Braun','Dunkelblond','Blond','Rot','Grau','Pink','Lila','Türkis','Weiß','Kupfer','Blau','Grün'],'haar'],
  ['g','Bart',['Kein Bart','Stoppeln','Kinnbart','Vollbart','Schnurrbart'],'kopf'],
  ['e','Wimpern',['Ohne Wimpern','–','–','–','Wimpern'],'kopf'],
  ['y','Augenfarbe',['Braun','Blau','Grün','Grau','Bernstein','Dunkelbraun'],'kopf'],
  ['m','Mund',['Lächeln','Strahlen','Ernst','–','–','–'],'kopf'],
  ['t','Oberteil',['T-Shirt','Polo','Tanktop','Hoodie','Kurzes Top','Karohemd','Pulli','Ringelshirt','Hemd','Rollkragen','Strickpulli'],'outfit'],
  ['o','Farbe Oberteil',CH_FARBE,'outfit'],
  ['p','Hose',['Jeans','Shorts','Bermuda','Karohose','Rock','Jogginghose','Minirock','Langer Rock','Leggings','Schlaghose','Cargohose','Kurzes Kleid','Langes Kleid','Latzhose'],'outfit'],
  ['q','Farbe Hose',['Jeansblau','Dunkelblau','Schwarz','Beige','Grau','Weiß','Oliv','Weinrot','Rot','Rosa','Hellblau','Braun','Lila','Gelb','Türkis','Grün'],'outfit'],
  ['s','Schuhe',['Sneaker weiß','Sandalen','Sneaker rot','Stiefel','Badelatschen','Sneaker schwarz','Barfuß'],'outfit'],
  ['k','Socken',['Keine','Kurz','Mittel','Lang'],'outfit'],
  ['a','Auf dem Kopf',['Nichts','–','–','Partyhut','Kopfhörer','Krone','Schleife','Mütze','Cap','Strohhut','Cowboyhut','Weihnachtsmütze','Stirnband'],'extra'],
  ['b','Hintergrund',['Feuer','Violett','Ozean','Sonne','Pink','Grün','Nacht','Himmel'],'extra'],
  ['n','Gesicht',['Kantig','Markant','Freundlich','Zart','Schmal','Weich'],'kopf'],
  ['w','Statur',['Breit','Schmal'],'outfit'],
  ['i','Brille',['Keine','Runde Brille','Sonnenbrille','Braune Brille','Pilotenbrille','Herzbrille','Sternbrille','Rote Brille'],'extra'],
  ['u','Farbe der Extras',CH_FARBE,'extra'],
  ['v','Muster Oberteil',CH_MUSTER,'outfit'],
  ['z','Muster Hose',CH_MUSTER.slice(0,11),'outfit'],
  ['x','Farbe Muster',CH_FARBE,'outfit'],
  ['j','Jacke',['Keine','Jeansjacke','Lederjacke','Steppweste','Sakko','Strickjacke','Trainingsjacke'],'outfit'],
  ['l','Farbe Jacke',CH_FARBE,'outfit'],
  ['d','Um den Hals',['Nichts','Kette','Perlenkette','Schal','Fliege','Krawatte','Medaille','Blumenkette'],'extra'],
  ['r','Farbe Sneaker',['Wie abgebildet',...CH_FARBE],'outfit'],
  ['O','Ohrringe',['Keine','Stecker','Creolen','Perlen','Hänger'],'extra']
];
/* Werte aus der ersten Fassung: weiter gültig, im Editor aber nicht mehr wählbar (charOk übersetzt sie) */
const CH_HIDE={e:[1,2,3],m:[3,4,5],a:[1,2]};
/* Reihenfolge im Editor */
const CH_ORDER='nfmyeg'+'hc'+'wtovjlpqzxsrk'+'aidOub';
const CH_MAX=200;
/* Prüft einen (fremden) Wert. Unbekannte Schlüssel werden ignoriert (spätere Versionen), fehlende = 0. */
function charOk(o){
  if(!o||typeof o!=='object'||Array.isArray(o))return null;
  let s;try{s=JSON.stringify(o)}catch(e){return null}
  if(!s||s.length>CH_MAX)return null;
  const r={};
  for(const [k,,l] of CH_PARTS){
    const v=Object.prototype.hasOwnProperty.call(o,k)?o[k]:0;
    if(typeof v!=='number'||!Number.isInteger(v)||v<0||v>=l.length)return null;
    r[k]=v;
  }
  // Profil aus der ersten Fassung (ohne Gesicht/Statur): passend ergänzen, alte Brillen übernehmen
  if(!Object.prototype.hasOwnProperty.call(o,'n')){
    const z=r.e===4||r.p===4||r.t===4||[2,3,5,6,11].includes(r.h);
    r.n=(z?3:0)+(r.c+r.f)%3;r.w=z?1:0;if(z)r.e=4;if(r.a===6)r.u=10;if(r.a===7)r.u=4;if(r.a===8||r.a===3)r.u=5;
  }
  if(r.a===1||r.a===2){r.i=r.i||r.a;r.a=0}
  if(r.m>2)r.m=[0,1,0][r.m-3];if(r.e<4)r.e=0;
  return r;
}
const charVals=k=>{const p=CH_PARTS.find(x=>x[0]===k);return p[2].map((_,i)=>i).filter(i=>!(CH_HIDE[k]||[]).includes(i))};
/* Zufällige, aber stimmige Figur. R(n) liefert 0…n-1 (für charAuto fest aus dem Namen) */
function charRand(R){
  R=R||(n=>Math.floor(Math.random()*n));
  const r={},P=l=>l[R(l.length)];
  CH_PARTS.forEach(([k])=>r[k]=P(charVals(k)));
  const z=R(2);r.w=z;r.n=z*3+R(3);r.e=z?4:0;r.m=P([0,0,1,2]);
  r.h=P(z?[2,3,4,5,6,8,9,9,11,13,14,15,17]:[0,0,1,4,8,9,10,10,13,7]);r.c=R(12)?R(7):P([7,8,9]);
  r.g=z?0:P([0,0,0,1,2,3,4]);r.t=P(z?[0,0,2,3,4,5,6,7,8,9,10]:[0,0,1,2,3,5,6,7,8,9,10]);r.p=P(z?[0,0,1,3,4,5,6,7,8,9,11,12,13]:[0,0,0,1,2,3,5,10,10,13]);
  if(R(5)<3)r.a=0;r.i=P([0,0,0,0,1,2,3]);if(r.s===6||r.s===4&&r.p!==1&&r.p!==2)r.s=0;
  // Neue Sachen sparsam, damit es zusammenpasst: höchstens Jacke oder Muster, selten Schmuck
  const wie=R(8);r.j=wie<2?1+R(6):0;r.v=wie>4?P(z?[1,2,3,4,5,6,7,9,12,13]:[1,2,3,4,8,9,10,11,12,14,15,17]):0;r.z=0;
  r.d=R(5)?0:P(r.t===8?[4,5]:z?[1,2,7]:[1,6,3]);r.O=z&&R(3)?R(5):0;r.r=R(3)?0:1+R(18);
  if(r.o===r.q)r.o=(r.o+1)%12;if(r.x===r.o)r.x=r.o===1?5:1;if(r.l===r.o)r.l=(r.l+2)%18;
  return r;
}
/* Feste Figur zu einem Namen ohne eigenen Charakter (auf jedem Gerät gleich) */
function charAuto(n){
  let h=2166136261;for(const x of chKey(n)||'?'){h^=x.codePointAt(0);h=Math.imul(h,16777619)>>>0}
  const r=charRand(m=>{h=Math.imul(h^(h>>>15),2246822507)>>>0;h=(h+2654435769)>>>0;return Math.floor((h>>>8)/16777216*m)});r.a=0;
  const f=CH_FAM.find(x=>x[0].test(chKey(n)));   // Mama, Opa …: passende Figur statt Zufall (aus Vornamen wird nichts abgeleitet)
  if(f){const z=f[1],alt=f[2],l=z?(alt?[2,5,2]:[3,5,6,13]):(alt?[12,10,12]:[0,9,10]);r.w=z;r.n=z*3+h%3;r.e=z?4:0;r.h=l[(h>>>3)%l.length];r.g=z?0:alt?[4,0,3][(h>>>6)%3]:[0,1,3][(h>>>6)%3];r.c=alt?6:[0,1,2,3][(h>>>9)%4];r.j=r.v=r.d=r.r=0;if(alt)r.O=0;if(alt){r.i=1;r.t=z?6:1;r.p=z&&(h>>>14)%2?4:0}else{r.t=[z?0:1,6,0][(h>>>12)%3];r.p=r.i=0}r.s=r.k=0}
  return r;
}
const CH_FAM=[[/^(mama|mami|mutti|mutter|tante)\b/,1,0],[/^(papa|papi|vati|vater|onkel)\b/,0,0],[/^(oma|omi|gro(ß|ss)mutter)\b/,1,1],[/^(opa|opi|gro(ß|ss)vater)\b/,0,1]];
const chKey=n=>String(n==null?'':n).trim().toLowerCase().slice(0,16);
const chDefault=n=>!String(n||'').trim()||/^spieler \d+$/i.test(String(n).trim());
/* ---------- Speicher (alles in try/catch) ---------- */
function profGet(){try{const p=JSON.parse(localStorage.getItem('pb_prof')||'null');if(p&&typeof p==='object'){const n=cleanName(p.n,'');return {v:1,n:chDefault(n)?'':n,av:charOk(p.av)}}}catch(e){}return {v:1,n:'',av:null}}
function profSet(p){try{localStorage.setItem('pb_prof',JSON.stringify({v:1,n:p.n||'',av:charOk(p.av)}))}catch(e){}}
let CHM=null;
function charsGet(){
  if(CHM)return CHM;CHM={};
  try{const m=JSON.parse(localStorage.getItem('pb_chars')||'null');if(m&&typeof m==='object'&&!Array.isArray(m))Object.keys(m).slice(0,60).forEach(k=>{const c=charOk(m[k]);if(c&&!chDefault(k))CHM[chKey(k)]=c})}catch(e){}
  return CHM;
}
function charsSet(name,c){
  if(chDefault(name))return;const m=charsGet(),k=chKey(name);
  if(c)m[k]=c;else delete m[k];
  const ks=Object.keys(m);if(ks.length>60)delete m[ks[0]];
  try{localStorage.setItem('pb_chars',JSON.stringify(m))}catch(e){}
}
/* Lokaler Charakter zu einem Namen: eigenes Profil zuerst, dann Name→Charakter */
function charLocal(n){
  if(chDefault(n))return null;
  const p=profGet();if(p.av&&p.n&&chKey(p.n)===chKey(n))return p.av;
  return charsGet()[chKey(n)]||null;
}
/* Charakter zu einem Spielernamen: online (Host) aus NET.m, sonst lokal */
function charByName(n){
  if(n==null)return null;
  if(NET.on&&NET.host&&NET.m){const m=NET.m.find(x=>x.name===n);if(m)return m.av||null}
  return charLocal(n);
}
function charOf(i){return charByName(nameOf(i))}
const charBg=c=>`linear-gradient(135deg,${CH_BG[c.b][0]},${CH_BG[c.b][1]})`;

/* ---------- Zeichnen ----------
   Die Figuren sind aus fertigen Einzelteilen (css/figur/*.webp, Lage in FIGT) gestapelt und werden auf jedem Gerät selbst
   auf ein <canvas> gemalt und eingefärbt. figSVG(c,{bust,pose,crop,ini,px}) liefert deshalb nur
   <canvas class="fig p-POSE" data-fg="…">; figPaint malt (MutationObserver unten). Gemalt wird ohne Attribute zu ändern,
   sonst würde die Spiegelung an die Mitspieler jedes Bild noch einmal verschicken.
   Maße: Einheiten wie in FIGT, Nullpunkt Halsansatz; ganze Figur 8,8 × 19,65 (Seitenverhältnis 120:268), Sohlen immer unten. */
const FIG_P=['stand','wave','cheer','sit','oh'];   // oh = „Oh nein“: Hände am Kopf, ernst, traurige Brauen
/* Ausschnitte: [links, unten, Breite, Höhe]; full wird je nach Pose/Statur auf die Sohlen gestellt */
const FIG_C={full:[-5.95,-14.56,11.9,20.45],bust:[-3.75,-1.75,7.5,7.5],face:[-2.7,.35,5.4,5.4],hat:[-3.5,-.1,7,7],top:[-3.4,-6.5,6.8,6.8],legs:[-4.6,-14.2,9.2,9.2],feet:[-3.2,-15.4,6.4,6.4],halb:[-4.1,-6,8.2,12.3],nah:[-1.8,.85,3.6,3.6],frisur:[-2.9,-.05,5.8,5.8]};
const FIG_CUT=[7,8,9,10,11],FIG_TINT=[3,4,6,7,8,12],FIG_CUTV=3.85,FIG_OHV=[1.9,1.9];
const FIGI={},FIGC=new Map();let figWait=new Set(),figA=null,figB=null;
function figImg(n){
  let e=FIGI[n];if(e)return e;
  e=FIGI[n]={ok:false,bad:false,im:new Image()};
  e.im.onload=()=>{e.ok=true;figLater()};e.im.onerror=()=>{e.bad=true;figLater();setTimeout(()=>{if(FIGI[n]===e)delete FIGI[n]},8000)};
  e.im.decoding='sync';e.im.src='css/figur/'+n+'.webp';return e;
}
/* Liste der Teile von hinten nach vorn: [Name, Farbe, Optionen] */
function figList(c,pose){
  const oh=pose==='oh',li=pose==='wave'?1:pose==='cheer'?2:oh?3:pose==='sit'?4:0,sit=pose==='sit'?1:0,w=c.w,g=c.n,z=g>2?1:0,m=oh?2:pose==='cheer'?1:c.m,L=[];
  const sk=CH_SKIN[c.f],hc=CH_HAIR[c.c],tc=CH_TOP[c.o],pc=CH_PANT[c.q],uc=CH_TOP[c.u];
  const add=(n,f,o)=>{if(FIGT[n]&&(!o||!o.mu||FIGT[o.mu]))L.push([n,f,o||{}])},cut=FIG_CUT.includes(c.a)?{cut:FIG_CUTV}:{};
  const offen=[1,4,6].includes(c.s),kurz=[1,2,4,6,7,11,12].includes(c.p),kleid=c.p===11||c.p===12,bh=kleid?c.p-5:c.p===13?0:c.p,bf=kleid?tc:pc,xc=CH_TOP[c.x],mt=c.v&&![5,7].includes(c.t),mh=kleid?mt&&c.v<11&&c.v:c.p===3?0:c.z;   // offene Schuhe bzw. barfuß, kurze Hose oder Rock
  const low=()=>{
    if(kurz||offen)add((bh===6?'d':'c')+w+sit,sk,kurz?{}:{hi:sit?-7:-9});   // unter langen Hosen nur die Knöchel
    if(offen)c.k&&c.s!==6?add('o'+w+sit+'0'):add('f'+w+sit,sk);
    if(c.k)add('o'+w+sit+c.k);
    if(c.s!==6){const q=(kurz&&FIGT['z'+w+sit+c.s]?'z':'s')+w+sit,bunt=c.r&&[0,2,5].includes(c.s);add(q+(bunt?2:c.s));if(bunt)add(q+9,CH_TOP[c.r-1])}   // z = ohne Schatten der langen Hose
    add('p'+w+sit+bh,bf);if(mh)add('p'+w+sit+bh,xc,{mu:'x'+w+sit+bh,pat:mh});if(c.t===4){add('v'+w+sit+bh,bf,{fu:1});if(mh)add('v'+w+sit+bh,xc,{fu:1,mu:'x'+w+sit+bh,pat:mh})}   // v = Bund ohne Hemdschatten
  };
  const frei=[2,3,4].includes(c.t);   // weiter Ausschnitt oder bauchfrei: Körper mit Armen am Stück, ohne Hemdschatten
  if(frei)add('n'+w+c.t,tc);
  add((frei?'q':'k')+w+li,sk);
  const schmuck=()=>{add('dh'+w+c.d,c.d>2?uc:null);if(c.d===6)add('di'+w+6)};
  low();
  if(!frei)add('n'+w+c.t,c.t===7?'#ffffff':tc);
  if(!frei)add('m'+w+li,sk);
  if((g===2||g===4)&&[3,5,11,13,14,17].includes(c.h))add('h'+z+c.h,hc,Object.assign({sx:.92},cut));   // schmale Gesichter: keine Lücke zwischen Wange und langem Haar
  add('g'+g+m,sk,frei?{hals:1}:{});
  const ja=c.j&&(c.j>5?7:c.j),eng=ja&&ja!==3?{eng:w?[[1.25,3],[1.1,-1],[1.15,-3.6],[1.38,-4.4],[1.6,-5],[2,-7]]:[[1.5,3],[1.45,-1],[1.6,-4],[2.3,-7]]}:{};   // unter einer Jacke mit Ärmeln schauen die Hemdärmel nicht hervor
  const inn=Object.assign(kleid||c.p===13?{ra:sit?1.2:w?1.5:c.p===13?1.8:1.95,ab:!w&&!sit&&c.p===13?-3.8:-4.45}:{},eng);
  add('t'+w+li+c.t,c.t===7?'#ffffff':tc,inn);if(c.t===7)add('u'+w+li,tc,inn);if(mt)add('t'+w+li+c.t,xc,Object.assign({mu:'w'+w+li+c.t,pat:c.v},inn));
  if(kleid||c.p===13){add('v'+w+sit+bh,bf,{fu:1});if(mh)add('v'+w+sit+bh,xc,{fu:1,mu:'x'+w+sit+bh,pat:mh})}if(c.p===13)add('j'+w+li+6,pc);
  if(c.d&&c.d!==3)schmuck();if(ja)add('j'+w+li+ja,CH_TOP[c.l]);if(c.d===3)schmuck();
  add('e'+g);add('y'+g,CH_EYE[c.y]);add('l'+g+(c.e===4?1:0));add('r'+g,figBrow(c.h===7&&c.c>6?CH_HAIR[0]:hc),oh?{br:.24}:{});
  if(c.g)add('b'+c.g+g+(c.g===3?m:0),hc);
  if(c.h!==7){add('h'+z+c.h,hc,Object.assign({sh:1},cut));add('xh'+z+c.h,null,Object.assign({glanz:1},cut))}
  if(c.O)add('do'+z+c.O);if(c.i)add('i'+z+c.i);
  if(c.a>2)add('a'+c.a,FIG_TINT.includes(c.a)?uc:null);
  if(oh)add('m'+w+li,sk,{lo:FIG_OHV[w]+([0,1,2,4].includes(c.t)&&(!ja||ja===3)?0:.42)});   // Hände vor den Haaren
  return L;
}
/* Haare, Bart und Brauen: Schatten warm und nie ganz schwarz, Licht heller (reines Multiplizieren macht helles Haar grünlich und kantig) */
const FIGH=new Map(),figRgb=f=>[1,3,5].map(i=>parseInt(f.substr(i,2),16));
/* Brauen heller Haare sind etwas dunkler als die Haare */
function figBrow(f){const c=figRgb(f),l=(c[0]*3+c[1]*6+c[2])/2550,k=1-.42*Math.max(0,Math.min(1,(l-.25)/.4));return '#'+c.map((v,i)=>Math.round(v*k*(k<1?[1.06,.95,.84][i]:1)).toString(16).padStart(2,'0')).join('')}
function figHaar(n,f){
  const key=n+f;let e=FIGH.get(key);if(e)return e;
  const im=FIGI[n].im,w=im.naturalWidth,h=im.naturalHeight;e=document.createElement('canvas');e.width=w;e.height=h;
  const x=e.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  let d;try{d=x.getImageData(0,0,w,h)}catch(err){return null}
  const c=figRgb(f),lum=(c[0]*3+c[1]*6+c[2])/2550,dk=[.22+.40*lum,.17+.34*lum,.15+.22*lum],T=[0,1,2].map(i=>Uint8ClampedArray.from({length:256},(_,v)=>{const t=v/255*1.18,k=Math.pow(Math.min(1,t),1.05-.25*lum);return c[i]*(dk[i]*(1-k)+k)+Math.max(0,t-1)*110*(.3+lum)})),a=d.data;
  for(let i=0;i<a.length;i+=4)if(a[i+3]){a[i]=T[0][a[i]];a[i+1]=T[1][a[i+1]];a[i+2]=T[2][a[i+2]]}
  x.putImageData(d,0,0);FIGH.set(key,e);while(FIGH.size>40)FIGH.delete(FIGH.keys().next().value);return e;
}
// Stark verkleinern in Halbschritten: Safari tastet sonst nur einzelne Pixel ab (ausgefranste, dunkle Ränder)
function figKlein(im,w){
  const M=im._mip=im._mip||[im];let i=0,b=im.naturalWidth||im.width;
  while(b/2>=w&&b>8){
    if(!M[i+1]){const q=M[i],c=document.createElement('canvas');c.width=Math.ceil(b/2);c.height=Math.max(1,Math.ceil((q.naturalHeight||q.height)/2));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(q,0,0,c.width,c.height);M[i+1]=c}
    i++;b=M[i].width;
  }
  return M[i];
}
/* ---------- Muster ----------
   w…/x… sind Vorlagen zu Oberteil und Hose: Jeder Bildpunkt sagt, wo er auf dem glatten, ungefalteten Stoff liegt (R = quer, G = Höhe,
   B = Körper oder Ärmel; bei Ärmeln R = um den Arm, G = Abstand von der Schulter). Das Muster liegt als Deckkraft auf einer Stofffläche (1 Punkt = 1 mm) und wird darüber auf das Teil gelegt,
   dadurch folgt es Falten und Armen. Ergebnis: Bild des Teils, nur dort sichtbar, wo das Muster ist (wird in der zweiten Farbe gemalt). */
const FIGM={},FIGMB=new Map();
const muStern=(x,X,Y,r,n,q)=>{x.beginPath();for(let i=0;i<2*n;i++){const a=i*Math.PI/n,d=i%2?r*q:r;x.lineTo(X+Math.sin(a)*d,Y-Math.cos(a)*d)}x.closePath();x.fill()};
const muHerz=(x,X,Y,r)=>{x.beginPath();x.moveTo(X,Y+r);x.bezierCurveTo(X-r*1.9,Y-r*.2,X-r*.95,Y-r*1.35,X,Y-r*.42);x.bezierCurveTo(X+r*.95,Y-r*1.35,X+r*1.9,Y-r*.2,X,Y+r);x.fill()};
/* versetzt gestreute Formen */
const muStreu=(x,W,H,dx,dy,f)=>{let i=0;for(let Y=-dy;Y<H+dy;Y+=dy,i++)for(let X=W/2-dx*Math.ceil(W/2/dx)-dx+(i%2?dx/2:0);X<W+dx;X+=dx)f(X,Y)};
/* arm: Fläche für Ärmel (300 × 700, Schulter oben), sonst Körper (700 breit, y = 1600 − Höhe in mm; Brust etwa y 330, Taille 560) */
function figFlaeche(p,arm){
  const key=p+(arm?'a':'k');if(FIGM[key])return FIGM[key];
  const W=arm?300:700,H=arm?700:1600,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true}),m=W/2;x.fillStyle=x.strokeStyle='#000';
  if(p===1)for(let y=arm?20:0;y<H;y+=52)x.fillRect(0,y,W,24);
  else if(p===2)for(let X=m-16*Math.ceil(m/16);X<W;X+=26)x.fillRect(X,0,5,H);
  else if(p===3)muStreu(x,W,H,56,32,(X,Y)=>{x.beginPath();x.arc(X,Y,10,0,7);x.fill()});
  else if(p===4){x.globalAlpha=.5;for(let X=m-23-92*4;X<W;X+=92)x.fillRect(X,0,46,H);for(let y=0;y<H;y+=92)x.fillRect(0,y,W,46)}
  else if(p===5)muStreu(x,W,H,84,50,(X,Y)=>{for(let i=0;i<5;i++){const a=i*Math.PI*.4+X;x.beginPath();x.arc(X+Math.sin(a)*12,Y-Math.cos(a)*12,8.6,0,7);x.fill()}x.globalCompositeOperation='destination-out';x.beginPath();x.arc(X,Y,6,0,7);x.fill();x.globalCompositeOperation='source-over'});
  else if(p===6)muStreu(x,W,H,78,46,(X,Y)=>muStern(x,X,Y,18,5,.45));
  else if(p===7)muStreu(x,W,H,74,44,(X,Y)=>muHerz(x,X,Y,14));
  else if(p===8){let s=arm?11:7;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<W*H/9000;i++){let X=R()*W,Y=R()*H;for(let j=0;j<6;j++){x.beginPath();x.ellipse(X,Y,16+R()*22,10+R()*12,R()*3,0,7);x.fill();X+=R()*52-26;Y+=R()*30-15}}}
  else if(p===9){x.lineWidth=17;x.lineJoin='miter';for(let y=-10;y<H+60;y+=62){x.beginPath();for(let i=-9;i<=9;i++)x.lineTo(m+i*38,y+(i%2?26:0));x.stroke()}}
  else if(p===10)muStreu(x,W,H,104,62,(X,Y)=>{x.lineWidth=4.5;x.lineCap='round';for(let i=0;i<6;i++){x.save();x.translate(X,Y);x.rotate(i*Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-23);x.moveTo(-8,-21);x.lineTo(0,-13);x.lineTo(8,-21);x.stroke();x.restore()}});
  else if(p===11){if(!arm)x.fillRect(0,345,W,74)}
  else if(p===12){if(arm)x.fillRect(0,0,W,H);else x.fillRect(0,0,W,372)}
  else if(!arm){
    const y=345;
    if(p===13)muHerz(x,m,y,62);
    else if(p===14)muStern(x,m,y,82,5,.42);
    else if(p===15){x.beginPath();[[18,-92],[-48,14],[-6,14],[-26,92],[50,-24],[6,-24],[40,-92]].forEach(([a,b])=>x.lineTo(m+a,y+b));x.fill()}
    else if(p===16){x.beginPath();x.arc(m,y,72,0,7);x.fill();x.globalCompositeOperation='destination-out';x.lineWidth=9;x.lineCap='round';x.beginPath();x.arc(m,y+4,41,.35,Math.PI-.35);x.stroke();[-25,25].forEach(d=>{x.beginPath();x.ellipse(m+d,y-20,8,13,0,0,7);x.fill()})}
    else if(p===17){x.font='900 190px "Red Hat Display",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('10',m,y+18)}
  }
  const d=x.getImageData(0,0,W,H).data,a=new Uint8Array(W*H);for(let i=0;i<a.length;i++)a[i]=d[i*4+3];
  return FIGM[key]={a,W,H};
}
/* Vorlage einmal lesen: Lage in mm, kleine Stufen (8 Bit) geglättet, Körper und Ärmel getrennt */
function figVorlage(n){
  const e=FIGI[n];if(e.uv)return e.uv;
  const w=e.im.naturalWidth,h=e.im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});x.drawImage(e.im,0,0);
  const d=x.getImageData(0,0,w,h).data,N=w*h,hose=n[0]==='x',g=new Uint8Array(N),U=new Float32Array(N),V=new Float32Array(N);
  for(let i=0;i<N;i++){const b=d[i*4+2];g[i]=b<32?0:b<96?3:b<192?1:2}   // 0 nichts, 1 Körper, 2 Ärmel, 3 Kragen
  const R=2;for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X;if(!g[i])continue;let a=0,b=0,k=0;for(let j=Math.max(0,y-R);j<=Math.min(h-1,y+R);j++)for(let q=Math.max(0,X-R);q<=Math.min(w-1,X+R);q++){const o=j*w+q,s=(y-j)*(y-j)+(X-q)*(X-q);if(g[o]===g[i]&&y*2-j>=0&&y*2-j<h&&X*2-q>=0&&X*2-q<w&&g[(y*2-j)*w+X*2-q]===g[i]){const t=1/(1+s);a+=d[o*4]*t;b+=d[o*4+1]*t;k+=t}}if(g[i]===2){U[i]=a/k/255*400-50;V[i]=b/k/255*700;continue}U[i]=a/k/255*700-350;V[i]=hose?b/k/255*1100:b/k/255*750+800}
  return e.uv={w,h,g,U,V};
}
function figMuster(n,mu,p){
  const key=n+mu+p;let r=FIGMB.get(key);if(r){FIGMB.delete(key);FIGMB.set(key,r);return r}
  const im=FIGI[n].im,W=im.naturalWidth,H=im.naturalHeight,t=FIGT[n],u=FIGT[mu],q=figVorlage(mu),K=figFlaeche(p),A=figFlaeche(p,1);
  r=document.createElement('canvas');r.width=W;r.height=H;const x=r.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
  let d;try{d=x.getImageData(0,0,W,H)}catch(e){return null}
  const a=d.data,fx=t[2]/W*q.w/u[2],fy=t[3]/H*q.h/u[3],ox=(t[0]-u[0])*q.w/u[2]-.5+fx/2,oy=(u[1]-t[1])*q.h/u[3]-.5+fy/2,wt=[0,0,0,0];
  for(let j=0,i=3;j<H;j++){
    const y=oy+j*fy,y0=Math.floor(y),ty=y-y0;
    for(let l=0;l<W;l++,i+=4){
      if(!a[i])continue;
      const X=ox+l*fx,x0=Math.floor(X),tx=X-x0;let U=0,V=0,Z=0;wt[1]=wt[2]=wt[3]=0;
      for(let e=0;e<4;e++){const xx=x0+(e&1),yy=y0+(e>>1);if(xx>=0&&yy>=0&&xx<q.w&&yy<q.h)wt[q.g[yy*q.w+xx]]+=((e&1)?tx:1-tx)*((e>>1)?ty:1-ty)+1e-4}
      const g=wt[1]>=wt[2]&&wt[1]>=wt[3]?1:wt[2]>=wt[3]?2:3;if(g===3||!wt[g]){a[i]=0;continue}
      for(let e=0;e<4;e++){const xx=x0+(e&1),yy=y0+(e>>1);if(xx>=0&&yy>=0&&xx<q.w&&yy<q.h){const o=yy*q.w+xx;if(q.g[o]===g){const s=((e&1)?tx:1-tx)*((e>>1)?ty:1-ty)+1e-4;U+=q.U[o]*s;V+=q.V[o]*s;Z+=s}}}
      U/=Z;V/=Z;let F=K,px=U+350,py=1600-V;
      if(g===2){F=A;px=U;py=V}
      const ix=Math.floor(px),iy=Math.floor(py);if(ix<0||iy<0||ix>=F.W-1||iy>=F.H-1){a[i]=0;continue}
      const sx=px-ix,sy=py-iy,o=iy*F.W+ix;
      a[i]*=((F.a[o]*(1-sx)+F.a[o+1]*sx)*(1-sy)+(F.a[o+F.W]*(1-sx)+F.a[o+F.W+1]*sx)*sy)/255;
    }
  }
  x.putImageData(d,0,0);FIGMB.set(key,r);while(FIGMB.size>30)FIGMB.delete(FIGMB.keys().next().value);return r;
}
function figDraw(cv,L,box){
  const W=cv.width,H=cv.height,x=cv.getContext('2d'),k=H/box[3];
  figA=figA||document.createElement('canvas');const A=figA;if(A.width<W)A.width=W;if(A.height<H)A.height=H;
  const y=A.getContext('2d');x.clearRect(0,0,W,H);x.imageSmoothingQuality='high';
  L.forEach(([n,f,o])=>{
    const e=FIGI[n],t=FIGT[n];if(!e||!e.ok||!t)return;
    const sx=o.sx||1,X=(t[0]*sx-box[0])*k,Y=(box[1]+box[3]-t[1])*k,w=t[2]*sx*k,h=t[3]*k;
    const x0=Math.max(0,Math.floor(X)),y0=Math.max(0,Math.floor(Y)),x1=Math.min(W,Math.ceil(X+w)),y1=Math.min(H,Math.ceil(Y+h));
    if(x1<=x0||y1<=y0)return;
    let im=e.im,roh=e.im;if(o.mu){im=roh=figMuster(n,o.mu,o.pat);if(!im)return}
    if(f&&/^[hrb]/.test(n)){const q=figHaar(n,f);if(q){im=q;f=null}}
    im=figKlein(im,w);const mk=f?figKlein(roh,w):null;
    if(!f&&!o.cut&&!o.glanz&&o.lo==null&&o.hi==null&&!o.hals&&!o.sh&&!o.br&&!o.eng&&!o.fu&&!o.ra){x.drawImage(im,X,Y,w,h);return}
    const R=[x0,y0,x1-x0,y1-y0];
    y.globalCompositeOperation='source-over';y.imageSmoothingQuality='high';y.clearRect(...R);y.drawImage(im,X,Y,w,h);
    if(f){y.globalCompositeOperation='multiply';y.fillStyle=figCol(n,f);y.fillRect(...R);y.globalCompositeOperation='destination-in';y.save();y.beginPath();y.rect(...R);y.clip();y.drawImage(mk,X,Y,w,h);y.restore()}
    const at=v=>(box[1]+box[3]-v)*k;
    if(o.cut){ // unter Mützen und Hüten keine Haare oberhalb des Randes, außen rund abfallend
      y.globalCompositeOperation='destination-out';y.beginPath();y.moveTo(x0,y0);
      for(let i=0;i<=24;i++){const u=x0+R[2]*i/24,q=Math.max(0,Math.abs(u/k+box[0])-1.15);y.lineTo(u,Math.max(y0,at(o.cut-.95*Math.pow(q,1.4))))}
      y.lineTo(x1,y0);y.closePath();y.fillStyle='#000';y.fill();
    }
    if(o.lo!=null){const q=Math.round(at(o.lo));y.clearRect(x0,q,R[2],Math.max(0,y1-q))}
    if(o.hals){const g=y.createLinearGradient(0,at(.72),0,at(.36));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');y.globalCompositeOperation='destination-out';y.fillStyle=g;y.fillRect(x0,Math.min(y1,at(.72)),R[2],Math.max(0,y1-at(.72)))}   // Hals weich in den Körper übergehen lassen
    if(o.eng){const u=v=>(v-box[0])*k;y.save();y.beginPath();y.rect(...R);const q=o.eng;y.moveTo(u(q[0][0]),at(q[0][1]));for(const [a,b] of q)y.lineTo(u(a),at(b));for(const [a,b] of q.slice().reverse())y.lineTo(u(-a),at(b));y.closePath();y.clip('evenodd');y.clearRect(...R);y.restore()}
    if(o.fu){const g=y.createLinearGradient(0,at(-6),0,at(-6.42));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');y.globalCompositeOperation='destination-out';y.fillStyle=g;y.fillRect(x0,Math.max(y0,Math.min(y1,at(-6))),R[2],Math.max(0,y1-Math.max(y0,at(-6))))}   // Bund weich in die Hose übergehen lassen (erst nach dem Färben, sonst entsteht ein heller Streifen)
    if(o.ra){const u=v=>(v-box[0])*k;y.save();y.beginPath();[[-o.ra,o.ab],[-o.ra-.35,o.ab-.9],[-o.ra-.35,-9],[o.ra+.35,-9],[o.ra+.35,o.ab-.9],[o.ra,o.ab]].forEach(([a,b])=>y.lineTo(u(a),at(b)));y.clip();y.clearRect(...R);y.restore()}   // Hemd steckt im Rock oder in der Latzhose, Ärmel bleiben
    if(o.hi!=null){const q=Math.round(at(o.hi));y.clearRect(x0,y0,R[2],Math.max(0,q-y0))}
    if(o.sh){ // weicher Schatten der Haare auf der Stirn
      const B=figB=figB||document.createElement('canvas');if(B.width<W)B.width=W;if(B.height<H)B.height=H;
      const z=B.getContext('2d');z.globalCompositeOperation='source-over';z.clearRect(...R);z.drawImage(A,...R,...R);
      z.globalCompositeOperation='source-in';z.fillStyle='#3a1408';z.save();z.beginPath();z.rect(...R);z.clip();z.fillRect(...R);z.restore();
      x.save();x.globalCompositeOperation='source-atop';x.globalAlpha=.1;for(const d of [.07,.13,.2])x.drawImage(B,...R,x0,y0+d*k,R[2],R[3]);x.restore();
    }
    if(o.br){ // traurige Brauen: beide Hälften gegeneinander drehen, innen nach oben
      const mx=-box[0]*k,my=Y+h/2,q=w/4;
      [-1,1].forEach(d=>{x.save();x.translate(mx+d*q,my);x.rotate(d*o.br);x.translate(-mx-d*q,-my);const a=d<0?x0:mx,b=d<0?mx:x1;x.beginPath();x.rect(a,y0-h,b-a,R[3]+2*h);x.clip();x.drawImage(A,...R,...R);x.restore()});
      return;
    }
    if(o.glanz)x.globalCompositeOperation='lighter';   // Glanz der Haare liegt als Licht obendrauf
    x.drawImage(A,...R,...R);x.globalCompositeOperation='source-over';
  });
}
/* Die Bilder sind etwas abgedunkelt (Glanz bleibt erhalten), dafür wird die Farbe aufgehellt (gleiche Werte wie in pack3.py) */
function figCol(n,f){
  const q=/^[hrb]/.test(n)?1.18:/^([gkmcftupnqvj]|d[h01]|[sz]..9)/.test(n)?1.12:0;if(!q)return f;
  return 'rgb('+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(f.substr(i,2),16)*q))).join(',')+')';
}
function figPaint(cv){
  const s=cv.dataset.fg;if(!s)return;
  const key=s+'|'+cv.width+'x'+cv.height,hit=FIGC.get(key);
  if(hit){const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.drawImage(hit,0,0);FIGC.delete(key);FIGC.set(key,hit);return}
  const p=s.split(';'),nums=p[0].split(',').map(Number),raw={};CH_PARTS.forEach(([k],i)=>raw[k]=nums[i]);
  const c=charOk(raw);if(!c)return;
  const pose=FIG_P.includes(p[1])?p[1]:'stand',crop=FIG_C[p[2]]?p[2]:'full',box=FIG_C[crop].slice();
  if(crop==='full'){box[1]=(pose==='sit'?-11.78:-14.56)-([1,4].includes(c.s)?.31:0);if(c.a===3){box[0]*=1.04;box[2]*=1.04;box[3]*=1.04}}
  else if(crop==='bust'&&c.a===3){box[0]=-4.15;box[2]=box[3]=8.3}   // hohe Hüte ganz zeigen
  let L=figList(c,pose);
  if(crop!=='full')L=L.filter(([n])=>{const t=FIGT[n];return t[1]>box[1]&&t[1]-t[3]<box[1]+box[3]});
  const im=L.map(([n])=>figImg(n));L.forEach(([,,o])=>{if(o.mu)im.push(figImg(o.mu))});
  if(im.some(e=>!e.ok&&!e.bad)){figWait.add(cv);return}
  figDraw(cv,L,box);
  if(im.some(e=>e.bad))return;
  const k=document.createElement('canvas');k.width=cv.width;k.height=cv.height;k.getContext('2d').drawImage(cv,0,0);
  FIGC.set(key,k);while(FIGC.size>48)FIGC.delete(FIGC.keys().next().value);
}
/* Auswahlbilder im Editor: nur malen, was zu sehen ist, und in kleinen Häppchen, damit Tippen und Wischen flüssig bleibt */
let figQ=[],figQT=0;
const figAuge=window.IntersectionObserver?new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){figAuge.unobserve(e.target);figQ.push(e.target);if(!figQT)figQT=setTimeout(figHappen,0)}}),{rootMargin:'120px'}):null;
function figHappen(){const t=performance.now();figQT=0;while(figQ.length){const cv=figQ.shift();if(cv.isConnected)figPaint(cv);if(performance.now()-t>14)break}if(figQ.length)figQT=setTimeout(figHappen,8)}
const figNeu=cv=>{if(figAuge&&cv.closest('.chr'))figAuge.observe(cv);else figPaint(cv)};
let figT=0;
function figLater(){if(!figT)figT=setTimeout(()=>{figT=0;const w=figWait;figWait=new Set();w.forEach(cv=>{if(cv.isConnected)figPaint(cv)})},0)}
new MutationObserver(l=>l.forEach(m=>{
  if(m.type==='attributes'){if(m.target.matches('canvas.fig'))figPaint(m.target);return}
  m.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches('canvas.fig'))figNeu(n);n.querySelectorAll('canvas.fig').forEach(figNeu)}});
})).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-fg']});
/* Alle Teile nach und nach im Hintergrund holen (landen im Cache des Service Workers, damit auch offline alles da ist) */
async function figPreload(){
  if(!('serviceWorker' in navigator)||!window.caches||(navigator.connection||{}).saveData)return;
  try{
    await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)return;
    const k=(await caches.keys()).filter(x=>x.startsWith('pbox-figur-')).pop();
    if(k&&(await (await caches.open(k)).keys()).length>=Object.keys(FIGT).length)return;
  }catch(e){return}
  const l=Object.keys(FIGT);let i=0;
  const go=async()=>{while(i<l.length){const n=l[i++];try{await fetch('css/figur/'+n+'.webp')}catch(e){return}}};
  await Promise.all([go(),go(),go()]);
}
/* c = geprüfter Charakter oder null (dann eine Figur, die fest zum Namen ini gehört) */
function figSVG(c,o){
  o=o||{};const pose=FIG_P.includes(o.pose)||o.pose==='walk'?o.pose:'stand',crop=o.crop||(o.bust?'bust':'full');
  c=c?charOk(c):null;if(!c)c=charAuto(o.ini);
  const b=FIG_C[crop],px=o.px||(crop==='full'?640:200);
  return `<canvas class="fig p-${pose}${crop==='full'?' fw':''}" width="${Math.round(px*b[2]/b[3])}" height="${px}" data-fg="${CH_PARTS.map(([k])=>c[k]).join(',')};${pose};${crop}" aria-hidden="true"></canvas>`;
}
/* Kreis-Avatar mit Charakter (Hintergrund = gewählte Farbe) */
const charAv=(c,cls,sz)=>`<div class="av ch ${cls||''}" style="${sz?`width:${sz}px;height:${sz}px;`:''}background:${charBg(c)}">${figSVG(c,{bust:1,px:cls==='l'?330:Math.max(130,Math.round((sz||42)*3))})}</div>`;
/* Ganzkörper für Spieler i */
const figOf=(i,pose)=>figSVG(charOf(i),{pose,ini:(nameOf(i)||'?').trim()});

/* ---------- Profil-/Charakter-Editor ----------
   PED = {who:'me'|'name', n:Name, c:Charakter, back, tab} */
let PED=null;
function profOpen(back){
  const p=profGet();let n=p.n||myName()||'';if(chDefault(n))n='';
  PED={who:'me',n,c:Object.assign({},p.av||charLocal(n)||(n?charAuto(n):charRand())),back:back||'home',tab:'kopf'};profEdit();
}
function charOpen(i){
  saveNames();const n=(S.names[i]||'').trim();
  if(chDefault(n)){toast('Erst einen Namen eintragen');const e=document.querySelector(`#pl input[data-i="${i}"]`);if(e)e.focus();return}
  const p=profGet();
  if(p.n&&chKey(p.n)===chKey(n)){profOpen('players');return}
  PED={who:'name',n,c:Object.assign({},charLocal(n)||charAuto(n)),back:'players',tab:'kopf'};profEdit();
}
/* Erste Jacke oder erstes Muster: gleich mit passender Farbe */
function chMit(c,k,v){const x=Object.assign({},c,{[k]:v});if(k==='j'&&v&&!c.j&&!c.l)x.l=[0,12,2,5,9,14,4][v];if((k==='v'||k==='z')&&v&&!c.v&&!c.z&&(!c.x||c.x===c.o))x.x=c.o===1?5:1;return x}
function chSet(k,v){if(!PED)return;PED.c=chMit(PED.c,k,v);if(charOk(PED.c))chKeep()}
/* Seite neu aufbauen, Auswahlreihen bleiben, wo sie waren */
function chKeep(){
  const q={};document.querySelectorAll('.chr').forEach(e=>q[e.dataset.k]=[e.scrollLeft,[...e.querySelectorAll('canvas')]]);keepScroll(profEdit);
  document.querySelectorAll('.chr').forEach(e=>{const a=q[e.dataset.k];if(!a)return;e.scrollLeft=a[0];e.querySelectorAll('canvas').forEach((c,i)=>{const o=a[1][i];if(o&&o.width===c.width)c.getContext('2d').drawImage(o,0,0)})});   // altes Bild bleibt stehen, bis das neue gemalt ist
}
function chTab(t){if(!PED)return;PED.tab=t;keepScroll(profEdit)}
function chRand(){if(!PED)return;sfx.pop();PED.c=Object.assign(charRand(),{b:PED.c.b});chKeep()}
function chName(e){if(PED&&PED.who==='me')PED.n=e.value}
const CH_CROP={n:'nah',m:'nah',e:'nah',g:'face',h:'frisur',a:'hat',i:'face',t:'top',p:'legs',s:'feet',k:'feet',w:'full',j:'top',d:'top',O:'face',v:'top',z:'legs'};
function profEdit(){
  setLive(false);stopAll();TH=['var(--red2)','var(--red)'];
  const c=PED.c,me=PED.who==='me',tab=PED.tab||'kopf',breit=matchMedia('(min-width:820px)').matches;
  const sw=col=>`<i class="chsw" style="background:${col}"></i>`;
  const thumb=(k,v)=>{
    const x=chMit(c,k,v);
    if(k==='f')return sw(CH_SKIN[v]);if(k==='c')return sw(CH_HAIR[v]);if(k==='y')return sw(CH_EYE[v]);
    if(k==='r'&&!v)return `<i class="chsw kein"></i>`;if(k==='r')return sw(CH_TOP[v-1]);if(k==='o'||k==='u'||k==='l'||k==='x')return sw(CH_TOP[v]);if(k==='q')return sw(CH_PANT[v]);if(k==='b')return sw(`linear-gradient(135deg,${CH_BG[v][0]},${CH_BG[v][1]})`);
    if('nmegh'.includes(k))x.a=x.i=0;if(k==='v'||k==='d'||k==='t')x.j=0;if(k==='s'||k==='k'){if(x.p!==4)x.p=1;if(k==='k'&&x.s===3)x.s=0}
    return `<div class="chm${k==='w'?' ganz':''}">${figSVG(x,{crop:CH_CROP[k],px:k==='w'?320:264})}</div>`;
  };
  const part=([k,lab,names])=>k==='u'&&!FIG_TINT.includes(c.a)&&c.d<3||k==='l'&&!c.j||k==='v'&&[5,7].includes(c.t)||k==='z'&&[3,11,12].includes(c.p)||k==='x'&&!(c.v&&![5,7].includes(c.t))&&!(c.z&&![3,11,12].includes(c.p))||k==='r'&&![0,2,5].includes(c.s)||k==='q'&&(c.p===11||c.p===12)?'':`<div class="chp"><div class="chl"><b>${lab}</b><small>${names[c[k]]}</small></div><div class="chr" data-k="${k}">${charVals(k).map(v=>`<div class="cho${c[k]===v?' on':''}" onclick="chSet('${k}',${v})" aria-label="${lab}: ${names[v]}" title="${names[v]}">${thumb(k,v)}</div>`).join('')}</div></div>`;
  const tabs=[['kopf','Gesicht'],['haar','Haare'],['outfit','Kleidung'],['extra','Extras']];
  scr(`${topb('profCancel()',me?'Dein Profil':'Charakter')}
  <div class="chwrap"><div class="chstage" style="background:${charBg(c)}"><div class="chfig${tab==='outfit'?'':' nah'}">${figSVG(c,tab==='outfit'?{pose:'wave',px:breit?1300:900}:breit?{crop:'halb',px:1300}:{bust:1,px:840})}</div></div>
  <div class="chside">
   <div class="card chname">${me?`<div class="sm">Dein Name</div><input id="pfn" maxlength="16" value="${esc(PED.n)}" placeholder="Name" autocomplete="off" oninput="chName(this)">`:`<div class="sm">Charakter für</div><b style="font-size:22px">${esc(PED.n)}</b>`}
    <button class="sec" onclick="chRand()">${ic('dice')} Zufällig</button></div>
   <div class="mode2 chtabs">${tabs.map(([t,l])=>`<button class="${t===tab?'':'sec'} sg" onclick="chTab('${t}')">${l}</button>`).join('')}</div>
   <div class="card">${[...CH_ORDER].map(k=>CH_PARTS.find(p=>p[0]===k)).filter(p=>p[3]===tab).map(part).join('')}</div>
   <p class="sm">${me?(K&&!K.out?'Dein Profil ist in deinem Account und auf allen deinen Geräten gleich.':'Dein Profil bleibt auf diesem Gerät.')+' Online sehen alle im Raum deinen Charakter.':'Der Charakter wird auf diesem Gerät unter dem Namen gemerkt.'}</p>
   <button class="chsave" onclick="profSave()">Speichern</button></div></div>`);
}
function profCancel(){const b=PED&&PED.back;PED=null;profBack(b)}
function profBack(b){
  if(b==='players')playersScreen();else if(b==='online')onlineMenu();
  else if(typeof b==='string'&&b.indexOf('join:')===0)joinScreen(b.slice(5).replace(/[^A-Z0-9]/g,''));
  else home();
}
function profSave(){
  if(!PED)return;const c=charOk(PED.c);if(!c)return;
  if(PED.who==='me'){
    const n=cleanName(($('pfn')||{}).value,'');
    if(!n||chDefault(n)){toast('Bitte einen Namen eingeben');const e=$('pfn');if(e)e.focus();return}
    const old=profGet().n;profSet({n,av:c});setMyName(n);
    // Spieler 1 übernimmt den Profilnamen, wenn dort noch der Standardname oder der alte Profilname steht
    if(!NET.on&&S.names.length&&(chDefault(S.names[0])||(old&&chKey(S.names[0])===chKey(old)))){S.names[0]=n;saveCfg()}
    if(NET.host&&NET.m[0]){NET.m[0].av=c;if(!NET.m.some((x,i)=>i>0&&chKey(x.name)===chKey(n)))NET.m[0].name=S.names[0]=n;hostSave()}   // offener Raum: gilt sofort
  }else charsSet(PED.n,c);
  sfx.pop();toast('✓ Gespeichert');const b=PED.back;PED=null;profBack(b);
}
/* Kleiner Profil-Knopf (Online-Menü, Beitreten): eigener Charakter + „Charakter gestalten“ */
function profMini(back){
  const p=profGet(),c=p.av;
  return `<div class="pmini" onclick="saveMyn();profOpen('${back}')">${c?charAv(c,'',44):`<div class="av" style="width:44px;height:44px;background:#2a2f45;font-size:20px">🙂</div>`}<div><b>${c?'Charakter ändern':'Charakter gestalten'}</b><small>${c?'So sehen dich die anderen':'Damit dich alle im Raum erkennen'}</small></div><em>›</em></div>`;
}
/* Getippten Namen merken, bevor der Editor öffnet */
function saveMyn(){const e=$('myn');if(e){const n=cleanName(e.value,'');if(n&&!chDefault(n)){setMyName(n);const p=profGet();if(!p.n){p.n=n;profSet(p)}}}}
/* Figuren reagieren auf eine Auflösung: l = [[Spielerindex, Stimmung, Text (fertiges HTML)], …], Stimmung 1 = Jubel, 0 = steht, -1 = „Oh nein“ */
function figRow(l,d){
  return `<div class="frow${l.length>4?' viele':''} late" style="--d:${(d||0).toFixed(2)}s">${l.map(([i,m,t])=>`<div class="fr"><div class="ff">${figOf(i,m>0?'cheer':m<0?'oh':'stand')}</div><b>${esc(nameOf(i)||'')}</b>${t?`<small>${t}</small>`:''}</div>`).join('')}</div>`;
}
/* Siegerehrung: Podest mit den ersten drei (nur Einzelwertung) – idx = Reihenfolge der Plätze (Spielerindizes).
   Die Plätze erscheinen von hinten nach vorn (podTimes, Sekunden je Platz); Tippen aufs Podest überspringt das (podSkip). */
const podStill=()=>!C.fx||matchMedia('(prefers-reduced-motion:reduce)').matches;
const podTimes=n=>podStill()?[0,0,0]:n>2?[2.5,1.4,.4]:n>1?[1.6,.5]:[.4];
let podT=[];
/* Töne und Konfetti passend zum Aufdecken, win = Knall beim ersten Platz */
function podRun(n,win){
  podT.forEach(clearTimeout);const el=document.querySelector('.podi'),t=podTimes(n),ok=()=>el&&el.isConnected;let done=false;
  const end=()=>{if(!done){done=true;win()}};
  podT=t.slice(1,n).map(s=>setTimeout(()=>{if(ok()&&!done)sfx.pop()},s*1000));
  if(t[0])podT.push(setTimeout(()=>{if(ok())end()},t[0]*1000));else end();
  if(el)el.podEnd=end;
}
function podSkip(e){if(e.classList.contains('auf'))return;const s=e.closest('.screen');e.classList.add('auf');if(s)s.classList.add('auf');if(e.podEnd)e.podEnd()}
function podiumHTML(idx,vals,unit){   // idx = Plätze in G.ents; bei Duellen steht der Spieler dazu in G.pi (-1 = Computer)
  const fig=(i,pose)=>{const p=G.pi?G.pi[i]:i;return p<0?`<div class="pbot">${botAv(84)}</div>`:figOf(p,pose)};
  const pl=idx.slice(0,3),ord=pl.length>2?[pl[1],pl[0],pl[2]]:pl.length>1?[pl[1],pl[0]]:[pl[0]];
  const rank=i=>{let r=1;for(const j of idx){if(vals[j]===vals[i])return r;r++}return r};
  const t=podTimes(pl.length);
  return `<div class="podi" onclick="podSkip(this)">${ord.map(i=>{const r=rank(i),pos=pl.indexOf(i);return `<div class="pd pd${r}" style="--d:${t[pos]}s">${r===1?`<span class="pcr">${gico('pokal',46)}</span>`:''}<div class="pf">${fig(i,r===1?'cheer':r===2?'wave':'stand')}</div><div class="pb"><b>${r}</b></div><div class="pn">${esc(G.ents[i].name)}</div><small>${vals[i]}${unit}</small></div>`}).join('')}</div>`;
}
/* Das eigene Profil spielt immer mit (nur „Ein Gerät“): Profilname steht als Spieler 1 in S.names.
   Steht dort noch ein Standardname, wird er ersetzt; fehlt das Profil, kommt es nach vorne; steht es weiter hinten, rückt es nach vorne. */
function profSync(){
  if(NET.on)return;const p=profGet();if(!p.n)return;
  const k=S.names.findIndex(n=>chKey(n)===chKey(p.n));
  if(k===0){if(S.names[0]!==p.n){S.names[0]=p.n;saveCfg()}return}
  if(k>0)S.names.splice(k,1);
  if(k<0&&S.names.length&&chDefault(S.names[0]))S.names[0]=p.n;
  else{S.names.unshift(p.n);if(S.names.length>10)S.names.pop()}
  saveCfg();
}
