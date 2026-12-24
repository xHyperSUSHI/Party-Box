/* ---------- Weitere Bildszenen (Ergänzung zu js/03-szenen.js) ----------
   Waage, Zuckerwürfel (Kalorien), Wettrennen, Längen mit Vergleich, Tiefe, Rechenweg, Kalender, Umlaufbahn und einige Einzelbilder.
   OBJ: kleine Zeichnungen in einem Feld von 100 × 100, je [Farbe, Pfad] oder [Farbe, Linie, Strichbreite]. Vergleichswerte stammen aus ARMASS bzw. aus den Fragen selbst. */
const pR=(x,y,w,h,r=0)=>r?`M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} ${-r} ${r}h${2*r-w}q${-r} 0 ${-r} ${-r}v${2*r-h}q0 ${-r} ${r} ${-r}z`:`M${x} ${y}h${w}v${h}h${-w}z`;
const pC=(x,y,r,q=r)=>`M${x-r} ${y}a${r} ${q} 0 1 0 ${2*r} 0a${r} ${q} 0 1 0 ${-2*r} 0z`;
const OBJ={
wuerfel:[['#f7f2ea','M50 14L88 32V70L50 90L12 70V32z'],['#d9d0e2','M50 52L88 32V70L50 90z'],['#c2b6d0','M12 32L50 52V90L12 70z']],
tafel:[['#6b3f2a',pR(20,6,60,88,5)],['#8a5539',[0,1,2,3].map(i=>pR(25,11+i*20,23,16,2)+pR(52,11+i*20,23,16,2)).join('')],['#d8483f',pR(16,60,68,36,3)],['#f0b63f',pR(16,72,68,8)]],
flasche:[['#4aa3e0','M40 4h20v14q14 8 14 24v48q0 6-6 6H32q-6 0-6-6V42q0-16 14-24z'],['#f7f2ea',pR(26,50,48,22)],['#2d6f9f',pR(38,2,24,9,2)]],
milch:[['#f7f2ea','M40 4h20v14q14 8 14 24v48q0 6-6 6H32q-6 0-6-6V42q0-16 14-24z'],['#4aa3e0',pR(38,2,24,9,2)+pR(26,54,48,14)]],
blut:[['#c8323c','M50 6C66 34 82 48 82 66a32 30 0 0 1-64 0C18 48 34 34 50 6z'],['#e8747a','M34 62q0-10 7-18q-3 16 2 26q-9 0-9-8z']],
tropfen:[['#7cc8f0','M50 6C66 34 82 48 82 66a32 30 0 0 1-64 0C18 48 34 34 50 6z'],['#d5efff','M34 62q0-10 7-18q-3 16 2 26q-9 0-9-8z']],
ttball:[['#f7f2ea',pC(50,50,40)],['#d9d0e2','M88 58A40 40 0 0 1 20 76Q62 84 88 58z']],
kugel:[['#8f97a8',pC(50,52,42)],['#6b7284','M91 60A42 42 0 0 1 18 78Q64 88 91 60z'],['#c4cad6',pC(36,34,9,6)]],
muenze:[['#c9ccd6',pC(50,50,45)],['#f0b63f',pC(50,50,32)],['#a87a1e','M38 42q2-12 13-12q12 0 12 11q0 7-8 13l-7 7h16v7H37v-6l15-14q4-4 4-8q0-4-5-4q-5 0-6 6z']],
gehirn:[['#e58a9a','M48 14q-10-8-20 0q-14 2-14 16q-10 8-4 20q-6 14 6 22q4 14 20 12q8 6 12-2zM52 14q10-8 20 0q14 2 14 16q10 8 4 20q6 14-6 22q-4 14-20 12q-8 6-12-2z'],['#c96579','M22 34q12-4 14 8h-4q-2-6-10-4zM18 58q12-8 20 2l-3 3q-7-7-15-1zM78 34q-12-4-14 8h4q2-6 10-4zM82 58q-12-8-20 2l3 3q7-7 15-1z']],
dose:[['#d8483f',pR(24,10,52,82,8)],['#c9ccd6',pR(28,6,44,8,3)+pR(28,88,44,7,3)],['#f7f2ea','M24 58Q42 40 76 52v10Q46 50 24 70z']],
honig:[['#f0b63f',pR(18,24,64,70,12)],['#f7d98a',pR(26,46,48,28,4)],['#8a5a34',pR(16,10,68,16,4)],['#d9964a','M50 50l9 5v10l-9 5l-9-5V55z']],
luft:[['rgba(160,215,255,.28)','M30 10H94V72L70 92H6V30z'],['rgba(220,240,255,.85)','M30 10H94V72L70 92H6V30zM9 33V89H67V33zM33 13L13 30H69L89 13zM91 17L70 34V87L91 70z']],
paket:[['#f7f2ea','M10 40L56 22L92 38V66L46 88L10 70z'],['#d9d0e2','M46 58L92 38V66L46 88z'],['#4aa3e0','M10 48L46 65V78L10 61z']],
spaghetti:[['#f3c65a',pR(30,4,40,92,3)],['#d9a53a',[36,43,50,57,64].map(x=>pR(x,4,1.6,92)).join('')],['#4aa3e0',pR(27,34,46,34,3)],['#f7f2ea',pR(33,44,34,5)+pR(33,54,24,4)]],
elefant:[['#9aa1b5','M20 40q4-22 34-22q20 0 28 12q12 2 12 20v18q0 8-5 8t-4-8V56q-2 6-8 6v28H64V70H42v20H29V68Q18 60 20 40z'],['#7d849a',pC(66,40,13,16)],['#251c31',pC(82,42,2.4)]],
straussei:[['#f3e3c4','M50 6C74 6 86 40 86 60A36 34 0 0 1 14 60C14 40 26 6 50 6z'],['#d8c39a',pC(38,40,2.5)+pC(60,30,2)+pC(66,58,2.5)+pC(44,70,2)+pC(30,60,1.8)+pC(54,50,1.8)]],
panda:[['#251c31',pC(22,24,14)+pC(78,24,14)],['#f7f2ea',pC(50,54,40,37)],['#251c31','M24 54q2-14 14-13q8 3 3 13q-6 10-14 8q-5-2-3-8zM76 54q-2-14-14-13q-8 3-3 13q6 10 14 8q5-2 3-8z'+pC(50,66,6,4)],['#f7f2ea',pC(35,51,3)+pC(65,51,3)]],
baer:[['#6fd6ae',pC(34,18,9)+pC(66,18,9)+pC(50,30,20)+pC(50,64,25,28)+pC(24,56,10,8)+pC(76,56,10,8)+pC(35,88,12,9)+pC(65,88,12,9)],['#2f8f6c',pC(43,27,2.5)+pC(57,27,2.5)+pC(50,35,4,3)]],
creme:[['#5d3522',pR(16,24,68,70,14)],['#f7f2ea',pR(14,8,72,18,5)+pR(22,42,56,32,4)],['#d8483f',pR(30,50,40,7,3)],['#8a5539',pR(34,62,32,5,2)]],
butter:[['#f7d774','M8 50L60 34L94 46V70L42 90L8 74z'],['#e0b84a','M42 64L94 46V70L42 90z'],['#fff0b8','M8 50L60 34L94 46L42 64z']],
bier:[['#f0b63f',pR(22,22,46,72,5)],['#d9964a',pR(30,34,5,50)+pR(43,34,5,50)+pR(56,34,5,50)],['#f7f2ea','M18 26q-2-14 12-14q8-10 18-2q14-6 18 6q8 2 6 14q-4 6-10 2q-8 8-16 2q-10 6-16-2q-8 4-12-6zM68 38h14q8 0 8 8v24q0 8-8 8H68v-8h10q4 0 4-4V50q0-4-4-4H68z']],
erdnuss:[['#d9a765','M34 8q18-4 24 14q2 10 0 20q0 6 10 14q12 14 4 28q-10 12-26 6q-16-8-16-26q0-8-4-16Q12 16 34 8z'],['#b57f42',pC(36,24,3)+pC(46,34,3)+pC(38,46,3)+pC(48,58,3)+pC(58,70,3)+pC(46,76,3)+pC(28,34,2.5)]],
oel:[['#a9b83c','M42 4h16v22q14 8 14 24v40q0 6-6 6H34q-6 0-6-6V50q0-16 14-24z'],['#f7f2ea',pR(28,54,44,26)],['#5c7a2e',pC(50,67,8,10)+pR(40,2,20,9,2)]],
reis:[['#f7f2ea','M14 48q4-30 36-30t36 30z'],['#4aa3e0','M8 48h84q-4 38-30 42H38Q12 86 8 48z'],['#d9d0e2',[[32,36],[46,28],[58,36],[70,40],[44,42]].map(p=>pC(p[0],p[1],5,2)).join('')]],
apfel:[['#d8483f','M50 28q10-10 26-4q18 8 14 34q-6 34-26 36q-8 0-14-4q-6 4-14 4Q16 92 10 58Q6 32 24 24q16-6 26 4z'],['#6fd6ae','M54 20q2-16 22-16q-2 18-22 16z'],['#8a5a34','M47 8h5v22h-5z']],
avocado:[['#3f6b38','M50 4q16 0 22 28q18 16 18 34a40 30 0 0 1-80 0q0-18 18-34Q34 4 50 4z'],['#d6e08a','M50 12q11 0 15 24q17 14 17 30a32 23 0 0 1-64 0q0-16 17-30Q39 12 50 12z'],['#8a5a34',pC(50,64,16)],['#a8754a',pC(45,58,5)]],
banane:[['#f3cf4d','M18 10l10-3q2 40 26 54q18 10 34 4l4 10q-20 20-46 10Q14 70 18 10z'],['#8a5a34','M17 5l10-2l2 8l-11 3zM86 64l6-1l2 10l-6 2z'],['#d9ae2c','M22 14q2 44 34 60q18 7 34 0q-20 16-44 8Q18 68 22 14z']],
gurke:[['#4c8f3d','M12 74Q4 62 16 54L68 14q14-8 22 4t-2 22L34 82q-14 6-22-8z'],['#7cbf62','M22 58L70 21l3 4L25 62zM30 70L80 32l2 3L33 74z']],
gehen:[['#f7f2ea',pC(54,14,10)+'M44 28h16l8 20l12 8l-4 7l-16-9l-4-8v16l14 32h-11L46 68L32 94H21l17-36V46l-9 14l-7-4z']],
laufen:[['#f7f2ea',pC(64,13,9)],['#f7f2ea','M56 29L46 54',15],['#f7f2ea','M47 55L66 62L60 86L70 87M45 56L37 74L16 72M57 30L70 44L84 35M54 30L37 35L31 50',8]],
strauss:[['#7a6aa8','M18 44q10-20 36-16q16 4 14 20q-8 14-28 12Q18 60 18 44z'],['#f3e3c4','M60 40q6-10 4-26q-2-10 8-12q10 0 10 8l10 4l-10 3q-4 14-6 30q-6 8-14 4zM36 58l4 0l8 18l-14 20h12l-2-3l12-17l-8-20zM50 58h5l14 14l8 20h9l-2-4l-4-1l-7-19z'],['#251c31',pC(75,9,1.8)]],
gepard:[['#eeb04c','M4 46q14 8 24-4q22-8 40 0q8-12 18-10l3 4q8 2 6 8q-8 4-14 4l-6 10l18 14l-3 5l-26-14L40 60L22 76H8l1-5l10-1l10-16q-16 4-26-2z'],['#5c3a16',[[34,46],[44,44],[54,46],[62,50],[40,53],[50,54],[70,46],[24,60]].map(p=>pC(p[0],p[1],2.4)).join('')+pC(87,40,1.6)]],
ice:[['#f7f2ea','M0 34H66Q90 38 99 58q1 8-8 8H0z'],['#d8483f','M0 56H97l1 4H0z'],['#251c31','M6 41h12v8H6zM23 41h12v8H23zM40 41h12v8H40zM66 40q12 2 20 11H66z'],['#8f97a8',pC(16,69,5)+pC(30,69,5)+pC(64,69,5)+pC(78,69,5)]],
schall:[['#cfc6ff','M8 38h16l20-18v60L24 62H8z'],['#8d7be0','M54 34q14 16 0 32l5 5q20-21 0-42zM68 22q24 28 0 56l6 5q28-33 0-66z']],
erde:[['#4aa3e0',pC(50,50,45)],['#6fd6ae','M20 28q14-16 30-14q4 10-8 14q4 12-10 14q-10 6-14-2zM56 42q16-10 30 0q4 20-10 32q-10 2-10-12q-12-6-10-20zM36 66q10 2 8 12q-4 8-10 4z']],
mond:[['#d9d6cf',pC(50,50,46)],['#b9b5ab',pC(34,34,10)+pC(64,28,6)+pC(62,62,12)+pC(30,66,7)+pC(80,48,5)]],
uboot:[['#f0b63f',pC(50,58,42,24)+pR(38,20,22,22,4)],['#4aa3e0',pC(30,56,8)+pC(52,56,8)+pC(74,56,8)],['#f7f2ea',pR(44,8,4,14)+pR(44,8,14,4)]],
stein:[['#a7a2b5','M20 30L48 12L82 28L92 60L68 88L30 84L8 58z'],['#7f7a90','M92 60L68 88L30 84L52 58z']]
};
function obj(x,n,cx,cy,s,sy=s){const o=OBJ[n];if(!o)return;x.save();x.translate(cx-s/2,cy-sy/2);x.scale(s/100,sy/100);for(const [f,p,l] of o){const q=OBJP[p]||(OBJP[p]=new Path2D(p));if(l){x.strokeStyle=f;x.lineWidth=l;x.lineCap=x.lineJoin='round';x.stroke(q)}else{x.fillStyle=f;x.fill(q)}}x.restore()}
const OBJP={};
for(const [g,o] of [['blutf','blut'],['milch','milch'],['tropfen','tropfen']]){SZG[g]=(x,s)=>obj(x,o,0,0,s*.92);SZL[g]=(n,W,H)=>mitG(raster(n,W,H,0),g)}
SZG.kblatt=(x,s,i)=>{rr(x,s*.86,s*.86,s*.1,'#f7f2ea');x.save();x.beginPath();x.rect(-s,-s,2*s,s*.8);x.clip();rr(x,s*.86,s*.86,s*.1,'#d8483f');x.restore();x.translate(0,s*.1);schrift(x,String(i+1),s*.42,'#251c31')};SZL.kblatt=(n,W,H)=>mitG(raster(n,W,H,n>28?Math.ceil(n/5):n>14?7:0),'kblatt');
/* Hinweis am unteren Rand des Bildes, erscheint nach der Auflösung */
function szFuss(x,t,W,H,n){if(!(n>0))return;x.save();x.globalAlpha=n;let s=14;do{x.font=`700 ${s}px "Red Hat Text",system-ui,sans-serif`}while(x.measureText(t).width>W-36&&--s>10);const w=x.measureText(t).width+20;x.fillStyle='rgba(23,17,31,.86)';x.beginPath();x.roundRect((W-w)/2,H-31,w,25,8);x.fill();x.textAlign='center';x.textBaseline='middle';x.fillStyle=KFA.text;x.fillText(t,W/2,H-18);x.restore()}
const szT=(x,t,px,py,s=13,f=KFA.text,al='center',g=700)=>{x.font=`${g} ${s}px "Red Hat Text",system-ui,sans-serif`;x.textAlign=al;x.textBaseline='middle';x.fillStyle=f;x.fillText(t,px,py)};
const strichl=(x,p,f,w,ds)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.strokeStyle=f;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.setLineDash(ds||[]);x.stroke();x.setLineDash([])};
const himmel=(x,W,H,z=60)=>{x.fillStyle='#120e22';x.fillRect(0,0,W,H);for(let i=0;i<z;i++){x.fillStyle=`rgba(255,255,255,${.25+(i*37%50)/100})`;x.beginPath();x.arc((i*7919%997)/997*W,(i*6037%991)/991*H,.6+(i%3)*.35,0,7);x.fill()}};
const zahlE=(n,e,m)=>(n===1?'1 '+e:fmt(n)+' '+m);

Object.assign(SZ,{
/* Waage: links das Gesuchte, rechts sammeln sich bekannte Dinge. o = Zeichnung, v = [Zeichnung, Gewicht in g, Einzahl, Mehrzahl], g = gesuchtes Gewicht in g */
waage(d,W,H){
  const [vo,vg,e1,em]=d.s.v,N=Math.max(1,Math.round(d.s.g/vg)),cx=W/2,ar=Math.min(W*.29,170),pw=Math.min(W*.4,190),oben=48,L=[];
  const sp=N<4?N:N<9?3:N<16?5:N<30?7:9,g=Math.min(44,pw*.92/sp,90/Math.ceil(N/sp));for(let i=0;i<N;i++){const z=Math.floor(i/sp),m=Math.min(sp,N-z*sp);L.push([(i%sp-(m-1)/2)*g,-g/2-z*g*.93])}
  return (x,k,n)=>{const f=zw(k*(N+.6)/N,0,1),tk=(k*(N+.6))%1,w=k<=0?0:.24*(1-f)+(k<1?.035*Math.sin(tk*Math.PI*2)*(N<14?1:.4)*(1-.4*f):.06*Math.sin(n*Math.PI*4)*(1-n)),an=k>0?zw(k*12,0,1):0,dy=Math.sin(w*an)*ar,yl=oben+dy,yr=oben-dy,ps=H-104,fu=H-38;
    x.fillStyle='#8d7be0';x.beginPath();x.roundRect(cx-4,oben-6,8,fu-oben,4);x.fill();x.beginPath();x.roundRect(cx-44,fu-6,88,9,4);x.fill();
    strichl(x,[[cx-ar,yl],[cx+ar,yr]],'#cfc6ff',6);x.beginPath();x.arc(cx,oben,8,0,7);x.fillStyle=KFA.an;x.fill();
    [[cx-ar,yl],[cx+ar,yr]].forEach(([a,b],i)=>{const u=b+ps-oben+34;strichl(x,[[a-pw*.42,u],[a,b],[a+pw*.42,u]],'rgba(207,198,255,.55)',1.5);x.fillStyle='#cfc6ff';x.beginPath();x.moveTo(a-pw/2,u);x.lineTo(a+pw/2,u);x.quadraticCurveTo(a+pw*.4,u+15,a,u+15);x.quadraticCurveTo(a-pw*.4,u+15,a-pw/2,u);x.fill();
      if(!i)obj(x,d.s.o,a,u-37,74);else{const v=k*(N+.6);L.forEach((l,j)=>{const p=zw((v-j)/.6,0,1);if(p>0)obj(x,vo,a+l[0],u+l[1]-(1-p)*60,g*.96)})}});
    szFuss(x,`${d.s.g/vg>N*1.03||d.s.g/vg<N*.97?'ungefähr ':''}so schwer wie ${zahlE(N,e1,em)}`,W,H,n)};
},
/* Kalorien: Essen links, rechts so viele Zuckerwürfel (3 g = 12 kcal), wie dieselbe Energie haben */
kcal(d,W,H){
  const N=Math.max(1,Math.round(d.a/(d.s.z||12))),bw=W*.56,h=H-54,sp=(()=>{let b=1,s=0;for(let c=1;c<=N;c++){const q=Math.min(bw/c,h/Math.ceil(N/c),42);if(q>s+.01){s=q;b=c}}return b})(),g=Math.min(bw/sp,h/Math.ceil(N/sp),42),x0=W*.4,ox=W*.2,os=Math.min(W*.31,150);
  return (x,k,n)=>{obj(x,d.s.o,ox,H/2-14,os);const v=k*(N+2);for(let i=0;i<N;i++){const p=zw((v-i)/2,0,1);if(p<=0)break;const z=Math.floor(i/sp);x.globalAlpha=Math.min(1,p*2);obj(x,'wuerfel',x0+(i%sp+.5)*g+(bw-sp*g)/2,H-42-(z+.5)*g-(1-p)*30,g*1.02)}x.globalAlpha=1;
    szFuss(x,`${d.s.z?'das sind ungefähr':'so viel Energie wie'} ${N} Stück Würfelzucker`,W,H,n)};
},
/* Wettrennen: l = [[Zeichnung, Name, Tempo]…], der erste Eintrag ist die Frage */
rennen(d,W,H){
  const l=[[d.s.o,d.s.n,d.a]].concat(d.s.l),mx=Math.max(...l.map(z=>z[2])),h=(H-12)/l.length,s=Math.min(58,h*.82),X=v=>16+s/2+(W-32-s)*v/mx;
  return (x,k,n)=>l.forEach(([o,t,v],i)=>{const y=6+h*i,p=X(v*k);x.fillStyle=i?'rgba(255,255,255,.045)':'rgba(240,182,63,.13)';x.beginPath();x.roundRect(8,y+3,W-16,h-6,10);x.fill();
    strichl(x,[[16,y+h-9],[W-16,y+h-9]],'rgba(255,255,255,.2)',1.5,[10,10]);const r=p+s/2+130<W;if(r&&k>0&&k<1)for(let j=0;j<4;j++){const yy=y+h*.3+j*h*.12;strichl(x,[[Math.max(14,p-s/2-6-(v/mx)*(26+j*9)),yy],[Math.max(15,p-s/2-6),yy]],'rgba(255,255,255,.35)',1.5)}
    obj(x,o,p,y+h/2-3+(k>0&&k<1&&o!=='ice'&&o!=='erde'?Math.sin(k*70+i)*2:0),s);szT(x,t+(k>=1?(i?'  '+fmt(v)+' km/h':''):''),r?p+s/2+8:p-s/2-10,y+h/2-2,13,i?KFA.text:KFA.an,r?'left':'right',i?700:800)});
},
/* Länge: Gegenstand wächst über dem Maßband, darunter liegen bekannte Dinge aneinander. m = Länge, v = [Länge, Einzahl, Mehrzahl] in gleicher Einheit */
mass(d,W,H){
  const w=d.s.r?Math.min(W-44,H*.62-14):W-44,x0=(W-w)/2,X=f=>x0+w*f,yb=H*.62,N=d.s.v?d.a/d.s.v[0]:0,f=SZM[d.s.o]||SZM.band;
  return (x,k,n)=>{x.save();x.beginPath();x.rect(0,0,X(k)+1,yb+1);x.clip();f(x,x0,yb,w,H);x.restore();
    x.fillStyle='#f3c65a';x.fillRect(x0,yb+4,w*k,15);x.fillStyle='#5c3a16';for(let i=0;i<=40;i++)if(i/40<=k)x.fillRect(X(i/40)-.5,yb+4,1,i%4?6:11);
    if(k>0&&k<1)strichl(x,[[X(k),14],[X(k),yb+22]],KFA.an,2);
    if(N){const c=Math.ceil(N-1e-9),yy=yb+38;for(let i=0;i<c;i++){const a=i/N,b=Math.min(1,(i+1)/N),e=Math.min(b,k);if(e<=a)break;x.fillStyle=i%2?'#8d7be0':'#6b5bb8';x.fillRect(X(a)+.5,yy-8,(e-a)*w-1,16);if(w/N>16&&b<=k&&i+1<=N+.001)szT(x,String(i+1),X((a+b)/2),yy,11,'#fff')}const r=Math.round(N*10)/10;szFuss(x,`so ${d.s.w||'lang'} wie ${N<10&&r%1?fmt(r,1):Math.round(N)} ${Math.round(N)===1&&!(r%1)?d.s.v[1]:d.s.v[2]}`,W,H,n)}};
},
/* Tiefe: Tauchboot sinkt, am Grund steht zum Vergleich ein bekanntes Bauwerk oder ein Berg */
tief(d,W,H){
  const y0=26,u=H-20,Y=v=>y0+(u-y0)*v/d.a,[nm,h,berg]=d.s.v,cx=W*.72;
  return (x,k,n)=>{const g=x.createLinearGradient(0,y0,0,H);g.addColorStop(0,'#2f86c4');g.addColorStop(.45,'#1a4279');g.addColorStop(1,'#0a1230');x.fillStyle='#8fb8e8';x.fillRect(0,0,W,y0);x.fillStyle=g;x.fillRect(0,y0,W,H-y0);
    x.fillStyle='#4a3b2c';x.beginPath();x.moveTo(0,H);x.lineTo(0,u+4);for(let i=0;i<=12;i++)x.lineTo(W*i/12,u+(i%2?-3:3));x.lineTo(W,H);x.fill();
    const t=Y(d.a-h),hh=u-t;x.globalAlpha=n;x.fillStyle='rgba(207,198,255,.42)';x.beginPath();if(berg){x.moveTo(cx-W*.2,u);x.lineTo(cx-W*.09,t+hh*.5);x.lineTo(cx-W*.06,t+hh*.45);x.lineTo(cx,t);x.lineTo(cx+W*.07,t+hh*.42);x.lineTo(cx+W*.1,t+hh*.48);x.lineTo(cx+W*.2,u)}else if(d.s.z){for(const q of [-12,12]){x.moveTo(cx+q-11,u);x.lineTo(cx+q-11,t+hh*.45);x.lineTo(cx+q,t);x.lineTo(cx+q+11,t+hh*.45);x.lineTo(cx+q+11,u)}x.rect(cx-1,u-hh*.35,46,hh*.35)}else{x.moveTo(cx-20,u);x.lineTo(cx-13,t+hh*.5);x.lineTo(cx-6,t+hh*.25);x.lineTo(cx,t);x.lineTo(cx+6,t+hh*.25);x.lineTo(cx+13,t+hh*.5);x.lineTo(cx+20,u)}x.fill();
    szT(x,nm,cx,Math.max(y0+10,t-10),12.5,'#e8e2ff');x.globalAlpha=1;const y=Y(d.a*k);strichl(x,[[W*.3,y0],[W*.3,y-14]],'rgba(255,255,255,.5)',1.5);
    if(k>.02){x.fillStyle='rgba(255,236,170,.16)';x.beginPath();x.moveTo(W*.3,y);x.lineTo(W*.3-46,H);x.lineTo(W*.3+46,H);x.fill()}
    obj(x,'uboot',W*.3,Math.min(y-8,u-18),44);
    if(k>0&&k<1)for(let i=0;i<5;i++){x.beginPath();x.arc(W*.3+22+Math.sin(i*2+k*20)*5,y-20-i*13,2+i%2,0,7);x.fillStyle='rgba(255,255,255,.4)';if(y-20-i*13>y0)x.fill()}};
},
/* Rechenweg: l = [[Zahl, Text]…], jede Zeile erscheint nacheinander, i = Bild daneben */
rechen(d,W,H){
  const l=d.s.l,n0=l.length,h=Math.min(52,(H-20)/n0),y0=(H-h*n0)/2,bx=Math.min(W*.3,170),cx=bx/2+10,cy=H/2,R=Math.min(bx*.42,58);
  return (x,k)=>{const B=d.s.i;
    if(B==='herz'){const s=1+.12*Math.max(0,Math.sin(k*60));x.save();x.translate(cx,cy);x.scale(s,s);SZG.herz(x,R*1.9);x.restore()}
    else if(B==='uhr'){x.save();x.translate(cx,cy);kr(x,R,'#f7f2ea');for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/6);x.fillStyle='#8f7fb0';x.fillRect(-1.2,-R+4,2.4,i%3?5:9);x.restore()}[[k*Math.PI*6,.5,5],[k*Math.PI*44,.76,3]].forEach(([a,r,w])=>strichl(x,[[0,0],[Math.sin(a)*R*r,-Math.cos(a)*R*r]],'#251c31',w));kr(x,4,KFA.an);x.restore()}
    else if(B==='kreis'){x.beginPath();x.arc(cx,cy,R,0,7);x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=2;x.stroke();if(k>0){x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+k*Math.PI*2);x.fillStyle=KFA.an;x.fill()}strichl(x,[[cx,cy],[cx+R,cy]],'#251c31',2);szT(x,'r',cx+R/2,cy-10,13,'#251c31')}
    else if(B==='quader'){const [a,b,c]=d.s.m,q=R*1.7/Math.max(a+c*.5,b+c*.35),w=a*q,z=c*q*.5,v=b*q,x0=cx-(w+z)/2,yy=cy+(v+z*.7)/2,kk=Math.max(.02,k);x.fillStyle='#f0b63f';x.fillRect(x0,yy-v*kk,w,v*kk);x.fillStyle='#ffe09a';x.beginPath();x.moveTo(x0,yy-v*kk);x.lineTo(x0+z,yy-v*kk-z*.7);x.lineTo(x0+w+z,yy-v*kk-z*.7);x.lineTo(x0+w,yy-v*kk);x.fill();x.fillStyle='#b9832a';x.beginPath();x.moveTo(x0+w,yy);x.lineTo(x0+w+z,yy-z*.7);x.lineTo(x0+w+z,yy-v*kk-z*.7);x.lineTo(x0+w,yy-v*kk);x.fill()}
    else if(OBJ[B])obj(x,B,cx,cy,R*2);else if(SZG[B]){x.save();x.translate(cx,cy);SZG[B](x,R*1.9,0,0);x.restore()}
    l.forEach(([z,t],i)=>{const p=zw(k*(n0+.2)-i-(i===n0-1?.15:0),0,1);if(p<=0)return;const y=y0+h*(i+.5),e=i===n0-1,px=bx+18+(1-p)*24;x.globalAlpha=p;x.fillStyle=e?'rgba(240,182,63,.16)':'rgba(255,255,255,.06)';x.beginPath();x.roundRect(bx+8,y-h/2+3,W-bx-20,h-6,10);x.fill();
      let s=h>40?20:17;const a=typeof z==='number'?fmt(z,z%1?1:0):z;x.font=`800 ${s}px "Red Hat Display",system-ui,sans-serif`;const w1=x.measureText(a).width;x.textAlign='left';x.textBaseline='middle';x.fillStyle=e?KFA.an:KFA.text;x.fillText(a,px,y+1);let q=14;do{x.font=`600 ${q}px "Red Hat Text",system-ui,sans-serif`}while(w1+x.measureText(t).width>W-bx-48&&--q>9);x.fillStyle='#d5c9df';x.fillText(t,px+w1+7,y+1);x.globalAlpha=1})};
},
/* Kalender: von Tag a bis Tag b (Millisekunden), eine Zeile je Jahr */
kalender(d,W,H){
  const D=864e5,[a,b]=d.s.p,j0=new Date(a).getUTCFullYear(),j1=new Date(b).getUTCFullYear(),n0=j1-j0+1,h=Math.min(26,(H-34)/n0),x0=58,w=W-x0-16,y0=(H-h*n0)/2+8,X=t=>{const y=new Date(t).getUTCFullYear(),s=Date.UTC(y,0,1);return [y-j0,(t-s)/(Date.UTC(y+1,0,1)-s)]};
  return (x,k)=>{'JFMAMJJASOND'.split('').forEach((m,i)=>szT(x,m,x0+w*(i+.5)/12,y0-9,11,'rgba(247,242,234,.55)'));const [zj,zf]=X(a+(b-a)*k),[aj,af]=X(a);
    for(let j=0;j<n0;j++){const y=y0+j*h;if(h>9||j%5===0)szT(x,String(j0+j),x0-9,y+h/2,Math.min(13,Math.max(10,h*.8)),KFA.text,'right');x.fillStyle='rgba(255,255,255,.08)';x.fillRect(x0,y+1,w,h-2);
      const s=j===aj?af:0,e=j<zj?1:j===zj?zf:0;if(k>0&&e>s){x.fillStyle=KFA.an;x.fillRect(x0+w*s,y+1,w*(e-s),h-2)}}
    x.fillStyle='rgba(23,17,31,.55)';for(let i=1;i<12;i++)x.fillRect(x0+w*i/12-.5,y0,1,h*n0);
    const mk=(j,f)=>{x.beginPath();x.arc(x0+w*f,y0+(j+.5)*h,Math.max(4,Math.min(6,h*.4)),0,7);x.fillStyle='#fff';x.fill();x.lineWidth=2;x.strokeStyle='#1c1204';x.stroke()};mk(aj,af);const [bj,bf]=X(b);mk(bj,bf)};
},
/* Umlaufbahn: m = Mitte, o = was kreist, r = Runden, t = Hinweis */
bahn(d,W,H){
  const cx=W/2,cy=H/2-6,rx=Math.min(W/2-34,230),ry=H/2-42;
  return (x,k,n)=>{himmel(x,W,H);x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=1.5;x.setLineDash([3,6]);x.stroke();x.setLineDash([]);
    if(d.s.m==='sonne'){const g=x.createRadialGradient(cx,cy,8,cx,cy,58);g.addColorStop(0,'rgba(255,214,120,.9)');g.addColorStop(1,'rgba(240,182,63,0)');x.fillStyle=g;x.fillRect(cx-58,cy-58,116,116);x.beginPath();x.arc(cx,cy,27,0,7);x.fillStyle='#ffd878';x.fill()}else obj(x,d.s.m,cx,cy,66);
    const a=-Math.PI/2+Math.PI*2*k*(d.s.r||1);if(k>0){x.beginPath();x.ellipse(cx,cy,rx,ry,0,-Math.PI/2,a);x.strokeStyle=KFA.an;x.lineWidth=4;x.stroke()}const px=cx+Math.cos(a)*rx,py=cy+Math.sin(a)*ry;if(d.s.o==='neptun'){x.beginPath();x.arc(px,py,14,0,7);x.fillStyle='#4a78e0';x.fill();x.beginPath();x.arc(px-4,py-4,5,0,7);x.fillStyle='rgba(255,255,255,.3)';x.fill()}else obj(x,d.s.o,px,py,30);if(d.s.x)szFuss(x,d.s.x,W,H,n)};
},
/* Licht von der Sonne zur Erde */
sonne(d,W,H){
  const y=H/2-6,a=66,b=W-46;return (x,k,n)=>{himmel(x,W,H);const g=x.createRadialGradient(0,y,30,0,y,120);g.addColorStop(0,'rgba(255,214,120,.8)');g.addColorStop(1,'rgba(240,182,63,0)');x.fillStyle=g;x.fillRect(0,0,130,H);x.beginPath();x.arc(0,y,62,0,7);x.fillStyle='#ffd878';x.fill();strichl(x,[[a,y],[b-20,y]],'rgba(255,255,255,.25)',1.5,[3,6]);
    if(k>0){const z=a+(b-20-a)*k;strichl(x,[[a,y],[z,y]],KFA.an,4);if(k<1){x.beginPath();x.arc(z,y,6,0,7);x.fillStyle='#fff';x.fill()}}obj(x,'erde',b,y,34);szFuss(x,d.s.x,W,H,n)};
},
/* Mond und Erde im richtigen Abstand, dazwischen passen 30 Erden */
mondweg(d,W,H){
  const y=H/2-8,N=30,x0=20,w=W-40,s=w/(N+1);return (x,k,n)=>{himmel(x,W,H);for(let i=0;i<=N;i++){const p=i?zw(k*N-i+1,0,1):1;if(p<=0)break;x.globalAlpha=i?p*.9:1;obj(x,'erde',x0+s*(i+.5),y,s*.96)}x.globalAlpha=1;obj(x,'mond',x0+w+4,y,s*.5+4);szT(x,'Erde',x0+s/2+8,y-s-6,13);szT(x,'Mond',x0+w-6,y-s-6,13);szFuss(x,'Dazwischen passen ungefähr 30 Erden',W,H,n)};
},
/* Lichtjahr: ein Strahl fliegt zwölf Monate */
lichtjahr(d,W,H){
  const y=H/2-8,X=f=>24+(W-48)*f;return (x,k,n)=>{himmel(x,W,H,110);if(k>0){const g=x.createLinearGradient(X(0),0,X(k),0);g.addColorStop(0,'rgba(240,182,63,.1)');g.addColorStop(1,'#ffe09a');strichl(x,[[X(0),y],[X(k),y]],g,5)}for(let i=0;i<=12;i++){x.fillStyle=i/12<=k?KFA.an:'rgba(255,255,255,.35)';x.fillRect(X(i/12)-1,y+12,2,i%3?6:11)}for(const i of [0,3,6,9,12])szT(x,i?i+' Mon.':'Start',zw(X(i/12),30,W-32),y+36,12,'#d5c9df');if(k>0&&k<1){x.beginPath();x.arc(X(k),y,7,0,7);x.fillStyle='#fff';x.fill()}szFuss(x,'So weit fliegt Licht in einem Jahr',W,H,n)};
},
/* Licht in einer Sekunde: 7½-mal um die Erde */
licht(d,W,H){
  const R=H/2-58,cx=W/2,cy=H/2-8,N=d.a/40075;return (x,k,n)=>{himmel(x,W,H);obj(x,'erde',cx,cy,R*2);const T=k*N*Math.PI*2,sp=f=>[cx+Math.cos(f-1.57)*(R+7+f/6.283*3.6),cy+Math.sin(f-1.57)*(R+7+f/6.283*3.6)];if(k>0){const p=[];for(let f=0;f<T;f+=.08)p.push(sp(f));p.push(sp(T));strichl(x,p,KFA.an,2);const q=p[p.length-1];x.beginPath();x.arc(q[0],q[1],5,0,7);x.fillStyle='#fff';x.fill()}szFuss(x,'Das sind siebeneinhalb Runden um die Erde',W,H,n)};
},
/* Mond auf der Landkarte: Durchmesser im Maßstab der Karte */
mondkarte(d,W,H){
  const c=[14,49],R=(H/2-16)/Math.sin(d.a/2/6371),P=kugel(c,R,W/2,H/2),E=kdat('land').map(e=>kpfad(e,P)),grund=kfest(W,H,x=>{kgrund(x,W,H,P,R,W/2,H/2);E.forEach(e=>kland(x,e,KFA.land));x.restore()});
  return (x,k,n)=>{grund(x);if(k>0){x.globalAlpha=.86;obj(x,'mond',W/2,H/2,(H-32)/.92*k);x.globalAlpha=1;strichl(x,[[W/2-(H/2-16)*k,H/2],[W/2+(H/2-16)*k,H/2]],KFA.an,3)}szFuss(x,'Der Mond auf Europa gelegt',W,H,n)};
},
/* Hochsprung: Latte steigt, daneben eine 2 m hohe Tür */
latte(d,W,H){
  const u=H-22,sc=(H-58)/2.6,Y=v=>u-v*sc,a=W*.36,b=W*.9,t=W*.17;return (x,k,n)=>{x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,u,W,2);x.fillStyle='#8a5a34';x.fillRect(t-sc*.45,Y(2),sc*.9,2*sc);x.fillStyle='#6f4526';x.fillRect(t-sc*.32,Y(1.85),sc*.64,sc*.75);x.fillRect(t-sc*.32,Y(.95),sc*.64,sc*.75);x.beginPath();x.arc(t+sc*.34,Y(1),3.5,0,7);x.fillStyle=KFA.an;x.fill();szT(x,'Tür, 2 m',t,Y(2)-11,12.5);
    x.fillStyle='#4aa3e0';x.beginPath();x.roundRect(a+30,Y(.55),b-a-60,.55*sc,6);x.fill();for(const p of [a,b])strichl(x,[[p,u],[p,Y(2.6)]],'#cfc6ff',4);const y=Y(d.a*k);strichl(x,[[a,y],[b,y]],KFA.an,5);
    x.save();x.translate((a+b)/2,Math.min(y-13,Y(.55)-14));x.rotate(k>=1?-1.2:0);obj(x,'laufen',0,0,64);x.restore()};
},
/* Mona Lisa neben einem A4-Blatt */
bild(d,W,H){
  const u=H-36,sc=(H-58)/77,h=77*sc,w=53*sc,x0=W/2-w*.25,ax=W/2-w*.25-29.7*sc*.6-60;return (x,k,n)=>{x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,u,W,2);x.globalAlpha=n;x.fillStyle='#f7f2ea';x.fillRect(ax,u-29.7*sc,21*sc,29.7*sc);szT(x,'A4-Blatt',ax+10.5*sc,u-29.7*sc-11,12.5);x.globalAlpha=1;
    x.save();x.beginPath();x.rect(x0-4,u-h*k,w+80,h*k);x.clip();const g=x.createLinearGradient(0,u-h,0,u);g.addColorStop(0,'#8a9a6a');g.addColorStop(.5,'#a08a4c');g.addColorStop(1,'#4a3a20');x.fillStyle=g;x.fillRect(x0,u-h,w,h);x.translate(x0+w/2,u);x.scale(w/100,h/145);for(const [f,p] of [['#6d7a4c','M-50-86q20-14 34 0t30-4t36 4V-60H-50z'],['#2e2013',pC(0,-94,25,32)+'M-26-94q-4 40-10 52h72q-6-12-10-52z'],['#3d3a22','M-46 0q0-58 28-66h36q28 8 28 66z'],['#e2bd84','M-9-80h18v22q-9 14-18 0z'],['#e2bd84',pC(0,-94,17,23)],['#e2bd84','M-30-10q14-12 34-8q16-4 22 4q-8 10-24 8q-18 6-32-4z'],['#4a2f1a','M-9-99h6v2h-6zM3-99h6v2H3zM-6-84q6 3 12-1q-5 7-12 1z']]){x.fillStyle=f;x.fill(new Path2D(p))}x.restore();
    if(k>0){const q=x0+w+12;strichl(x,[[q,u],[q,u-h*k]],KFA.an,3);strichl(x,[[q-5,u-h*k],[q+5,u-h*k]],KFA.an,3)}szFuss(x,'Kleiner, als viele denken',W,H,n)};
},
/* Lauf auf gerader Strecke: m = Meter, x = Hinweis */
lauf(d,W,H){
  const y=H*.62,X=f=>30+(W-60)*f;return (x,k,n)=>{x.fillStyle='#a5482f';x.fillRect(0,y-34,W,68);for(const q of [-34,0,34])strichl(x,[[0,y+q],[W,y+q]],'rgba(255,255,255,.55)',1.5);for(let i=0;i<=4;i++){x.fillStyle=i===4?'#fff':'rgba(255,255,255,.45)';x.fillRect(X(i/4)-1,y-34,i===4?4:1.5,68);szT(x,i?fmt(d.s.m*i/4)+' m':'Start',zw(X(i/4),28,W-34),y+48,12)}
    const s=66;obj(x,d.s.m<1000?'laufen':'gehen',X(k)-6,y-30+(k>0&&k<1?Math.sin(k*80)*2.5:0),s);if(d.s.x&&n>0){x.globalAlpha=n;szT(x,d.s.x,W/2,28,14.5,KFA.text);x.globalAlpha=1}};
},
/* Freier Fall aus 100 m: wird immer schneller */
fall(d,W,H){
  const o=20,u=H-26,tx=W*.36;return (x,k,n)=>{x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,u,W,2);x.fillStyle='#5d5285';x.fillRect(tx-64,o+8,54,u-o-8);x.fillStyle='rgba(255,224,154,.5)';for(let r=o+18;r<u-14;r+=18)for(let c=0;c<3;c++)x.fillRect(tx-56+c*14,r,8,9);szT(x,'100 m',tx-37,o-4,13);
    const Y=q=>o+(u-o-14)*q*q;for(let s=1;s<=4;s++){const q=s/d.a;if(q<=k){x.globalAlpha=.4;obj(x,'stein',W*.56,Y(q),20);x.globalAlpha=1;szT(x,`nach ${s} s: ${Math.round(4.905*s*s)} m`,W*.56+22,Y(q),12.5,'#d5c9df','left')}}obj(x,'stein',W*.56,Y(k),28)};
},
/* 24-Stunden-Uhr */
tag(d,W,H){
  const R=H/2-18,cx=W/2,cy=H/2;return (x,k,n)=>{x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle='rgba(255,255,255,.08)';x.fill();if(k>0){x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+Math.PI*2*k*d.a/24);x.fillStyle='#8d7be0';x.fill()}for(let i=0;i<24;i++){const a=i/24*Math.PI*2-Math.PI/2;strichl(x,[[cx+Math.cos(a)*(R-(i%6?6:11)),cy+Math.sin(a)*(R-(i%6?6:11))],[cx+Math.cos(a)*R,cy+Math.sin(a)*R]],'rgba(255,255,255,.7)',1.5);if(i%6===0)szT(x,i||24,cx+Math.cos(a)*(R-23),cy+Math.sin(a)*(R-23),13)}
    if(k>0){const a=Math.PI*(k*d.a/24)-Math.PI/2;szT(x,d.s.x[0],cx+Math.cos(a)*R*.45,cy+Math.sin(a)*R*.45,17,'#fff','center',800)}if(n>0){x.globalAlpha=n;const a=Math.PI*(1+d.a/24)-Math.PI/2;szT(x,d.s.x[1],cx+Math.cos(a)*R*.62,cy+Math.sin(a)*R*.62,12.5,KFA.an,'center',800);x.globalAlpha=1}};
},
/* Reise zurück in die Urzeit: l = [[Wert, Text]…] in der Einheit der Frage */
urzeit(d,W,H){
  const X=v=>24+(W-48)*v/d.to,u=H-18,st=(u-40)/3;return (x,k,n)=>{strichl(x,[[12,u],[W-12,u]],'rgba(255,255,255,.2)',1.5);const v=d.a*k,vx=X(v),m=(px,t,y,f,al)=>{x.globalAlpha=al;strichl(x,[[px,u],[px,y+8]],f,2);const r=px>W*.55;szT(x,t,px+(r?-7:7),y+8,13.5,f===KFA.an?KFA.an:KFA.text,r?'right':'left',f===KFA.an?800:700);x.globalAlpha=1};
    m(X(0),'Heute',8,'#cfc6ff',1);d.s.l.forEach(([w,t],i)=>m(X(w),t,8+st*(i+1),'#cfc6ff',k>0?zw((v-w)/d.to*20+(k>=1?1:0),0,1):0));if(k>0){strichl(x,[[vx,u],[vx,4]],KFA.an,3);if(k>=1)m(X(d.a),d.s.x,8,KFA.an,n)}
    if(d.s.dino&&k<1&&k>0){x.beginPath();x.arc(vx,u-12,9,0,7);x.fillStyle='#ef8a3c';x.fill()}};
},
/* Viele: jeder Punkt steht für p Stück. f = arena | wabe | haar */
viele(d,W,H){
  const N=Math.round(d.a/d.s.p),L=[],cx=W/2,cy=H/2-12;
  if(d.s.f==='arena'){const RX=Math.min(W/2-14,220),RY=H/2-22,z=14;let su=0;const r=[...Array(z)].map((_,i)=>.5+.5*i/(z-1));r.forEach(q=>su+=q);let c=0;r.forEach((q,i)=>{const m=i===z-1?N-c:Math.round(N*q/su);c+=m;for(let j=0;j<m;j++){const a=j/m*Math.PI*2;L.push([cx+Math.cos(a)*RX*q,cy+Math.sin(a)*RY*q,(i*13+j*7)%5])}})}
  else{let s=20,F;do{s-=.25;F=[];const c=Math.floor((W-32)/s),z=Math.floor((H-50)/(s*.87));for(let i=0;i<z;i++)for(let j=0;j<c-(i%2);j++)F.push([cx+(j-(c-1)/2+(i%2?.5:0))*s,cy+(i-(z-1)/2)*s*.87])}while(F.length<N);F.sort((a,b)=>Math.hypot(a[0]-cx,(a[1]-cy)*1.3)-Math.hypot(b[0]-cx,(b[1]-cy)*1.3));for(let i=0;i<N;i++)L.push([F[i][0],F[i][1],s])}
  const reihe=d.s.f==='arena'?shuffle0(L.length):null;
  return (x,k,n)=>{if(d.s.f==='arena'){const RX=Math.min(W/2-14,220)*.42,RY=(H/2-22)*.4;x.fillStyle='#2f7a4c';x.fillRect(cx-RX,cy-RY,RX*2,RY*2);x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1.2;x.strokeRect(cx-RX,cy-RY,RX*2,RY*2);strichl(x,[[cx,cy-RY],[cx,cy+RY]],'rgba(255,255,255,.7)',1.2);x.beginPath();x.arc(cx,cy,RY*.35,0,7);x.stroke()}
    const v=k*L.length;for(let i=0;i<v&&i<L.length;i++){const l=L[reihe?reihe[i]:i];if(d.s.f==='wabe'){const r=l[2]*.54;x.beginPath();for(let j=0;j<6;j++)x.lineTo(l[0]+Math.sin(j*1.0472)*r,l[1]+Math.cos(j*1.0472)*r);x.closePath();x.fillStyle=i%7===3?'#d9964a':KFA.an;x.fill();x.strokeStyle='#6b4a10';x.lineWidth=1;x.stroke()}else{x.beginPath();x.arc(l[0],l[1],2.1,0,7);x.fillStyle=['#d8483f','#f7f2ea','#d8483f','#f0b63f','#e58a9a'][l[2]];x.fill()}}
    szFuss(x,`${d.s.f==='wabe'?'1 Wabe':'1 Punkt'} = ${fmt(d.s.p)} ${d.s.e}`,W,H,n)};
},
haare(d,W,H){   // Kopf von hinten, vom Wirbel aus wachsen die Haare
  const cx=W/2,R=H*.27,cy=H*.44,N=340;return (x,k,n)=>{x.fillStyle='#5d5285';x.beginPath();x.ellipse(cx,H+R*.25,R*1.9,R*.75,0,0,7);x.fill();x.fillStyle='#d3a971';x.fillRect(cx-R*.36,cy+R*.6,R*.72,H*.36);x.fillStyle='#e2bd84';for(const s of [-1,1]){x.beginPath();x.ellipse(cx+s*R*.93,cy+R*.2,R*.15,R*.25,0,0,7);x.fill()}x.beginPath();x.ellipse(cx,cy,R*.9,R*1.08,0,0,7);x.fill();
    const wx=cx+R*.1,wy=cy-R*.92;x.lineWidth=2.4;x.lineCap='round';for(let i=0;i<k*N;i++){const j=(i*97)%N,u=j/(N-1)*2-1,q=.55+.45*((i*61)%100)/100,ex=cx+u*R*.93,ey=cy+R*(.98-.55*u*u)*q;x.beginPath();x.moveTo(wx+u*6,wy);x.bezierCurveTo(cx+u*R*.9,cy-R*(1.36-.12*Math.abs(u)),cx+u*R*1.25,cy-R*.6,ex,ey);x.strokeStyle=['#8a5a34','#6f4526','#a8713f','#7b4e2c'][i%4];x.stroke()}szFuss(x,'Blonde haben oft etwas mehr, Rothaarige weniger',W,H,n)};
},
/* Manometer bis m */
druck(d,W,H){
  const cx=W/2,cy=H/2+12,R=H/2-22,m=d.s.m,A=v=>Math.PI*(.8+1.4*v/m);return (x,k,n)=>{x.beginPath();x.arc(cx,cy,R+8,0,7);x.fillStyle='#c9ccd6';x.fill();x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle='#f7f2ea';x.fill();for(let i=0;i<=m;i++){const a=A(i);strichl(x,[[cx+Math.cos(a)*(R-14),cy+Math.sin(a)*(R-14)],[cx+Math.cos(a)*(R-5),cy+Math.sin(a)*(R-5)]],'#251c31',2);if(i%3===0)szT(x,i,cx+Math.cos(a)*(R-27),cy+Math.sin(a)*(R-27),14,'#251c31')}const a=A(d.a*k)+(k>0&&k<1?Math.sin(k*90)*.02:0);strichl(x,[[cx-Math.cos(a)*14,cy-Math.sin(a)*14],[cx+Math.cos(a)*(R-20),cy+Math.sin(a)*(R-20)]],'#d8483f',5);x.beginPath();x.arc(cx,cy,8,0,7);x.fillStyle='#251c31';x.fill();szT(x,'bar',cx,cy+R*.55,15,'#251c31')};
},
/* Lottoschein: Kreuze springen, solange gezählt wird */
lotto(d,W,H){
  const s=(H-22)/7,x0=W/2-s*3.5,y0=11;return (x,k)=>{x.fillStyle='#f7f2ea';x.beginPath();x.roundRect(x0-8,y0-6,s*7+16,s*7+12,8);x.fill();const z=k>=1?99:Math.floor(k*34),K=new Set;for(let i=1;K.size<6&&i<60;i++)K.add((z*31+i*i*17+i*5)%49);for(let i=0;i<49;i++){const px=x0+(i%7+.5)*s,py=y0+(Math.floor(i/7)+.5)*s;x.strokeStyle='#d8483f';x.lineWidth=1;x.strokeRect(px-s*.42,py-s*.42,s*.84,s*.84);szT(x,i+1,px,py,12,'#d8483f');if(k>0&&K.has(i)){strichl(x,[[px-s*.3,py-s*.3],[px+s*.3,py+s*.3]],'#251c31',3);strichl(x,[[px+s*.3,py-s*.3],[px-s*.3,py+s*.3]],'#251c31',3)}}};
}
});
const shuffle0=n=>{const a=[...Array(n).keys()];let s=7;for(let i=n-1;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};   // immer gleiche Reihenfolge
/* Zeichnungen zum Maßband: (x, links, Boden, Breite, Höhe des Bildes) */
const SZM={
band:()=>{},
muenze:(x,a,u,w)=>obj(x,'muenze',a+w/2,u-w/2,w/.9),
golf:(x,a,u,w)=>{x.fillStyle='#3f8a52';x.fillRect(a-22,u-w-10,w+44,w+10);x.fillStyle='#14241a';x.beginPath();x.arc(a+w/2,u-w/2,w/2,0,7);x.fill();x.beginPath();x.arc(a+w*.42,u-w*.42,w*4.27/21.6,0,7);x.fillStyle='#f7f2ea';x.fill()},
a4:(x,a,u,w)=>{x.fillStyle='#f7f2ea';x.fillRect(a,14,w,u-14);x.fillStyle='#b9adc6';for(let i=0;i<6;i++)x.fillRect(a+w*.08,30+i*(u-44)/6,w*(i===5?.45:.84),3)},
zunge:(x,a,u,w)=>{x.fillStyle='#e2a95a';x.beginPath();x.roundRect(a-22,u*.25,40,u*.5,14);x.fill();x.fillStyle='#6b4a7c';x.beginPath();x.moveTo(a+8,u*.42);x.quadraticCurveTo(a+w*.5,u*.2,a+w*.93,u*.5);x.quadraticCurveTo(a+w,u*.62,a+w*.9,u*.66);x.quadraticCurveTo(a+w*.5,u*.5,a+8,u*.66);x.fill();obj(x,'milch',-99,-99,1)},
tor:(x,a,u,w)=>{const h=Math.min(u-16,w*2.44/7.32);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;x.beginPath();for(let i=0;i<=24;i++){x.moveTo(a+w*i/24,u-h);x.lineTo(a+w*i/24,u)}for(let i=0;i<=8;i++){x.moveTo(a,u-h*i/8);x.lineTo(a+w,u-h*i/8)}x.stroke();strichl(x,[[a+3,u],[a+3,u-h],[a+w-3,u-h],[a+w-3,u]],'#fff',6)},
sprung:(x,a,u,w)=>{x.fillStyle='#e2c58a';x.fillRect(a+w*.2,u-12,w*.8+22,12);x.fillStyle='#a5482f';x.fillRect(0,u-12,a+w*.2,12);x.fillStyle='#fff';x.fillRect(a-3,u-12,6,12);strichl(x,[...Array(21)].map((_,i)=>[a+w*i/20,u-26-Math.sin(i/20*Math.PI)*(u*.42)]),'rgba(255,255,255,.4)',1.5,[4,5]);x.save();x.translate(a+w*.52,u*.42);x.rotate(-.12);obj(x,'laufen',0,0,60);x.restore()},
bruecke:(x,a,u,w)=>{x.fillStyle='#1b4b78';x.fillRect(a-22,u-14,w+44,14);x.fillStyle='#c8432f';x.fillRect(a,u-40,w,5);const t=[a+w*.27,a+w*.73],o=20;for(const p of t){x.fillRect(p-5,o,4,u-o);x.fillRect(p+2,o,4,u-o);for(const q of [.2,.42])x.fillRect(p-5,o+(u-o)*q,11,4)}const K=(p,q,b,c)=>[...Array(25)].map((_,i)=>{const f=i/24;return [p+(q-p)*f,b(f)]});for(const l of [K(a,t[0],f=>u-40-(u-60)*f*f),K(t[0],t[1],f=>o+(u-64)*(1-(2*f-1)**2)),K(t[1],a+w,f=>u-40-(u-60)*(1-f)*(1-f))]){strichl(x,l,'#c8432f',2.5);l.forEach((p,i)=>i%2||strichl(x,[p,[p[0],u-40]],'rgba(200,67,47,.6)',1))}},
feld:(x,a,u,w)=>{const o=16,h=u-o;for(let i=0;i<10;i++){x.fillStyle=i%2?'#2f7a4c':'#358655';x.fillRect(a+w*i/10,o,w/10+.5,h)}x.strokeStyle='#fff';x.lineWidth=1.5;x.strokeRect(a+1,o+1,w-2,h-2);x.beginPath();x.moveTo(a+w/2,o);x.lineTo(a+w/2,u);x.stroke();x.beginPath();x.arc(a+w/2,o+h/2,h*.18,0,7);x.stroke();for(const s of [0,1])x.strokeRect(s?a+w*.845:a,o+h*.2,w*.155,h*.6)},
rolle:(x,a,u,w)=>{x.fillStyle='#f7f2ea';x.fillRect(a,u-20,w,20);x.fillStyle='#d9d0e2';for(let i=1;i<30;i++)x.fillRect(a+w*i/30,u-20,1,20);x.fillStyle='#f7f2ea';x.beginPath();x.arc(a+34,u-34,34,0,7);x.fill();x.strokeStyle='#d9d0e2';x.lineWidth=1;for(const r of [16,22,28]){x.beginPath();x.arc(a+34,u-34,r,0,7);x.stroke()}x.fillStyle='#8a5a34';x.beginPath();x.arc(a+34,u-34,11,0,7);x.fill()},
wal:(x,a,u,w)=>{x.save();x.translate(a,u-w*.27>8?u-w*.27:8);x.scale(w/100,Math.min(w*.27,u-8)/27);for(const [f,p] of [['#4a78b8','M0 15Q4 5 26 3Q58 1 82 13L89 5Q95 2 100 2Q97 9 92 14Q97 20 98 25Q91 24 85 17Q60 25 26 25Q4 24 0 15z'],['#a9c6e8','M1 17Q22 21 48 23Q34 26 22 25Q4 24 1 17z'],['#37609c','M36 22Q42 30 50 27L45 21z'],['#fff',pC(15,14.5,.8)]]){x.fillStyle=f;x.fill(new Path2D(p))}x.restore()},
auto:(x,a,u,w,ohne)=>{if(!ohne){x.fillStyle='#3a3548';x.fillRect(0,u-10,a*2+w,10)}const s=84;for(let i=0;i<5&&!ohne;i++)strichl(x,[[a+8,u-20-i*8],[a+w-s-8,u-20-i*8]],`rgba(255,255,255,${.12+.05*i})`,1.5,[18,12]);x.save();x.translate(a+w-s,u-40);x.scale(s/100,s/100);for(const [f,p] of [['#d8483f','M2 30q2-8 18-9Q32 4 46 4h14q14 0 24 17q14 2 14 12v6H2z'],['#cfe6ff','M28 20q8-11 18-11h2v11zM52 9h8q9 0 16 11H52z'],['#1c1626',pC(24,39,9)+pC(76,39,9)],['#c9ccd6',pC(24,39,4)+pC(76,39,4)]]){x.fillStyle=f;x.fill(new Path2D(p))}x.restore()},
welle:(x,a,u,w)=>{obj(x,'schall',a+30,u*.55,60);for(let i=0;i<26;i++){const p=a+66+(w-66)*i/26;x.beginPath();x.arc(p-46,u*.55,50,-.65,.65);x.strokeStyle=`rgba(207,198,255,${.75-.02*i})`;x.lineWidth=2;x.stroke()}},
see:(x,a,u,w)=>{x.fillStyle='#1b4b78';x.fillRect(a-22,u-26,w+44,26);x.save();x.translate(a+w*.5-60,u-86);for(const [f,p] of [['#f7f2ea','M20 40h70v12H20zM32 26h44v14H32z'],['#d8483f','M46 8h12v18H46z'],['#d9d0e2','M4 52h112l-3 5H6z'],['#a5482f','M6 57h107l-11 19H16z'],['#4aa3e0',pR(38,30,7,6)+pR(50,30,7,6)+pR(62,30,7,6)]]){x.fillStyle=f;x.fill(new Path2D(p))}x.restore();strichl(x,[...Array(41)].map((_,i)=>[a+w*i/40,u-14+(i%2?3:-1)]),'rgba(255,255,255,.35)',1.5)},
strasse:(x,a,u,w)=>{x.fillStyle='#3a3548';x.fillRect(a-22,u-44,w+44,44);strichl(x,[[a,u-22],[a+w,u-22]],'#fff',3,[14,12]);for(let i=0;i<4;i++)SZM.auto(x,a+w*(.25*i+.125)-42,u-6,84,1)}
};

/* ---------- Zuordnung ---------- */
const VTAFEL=['tafel',100,'Tafel Schokolade','Tafeln Schokolade'],VZUCKER=['wuerfel',3,'Stück Würfelzucker','Stück Würfelzucker'],VWASSER=['flasche',1000,'Liter Wasser','Liter Wasser'];
const wg=(o,g,v)=>({t:'waage',o,g,v}),re=(i,...l)=>({t:'rechen',i,l}),ms=(o,v,m)=>Object.assign({t:'mass',o,v},m),FELD=[105,'Fußballfeld','Fußballfelder'],TOR=[7.32,'Fußballtor','Fußballtore'];
Object.assign(ARSZ,{
'Wie schwer ist ein Tischtennisball?':wg('ttball',2.7,VZUCKER),'Wie viel wiegt eine 2-Euro-Münze?':wg('muenze',8.5,VZUCKER),'Wie viel wiegt ein menschliches Gehirn?':wg('gehirn',1400,VTAFEL),'Wie viel Zucker steckt in 0,33 l Cola?':{t:'kcal',o:'dose',z:3},
'Wie viel wiegt die Kugel beim Kugelstoßen der Männer?':wg('kugel',7260,VWASSER),'Wie viele Kilo wiegt ein Liter Honig?':wg('honig',1400,VTAFEL),'Wie viele Kilo wiegt ein Kubikmeter Luft?':wg('luft',1200,VTAFEL),'Wie schwer ist ein Paket mit 500 Blatt normalem A4-Papier (80 g/m²)?':wg('paket',2500,VTAFEL),
'Wie viel wiegt ein Stück Würfelzucker?':wg('wuerfel',3,['ttball',2.7,'Tischtennisball','Tischtennisbälle']),'Wie viel wiegt eine Standard-Tafel Schokolade?':wg('tafel',100,VZUCKER),'Wie viel wiegt eine Standardpackung Spaghetti?':wg('spaghetti',500,VTAFEL),
'Wie viel wiegt ein Elefantenbaby bei der Geburt?':wg('elefant',100000,['kugel',7260,'Kugel beim Kugelstoßen','Kugeln vom Kugelstoßen']),'Wie schwer ist ein Straußenei?':wg('straussei',1500,VTAFEL),'Wie viel wiegt ein Großer Panda bei der Geburt?':wg('panda',100,VTAFEL),
'Wie schnell fährt ein ICE in Deutschland maximal?':{t:'rennen',o:'ice',n:'ICE',l:[['gepard','Gepard',104],['strauss','Strauß',70]]},'Wie schnell war der schnellste zuverlässig gemessene Gepard?':{t:'rennen',o:'gepard',n:'Gepard',l:[['strauss','Strauß',70],['gehen','Fußgänger',5]]},
'Wie schnell kann ein Strauß laufen?':{t:'rennen',o:'strauss',n:'Strauß',l:[['gepard','Gepard',104],['gehen','Fußgänger',5]]},'Wie schnell bewegt sich ein Punkt am Äquator durch die Erdrotation?':{t:'rennen',o:'erde',n:'Erdrotation',l:[['schall','Schall',1235],['ice','ICE',300]]},
'Wie groß ist der Durchmesser einer 2-Euro-Münze?':ms('muenze',0,{r:1}),'Welchen Durchmesser hat das Loch beim Golf?':ms('golf',[4.27,'Golfball','Golfbälle nebeneinander'],{r:1,w:'breit'}),'Wie lang ist ein DIN-A4-Blatt?':ms('a4',[25.75,'2-Euro-Münze','2-Euro-Münzen']),'Wie breit ist ein DIN-A4-Blatt?':ms('a4',[2.575,'2-Euro-Münze','2-Euro-Münzen'],{w:'breit'}),
'Wie lang ist die Zunge einer Giraffe?':ms('zunge',[29.7,'A4-Blatt','A4-Blätter']),'Wie breit ist ein Fußballtor?':ms('tor',[1.8,'liegender Erwachsener','liegende Erwachsene (1,80 m)'],{w:'breit'}),'Wie weit ist der Weitsprung-Weltrekord der Männer?':ms('sprung',TOR,{w:'weit'}),'Wie lang ist die Golden Gate Bridge insgesamt?':ms('bruecke',FELD),
'Wie lang ist eine Seemeile?':ms('see',FELD,{w:'weit'}),'Wie lang ist eine englische Meile?':ms('strasse',FELD,{w:'weit'}),'Wie viele Meter legt der Schall in der Luft pro Sekunde zurück (bei 20 °C)?':ms('welle',FELD,{w:'weit'}),'Wie lang soll ein Fußballfeld nach der Empfehlung der FIFA sein?':ms('feld',TOR),
'Wie lang ist eine Rolle Klopapier mit 150 Blatt zu je 12 cm?':ms('rolle',TOR),'Wie lang wird ein Blauwal höchstens?':ms('wal',TOR),'Wie viele Meter fährt ein Auto bei 100 km/h in einer Sekunde?':ms('auto',TOR,{w:'weit'}),
'Wie weit ist der Mond im Mittel von der Erde entfernt?':{t:'mondweg'},'Wie groß ist der Durchmesser des Mondes?':{t:'mondkarte'},'Wie weit ist die Sonne von der Erde entfernt?':{t:'sonne',x:'Selbst das Licht braucht dafür mehr als 8 Minuten'},'Wie lange braucht das Sonnenlicht bis zur Erde?':{t:'sonne',x:'Du siehst die Sonne immer, wie sie eben noch war'},
'Wie viele Billionen Kilometer ist ein Lichtjahr lang?':{t:'lichtjahr'},'Wie viele Kilometer legt das Licht im Weltall pro Sekunde zurück?':{t:'licht'},'Wie viele Kilometer legt die Erde auf ihrer Bahn um die Sonne pro Sekunde zurück?':{t:'bahn',m:'sonne',o:'erde',r:.25,x:'In jeder einzelnen Sekunde!'},
'Wie lange dauert ein siderischer Mondumlauf um die Erde?':{t:'bahn',m:'erde',o:'mond'},'Wie lange braucht die Erde für einen Umlauf um die Sonne?':{t:'bahn',m:'sonne',o:'erde'},'Wie viele Jahre braucht der Neptun für einen Umlauf um die Sonne?':{t:'bahn',m:'sonne',o:'neptun'},
'Wie lang ist ein Marathon?':{t:'weg',p:[[13.1,52.45],[13.72,52.45]],n:['Start','Ziel'],e:1,b:'Berlin',x:'Fast einmal quer durch ganz Berlin'},
'Wie viele Kilometer geht man in einem Jahr bei 5000 Schritten am Tag (je 70 cm)?':{t:'weg',p:[[9.9937,53.5511],[12.4964,41.9028]],n:['Hamburg','Rom'],e:1,x:'Fast so weit wie von Hamburg nach Rom'},
'Wie tief ist der Bodensee an der tiefsten Stelle?':{t:'tief',v:['Kölner Dom',157],z:1},'Wie tief ist der Baikalsee an der tiefsten Stelle?':{t:'tief',v:['Burj Khalifa',828]},'Wie tief ist das Challengertief im Marianengraben?':{t:'tief',v:['Mount Everest',8849,1]},
'Wie hoch ist der Hochsprung-Weltrekord der Männer?':{t:'latte'},'Wie hoch ist die Mona Lisa?':{t:'bild'},
'Wie schnell ist der 100-m-Weltrekord der Männer?':{t:'lauf',m:100,x:'Im Schnitt fast 38 km/h'},'Wie schnell ist der 200-m-Weltrekord der Männer?':{t:'lauf',m:200,x:'Im Schnitt fast 38 km/h'},'Wie viele Minuten braucht man zu Fuß für einen Kilometer bei 5 km/h?':{t:'lauf',m:1000},'Wie viele Sekunden braucht ein Stein im freien Fall (ohne Luftwiderstand) aus 100 m Höhe?':{t:'fall'},
'Wie viele Stunden schläft ein Koala am Tag?':{t:'tag',x:['schläft','wach']},
'Wie alt ist die Erde?':{t:'urzeit',l:[[.23,'Erste Dinosaurier'],[3.5,'Erstes Leben']],x:'Die Erde entsteht'},'Vor wie vielen Millionen Jahren starben die Dinosaurier aus?':{t:'urzeit',l:[[3.2,'Vormensch „Lucy“'],[50,'Erste Wale']],x:'Einschlag',dino:1},
'Wie viele Sekunden hat ein Tag?':re('uhr',[24,'Stunden'],[1440,'Minuten'],[86400,'Sekunden']),'Wie viele Sekunden hat ein Jahr (ohne Schaltjahr)?':re('uhr',[365,'Tage'],[8760,'Stunden'],[525600,'Minuten'],[31536000,'Sekunden']),'Wie viele Stunden hat ein Jahr (ohne Schaltjahr)?':re('uhr',[1,'Jahr'],[365,'Tage'],[8760,'Stunden']),
'Wie viele Tage sind eine Million Sekunden?':re('uhr',['1 Mio.','Sekunden'],[16667,'Minuten'],[277.8,'Stunden'],[11.6,'Tage']),'Wie viele Jahre sind eine Milliarde Sekunden?':re('uhr',['1 Mrd.','Sekunden'],[277778,'Stunden'],[11574,'Tage'],[31.7,'Jahre']),'Wie viele Tage sind 1000 Stunden?':re('uhr',[1000,'Stunden'],[':','24 Stunden am Tag'],[41.7,'Tage']),
'Wie viele Jahre hat man mit 75 verschlafen, wenn man immer 8 Stunden am Tag schläft?':re('uhr',[8,'von 24 Stunden'],['⅓','des Lebens'],[25,'von 75 Jahren']),'Wie viele Stunden im Jahr putzt man Zähne, wenn man es täglich 2-mal 3 Minuten macht?':re('zahn',[6,'Minuten am Tag'],[2190,'Minuten im Jahr'],[36.5,'Stunden']),'Wie viele Sekunden dauert ein Fußballspiel ohne Nachspielzeit?':re('ball',['2 × 45','Minuten'],[90,'Minuten'],[5400,'Sekunden']),
'Wie oft schlägt ein Herz am Tag?':re('herz',[70,'Schläge pro Minute'],[4200,'pro Stunde'],[100000,'am Tag (gerundet)']),'Wie oft schlägt das Herz an einem Tag, wenn es 70-mal pro Minute schlägt?':re('herz',[70,'pro Minute'],[4200,'pro Stunde'],[100800,'am Tag']),'Wie oft atmet man an einem Tag, wenn man 15-mal pro Minute atmet?':re('uhr',[15,'pro Minute'],[900,'pro Stunde'],[21600,'am Tag']),
'Wie oft blinzelt man an einem Tag bei 15-mal pro Minute und 16 wachen Stunden?':re('uhr',[15,'pro Minute'],[900,'pro Stunde'],['× 16','wache Stunden'],[14400,'am Tag']),'Wie viele Euro sind eine Million 1-Cent-Münzen wert?':re('cent',['1 Mio.','Cent'],[':','100 Cent je Euro'],[10000,'Euro']),
'Wie viele Socken wäscht eine vierköpfige Familie im Jahr, wenn jeder täglich ein frisches Paar trägt?':re('uhr',[2,'Socken je Person'],[8,'Socken am Tag'],['× 365','Tage'],[2920,'Socken']),'Wie viele verschiedene vierstellige PINs gibt es (0000 bis 9999)?':re('ziffer',[10,'mit 1 Ziffer'],[100,'mit 2 Ziffern'],[1000,'mit 3 Ziffern'],[10000,'mit 4 Ziffern']),
'Wie viele Pixel hat ein Full-HD-Bild (1920 × 1080)?':re('schirm',[1920,'Pixel nebeneinander'],['× 1.080','Zeilen'],[2073600,'Pixel']),'Wie viele Liter fasst ein olympisches Schwimmbecken (50 × 25 × 2 m)?':re('flasche',[1250,'m² Wasserfläche'],[2500,'m³ Wasser'],['× 1.000','Liter je m³'],[2500000,'Liter']),
'Wie viele verschiedene Tipps gibt es beim Lotto „6 aus 49“?':{t:'lotto'},'Wie viele Zuschauer fasst die Allianz Arena?':{t:'viele',f:'arena',p:50,e:'Zuschauer'},'Wie viele Bienen leben im Sommer in einem Bienenvolk?':{t:'viele',f:'wabe',p:100,e:'Bienen'},'Wie viele Haare hat ein Mensch auf dem Kopf?':{t:'haare'},'Mit wie viel bar Druck wird Espresso klassisch zubereitet?':{t:'druck',m:15},
'Wie viele Liter Blut hat ein Erwachsener durchschnittlich?':{t:'zahl',k:'blutf'},'Wie viele Liter Milch braucht man für ein Kilo Butter?':{t:'zahl',k:'milch'},'Wie viele Milliliter fasst ein üblicher Mess-Esslöffel?':{t:'zahl',k:'tropfen'}
});
SZG.ziffer=(x,s)=>{rr(x,s*.9,s*.5,s*.08,'#f7f2ea');schrift(x,'••••',s*.3,'#251c31')};SZG.schirm=(x,s)=>{rr(x,s,s*.6,s*.05,'#c9ccd6');rr(x,s*.92,s*.52,s*.02,'#4aa3e0');x.fillStyle='#c9ccd6';x.fillRect(-s*.18,s*.38,s*.36,s*.05);x.fillRect(-s*.04,s*.3,s*.08,s*.1)};
const KCALO=[['Vollmilch','tafel'],['Gummib','baer'],['Nutella','creme'],['Butter','butter'],['Dose Cola','dose'],['Pils','bier'],['Erdn','erdnuss'],['Olivenöl','oel'],['Reis','reis'],['Apfel','apfel'],['Avocado','avocado'],['Banane','banane'],['Zucker','wuerfel'],['Gurke','gurke']];
const ZSTUFE={'Jahre (ohne Schaltjahre)':[[365,'Tage'],[24,'Stunden']],Wochen:[[7,'Tage'],[24,'Stunden'],[60,'Minuten']],Tage:[[24,'Stunden'],[60,'Minuten'],[60,'Sekunden']],Stunden:[[60,'Minuten'],[60,'Sekunden']]};
function szMehr(q,t){   // erzeugte Fragen und Gruppen
  let m;
  if(q[2]==='kcal'){const o=KCALO.find(z=>t.includes(z[0]));return o?{t:'kcal',o:o[1]}:null}
  if((q[2]==='Tage'||q[2]==='Monate')&&/trächtig|Ausbrüten/.test(t))return {t:'zahl',k:'kblatt'};
  if(m=t.match(/zwischen dem (\d+)\.(\d+)\.(\d+) und dem (\d+)\.(\d+)\.(\d+)\?$/))return {t:'kalender',p:[Date.UTC(+m[3],m[2]-1,+m[1]),Date.UTC(+m[6],m[5]-1,+m[4])]};
  if((m=t.match(/^Wie viele (\S+) sind (\d+) (.+)\?$/))&&ZSTUFE[m[3]]){let v=+m[2];const l=[[v,m[3].replace(' (ohne Schaltjahre)','')]];for(const [f,n] of ZSTUFE[m[3]]){v*=f;l.push([v,n]);if(n===m[1])return {t:'rechen',i:'uhr',l}}return null}
  if(m=t.match(/^Was ergibt (\d+) × (\d+) × (\d+)\?$/)){const [a,b,c]=m.slice(1).map(Number);return {t:'rechen',i:'quader',m:[a,b,c],l:[[`${a} × ${b}`,'= '+fmt(a*b)],['× '+c,''],[a*b*c,'']]}}
  if(m=t.match(/^Wie groß ist die Fläche eines Kreises mit (\d+) m Radius\?$/)){const r=+m[1];return {t:'rechen',i:'kreis',l:[[`${r} × ${r}`,'= '+fmt(r*r)],['× 3,14','(Kreiszahl Pi)'],[Math.round(Math.PI*r*r),'m²']]}}
  return null;
}
