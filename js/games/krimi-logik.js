/* Kein Alibi – Rätsel-Logik für einen Schauplatz: Aussagen, Prüfer (genau eine Lösung) und Fall-Erzeuger. Läuft im Browser und in Node. */
const KAN=['Ben','Lena','Malik','Yuki','Klara','Opa','Emil','Rosa','Tarek'];
const KA=ort=>{
const N=ort.N,MAP=ort.map.replace(/ /g,''),PPL=KAN.slice(0,N),ALLE=PPL.map((_,p)=>p);
const ROOMS={},OBJ={},objAt={};
for(const k in ort.raum)ROOMS[k]={n:ort.raum[k][0],i:ort.raum[k][1]};
for(const k in ort.ding){const d=ort.ding[k],c=[];for(const [f,w=1,h=1] of d.c)for(let y=0;y<h;y++)for(let x=0;x<w;x++)c.push(f+y*N+x);
  OBJ[k]={n:d.n,c,block:!d.da,satz:d.da||'neben '+d.bei,viele:d.viele};c.forEach(x=>objAt[x]=k)}
const row=c=>c/N|0,col=c=>c%N,room=c=>MAP[c];
const beside=c=>{const a=[];if(row(c)>0)a.push(c-N);if(row(c)<N-1)a.push(c+N);if(col(c)>0)a.push(c-1);if(col(c)<N-1)a.push(c+1);return a.filter(x=>room(x)===room(c))};
const free=[...MAP].map((_,c)=>c).filter(c=>!(objAt[c]&&OBJ[objAt[c]].block));
const corner=c=>{const b=beside(c);return !(b.includes(c-N)&&b.includes(c+N))&&!(b.includes(c-1)&&b.includes(c+1))};
/* Aussagen: u = hängt nur vom eigenen Feld ab, b = hängt von mir und Person q ab, alone = Raum für sich */
const U={};
for(const k in OBJ){const o=OBJ[k],f=o.block?c=>!o.c.includes(c)&&beside(c).some(d=>o.c.includes(d)):c=>o.c.includes(c);
  U['o_'+k]={x:`Ich war <b>${o.satz} ${o.n}</b>.`,w:3,f};
  const rs=Object.keys(ROOMS).filter(r=>free.some(c=>room(c)===r&&f(c)));
  if(rs.length>1)for(const r of rs)U['r_'+k+'_'+r]={x:`Ich war ${ROOMS[r].i}, <b>${o.satz} ${o.n}</b>.`,w:2,f:c=>room(c)===r&&f(c)}}
for(const r in ROOMS)U['room_'+r]={x:`Ich war <b>${ROOMS[r].i}</b>.`,w:2,f:c=>room(c)===r};
U.corner={x:`Ich stand in einer <b>Ecke meines ${ort.wo[0]}s</b>.`,w:3,f:corner};
U.nocorner={x:`Ich stand in <b>keiner Ecke</b> meines ${ort.wo[0]}s.`,w:1,f:c=>!corner(c)};
const ZAHL=['ersten','zweiten','dritten','vierten','fünften','sechsten','siebten','achten','neunten'];
for(let i=1;i<N-1;i++){U['sp_'+i]={x:`Ich war in der <b>${ZAHL[i]} Spalte von links</b>.`,w:.5,f:c=>col(c)===i};U['re_'+i]={x:`Ich war in der <b>${ZAHL[i]} Reihe von oben</b>.`,w:.5,f:c=>row(c)===i}}
U.enden={x:'Ich war in der <b>obersten oder untersten Reihe</b>.',w:2,f:c=>row(c)===0||row(c)===N-1};
/* neben diesem oder jenem */
{const bl=Object.keys(OBJ).filter(k=>OBJ[k].block);bl.forEach((a,i)=>bl.slice(i+1).forEach(b=>U['od_'+a+'_'+b]={x:`Ich war <b>${OBJ[a].satz} ${OBJ[a].n} oder ${OBJ[b].satz.replace('neben ','')} ${OBJ[b].n}</b>.`,w:.7,f:c=>U['o_'+a].f(c)||U['o_'+b].f(c)}))}
for(const [k,t,f] of [['right','rechten',c=>col(c)===N-1],['left','linken',c=>col(c)===0],['top','oberen',c=>row(c)===0],['bottom','unteren',c=>row(c)===N-1]])U[k]={x:`Ich war ganz am <b>${t} Rand</b> der Karte.`,w:1,f};
const B={
  same:{x:n=>`<b>${n}</b> war <b>${ort.wo[1]}</b> wie ich.`,f:(a,b)=>room(a)===room(b)},
  links:{x:n=>`Ich war <b>weiter links als ${n}</b>, aber ${ort.wo[1]}.`,f:(a,b)=>room(a)===room(b)&&col(a)<col(b)},
  drunter:{x:n=>`Ich war <b>genau eine Reihe unter ${n}</b>, in einem <b>anderen ${ort.wo[0]}</b>.`,f:(a,b)=>row(a)-row(b)===1&&room(a)!==room(b)},
  over:{x:n=>`Ich war <b>genau eine Reihe über ${n}</b>.`,f:(a,b)=>row(b)-row(a)===1},
  under:{x:n=>`Ich war <b>genau eine Reihe unter ${n}</b>.`,f:(a,b)=>row(a)-row(b)===1},
  leftof:{x:n=>`Ich war <b>genau eine Spalte links von ${n}</b>.`,f:(a,b)=>col(b)-col(a)===1},
  rightof:{x:n=>`Ich war <b>genau eine Spalte rechts von ${n}</b>.`,f:(a,b)=>col(a)-col(b)===1},
  above:{x:n=>`Ich war <b>weiter oben</b> als ${n}.`,f:(a,b)=>row(a)<row(b)},
  wleft:{x:n=>`Ich war <b>weiter links</b> als ${n}.`,f:(a,b)=>col(a)<col(b)}};
const text=c=>c.t==='u'?U[c.k].x:c.t==='b'?B[c.k].x(PPL[c.q]):`Ich war <b>${ort.wo[2]}</b>.`;
const cnt=(pos,r)=>pos.filter(c=>room(c)===r).length;
const holds=(c,pos)=>c.t==='u'?U[c.k].f(pos[c.p]):c.t==='b'?B[c.k].f(pos[c.p],pos[c.q]):cnt(pos,room(pos[c.p]))===1;
const valid=(cs,pos)=>new Set(pos.map(row)).size===N&&new Set(pos.map(col)).size===N&&cnt(pos,room(pos[cs.opfer]))===2&&(!ort.voll||Object.keys(ROOMS).every(r=>cnt(pos,r)))&&cs.clues.every(c=>holds(c,pos));
/* Vollständige Suche ohne Schließregeln: zählt alle Lösungen (Gegenprobe) */
function count(cs){let n=0;const pos=[],d=PPL.map((_,p)=>free.filter(c=>cs.clues.every(k=>k.t!=='u'||k.p!==p||U[k.k].f(c)))),o=ALLE.slice().sort((a,b)=>d[a].length-d[b].length),bi=cs.clues.filter(k=>k.t==='b');
  (function go(i,R,K){if(i===N){if(valid(cs,pos))n++;return}const p=o[i];
    for(const c of d[p]){const r=1<<row(c),k=1<<col(c);if(R&r||K&k)continue;pos[p]=c;if(bi.every(x=>pos[x.p]==null||pos[x.q]==null||holds(x,pos)))go(i+1,R|r,K|k)}pos[p]=undefined})(0,0,0);return n}
/* Schließen ohne Raten: gibt die Reihenfolge zurück, in der die Personen feststehen, oder null */
function deduce(cs){const l=schliesse(cs);return l&&l.ord.length===N?l:null}
function schliesse(cs){
  let D=PPL.map(()=>free.slice()),ord=[],ch=true,runden=0;
  const set=(p,f)=>{const n=D[p].filter(f);if(n.length<D[p].length){D[p]=n;ch=true}};
  cs.clues.forEach(c=>{if(c.t==='u')set(c.p,x=>U[c.k].f(x))});
  const start=D.reduce((s,d)=>s+Math.log2(d.length||1),0);
  while(ch){ch=false;runden++;
    cs.clues.forEach(c=>{
      if(c.t==='b'){const f=B[c.k].f,ok=(a,b)=>row(a)!==row(b)&&col(a)!==col(b)&&f(a,b);set(c.p,a=>D[c.q].some(b=>ok(a,b)));set(c.q,b=>D[c.p].some(a=>ok(a,b)))}
      if(c.t==='alone'){const rs=new Set(D[c.p].map(room));set(c.p,x=>D.every((d,q)=>q===c.p||d.some(y=>room(y)!==room(x))));if(rs.size===1)D.forEach((_,q)=>q!==c.p&&set(q,y=>!rs.has(room(y))))}});
    for(let p=0;p<N;p++){if(!D[p].length)return null;
      if(D[p].length===1){if(!ord.includes(p))ord.push(p);const x=D[p][0];for(let q=0;q<N;q++)if(q!==p)set(q,y=>row(y)!==row(x)&&col(y)!==col(x))}
      for(const g of[row,col]){if(new Set(D[p].map(g)).size===1){const v=g(D[p][0]);for(let q=0;q<N;q++)if(q!==p)set(q,y=>g(y)!==v)}}}
    for(const g of[row,col])for(let v=0;v<N;v++){const w=D.map((d,p)=>d.some(c=>g(c)===v)?p:-1).filter(p=>p>=0);if(!w.length)return null;if(w.length===1)set(w[0],c=>g(c)===v)}
    /* Zusatzregel: in jedem Bereich war jemand */
    if(ort.voll)for(const r in ROOMS){const w=ALLE.filter(p=>D[p].some(c=>room(c)===r));if(!w.length)return null;if(w.length===1)set(w[0],c=>room(c)===r)}
    /* Opfer: genau eine weitere Person ist im selben Zimmer */
    const v=cs.opfer,andere=[...Array(N).keys()].filter(p=>p!==v);
    set(v,x=>{const r=room(x);return andere.some(p=>D[p].some(c=>room(c)===r))&&andere.filter(p=>D[p].every(c=>room(c)===r)).length<2});
    const vr=new Set(D[v].map(room));if(vr.size===1){const r=[...vr][0],da=andere.filter(p=>D[p].every(c=>room(c)===r)),kann=andere.filter(p=>D[p].some(c=>room(c)===r));
      if(da.length===1)andere.forEach(p=>p!==da[0]&&set(p,c=>room(c)!==r));if(!kann.length)return null;if(kann.length===1)set(kann[0],c=>room(c)===r)}}
  return{ord,pos:D.map(d=>d[0]),schwer:start+runden*2,rest:D.reduce((s,d)=>s+d.length,0)}}
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* Fall aus einer Zahl: gleiche Zahl = gleicher Fall auf jedem Handy */
function make(seed,rel){
  const R=rng(seed*8+rel),pk=a=>a[Math.floor(R()*a.length)],sh=a=>{a=a.slice();for(let i=a.length;i>1;){const j=Math.floor(R()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
  let soll;
  for(let tr=0;tr<200000;tr++){if(tr%2500===0)soll=pk(Object.keys(ROOMS));   // Zimmer gleichmäßig verteilen, bei Sackgassen wechseln
    const cols=sh(ALLE),who=sh(ALLE),pos=[];cols.forEach((c,r)=>pos[who[r]]=r*N+c);
    if(pos.some(c=>!free.includes(c)))continue;
    const zwei=Object.keys(ROOMS).filter(r=>cnt(pos,r)===2);if(!zwei.includes(soll)||(ort.voll&&Object.keys(ROOMS).some(r=>!cnt(pos,r))))continue;
    /* Tatort ist ein Zimmer mit genau zwei Personen: Opfer und Dieb. Er wird nirgends verraten. */
    const scene=soll,paar=sh(ALLE.filter(p=>room(pos[p])===scene)),opfer=paar[0],thief=paar[1];
    /* Aussagen würfeln, dann einzelne austauschen, solange das den Fall eindeutiger macht */
    for(let k=0;k<4;k++){
      const rp=sh(ALLE.filter(p=>p!==opfer)).slice(0,rel),kann=ALLE.map(p=>{if(p===opfer)return[];const o=[];
        if(rp.includes(p)){for(const b in B)for(const q of ALLE)if(q!==p&&q!==opfer&&B[b].f(pos[p],pos[q]))o.push({t:'b',k:b,p,q});
          if(cnt(pos,room(pos[p]))===1)o.push({t:'alone',k:'alone',p},{t:'alone',k:'alone',p})}
        else for(const u in U)if(U[u].f(pos[p]))for(let i=0;i<U[u].w*2;i++)o.push({t:'u',k:u,p});
        return o});
      /* jede Art Aussage nur einmal, kein Paar verweist gegenseitig aufeinander */
      const wahl=(p,andere)=>{const o=kann[p].filter(c=>!andere.some(d=>d.k===c.k||(c.t==='b'&&d.t==='b'&&d.p===c.q&&d.q===c.p)));return o.length?pk(o):null};
      let clues=[];for(const p of ALLE)if(p!==opfer&&clues){const c=wahl(p,clues);c?clues.push(c):clues=null}
      if(!clues)continue;
      let l=schliesse({opfer,clues});
      for(let v=0;v<50&&l&&l.ord.length<N;v++){const i=Math.floor(R()*clues.length),rest=clues.filter((_,j)=>j!==i),c=wahl(clues[i].p,rest);if(!c)continue;
        const neu=clues.slice();neu[i]=c;const m=schliesse({opfer,clues:neu});if(m&&m.rest<=l.rest){clues=neu;l=m}}
      if(l&&l.ord.length===N)return{seed,rel,scene,thief,opfer,clues,pos,ord:l.ord,schwer:l.schwer}}}
  return null}
/* Fertiges Level aus levels.js: [Opfer, Felder aller Personen, Aussagen "Person:Art:Person"] */
function level([opfer,pos,cl]){const clues=cl.split(' ').map(s=>{const [p,k,q]=s.split(':');return q?{t:'b',k,p:+p,q:+q}:{t:k==='alone'?'alone':'u',k,p:+p}}),scene=room(pos[opfer]),cs={opfer,clues,scene,pos,thief:ALLE.find(p=>p!==opfer&&room(pos[p])===scene)};return{...cs,ord:deduce(cs).ord}}
/* Nächster Schritt für den Tipp: nur aus Aussagen und den schon richtig gesetzten Personen (da).
   art c = Aussagen cl lassen ein Feld übrig, r/s = in Reihe/Spalte v kann nur p stehen, w = weiter über mehrere Ecken (cl = alles, was p betrifft) */
function schritt(cs,da,zuerst=[]){
  const fest=ALLE.filter(p=>da[p]===cs.pos[p]),offen=[...new Set([...zuerst,...cs.ord])].filter(p=>!fest.includes(p));if(!offen.length)return null;
  const frei=free.filter(c=>fest.every(q=>row(da[q])!==row(c)&&col(da[q])!==col(c)));
  const passt=(k,p,c)=>k.t==='u'?U[k.k].f(c):k.t==='b'?(k.p===p?B[k.k].f(c,da[k.q]):B[k.k].f(da[k.p],c)):fest.every(q=>q===p||(k.p!==p&&k.p!==q)||room(da[q])!==room(c));
  const D={},A={};
  for(const p of offen){A[p]=cs.clues.filter(k=>k.t==='u'?k.p===p:k.t==='b'?(k.p===p&&fest.includes(k.q))||(k.q===p&&fest.includes(k.p)):k.p===p||fest.includes(k.p));D[p]=frei.filter(c=>A[p].every(k=>passt(k,p,c)))}
  for(const p of offen)if(D[p].length===1){let cl=A[p];   // unnötige Aussagen weglassen
    for(const k of A[p]){const r=cl.filter(x=>x!==k);if(frei.filter(c=>r.every(x=>passt(x,p,c))).length===1)cl=r}
    return{p,art:'c',cl:cl.map(k=>cs.clues.indexOf(k))}}
  for(const p of offen)for(const [art,g] of [['r',row],['s',col]])for(const v of new Set(D[p].map(g)))if(offen.every(q=>q===p||!D[q].some(c=>g(c)===v)))return{p,art,v:v+1,cl:cs.clues.map((k,i)=>k.p===p?i:-1).filter(i=>i>=0)};
  const p=cs.ord.find(q=>offen.includes(q));return{p,art:'w',cl:cs.clues.map((k,i)=>k.p===p||k.q===p?i:-1).filter(i=>i>=0)}}
return{schritt,ort,N,MAP,ROOMS,OBJ,PPL,objAt,free,row,col,room,text,valid,count,deduce,make,level,holds}};
if(typeof module!=='undefined')module.exports=KA;
