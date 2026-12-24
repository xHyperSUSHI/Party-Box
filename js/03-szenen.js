/* ---------- Bildszenen für die Auflösung (Arschkarte) ----------
   szOf(q) sucht zu einer Frage die passende Szene: Landkarte, Weg, Fluss, Fläche, Abzählen, Zeitstrahl oder Höhenvergleich.
   Gemalt wird auf <canvas class="szc" data-sz="…"> von jedem Gerät selbst (wie bei den Figuren, über einen MutationObserver).
   Beim Malen nie Attribute ändern, sonst verschickt die Spiegelung alles doppelt.
   Kartendaten: js/03-karte-daten.js (Natural Earth, gemeinfrei). Orte stehen als [Länge, Breite]. */
const UNKEIN='SAH PSX KOS TWN VAT HKG MAC GRL ABW CUW SXM JEY GGY IMN ALD GIB MAF NCL TCA SPM PCN PYF MSR VIR BLM PRI AIA VGB CYM BMU SHN FRO IOT NFK COK WLF FLK NIU ASM GUM MNP'.split(' ');   // auf der Karte, aber kein UN-Mitglied
const AFRIKA='DZA AGO BEN BWA BFA BDI CPV CMR CAF TCD COM COG COD CIV DJI EGY GNQ ERI SWZ ETH GAB GMB GHA GIN GNB KEN LSO LBR LBY MDG MWI MLI MRT MUS MAR MOZ NAM NER NGA RWA STP SEN SYC SLE SOM ZAF SDS SDN TZA TGO TUN UGA ZMB ZWE'.split(' ');
const EULAND='AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE'.split(' ');
/* Fragetext (ohne „ungefähr“) → Szene */
const ARSZ={
'Wie viele Länder grenzen an China?':{t:'land',o:'CHN',w:'MNG PRK VNM LAO MMR BTN NPL IND PAK AFG TJK KGZ KAZ RUS'.split(' '),c:[100,35],r:29},
'Wie viele Länder grenzen direkt an Deutschland?':{t:'land',o:'DEU',w:'DNK POL CZE AUT CHE FRA LUX BEL NLD'.split(' '),c:[10.4,50.6],r:6.2},
'Wie viele Länder grenzen an Österreich?':{t:'land',o:'AUT',w:'DEU CZE SVK HUN SVN ITA LIE CHE'.split(' '),c:[13.3,47.6],r:4.4},
'Wie viele Mitgliedsstaaten hat die EU?':{t:'land',w:EULAND,c:[12,52],r:19.5},
'Wie viele Staaten Afrikas gehören den Vereinten Nationen an?':{t:'land',w:AFRIKA,c:[18,1],r:38},
'Wie viele Länder sind Mitglied der Vereinten Nationen?':{t:'welt'},
'Wie viele Bundesländer hat Deutschland?':{t:'land',d:'DE',w:'SH HH MV HB NI BE BB ST NW SN TH HE RP SL BW BY'.split(' '),c:[10.4,51.15],r:4.4},
'Wie viele Kantone hat die Schweiz?':{t:'land',d:'CH',w:'SH BS BL JU TG AG SO ZH AR AI SG ZG LU NE BE SZ NW OW GL UR FR VD GE VS GR TI'.split(' '),c:[8.22,46.8],r:1.22},
'Wie lang ist der Rhein?':{t:'fluss',k:'rhein',o:[['Basel',7.59,47.56],['Köln',6.96,50.94],['Rotterdam',4.48,51.92]]},
'Wie lang ist die Donau?':{t:'fluss',k:'donau',o:[['Wien',16.37,48.21],['Budapest',19.04,47.5],['Belgrad',20.46,44.82]]},
'Wie lang ist die Elbe?':{t:'fluss',k:'elbe',o:[['Dresden',13.74,51.05],['Magdeburg',11.63,52.13],['Hamburg',9.99,53.55]]},
'Wie lang ist die Isar?':{t:'fluss',k:'isar',o:[['Bad Tölz',11.56,47.76],['München',11.58,48.14],['Landshut',12.15,48.54]]},
'Wie lang ist der Nil?':{t:'fluss',k:'nil',o:[['Khartum',32.53,15.6],['Assuan',32.9,24.09],['Kairo',31.24,30.04]]},
'Wie lang ist der Amazonas?':{t:'fluss',k:'amazonas',o:[['Iquitos',-73.25,-3.75],['Manaus',-60.02,-3.12]]},
'Wie lang ist der Eurotunnel zwischen Frankreich und England?':{t:'weg',p:[[1.14,51.09],[1.81,50.92]],n:['Folkestone','Calais'],e:1},
'Wie lang ist der Gotthard-Basistunnel?':{t:'weg',p:[[8.65,46.84],[8.91,46.38]],n:['Erstfeld','Bodio'],e:1,z:1},
'Wie lang ist der Suezkanal?':{t:'weg',p:[[32.31,31.26],[32.56,29.93]],n:['Port Said','Sues'],e:1},
'Wie lang ist das Great Barrier Reef?':{t:'fluss',l:[[143.9,-10.7],[144.1,-12.5],[145,-14.3],[146,-16.5],[147.6,-18.4],[150,-20],[152.3,-22],[152.7,-24.5]],o:[['Cairns',145.77,-16.92],['Brisbane',153.03,-27.47]]},
'Wie lang ist der Erdumfang am Äquator?':{t:'erde'},
'Wie groß ist die Fläche Deutschlands?':{t:'flaeche',k:'DEU'},'Wie groß ist die Fläche Österreichs?':{t:'flaeche',k:'AUT'},'Wie groß ist die Fläche Bayerns?':{t:'flaeche',d:'DE',k:'BY'},
'Wie groß ist die Fläche des Bodensees?':{t:'flaeche',d:'bodensee',k:'BODENSEE'},'Wie groß ist die Sahara?':{t:'flaeche',d:'sahara',k:'SAHARA'},
'20 Leute stoßen an, jeder genau einmal mit jedem. Wie oft klirrt es?':{t:'zahl',k:'klirr'}
};
/* Abzählen: Anfang der Frage → Form. Was hier fehlt, erscheint als Punkte. */
const ARZ=[['Wie viele Tasten hat ein Standard-Klavier','klavier'],['Wie viele Felder hat ein Schachbrett','brett'],['Wie viele Felder hat das klassische Monopoly','rand'],['Wie viele Elemente hat das Periodensystem','pse'],['Wie viele Karten hat','karte'],['Wie viele Zähne hat','zahn'],['Wie viele Milchzähne','zahn'],
['Wie viele Tage hat ein Schaltjahr','jahr'],['Wie viele Augen hat ein Würfel','wuerfel'],['Wie viele Steine hat ein Domino','domino'],['Wie viele farbige Flächen','zauber'],['Wie viele rote Kugeln','snooker'],['Wie viele Buchstaben hat das griechische','abc'],['Wie viele Sterne hat die Flagge der Euro','euflagge'],['Wie viele Sterne hat die Flagge der USA','usasterne'],['Wie viele Streifen hat die Flagge','streifen'],
['Wie viele Sitze hat der aktuelle Bundestag','sitze'],['Wie viele Stücke ergibt eine Pizza','pizza'],['Wie viele Ecken hat eine typische Schnee','flocke'],['Wie viele Herzen','herz'],['Wie oft wurde Deutschland Fußball','stern'],['Wie alt wurde','kerze'],['Wie viele Hühnereier','ei'],['Wie viele Eier','ei'],['Wie viele 2-Euro','muenze'],['Wie viele 1-Cent','cent'],['Wie viele DIN-A4','blatt'],['Wie viele Bände','buch'],
['Wie viele Chromosomen','chromo'],['Wie viele Tore','ball'],['Wie viele Bundesliga-Tore','ball'],['Wie viele Spiele hat eine Bundesliga','ball'],['Wie viele Tischtennis','weiss'],['Wie viele Geschenke','geschenk'],['Wie viele Rippen','rippe'],['Wie viele Zeitzonen','uhr'],['Wie viele Oscars','stern'],['Wie viele Äpfel','apfel'],['Wie viele Brötchen','brot']];
const JAHRE=[[79,'Pompeji'],[476,'Ende Westroms'],[800,'Karl der Große'],[1066,'Hastings'],[1158,'München'],[1215,'Magna Carta'],[1453,'Fall Konstantinopels'],[1492,'Kolumbus'],[1517,'Luthers Thesen'],[1618,'Dreißigjähriger Krieg'],[1776,'Unabhängigkeit der USA'],[1789,'Französische Revolution'],[1791,'Brandenburger Tor'],[1810,'Erstes Oktoberfest'],[1815,'Waterloo'],[1818,'„Stille Nacht“'],[1835,'Erste dt. Eisenbahn'],[1869,'Neuschwanstein'],[1880,'Kölner Dom fertig'],[1886,'Erstes Auto'],[1889,'Eiffelturm'],[1895,'Röntgenstrahlen'],[1900,'FC Bayern'],[1903,'Erster Motorflug'],[1908,'Ford Model T'],[1912,'Titanic'],[1914,'Erster Weltkrieg'],[1922,'Tutanchamun'],[1928,'Penicillin'],[1930,'Erste Fußball-WM'],[1932,'Lego'],[1937,'Volkswagen'],[1939,'Zweiter Weltkrieg'],[1949,'Bundesrepublik'],[1954,'Wunder von Bern'],[1957,'Sputnik'],[1961,'Mauerbau'],[1963,'Erste Bundesliga'],[1969,'Mondlandung'],[1974,'Playmobil'],[1977,'Star Wars'],[1986,'Tschernobyl'],[1989,'Mauerfall'],[1992,'Erste SMS'],[1997,'Harry Potter'],[1998,'Google'],[2001,'Wikipedia'],[2002,'Euro'],[2005,'YouTube'],[2007,'Erstes iPhone'],[2010,'Instagram'],[2017,'Elbphilharmonie'],[2020,'Flughafen BER']];
const SZMASS=/^(Liter|ml|bar|€|Pixel|Schläge|Atemzüge|Haare|Billionen km)$/;
function szOf(q){
  if(q.own)return null;
  const t=q[0].replace(' ungefähr?','?').replace(' ungefähr ',' '),a=q[1];let m;
  if(ARSZ[t])return ARSZ[t];
  if(m=t.match(/^Wie weit ist es in Luftlinie von (.+) nach (.+)\?$/)){const o=n=>CITY.find(c=>c[0]===n),x=o(m[1]),y=o(m[2]);return x&&y?{t:'weg',p:[[x[2],x[1]],[y[2],y[1]]],n:[m[1],m[2]]}:null}
  if(m=t.match(/^Wie viele Meter ist (.+) höher als (.+)\?$/)){const o=n=>MOUNT.find(c=>c[0]===n)||BUILD.find(c=>c[0]===n),x=o(m[1]),y=o(m[2]);return x&&y?{t:'paar',b:MOUNT.includes(x)?1:0,l:[x,y].map(z=>[cap(z[0].replace(/^(der|die|das) /,'').replace(/ \(.*/,'')),z[1]])}:null}
  if(q[2]==='Jahr')return {t:'zeit',y:0,r:1};
  if(q.j)return {t:'zeit',y:q.j[0],r:q.j[1],n:q.j[2]};   // erzeugte Fragen: v Jahre nach (r=1) oder vor (r=-1) dem Jahr y
  if(m=t.match(/^Was ergibt (\d+) × (\d+)\?$/))return {t:'zahl',k:'mal',m:[+m[1],+m[2]]};
  if(m=t.match(/^Wie viele Ziffern hat (?:die Zahl 2 hoch )?(\d+)/)){let z=1n;for(let i=1n;i<=BigInt(m[1]);i++)z*=/ 2 hoch /.test(t)?2n:i;return {t:'zahl',k:'ziffern',z:String(z)}}
  const mehr=szMehr(q,t);if(mehr)return mehr;
  const art=arArt(q),alt=/^Wie alt wurde/.test(t);
  if((art==='menge'&&!SZMASS.test(q[2])||alt||/Schaltjahr\?$/.test(t))&&Number.isInteger(a)&&a>1&&a<=700){const f=ARZ.find(z=>t.startsWith(z[0]));return {t:'zahl',k:f?f[1]:'punkt'}}
  return null;
}
/* Dauer der Auflösung in Sekunden: Karten und lange Zählungen brauchen etwas länger */
const szDauer=s=>s.t==='land'?(s.w.length>12?4.6:3.8):s.t==='welt'||s.t==='erde'?5:s.t==='rechen'||s.t==='licht'?4:3.2;

/* ---------- Karte ---------- */
const KPAK={};
function kdat(d){   // Umrisse einmal auspacken: [{k,n,p:[[ring…]…],m:Mittelpunkt}]
  if(KPAK[d])return KPAK[d];
  const S=KDAT[d],A=S.A.map(kzug);
  return KPAK[d]=S.L.map(([k,n,ps])=>{
    const p=ps.map(rs=>rs.map(r=>{let o=[];r.forEach(i=>{const l=i<0?A[~i].slice().reverse():A[i];o=o.concat(o.length?l.slice(1):l)});return o}));
    let s=0,x=0,y=0;const r=p[0][0];for(let i=0,j=r.length-1;i<r.length;j=i++){const c=r[j][0]*r[i][1]-r[i][0]*r[j][1];s+=c;x+=(r[i][0]+r[j][0])*c;y+=(r[i][1]+r[j][1])*c}
    return {k,n,p,m:Math.abs(s)<1e-6?r[0]:[x/3/s,y/3/s]};
  });
}
function kzug(s){let i=0,x=0,y=0;const o=[],n=()=>{let v=0,m=1,d;do{let c=s.charCodeAt(i++);if(c===33)c=92;d=c-59;v+=(d&31)*m;m*=32}while(d>31);return v%2?-(v+1)/2:v/2};while(i<s.length){x+=n();y+=n();o.push([x/200,y/200])}return o}
const RAD=Math.PI/180;
function kugel(c,R,cx,cy){   // Blick von oben auf die Erdkugel; Punkte auf der Rückseite landen am Rand
  const l0=c[0]*RAD,s0=Math.sin(c[1]*RAD),c0=Math.cos(c[1]*RAD);
  return p=>{const l=p[0]*RAD-l0,f=p[1]*RAD,cf=Math.cos(f),sf=Math.sin(f),cl=Math.cos(l);let x=cf*Math.sin(l),y=c0*sf-s0*cf*cl;const v=s0*sf+c0*cf*cl;if(v<0){const h=Math.hypot(x,y)||1;x/=h;y/=h}return [cx+x*R,cy-y*R,v>0]};
}
const vek=p=>{const f=p[1]*RAD,l=p[0]*RAD;return [Math.cos(f)*Math.cos(l),Math.cos(f)*Math.sin(l),Math.sin(f)]};
const ort=v=>[Math.atan2(v[1],v[0])/RAD,Math.asin(Math.max(-1,Math.min(1,v[2]/Math.hypot(...v))))/RAD];
const kwinkel=(a,b)=>{const p=vek(a),q=vek(b);return Math.acos(Math.max(-1,Math.min(1,p[0]*q[0]+p[1]*q[1]+p[2]*q[2])))};
function kbogen(a,b,t){const w=kwinkel(a,b),p=vek(a),q=vek(b),s=Math.sin(w)||1,u=Math.sin((1-t)*w)/s,v=Math.sin(t*w)/s;return ort([0,1,2].map(i=>p[i]*u+q[i]*v))}   // Punkt auf dem kürzesten Weg, t>1 = darüber hinaus
const KFA={meer:'#20264a',land:'#4d4569',rand:'#20264a',an:'#f0b63f',mitte:'#8d7be0',text:'#f7f2ea'};
function kpfad(c,P){
  const o=new Path2D();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,see=false;
  for(const p of c.p){const rs=p.map(r=>r.map(P));if(!rs[0].some(z=>z[2]))continue;see=true;
    for(const r of rs){r.forEach((z,i)=>{i?o.lineTo(z[0],z[1]):o.moveTo(z[0],z[1]);if(z[0]<x0)x0=z[0];if(z[0]>x1)x1=z[0];if(z[1]<y0)y0=z[1];if(z[1]>y1)y1=z[1]});o.closePath()}}
  return see?{o,g:Math.max(x1-x0,y1-y0),b:[x0,y0,x1,y1]}:null;
}
function kland(x,e,f,w){if(!e)return;x.fillStyle=f;x.fill(e.o,'evenodd');x.lineWidth=w||.8;x.strokeStyle=KFA.rand;x.stroke(e.o)}
function kpunkt(x,p,f){if(!p[2])return;x.beginPath();x.arc(p[0],p[1],2.6,0,7);x.fillStyle=f;x.fill()}
function kgrund(x,W,H,P,R,cx,cy){   // Meer, bei der ganzen Kugel mit Rand
  if(R<Math.hypot(W,H)*.6){x.fillStyle='#17132a';x.fillRect(0,0,W,H);const g=x.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);g.addColorStop(0,'#33407a');g.addColorStop(1,'#1b2044');x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle=g;x.fill();x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();return true}
  x.fillStyle=KFA.meer;x.fillRect(0,0,W,H);x.save();return true;
}
/* Beschriftung ohne Überlappung: b = belegte Kästen */
function ktext(x,t,px,py,W,H,b,o={}){
  const s=o.s||12;x.font=`700 ${s}px "Red Hat Text",system-ui,sans-serif`;const w=x.measureText(t).width,h=s+3;
  for(const [dx,dy] of o.fest?[[0,0]]:[[0,0],[0,-h],[0,h],[w/2+8,0],[-w/2-8,0],[w/2+6,-h],[-w/2-6,-h],[w/2+6,h],[-w/2-6,h]]){
    const k=[px+dx-w/2-2,py+dy-h/2,px+dx+w/2+2,py+dy+h/2];
    if(k[0]<4||k[1]<4||k[2]>W-4||k[3]>H-3||b.some(c=>c[0]<k[2]&&c[2]>k[0]&&c[1]<k[3]&&c[3]>k[1]))continue;
    b.push(k);const f=()=>{x.font=`700 ${s}px "Red Hat Text",system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=3.5;x.strokeStyle='rgba(20,16,36,.85)';x.strokeText(t,px+dx,py+dy);x.fillStyle=o.f||KFA.text;x.fillText(t,px+dx,py+dy)};
    return f;
  }
  return null;
}
function kfest(W,H,f){let c=null;return x=>{   // unbewegten Untergrund nur einmal malen
  if(!c){const r=x.getTransform().a||1;c=document.createElement('canvas');c.width=Math.round(W*r);c.height=Math.round(H*r);const y=c.getContext('2d');y.scale(r,r);f(y)}x.drawImage(c,0,0,W,H)}}
const szE=k=>k<=0?0:k>=1?1:k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const zw=(v,a,b)=>Math.max(a,Math.min(b,v));

/* Jede Szene: (Daten d, Breite, Höhe) → Funktion(x, k 0…1 = Fortschritt mit Bremsen, n 0…1 = Zeit nach dem Ende) */
const SZ={
land(d,W,H){
  const s=d.s,set=s.d||'land',R=Math.min(W,H*1.12)/2/Math.sin(s.r*RAD),cx=W/2,cy=H/2,P=kugel(s.c,R,cx,cy),m={};
  const base=kdat('land').filter(c=>set==='land'||c.k!==(set==='DE'?'DEU':'CHE')).map(c=>[c,kpfad(c,P)]);
  (set==='land'?base:kdat(set).map(c=>[c,kpfad(c,P)])).forEach(z=>m[z[0].k]=z);
  const N=s.w.length,b=[],lab=s.w.map(k=>m[k]).map(([c,e])=>{const q=P(c.m);let r=q;if(e){const v=[Math.max(e.b[0],0),Math.max(e.b[1],0),Math.min(e.b[2],W),Math.min(e.b[3],H)];if(q[0]<20||q[0]>W-20||q[1]<12||q[1]>H-12)r=[zw(q[0],v[0]+30,Math.max(v[0]+30,v[2]-30)),zw(q[1],v[1]+12,Math.max(v[1]+12,v[3]-12))]}return [c,e,r]});
  const mit=s.o&&ktext({font:'',measureText:t=>({width:t.length*8})},m[s.o][0].n,...P(m[s.o][0].m).slice(0,2),W,H,b,{s:14,f:'#fff'});
  const grund=kfest(W,H,y=>{kgrund(y,W,H,P,R,cx,cy);base.forEach(([c,e])=>kland(y,e,KFA.land));if(set!=='land')Object.values(m).forEach(([c,e])=>kland(y,e,'#6b5f93'));if(s.o)kland(y,m[s.o][1],KFA.mitte);y.restore()});
  let txt=null;
  return (x,k)=>{
    if(!txt)txt=lab.map(([c,e,r])=>N>16&&(!e||e.g<34)?null:ktext(x,c.n,r[0],r[1],W,H,b,{s:N>16?10.5:12}));
    grund(x);
    const v=k*N+(k>=1?0:.0001);
    lab.forEach(([c,e,r],i)=>{const z=zw((v-i)*1.6,0,1);if(z<=0||v<i+.02&&k<1)return;x.globalAlpha=z;kland(x,e,i===Math.floor(v-.001)&&k<1?'#ffe09a':KFA.an,1);if(!e||e.g<7)kpunkt(x,P(c.m),KFA.an);x.globalAlpha=1});
    lab.forEach((l,i)=>{if(txt[i]&&v>=i+.4)txt[i]()});
    if(mit){x.font='800 14px "Red Hat Text",system-ui,sans-serif';const q=P(m[s.o][0].m);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(m[s.o][0].n,q[0],q[1])}
    if(N>16&&k>0&&k<1){const l=lab[Math.min(N-1,Math.floor(v))];szTitel(x,l[0].n,W)}
  };
},
welt(d,W,H){
  const L=kdat('land'),un=L.filter(c=>!UNKEIN.includes(c.k)).sort((a,b)=>(a.m[0]+390)%360-(b.m[0]+390)%360),nr=new Map(un.map((c,i)=>[c,i])),lg=un.map(c=>(c.m[0]+390)%360-30),R=Math.min(W,H)/2-8;
  const mitte=v=>{let s=0,g=0;lg.forEach((l,i)=>{const w=Math.exp(-(((i-v)/14)**2));s+=l*w;g+=w});return s/g-14};   // Blick folgt den Ländern, die gerade gezählt werden
  return (x,k,n)=>{const v=k*un.length,P=kugel([mitte(v)+szE(n)*75,18],R,W/2,H/2);
    kgrund(x,W,H,P,R,W/2,H/2);
    for(const l of L){const e=kpfad(l,P),i=nr.get(l),an=i!=null&&i<v&&k>0;kland(x,e,an?(v-i<3&&k<1?'#ffe09a':KFA.an):KFA.land,.6);if(an&&(!e||e.g<4))kpunkt(x,P(l.m),KFA.an)}
    x.restore();if(k>0&&k<1)szTitel(x,un[Math.min(un.length-1,Math.floor(v))].n,W)};
},
erde(d,W,H){
  const L=kdat('land'),R=Math.min(W,H)/2-14;
  return (x,k,n)=>{const P=kugel([10+k*360,16],R,W/2,H/2);kgrund(x,W,H,P,R,W/2,H/2);for(const l of L)kland(x,kpfad(l,P),KFA.land,.6);x.restore();
    const z=(a,b,f,w)=>{x.beginPath();let on=false;for(let l=a;l<=b;l+=3){const p=P([l,0]);if(p[2]){on?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);on=true}else on=false}x.strokeStyle=f;x.lineWidth=w;x.lineCap='round';x.stroke()};
    z(-180,180,'rgba(255,255,255,.3)',1.5);if(k>0)z(10,10+k*360,KFA.an,5);const p=P([10+k*360,0]);kpunkt(x,[p[0],p[1],true],'#fff')};
},
weg(d,W,H){
  const [a,b]=d.s.p,w=kwinkel(a,b),c=kbogen(a,b,.5),T=kugel(c,1,0,0),A=T(a),B=T(b),mx=Math.max(Math.abs(A[0]),Math.abs(B[0])),my=Math.max(Math.abs(A[1]),Math.abs(B[1]));
  const R=Math.min(Math.max(Math.min((W/2-58)/mx,(H/2-(d.s.x?60:44))/my),H/2-14),40000),cx=W/2,cy=H/2-(d.s.x?14:0),P=kugel(c,R,cx,cy);
  const de=w<.2?kdat('DE').map(e=>kpfad(e,P)):null,ch=d.s.z?kdat('CH').map(e=>kpfad(e,P)):null,E=kdat('land').map(e=>[e,kpfad(e,P)]).filter(z=>z[1]&&z[1].b[2]>0&&z[1].b[0]<W&&z[1].b[3]>0&&z[1].b[1]<H);
  const grund=kfest(W,H,x=>{kgrund(x,W,H,P,R,cx,cy);E.forEach(z=>kland(x,z[1],KFA.land));if(de)de.forEach(e=>{if(e){x.strokeStyle='rgba(32,38,74,.55)';x.lineWidth=.7;x.stroke(e.o)}});if(d.s.b)kdat('DE').forEach((e,i)=>e.n===d.s.b&&de[i]&&kland(x,de[i],'#8d7be0',1));if(ch)ch.forEach(e=>{if(e){kland(x,e,'#6b5f93',.6)}});x.restore();});
  const pa=P(a),pb=P(b);let t=null,gt=[];
  const strich=(x,t1,f,br,ds)=>{x.beginPath();const n=60;for(let i=0;i<=n;i++){const p=P(kbogen(a,b,t1*i/n));i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}x.strokeStyle=f;x.lineWidth=br;x.lineCap='round';x.setLineDash(ds||[]);x.stroke();x.setLineDash([])};
  return (x,k,n)=>{
    if(!t){const o=[[pa[0]-9,pa[1]-9,pa[0]+9,pa[1]+9],[pb[0]-9,pb[1]-9,pb[0]+9,pb[1]+9]],s=pa[1]>pb[1]?1:-1;t=[ktext(x,d.s.n[0],pa[0],pa[1]+18*s,W,H,o,{s:14}),ktext(x,d.s.n[1],pb[0],pb[1]-18*s,W,H,o,{s:14})];
      if(!d.s.e)d.g.forEach(([nm,v])=>{const f=v/d.a;if(!(f>0)||f*w>Math.PI)return;const p=P(kbogen(a,b,f));if(!p[2]||p[0]<8||p[0]>W-8||p[1]<8||p[1]>H-8)return;gt.push([p,ktext(x,nm,p[0],p[1]-13,W,H,o,{s:11,f:'#d5c9df'})])});
      const lb=E.map(([e,q])=>[e,q,P(e.m)]).filter(z=>z[1].g>60&&z[2][2]).sort((p,q)=>q[1].g-p[1].g).slice(0,9);t.push(...lb.map(z=>ktext(x,z[0].n,z[2][0],z[2][1],W,H,o,{s:10.5,f:'rgba(247,242,234,.55)'})))}
    grund(x);
    t.slice(2).forEach(f=>f&&f());
    if(d.s.x&&!(k>0))return;   // hier würden Ziel und Strecke die Antwort verraten
    strich(x,1,'rgba(255,255,255,.35)',1.5,[3,6]);if(k>0)strich(x,k,KFA.an,5);
    [pa,pb].forEach((p,i)=>{x.beginPath();x.arc(p[0],p[1],7,0,7);x.fillStyle='#1c1204';x.fill();x.beginPath();x.arc(p[0],p[1],5,0,7);x.fillStyle=i&&k<1?'#fff':KFA.an;x.fill()});
    if(k>0&&k<1){const p=P(kbogen(a,b,k));kpunkt(x,[p[0],p[1],true],'#fff')}
    t.slice(0,2).forEach(f=>f&&f());
    if(n>0){x.globalAlpha=n;gt.forEach(([p,f])=>{x.beginPath();x.arc(p[0],p[1],4,0,7);x.fillStyle='#d5c9df';x.fill();x.lineWidth=1.5;x.strokeStyle='#1c1204';x.stroke();if(f)f()});x.globalAlpha=1}
    if(d.s.x)szFuss(x,d.s.x,W,H,n);
  };
},
fluss(d,W,H){
  const l=d.s.l||kzug(KDAT.R[d.s.k]),xs=l.map(p=>p[0]),ys=l.map(p=>p[1]),c=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2],T=l.map(kugel(c,1,0,0));
  const R=Math.min((W/2-34)/Math.max(...T.map(p=>Math.abs(p[0]))),(H/2-20)/Math.max(...T.map(p=>Math.abs(p[1])))),P=kugel(c,R,W/2,H/2),Z=l.map(P),E=kdat('land').map(e=>[e,kpfad(e,P)]).filter(z=>z[1]),o=d.s.o.map(z=>P([z[1],z[2]]));
  const len=[0];for(let i=1;i<Z.length;i++)len.push(len[i-1]+Math.hypot(Z[i][0]-Z[i-1][0],Z[i][1]-Z[i-1][1]));
  const grund=kfest(W,H,x=>{kgrund(x,W,H,P,R,W/2,H/2);E.forEach(z=>kland(x,z[1],KFA.land));x.restore();});
  let t=null;const zug=(x,f,st,br)=>{const G=len.at(-1)*f;x.beginPath();x.moveTo(Z[0][0],Z[0][1]);let q=Z[0];for(let i=1;i<Z.length;i++){if(len[i]>G){const u=(G-len[i-1])/(len[i]-len[i-1]);q=[Z[i-1][0]+(Z[i][0]-Z[i-1][0])*u,Z[i-1][1]+(Z[i][1]-Z[i-1][1])*u];x.lineTo(q[0],q[1]);break}q=Z[i];x.lineTo(q[0],q[1])}x.strokeStyle=st;x.lineWidth=br;x.lineCap=x.lineJoin='round';x.stroke();return q};
  return (x,k)=>{
    if(!t){const b=o.map(p=>[p[0]-5,p[1]-5,p[0]+5,p[1]+5]);t=d.s.o.map((z,i)=>ktext(x,z[0],o[i][0]+(o[i][0]>W/2?-1:1)*(x.measureText(z[0]).width/2+24),o[i][1],W,H,b,{s:13}));
      t.push(...E.map(([e,q])=>[e,q,P(e.m)]).filter(z=>z[1].g>60&&z[2][2]).sort((p,q)=>q[1].g-p[1].g).slice(0,10).map(z=>ktext(x,z[0].n,z[2][0],z[2][1],W,H,b,{s:10.5,f:'rgba(247,242,234,.5)'})))}
    grund(x);
    t.slice(o.length).forEach(f=>f&&f());
    zug(x,1,'rgba(150,180,255,.35)',2);if(k>0){const q=zug(x,k,KFA.an,4.5);if(k<1)kpunkt(x,[q[0],q[1],true],'#fff')}
    o.forEach(p=>{x.beginPath();x.arc(p[0],p[1],4,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=2;x.strokeStyle='#1c1204';x.stroke()});t.slice(0,o.length).forEach(f=>f&&f())};
},
flaeche(d,W,H){
  const c=kdat(d.s.d||'land').find(c=>c.k===d.s.k),r=c.p[0][0],xs=r.map(p=>p[0]),ys=r.map(p=>p[1]),m=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2],T=r.map(kugel(m,1,0,0));
  const g=d.g.map(([n,v])=>[n,v>0?Math.sqrt(v/d.a):0]).filter(z=>z[1]>.05).sort((a,b)=>b[1]-a[1]),mx=Math.min(2,Math.max(1,...g.map(z=>z[1])));
  const R=Math.min((W/2-20)/Math.max(...T.map(p=>Math.abs(p[0]))),(H/2-18)/Math.max(...T.map(p=>Math.abs(p[1]))))/mx,e=kpfad(c,kugel(m,R,0,0)),o=r.map(kugel(m,R,0,0)).reduce((p,q)=>q[1]<p[1]?q:p);let t=null;
  return (x,k)=>{x.fillStyle=KFA.meer;x.fillRect(0,0,W,H);
    const f=(s,fn)=>{x.save();x.translate(W/2,H/2);x.scale(s,s);fn(s);x.restore()};
    if(k>0)f(Math.sqrt(k),()=>{x.fillStyle=KFA.an;x.fill(e.o,'evenodd')});
    if(!t){const b=[];t=g.map(([n,s])=>ktext(x,n,zw(W/2+o[0]*s,40,W-40),H/2+o[1]*s+9,W,H,b,{s:12}))}
    g.forEach(([n,s],i)=>{f(s,()=>{x.strokeStyle='rgba(20,16,36,.7)';x.lineWidth=3/s;x.stroke(e.o);x.setLineDash([5/s,4/s]);x.strokeStyle='#fff';x.lineWidth=1.5/s;x.stroke(e.o)});if(t[i])t[i]()})};
},
paar(d,W,H){
  const [A,B]=d.s.l,u=H-34,sc=(u-30)/A[1],xs=[W*.3,W*.7],br=Math.min(W*.22,105);
  return (x,k)=>{
    [A,B].forEach(([n,h],i)=>{const y=u-h*sc,cx=xs[i];x.fillStyle=i?'#5d5285':'#7a6cb0';
      if(d.s.b){x.beginPath();x.moveTo(cx-br,u);x.lineTo(cx-br*.42,u-h*sc*.52);x.lineTo(cx-br*.3,u-h*sc*.48);x.lineTo(cx,y);x.lineTo(cx+br*.36,u-h*sc*.58);x.lineTo(cx+br*.48,u-h*sc*.6);x.lineTo(cx+br,u);x.fill();
        x.save();x.clip();x.fillStyle='rgba(255,255,255,.85)';const s=h*sc*.2;x.beginPath();x.moveTo(cx-br,y-2);x.lineTo(cx+br,y-2);x.lineTo(cx+br,y+s*.8);for(let j=0;j<=8;j++)x.lineTo(cx+br*.4-br*.1*j,y+s*(j%2?1.15:.75));x.fill();x.restore()}
      else{const w=Math.min(46,br*.5);x.fillRect(cx-w/2,u-h*sc*.62,w,h*sc*.62);x.fillRect(cx-w*.34,u-h*sc*.84,w*.68,h*sc*.3);x.fillRect(cx-1.5,y,3,h*sc*.2);x.fillStyle='rgba(255,224,154,.5)';for(let r=0;r<h*sc*.6-12;r+=11)for(let q=0;q<3;q++)x.fillRect(cx-w/2+6+q*(w-12-5)/2,u-8-r-3,5,5)}
      x.font='700 14px "Red Hat Text",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=KFA.text;x.fillText(n,cx,u+16,W*.44)});
    x.fillStyle='rgba(255,255,255,.25)';x.fillRect(12,u,W-24,1.5);
    const y0=u-B[1]*sc,y1=u-A[1]*sc,y=y0+(y1-y0)*k;x.setLineDash([4,5]);x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=1.2;x.beginPath();x.moveTo(12,y0);x.lineTo(W-12,y0);x.stroke();x.setLineDash([]);
    if(k>0){x.strokeStyle=KFA.an;x.lineWidth=2;x.beginPath();x.moveTo(xs[0]-20,y);x.lineTo(W/2+8,y);x.stroke();x.fillStyle=KFA.an;x.fillRect(W/2-4,y,8,Math.max(1,y0-y))}};
},
zeit(d,W,H){
  const s=d.s,X=v=>20+(v-d.f)/(d.to-d.f)*(W-40),jv=y=>(y-s.y)*s.r,u=H-14,st=(u-34)/4,ax=X(d.a);let L=null;
  return (x,k,n)=>{
    if(!L){x.font='700 13px "Red Hat Text",system-ui,sans-serif';const b=[[ax-3,0,ax+3,H]];if(s.y)b.push([ax-32,0,ax+32,30],[X(0)-8,0,X(0)+60,30],[X(0)-2,0,X(0)+2,H]);L=[];
      const nah=Math.abs(d.to-d.f)*.02;
      JAHRE.map(([y,t])=>[y,t,jv(y)]).filter(z=>z[2]>d.f&&z[2]<=d.to&&Math.abs(z[2]-d.a)>nah&&(!s.y||z[2]>nah)).map(z=>[z,(z[0]*7919)%97]).sort((p,q)=>p[1]-q[1]).forEach(([z])=>{const px=X(z[2]),w=Math.max(x.measureText(z[1]).width,30),r=px+w+8>W;
        for(let l=0;l<4;l++){const y=38+st*l,k=[r?px-w-8:px,y-2,r?px+2:px+w+8,y+31];if(k[0]<2||b.some(c=>c[0]<k[2]&&c[2]>k[0]&&c[1]<k[3]&&c[3]>k[1])||b.some(c=>c[0]<px+3&&c[2]>px-3&&c[3]>k[3]))continue;b.push(k,[px-2,y,px+2,u]);L.push({z,px,y,r});break}});
    }
    if(L.length<2){const sp=d.to-d.f,g=[1,2,5,10,20,25,50,100,200,500].find(z=>sp/z<=6)||1000;x.font='700 13px "Red Hat Text",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=x.strokeStyle='rgba(247,242,234,.45)';x.lineWidth=1;const y0=d.f+s.y*s.r;for(let y=Math.ceil(y0/g)*g;y<=y0+sp;y+=g){const px=X(y-s.y*s.r);if(px<22||px>W-22||Math.abs(px-ax)<24)continue;x.beginPath();x.moveTo(px,u-8);x.lineTo(px,u);x.stroke();x.fillText(String(Math.abs(y)),px,u-20)}}
    x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=1;x.beginPath();x.moveTo(12,u);x.lineTo(W-12,u);x.stroke();
    const v=d.f+(d.a-d.f)*k,vx=X(v);
    if(k>0){const g=x.createLinearGradient(vx-90,0,vx,0);g.addColorStop(0,'rgba(240,182,63,0)');g.addColorStop(1,'rgba(240,182,63,.28)');x.fillStyle=g;x.fillRect(Math.max(0,vx-90),0,Math.min(90,vx),H)}
    L.forEach(l=>{const da=k>0&&l.z[2]<=v,al=da?zw((v-l.z[2])/(d.to-d.f)*18+(k>=1?1:0),0,1):n*.45;if(al<=0)return;x.globalAlpha=al;x.strokeStyle=da?KFA.an:'#b9adc6';x.lineWidth=1.5;x.beginPath();x.moveTo(l.px,u);x.lineTo(l.px,l.y);x.stroke();x.beginPath();x.arc(l.px,u,3.5,0,7);x.fillStyle=x.strokeStyle;x.fill();
      x.textAlign=l.r?'right':'left';x.textBaseline='top';const tx=l.px+(l.r?-6:6);x.font='800 13px "Red Hat Display",system-ui,sans-serif';x.fillStyle=da?KFA.an:'#b9adc6';x.fillText(l.z[0],tx,l.y);x.font='700 13px "Red Hat Text",system-ui,sans-serif';x.fillStyle=KFA.text;x.fillText(l.z[1],tx,l.y+15);x.globalAlpha=1});
    const fahne=(px,t)=>{x.font='900 16px "Red Hat Display",system-ui,sans-serif';const w=x.measureText(t).width+16,q=zw(px-w/2,4,W-w-4);x.fillStyle=KFA.an;x.fillRect(px-1.5,24,3,u-24);x.beginPath();x.roundRect(q,2,w,25,8);x.fill();x.fillStyle='#1c1204';x.textAlign='center';x.textBaseline='middle';x.fillText(t,q+w/2,15)};
    if(s.y){fahne(X(0),s.n||String(s.y));if(k>0)fahne(vx,String(Math.round(s.y+s.r*v)))}
    else if(k>0){x.fillStyle=KFA.an;x.fillRect(vx-1.5,0,3,u)}
  };
},
zahl(d,W,H){
  const s=d.s,n=d.a,f=SZL[s.k]||SZL.punkt,L=f(n,W,H,s),G=SZG[L.g||'punkt'],ta=Math.max(1,n*.04);
  return (x,k)=>{if(L.vor)L.vor(x,k);const v=k*(n+ta);for(let i=0;i<L.length&&i<v;i++){const p=zw((v-i)/ta,0,1),l=L[i],z=p<1?.4+.75*p-(p>.8?(p-.8)*.75:0):1;x.save();x.globalAlpha=Math.min(1,p*2);x.translate(l[0],l[1]);x.scale(z,z);if(k<1&&v-i<ta*1.5&&!L.ruhig){x.shadowColor=KFA.an;x.shadowBlur=10}(l[4]||G)(x,l[2],i,l[3]);x.restore()}if(L.nach)L.nach(x,k)};
}};
function szTitel(x,t,W){x.font='800 16px "Red Hat Display",system-ui,sans-serif';const w=x.measureText(t).width+22;x.fillStyle='rgba(23,17,31,.82)';x.beginPath();x.roundRect((W-w)/2,8,w,28,9);x.fill();x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(t,W/2,23)}

/* Formen: (x, Größe s, Nummer i, Zusatz) – Mittelpunkt liegt bei 0,0 */
const kr=(x,r,f)=>{x.beginPath();x.arc(0,0,r,0,7);x.fillStyle=f;x.fill()},rr=(x,w,h,r,f)=>{x.beginPath();x.roundRect(-w/2,-h/2,w,h,r);x.fillStyle=f;x.fill()};
const schrift=(x,t,s,f,g=800)=>{x.font=`${g} ${s}px "Red Hat Display",system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=f;x.fillText(t,0,s*.06)};
const WF=['#d8483f','#f0b63f','#6fd6ae','#4aa3e0','#f7f2ea','#ef8a3c'];
const SZG={
punkt:(x,s)=>kr(x,s*.4,KFA.an),weiss:(x,s)=>kr(x,s*.4,'#f7f2ea'),kugel:(x,s)=>{kr(x,s*.47,'#d8483f');x.translate(-s*.15,-s*.17);kr(x,s*.1,'rgba(255,255,255,.6)')},
stern:(x,s)=>{x.beginPath();for(let i=0;i<10;i++){const r=s*(i%2?.2:.48),a=i*Math.PI/5-Math.PI/2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fillStyle=KFA.an;x.fill()},
sternw:(x,s)=>{x.beginPath();for(let i=0;i<10;i++){const r=s*(i%2?.2:.48),a=i*Math.PI/5-Math.PI/2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fillStyle='#fff';x.fill()},
ball:(x,s)=>{kr(x,s*.44,'#f7f2ea');x.beginPath();for(let i=0;i<5;i++)x.lineTo(Math.cos(i*1.2566-1.5708)*s*.17,Math.sin(i*1.2566-1.5708)*s*.17);x.closePath();x.fillStyle='#251c31';x.fill();if(s>14){x.strokeStyle='#251c31';x.lineWidth=s*.05;for(let i=0;i<5;i++){const c=Math.cos(i*1.2566-1.5708),q=Math.sin(i*1.2566-1.5708);x.beginPath();x.moveTo(c*s*.17,q*s*.17);x.lineTo(c*s*.4,q*s*.4);x.stroke()}}},
kerze:(x,s)=>{x.fillStyle='#8d7be0';x.beginPath();x.roundRect(-s*.17,-s*.06,s*.34,s*.5,s*.05);x.fill();x.beginPath();x.ellipse(0,-s*.27,s*.15,s*.18,0,0,7);x.fillStyle=KFA.an;x.fill()},
karte:(x,s,i,f)=>{rr(x,s*.66,s*.92,s*.09,'#f7f2ea');schrift(x,'♣♠♥♦'[f],s*.5,f>1?'#d8483f':'#251c31')},
zahn:(x,s,i,w)=>{x.rotate(w||0);x.beginPath();x.moveTo(-s*.36,-s*.3);x.quadraticCurveTo(0,-s*.52,s*.36,-s*.3);x.quadraticCurveTo(s*.44,s*.1,s*.24,s*.44);x.quadraticCurveTo(s*.08,s*.5,0,s*.2);x.quadraticCurveTo(-s*.08,s*.5,-s*.24,s*.44);x.quadraticCurveTo(-s*.44,s*.1,-s*.36,-s*.3);x.fillStyle='#f7f2ea';x.fill()},
ei:(x,s)=>{x.beginPath();x.ellipse(0,s*.03,s*.33,s*.43,0,0,7);x.fillStyle='#f0d3ae';x.fill()},apfel:(x,s)=>{x.beginPath();x.arc(-s*.15,s*.06,s*.27,0,7);x.arc(s*.15,s*.06,s*.27,0,7);x.fillStyle='#d8483f';x.fill();x.fillStyle='#6fd6ae';x.beginPath();x.ellipse(s*.1,-s*.32,s*.15,s*.07,-.5,0,7);x.fill()},
brot:(x,s)=>{x.beginPath();x.ellipse(0,0,s*.45,s*.3,0,0,7);x.fillStyle='#d9964a';x.fill();x.strokeStyle='#f6cf94';x.lineWidth=s*.07;x.beginPath();x.moveTo(-s*.24,0);x.quadraticCurveTo(0,-s*.12,s*.24,0);x.stroke()},
muenze:(x,s)=>{kr(x,s*.46,'#c9ccd6');kr(x,s*.32,KFA.an);if(s>15)schrift(x,'2',s*.4,'#6b4a10')},cent:(x,s)=>{kr(x,s*.46,'#a85f35');kr(x,s*.35,'#c67a4a')},
herz:(x,s)=>{x.beginPath();x.moveTo(0,s*.38);x.bezierCurveTo(-s*.7,-s*.05,-s*.35,-s*.55,0,-s*.2);x.bezierCurveTo(s*.35,-s*.55,s*.7,-s*.05,0,s*.38);x.fillStyle='#d8483f';x.fill()},
buch:(x,s,i)=>{rr(x,s*.62,s*.9,s*.05,WF[i%4]);x.fillStyle='rgba(255,255,255,.75)';x.fillRect(-s*.18,-s*.28,s*.36,s*.1);schrift(x,'',1,'#fff');x.fillStyle='rgba(0,0,0,.25)';x.fillRect(-s*.31,-s*.45,s*.08,s*.9)},
blatt:(x,s)=>{rr(x,s*.66,s*.93,s*.03,'#f7f2ea');x.fillStyle='#b9adc6';for(let i=0;i<5;i++)x.fillRect(-s*.22,-s*.3+i*s*.13,s*.44,s*.03)},
geschenk:(x,s,i)=>{rr(x,s*.8,s*.8,s*.08,WF[[0,2,3][i%3]]);x.fillStyle='#ffe09a';x.fillRect(-s*.07,-s*.4,s*.14,s*.8);x.fillRect(-s*.4,-s*.07,s*.8,s*.14)},
chromo:(x,s,i)=>{x.strokeStyle=i%2?'#f0b63f':'#8d7be0';x.lineWidth=s*.17;x.lineCap='round';x.beginPath();x.moveTo(-s*.2,-s*.32);x.quadraticCurveTo(0,0,-s*.2,s*.32);x.moveTo(s*.2,-s*.32);x.quadraticCurveTo(0,0,s*.2,s*.32);x.stroke()},
uhr:(x,s,i)=>{kr(x,s*.45,'#f7f2ea');x.strokeStyle='#251c31';x.lineCap='round';x.lineWidth=s*.07;x.beginPath();x.moveTo(0,-s*.32);x.lineTo(0,0);const a=(i+1)*Math.PI/6-Math.PI/2;x.lineTo(Math.cos(a)*s*.23,Math.sin(a)*s*.23);x.stroke()},
domino:(x,s,i,z)=>{rr(x,s*.9,s*.45,s*.06,'#f7f2ea');x.fillStyle='#251c31';x.fillRect(-.5,-s*.17,1,s*.34);[0,1].forEach(j=>augen(z[j]).forEach(([a,b])=>{x.beginPath();x.arc((j?1:-1)*s*.225+a*s*.12,b*s*.12,s*.035,0,7);x.fill()}))}};
const augen=n=>[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,1],[-1,1],[1,-1]],[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],[[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]]][n];
/* Gleichmäßiges Raster, so groß wie möglich; sp = feste Spaltenzahl */
function raster(n,W,H,sp,hv=1){let b=null;const bw=Math.min(W-32,460),bh=H-24;for(let c=sp||n;c>=(sp||1);c--){const r=Math.ceil(n/c),s=Math.min(bw/c,bh/r/hv,n<6?100:64);if(!b||s>b.s)b={c,r,s}}
  const L=[];for(let i=0;i<n;i++){const z=Math.floor(i/b.c),m=z===b.r-1&&!sp?n-z*b.c:b.c;L.push([W/2+(i%b.c-(m-1)/2)*b.s,H/2+(z-(b.r-1)/2)*b.s*hv,b.s])}return Object.assign(L,b)}
const mitG=(L,g)=>{L.g=g;return L};
const SZL={
punkt:(n,W,H)=>raster(n,W,H,n>40?(n>250?30:n>120?20:10):0),
brett:(n,W,H)=>{const L=raster(n,W,H,8);L.forEach((l,i)=>l[4]=(x,s)=>{x.fillStyle=(i+(i>>3))%2?'#8a5a34':'#f3dfc0';x.fillRect(-s/2,-s/2,s+.4,s+.4)});L.ruhig=1;return L},
rand:(n,W,H)=>{const c=11,s=Math.min((H-16)/c,(W-32)/c),L=[],p=(a,b)=>L.push([W/2+(a-5)*s,H/2+(b-5)*s,s]);for(let i=10;i>0;i--)p(i,10);for(let i=10;i>0;i--)p(0,i);for(let i=0;i<10;i++)p(i,0);for(let i=0;i<10;i++)p(10,i);L.forEach((l,i)=>l[4]=(x,s)=>rr(x,s*.92,s*.92,3,i%10?['#8d7be0','#e58a9a','#6fd6ae','#4aa3e0'][Math.floor(i/10)]:KFA.an));L.ruhig=1;return L},
karte:(n,W,H)=>{const L=raster(n,W,H,n/4,1.05);L.forEach((l,i)=>l[3]=Math.floor(i/(n/4)));return mitG(L,'karte')},
zahn:(n,W,H)=>{const o=n===30?16:n===42?20:n/2,L=[],ry=H/2-34,rx=Math.min(W/2-50,ry*1.25),s=Math.min(30,rx*2.9/Math.max(o,n-o));for(const [m,v] of [[o,-1],[n-o,1]])for(let i=0;i<m;i++){const a=Math.PI*(.04+.92*i/(m-1)),px=-Math.cos(a),py=Math.sin(a)*v;L.push([W/2+px*rx,H/2+v*12+py*ry,s,Math.atan2(py/ry,px/rx)+Math.PI/2+Math.PI*0])}return mitG(L,'zahn')},
pse:(n,W,H)=>{const s=Math.min((W-20)/18,(H-16)/9.4),L=[],F={};const add=(sp,z)=>L.push([W/2+(sp-9.5)*s,H/2+(z-5.2)*s,s]);
  const Z=[[1,18],[1,2,13,14,15,16,17,18],[1,2,13,14,15,16,17,18]];Z.forEach((r,i)=>r.forEach(c=>add(c,i+1)));for(const z of [4,5])for(let c=1;c<19;c++)add(c,z);for(const z of [6,7]){add(1,z);add(2,z);for(let c=0;c<15;c++)add(c+3,z+2.4);for(let c=4;c<19;c++)add(c,z)}
  L.forEach(l=>l[4]=(x,s,i)=>rr(x,s*.88,s*.88,2.5,i===0?'#6fd6ae':[2,10,18,36,54,86,118].includes(i+1)?'#8d7be0':l[1]>H/2+2.5*s?'#4aa3e0':KFA.an));L.ruhig=1;return L},
jahr:(n,W,H)=>{const D=[31,29,31,30,31,30,31,31,30,31,30,31],q=(W-24)/4,s=Math.min((q-10)/7,(H-10)/3/6.2),L=[];D.forEach((t,m)=>{for(let i=0;i<t;i++)L.push([W/2+(m%4-1.5)*Math.min(q,s*8.4)+(i%7-3)*s,H/2+(Math.floor(m/4)-1)*s*6.1+(Math.floor(i/7)-2)*s,s])});L.forEach((l,i)=>l[4]=(x,s)=>rr(x,s*.84,s*.84,2,i===59?'#e58a9a':KFA.an));L.ruhig=1;return L},
wuerfel:(n,W,H)=>{const s=Math.min((W-50)/3,(H-30)/2,96),L=[],M=[];for(let w=1;w<7;w++){const cx=W/2+((w-1)%3-1)*(s+10),cy=H/2+(w>3?.5:-.5)*(s+10);M.push([cx,cy]);augen(w).forEach(([a,b])=>L.push([cx+a*s*.26,cy+b*s*.26,s,0,(x,s)=>kr(x,s*.09,'#d8483f')]))}L.vor=x=>M.forEach(([a,b])=>{x.save();x.translate(a,b);rr(x,s,s,s*.16,'#f7f2ea');x.restore()});return L},
domino:(n,W,H)=>{const L=raster(28,W,H,W>500?7:4,.52);let i=0;for(let a=0;a<7;a++)for(let b=a;b<7;b++)L[i++][3]=[a,b];return mitG(L,'domino')},
zauber:(n,W,H)=>{const s=Math.min((H-18)/9.4,(W-24)/12.8),L=[],F=[[0,-1,4],[-1,0,5],[0,0,2],[1,0,0],[2,0,3],[0,1,1]];F.forEach(([a,b,f])=>{for(let i=0;i<9;i++)L.push([W/2+(a-.5)*3.15*s+(i%3-1)*s,H/2+b*3.15*s+(Math.floor(i/3)-1)*s,s,0,(x,s)=>rr(x,s*.88,s*.88,s*.15,WF[f])])});return L},
snooker:(n,W,H)=>{const s=Math.min(46,(H-20)/4.6),L=[];for(let r=0;r<5;r++)for(let i=0;i<=r;i++)L.push([W/2+(i-r/2)*s,H/2+(r-2)*s*.87,s]);L.vor=x=>{x.fillStyle='#1f5a45';x.beginPath();x.roundRect(16,8,W-32,H-16,14);x.fill()};return mitG(L,'kugel')},
abc:(n,W,H)=>{const L=raster(n,W,H,8,1.2);L.forEach(l=>l[4]=(x,s,i)=>schrift(x,'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'[i],s*.8,KFA.an));return L},
ziffern:(n,W,H,s)=>{const L=raster(n,W,H,n>12?(n>45?15:10):0,1.25);L.forEach(l=>l[4]=(x,g,i)=>schrift(x,s.z[i],g*.95,KFA.an));return L},
euflagge:(n,W,H)=>{const h=Math.min(H-30,(W-40)/1.5),L=[];for(let i=0;i<n;i++)L.push([W/2+Math.sin(i*Math.PI*2/n)*h/3,H/2-Math.cos(i*Math.PI*2/n)*h/3,h/8]);L.vor=x=>{x.fillStyle='#0b3a96';x.fillRect(W/2-h*.75,H/2-h/2,h*1.5,h)};return mitG(L,'stern')},
usasterne:(n,W,H)=>{const w=Math.min(W-32,(H-24)*1.4),h=w/1.4,L=[];for(let r=0;r<9;r++)for(let i=0;i<(r%2?5:6);i++)L.push([W/2-w/2+w*(i*2+(r%2?2:1))/12,H/2-h/2+h*(r+1)/10,w/13]);L.vor=x=>{x.fillStyle='#2b3c77';x.fillRect(W/2-w/2,H/2-h/2,w,h)};return mitG(L,'sternw')},
streifen:(n,W,H)=>{const w=Math.min(W-32,(H-24)*1.7),h=(H-24)/13,L=[];for(let i=0;i<13;i++)L.push([W/2,H/2+(i-6)*h,h,0,(x,s)=>{x.fillStyle=i%2?'#f7f2ea':'#c8323c';x.fillRect(-w/2,-s/2,w,s+.3)}]);L.nach=(x,k)=>{if(k>=1){x.fillStyle='#2b3c77';x.fillRect(W/2-w/2,H/2-6.5*h,w*.4,h*7)}};L.ruhig=1;return L},
sitze:(n,W,H)=>{const R=Math.min(W/2-14,H-24),z=12,rs=Array.from({length:z},(_,i)=>R*(.36+.64*i/(z-1))),su=rs.reduce((a,b)=>a+b),L=[];let q=0;rs.forEach((r,i)=>{const m=i===z-1?n-q:Math.round(n*r/su);q+=m;for(let j=0;j<m;j++){const a=Math.PI*j/(m-1);L.push([W/2-Math.cos(a)*r,H-12-Math.sin(a)*r,R*.064,a])}});L.sort((a,b)=>a[3]-b[3]);return L},
pizza:(n,W,H)=>{const r=H/2-14,L=[];for(let i=0;i<n;i++)L.push([W/2,H/2,r,0,(x,s,i)=>{const a=i*Math.PI*2/n-Math.PI/2,b=a+Math.PI*2/n,m=(a+b)/2;x.translate(Math.cos(m)*5,Math.sin(m)*5);x.beginPath();x.moveTo(0,0);x.arc(0,0,s,a,b);x.fillStyle='#d9964a';x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,s*.88,a,b);x.fillStyle='#f3c65a';x.fill();[[.45,m],[.7,m-.2],[.7,m+.2]].forEach(([q,w])=>{x.beginPath();x.arc(Math.cos(w)*s*q,Math.sin(w)*s*q,s*.075,0,7);x.fillStyle='#d8483f';x.fill()})}]);return L},
flocke:(n,W,H)=>{const r=H/2-20,L=[];for(let i=0;i<n;i++)L.push([W/2,H/2,r,0,(x,s,i)=>{x.rotate(i*Math.PI*2/n);x.strokeStyle='#cfe6ff';x.lineCap='round';x.lineWidth=6;x.beginPath();x.moveTo(0,0);x.lineTo(0,-s);for(const [q,l] of [[.45,.2],[.7,.2]]){x.moveTo(-s*l,-s*(q+l*.8));x.lineTo(0,-s*q);x.lineTo(s*l,-s*(q+l*.8))}x.stroke();x.translate(0,-s);kr(x,8,KFA.an)}]);return L},
klavier:(n,W,H)=>{const ww=(Math.min(W,620)-32)/26,h=(H-30)/2,L=[];let w=0;for(let i=0;i<n;i++){const t=(i+9)%12,sw=[1,3,6,8,10].includes(t),re=w-(sw?1:0)<26&&!(w===26&&!sw)?0:1,c=sw?w:w+.5;L.push([(W-ww*26)/2+(c-re*26)*ww,10+h/2+re*(h+10),h,0,(x,s)=>{if(sw){x.fillStyle='#2a2036';x.fillRect(-ww*.32,-s/2,ww*.64,s*.62)}else{x.fillStyle='#f7f2ea';x.fillRect(-ww/2+.5,-s/2,ww-1,s);x.fillStyle=KFA.an;x.fillRect(-ww/2+.5,s/2-6,ww-1,6)}},sw]);if(!sw)w++}
  L.ruhig=1;L.nach=(x,k)=>{L.forEach((l,i)=>{if(l[5]&&i<k*n*1.04){x.save();x.translate(l[0],l[1]);l[4](x,h);x.restore()}})};return L},
rippe:(n,W,H)=>{const L=[],h=(H-30)/12;for(let i=0;i<n;i++){const z=i>>1,v=i%2?1:-1,b=Math.min(110,W*.3)*(.55+.45*Math.sin((z+2)/13*Math.PI));L.push([W/2,16+h*z,h,0,(x,s)=>{x.strokeStyle='#f3e9d8';x.lineWidth=s*.42;x.lineCap='round';x.beginPath();x.moveTo(v*9,0);x.quadraticCurveTo(v*b*1.15,-s*.2,v*b,s*1.5);x.stroke()}])}L.vor=x=>{x.fillStyle='#8d7be0';x.beginPath();x.roundRect(W/2-5,8,10,H-18,5);x.fill()};return L},
mal:(n,W,H,s)=>{const [a,b]=s.m,q=Math.min((W-90)/a,(H-44)/b),w=a*q,h=b*q,x0=(W-w)/2+10,y0=(H-h)/2-6,L=[];L.vor=(x,k)=>{x.fillStyle='rgba(255,255,255,.08)';x.fillRect(x0,y0,w,h);const z=b*k,g=Math.floor(z);x.fillStyle=KFA.an;x.fillRect(x0,y0,w,g*q);x.fillRect(x0,y0+g*q,w*(z-g),k<1?q:0);x.strokeStyle='rgba(23,17,31,.5)';x.lineWidth=q>5?.8:.3;x.beginPath();for(let i=0;i<=a;i++){x.moveTo(x0+i*q,y0);x.lineTo(x0+i*q,y0+h)}for(let i=0;i<=b;i++){x.moveTo(x0,y0+i*q);x.lineTo(x0+w,y0+i*q)}x.stroke();x.save();x.translate(x0+w/2,y0+h+16);schrift(x,String(a),17,KFA.text);x.restore();x.save();x.translate(x0-20,y0+h/2);schrift(x,String(b),17,KFA.text);x.restore()};return L},
klirr:(n,W,H)=>{const r=H/2-20,p=Array.from({length:20},(_,i)=>[W/2+Math.sin(i*Math.PI/10)*r*1.15,H/2-Math.cos(i*Math.PI/10)*r]),L=[];for(let a=0;a<20;a++)for(let b=a+1;b<20;b++)L.push([0,0,1,0,x=>{x.strokeStyle='rgba(240,182,63,.55)';x.lineWidth=1;x.beginPath();x.moveTo(...p[a]);x.lineTo(...p[b]);x.stroke()}]);L.ruhig=1;L.nach=x=>p.forEach(([a,b])=>{x.save();x.translate(a,b);kr(x,8,'#f7f2ea');x.restore()});return L}
};
for(const g of ['weiss','stern','ball','kerze','ei','apfel','brot','muenze','cent','herz','buch','blatt','geschenk','chromo','uhr'])SZL[g]=(n,W,H)=>mitG(raster(n,W,H,g==='kerze'?(n>60?14:10):0,g==='kerze'?1.05:1),g);

/* ---------- Malen auf jedem Gerät ---------- */
const SZT=new WeakMap();   // Leinwand → Beginn der Animation
function szPaint(cv){
  let d;try{d=JSON.parse(cv.dataset.sz)}catch(e){return}
  if(!d||!d.s||!SZ[d.s.t])return;
  const W=cv.clientWidth,H=cv.clientHeight,x=cv.getContext('2d');if(!W||!H||!x)return;
  const gz=cv.closest('.two'),r=Math.min(3,Math.max(1,Math.min(TVM?3:2,window.devicePixelRatio||1)*(TVM?TVB*TVS:gz&&parseFloat(getComputedStyle(gz).zoom)||1))),k=document.createElement('canvas');k.width=Math.round(W*r);k.height=Math.round(H*r);
  const y=k.getContext('2d'),f=SZ[d.s.t](d,W,H),alt=SZT.get(cv),t0=alt?alt.t0:performance.now(),lauf={t0,W};SZT.set(cv,lauf);
  const still=!d.up||matchMedia('(prefers-reduced-motion:reduce)').matches;
  cv.width=k.width;cv.height=k.height;
  const bild=()=>{
    if(!cv.isConnected||SZT.get(cv)!==lauf)return;
    const t=(performance.now()-t0)/1000-d.at,e=still?1:szE(t/d.up),n=still?1:zw((t-d.up)/.5,0,1);
    y.setTransform(r,0,0,r,0,0);y.clearRect(0,0,W,H);
    try{f(y,e,n)}catch(er){console.error(er);return}
    x.clearRect(0,0,cv.width,cv.height);x.drawImage(k,0,0);
    if(n<1)(t<0?setTimeout(()=>requestAnimationFrame(bild),Math.min(120,-t*1000)):requestAnimationFrame(bild));
  };
  bild();
}
new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches('canvas.szc'))szPaint(n);n.querySelectorAll('canvas.szc').forEach(szPaint)}}))).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('resize',()=>document.querySelectorAll('canvas.szc').forEach(c=>{const z=SZT.get(c);if(z&&z.W!==c.clientWidth)szPaint(c)}));
