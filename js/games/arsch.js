/* ================= Arschkarte ================= */
function buildDeck(n){
  let own=OPT.arsch.own?ordered(ownFor('arsch'),q=>q[0],'q'):[];   // eigene Fragen: allein gewählt nur diese, sonst höchstens die Hälfte
  if(own.length){if(!QCATS.some(k=>OPT.arsch.cats[k]))return own.slice(0,n);own=own.filter(q=>!recent('q',q[0])).slice(0,Math.ceil(n/2));n-=own.length}
  const sel=QCATS.filter(k=>OPT.arsch.cats&&OPT.arsch.cats[k]),cats=sel.length?sel:QCATS;   // nichts gewählt = alle
  const stat=[],gens=[];
  cats.forEach(c=>{famList(QPOOL[c]?QPOOL[c]():[],q=>q[0]).forEach(q=>stat.push(q));(QGEN[c]||[]).forEach(g=>gens.push(g))});
  const nG=gens.length?(stat.length?Math.round(n*.5):n):0;
  const deck=ordered(stat,q=>q[0],'q').slice(0,n-nG),keys=new Set(deck.map(q=>q[0]));
  let guard=0,gen=0;
  const ok=q=>q&&isFinite(q[1])&&q[1]!==0&&!keys.has(q[0]);
  if(gens.length){
    while(gen<nG&&guard++<600){const q=pick(gens)();if(ok(q)&&!(guard<300?known:recent)('q',q[0])){keys.add(q[0]);deck.push(q);gen++}}
    while(deck.length<n&&guard++<1200){const q=pick(gens)();if(ok(q)){keys.add(q[0]);deck.push(q)}}
  }
  return shuffle(own.concat(deck));   // kann kürzer als n sein, wenn eine Kategorie zu wenige Fragen hat
}
GAMES.arsch={name:'Arschkarte',e:'🟥',tag:'Schätzen, tippen, Pech haben',c:['#ff7a45','#ff2e4d'],min:2,teams:false,
  desc:'Alle schätzen eine verrückte Zahl. Wer am nächsten liegt, punktet. Und alle tippen, wer am weitesten danebenliegt.',
  rules:'0. Vorher wählst du Kategorien (z. B. Lustig &amp; Alltag, Essen &amp; Trinken, Tiere &amp; Natur). Hat eine Kategorie weniger Fragen als Runden, wird das Spiel entsprechend kürzer.<br>1. Eine Frage mit Zahlenantwort erscheint.<br>2. Jeder schätzt heimlich und tippt sofort, wer am weitesten danebenliegt (nicht man selbst). Schätzungen der anderen sieht niemand.<br>3. <b>Nächster dran: +2 Punkte</b> (bei Gleichstand alle). <b>Richtiger Tipp: +1.</b> Wer am weitesten weg liegt, bekommt die Arschkarte.<br>4. Gemessen wird, um welchen Faktor du danebenliegst (zu hoch und zu niedrig zählen gleich viel), bei Jahreszahlen der Abstand in Jahren. Fragen kommen erst nach der eingestellten Sperrfrist wieder.<br>Zu zweit entfällt das Tippen – es zählt nur, wer näher dran ist.<br>5. Mit Timer: Läuft die Zeit ab, zählt eine bereits eingetippte Zahl. Ohne Eingabe gibt es keine Antwort und damit keine Punkte für die Schätzung.',
  opts:()=>`<p class="sm" style="margin:0 0 8px">Kategorien (nichts gewählt = alle)</p><div class="chips">${QCATS.map((k,i)=>`<span class="chip ${OPT.arsch.cats[k]?'on':''}" onclick="arCat(${i},this)">${esc(oe(k))}</span>`).join('')}</div>${ownRow('arsch')}<p class="sm" style="margin:16px 0 8px">Runden</p>${seg('arsch','rounds',[5,10,15,20])}<p class="sm" style="margin:14px 0 8px">Zeit zum Schätzen</p>${seg('arsch','timer',[0,20,30,45,60],v=>v?v+' s':'Aus')}${S.names.length>2?`<p class="sm" style="margin:8px 0 0">Online bleiben danach noch 10 Sekunden zum Tippen.</p>`:''}`,
  start:arStart};
function arCat(i,el){const k=QCATS[i];OPT.arsch.cats[k]=!OPT.arsch.cats[k];el.classList.toggle('on')}
function arStart(){
  G.rounds=G.o.rounds;G.cards=G.ents.map(()=>0);G.near=S.P.map(()=>0);G.tip=S.P.length>2;G.deck=buildDeck(G.rounds);G.rounds=Math.max(1,Math.min(G.rounds,G.deck.length));G.r=0;arRound();
}
function arProg(){return prg(G.r+G.i/S.P.length,G.rounds,`Runde ${G.r+1} von ${G.rounds}`)}
function arParse(s){
  const raw=String(s==null?'':s).trim().replace(/\s/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');
  const v=parseFloat(raw);return isFinite(v)?v:null;
}
// Eingabefeld mit Einheit und Zahlenfeld (npad); bei Temperaturen und negativen Antworten zusätzlich eine Minus-Taste
const arField=(q,at)=>`<div class="arf">${q[2]==='°C'||q[1]<0?'<button type="button" class="kx npk npm" data-np="neg" aria-label="Minus">±</button>':''}<input ${at} class="num" type="text" inputmode="none" autocomplete="off" placeholder="?" aria-label="Deine Schätzung">${q[2]?`<span class="unit">${esc(q[2])}</span>`:''}</div>${npad()}`;
// Online: alle schätzen und tippen gleichzeitig auf dem eigenen Gerät
let ARTIP_MS=10000;   // Online: Zeit zum Tippen nach Ablauf der Schätzzeit
function arPar(){
  const q=G.q;
  parBegin({head:arProg,skip:G.au,dur:G.o.timer?[G.o.timer*1000,ARTIP_MS].slice(0,G.tip?2:1):null,msg:G.tip?'Alle schätzen und tippen gleichzeitig auf ihrem Gerät …':'Beide schätzen gleichzeitig auf ihrem Gerät …',steps:[
    {k:'g',timeout:pi=>{G.g[pi]=null},html:pi=>`<div class="card"><div class="row" style="align-items:center;gap:10px;margin-bottom:12px">${av(pi)}<span class="sm">${esc(S.P[pi])} schätzt</span>${qBtn(q)}</div>
      <div class="q">${esc(q[0])}</div>${qBox(q)}
      ${arField(q,'data-f="g" data-enter="g"')}<button data-sub="g">${G.tip?'Weiter zum Tippen':'Abschicken'}</button></div>`,
     sub:(pi,d)=>{const v=arParse(d.f.g);if(v==null)return 'Bitte eine Zahl eingeben.';G.g[pi]=v;return true}},
    {k:'t',timeout:pi=>{G.t[pi]=null},html:pi=>`<div class="card"><div class="sm">Deine Schätzung ist gespeichert. Jetzt tippen:</div><div class="q" style="margin:8px 0 6px">Wer liegt am weitesten daneben?</div><p style="margin:0 0 6px;font-size:14px">${esc(q[0])}</p>
      ${S.P.map((p,i)=>i===pi||i===G.au?'':`<button class="opt" style="--k:${i}" data-sub="t" data-v="${i}">${av(i)}<span>${esc(p)}</span></button>`).join('')}</div>`,
     sub:(pi,d)=>{const t=Number(d.v);if(d.v==null||!Number.isInteger(t)||t<0||t>=S.P.length||t===pi||t===G.au)return 'Ungültige Wahl.';G.t[pi]=t;return true}}
  ].slice(0,G.tip?2:1),done:arResult});
}
function arRound(){
  G.q=G.deck[G.r];mark('q',G.q[0]);G.g=[];G.t=[];G.i=0;
  G.au=ownAu(G.q);G.tip=S.P.length-(G.au==null?0:1)>2;if(G.au===0)G.i=1;   // Verfasser einer eigenen Frage setzt aus
  if(NET.host){arPar();return}
  hand(G.i,arMsg(),arGuess,arProg());
}
function arGuess(){
  scr(`${arProg()}<div class="card"><div class="row" style="align-items:center;gap:10px;margin-bottom:12px">${av(G.i)}<span class="sm">${esc(S.P[G.i])} schätzt</span>${qBtn(G.q)}</div>
  <div class="q">${esc(G.q[0])}</div>${qBox(G.q)}
  ${arField(G.q,'id="g"')}
  <div class="err" id="e"></div><button onclick="arSubmit()">${G.tip?'Weiter zum Tippen':'Abschicken'}</button></div>`);
  const g=$('g');g.addEventListener('keydown',e=>{if(e.key==='Enter')arSubmit()});setTimeout(()=>g.focus(),80);
  if(G.o.timer)tmrShow(G.o.timer*1000,arTimeUp);
}
function arSubmit(){
  const g=$('g');
  const v=arParse(g.value);
  if(v==null){$('e').textContent='Bitte eine Zahl eingeben.';g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');vib(80);return}
  G.g[G.i]=v;tmrHide();arAfter();
}
const arMsg=()=>G.tip?'Schätzen und tippen – niemand schaut mit!':'Schätzen – niemand schaut mit!';
// Ab 3 Spielern folgt das Tippen; zu zweit gäbe es nur eine mögliche Wahl, deshalb entfällt es
const arStep=()=>{G.i++;if(G.i===G.au)G.i++};
function arAfter(){if(G.tip)arTip();else{arStep();if(G.i<S.P.length)hand(G.i,arMsg(),arGuess,arProg());else arResult()}}
function arTimeUp(){
  const g=$('g');if(!g)return;
  const v=arParse(g.value);G.g[G.i]=v;tmrHide();sfx.bad();vib([60,40,60]);
  toast(v==null?'Zeit um – keine Antwort':'Zeit um – deine Eingabe zählt');
  arAfter();
}
function arTip(){
  const me=G.i;
  scr(`${arProg()}<div class="card"><div class="sm">Deine Schätzung ist gespeichert. Jetzt tippen:</div><div class="q" style="margin:8px 0 6px">Wer liegt am weitesten daneben?</div><p style="margin:0 0 6px;font-size:14px">${esc(G.q[0])}</p>
  ${S.P.map((p,i)=>i===me||i===G.au?'':`<button class="opt" style="--k:${i}" onclick="arPick(${i},this)">${av(i)}<span>${esc(p)}</span></button>`).join('')}</div>`);
}
function arPick(t,btn){
  if(btn.style.pointerEvents==='none')return;const g=G;   // schon gewählt (Taste gehalten, Doppeltipp)
  btn.classList.add('sel');vib(30);sfx.pop();
  document.querySelectorAll('.opt').forEach(b=>b.style.pointerEvents='none');
  setTimeout(()=>{if(G!==g)return;G.t[G.i]=t;arStep();if(G.i<S.P.length)hand(G.i,'Schätzen und tippen – niemand schaut mit!',arGuess,arProg());else arResult()},420);
}
// Abstand zwischen Schätzung und Antwort: Jahreszahlen absolut (in Jahren), sonst im Verhältnis (zu hoch und zu niedrig zählen gleich)
const arAbs=q=>q[2]==='Jahr'||q[1]<=0;
function arErr(g,q){const a=q[1];if(arAbs(q))return Math.abs(g-a);if(!(g>0))return 1e12;return Math.abs(Math.log(g/a))}
function arDiffTxt(g,q){
  const a=q[1];
  if(arAbs(q)){const d=Math.abs(g-a);if(d<1e-9)return 'exakt';if(q[2]==='Jahr')return fmt(d)+(d===1?' Jahr':' Jahre')+' daneben';return fmt(d,1)+(q[2]?' '+q[2]:'')+' daneben'}
  if(!(g>0))return 'unsinnig (null oder negativ)';
  const f=g/a;if(Math.abs(f-1)<0.0005)return 'exakt';
  if(Math.abs(f-1)<0.2)return fmt(Math.round(Math.abs(f-1)*1000)/10)+' % '+(f>1?'zu hoch':'zu niedrig');
  return 'Faktor '+fmt(f>1?f:1/f,1)+(f>1?' zu hoch':' zu niedrig');
}
function arResult(){
  const a=G.q[1],n=S.P.length,d=dec(a);
  const gs=S.P.map((_,i)=>G.g[i]==null?null:G.g[i]),ts=S.P.map((_,i)=>(G.tip&&G.t[i]!=null)?G.t[i]:null);
  const err=gs.map(g=>g==null?null:arErr(g,G.q));          // null = keine Antwort (Zeit abgelaufen)
  const valid=err.filter(e=>e!=null);
  const mn=valid.length?Math.min(...valid):0,mx=valid.length?Math.max(...valid):0,eps=1e-12;
  const best=err.map(e=>e!=null&&e-mn<eps);
  const worst=mx-mn<eps?err.map(()=>false):err.map(e=>e!=null&&mx-e<eps);
  const tipOK=ts.map(t=>t!=null&&worst[t]);
  const gain=S.P.map((_,i)=>(best[i]?2:0)+(tipOK[i]?1:0)+(i===G.au?1:0));
  gain.forEach((g,i)=>{G.pts[i]+=g;if(worst[i])G.cards[i]++;if(best[i]&&G.near)G.near[i]++});
  const order=S.P.map((_,i)=>i).sort((x,y)=>(err[x]==null?1e99:err[x])-(err[y]==null?1e99:err[y])),last=G.r+1>=G.rounds;
  const sc=arScene(G.q,gs,best,worst),E=sc.end;
  const names=f=>S.P.filter((_,i)=>f[i]).map(esc).join(', '),one=f=>f.indexOf(true);
  const sum=(cls,f,t,x)=>f.some(Boolean)?`<div class="ard ${cls}"><div><b${S.P.some((p,i)=>f[i]&&p.length>9)?' class="l"':''}>${names(f)}</b><small>${t}</small></div>${x}</div>`:'';
  const fg=(f,pose,sonst)=>f.filter(Boolean).length===1?`<span class="ardf">${figOf(one(f),pose)}</span>`:sonst;   // bei Gleichstand reicht der Platz nicht für mehrere Figuren
  const knapp=n===2&&best.some(Boolean)&&worst.some(Boolean)&&gs.every(g=>g!=null);   // zu zweit sagen die beiden Karten schon alles, die Liste entfällt
  scr(`${prg(G.r+1,G.rounds,`Runde ${G.r+1} von ${G.rounds}`)}
  <div class="two top"><div class="gl"><div class="q arq">${esc(G.q[0])}</div>
  <div class="arsc${E?'':' still'}" id="arsc">${sc.html}</div></div><div>
  <div class="late" style="--d:${E+.2}s"><p class="arr">Richtige Antwort: <b>${G.q[2]==='Jahr'?a:fmt(a,d)}</b>${G.q[2]&&G.q[2]!=='Jahr'?' '+esc(G.q[2]):''}</p><div class="ards">${sum('b',best,best.some(Boolean)?'<em>+2</em>'+arDiffTxt(gs[one(best)],G.q):'',fg(best,'cheer',''))}${sum('w',worst,'Arschkarte'+(knapp?'<br>'+arDiffTxt(gs[one(worst)],G.q):''),fg(worst,'oh',gico('arsch',48)))}</div>
  <button onclick="${last?'arFinish()':'G.r++;arRound()'}">${last?'Endergebnis':'Nächste Frage'}</button>
  ${E?'<button class="sec arre" onclick="arReplay()">Nochmal abspielen</button>':''}
  ${G.o.drink?drinkBox(S.P.map((p,i)=>worst[i]?`${esc(p)} trinkt 1 Schluck`:'').concat(S.P.map((p,i)=>best[i]?`${esc(p)} verteilt 2 Schlucke`:'')).filter(Boolean)):''}</div>
  <div>${knapp?'':order.map((i,k)=>`<div class="res ${best[i]?'best':''} ${worst[i]?'worst':''}" style="--d:${(E+.5+k*.08).toFixed(2)}s">
      <div class="rh">${av(i)}<div class="nm">${esc(S.P[i])}${best[i]?'<span class="tag b">am nächsten</span>':''}${worst[i]?'<span class="tag w">Arschkarte</span>':''}</div><div class="gain ${gain[i]?'':'z'}">+${gain[i]}</div></div>
      <div class="sm">${i===G.au?ic('pen')+' <b style="color:var(--tx)">Hat die Frage geschrieben</b> und setzt aus':gs[i]==null?ic('clock')+' <b style="color:var(--tx)">Keine Antwort</b> (Zeit abgelaufen)':`Schätzung <b style="color:var(--tx)">${G.q[2]==='Jahr'?gs[i]:fmt(gs[i])}</b> · ${arDiffTxt(gs[i],G.q)}`}${G.tip&&i!==G.au?`<br>Tipp: ${ts[i]==null?'–':esc(S.P[ts[i]])} ${tipOK[i]?'<span class="tag t">richtig +1</span>':'<span class="tag x">falsch</span>'}`:''}</div></div>`).join('')}</div>
  <div class="late" style="--d:${E+.5}s">${boardHTML(G.pts)}${G.q.own?'':rpBtn('arsch',G.q[0],G.q[2]==='Jahr'?String(a):fmt(a)+(G.q[2]?' '+G.q[2]:''))}</div></div></div>`);
  G.rv={from:sc.from,to:a,d,at:sc.at,end:E,up:sc.up||AR_UP};arCount();
  const el=$('arsc');
  setTimeout(()=>{if($('arsc')!==el)return;if(best.some(Boolean)){confetti(110,GOLD);sfx.ok();vib(40)}},E*1000+200);
  if(worst.some(Boolean))setTimeout(()=>{if($('arsc')!==el)return;flash();sfx.bad()},E*1000+900);
}
/* ---------- Bildliche Auflösung ----------
   Erst erscheinen nacheinander alle Schätzungen auf ihrer Höhe, dann steigt der Balken bis zur richtigen Antwort.
   Alles sind reine CSS-Animationen mit festen Zahlen (kein var() in Keyframes) und laufen damit auch auf den gespiegelten Geräten.
   ARBILD: Fragen mit eigenem Bild (Schlüssel = Fragetext ohne „ungefähr“).
   {img,r,f}: Das Bild wächst mit dem Balken, die Antwort liegt beim Anteil f der Bildhöhe (1 = ganz oben), r = Breite/Höhe.
   {img,w,ih,ground,v,h}: Das Bild steht dunkel da und wird bis zur Antwort beleuchtet; v = Wert, der h px über dem Boden liegt. */
const ARBILD={'Wie viele Stufen hat der Südturm des Kölner Doms?':{img:'dom',w:172,ih:363,ground:16,v:533,h:201},
  'Wie hoch ist die Zugspitze?':{img:'h-zugspitze',r:.916,f:.97},'Wie hoch ist der Mount Everest?':{img:'h-everest',r:.97,f:1},'Wie hoch ist der Olympus Mons auf dem Mars?':{img:'h-olympus',r:.972,f:1},
  'Wie hoch ist der Burj Khalifa?':{img:'h-burj',r:.344,f:1},'Wie hoch ist die Freiheitsstatue mit Sockel?':{img:'h-statue',r:.367,f:1},'Wie hoch ist der höchste bekannte Baum der Welt (Hyperion)?':{img:'h-baum',r:.377,f:1},
  'Wie hoch ist der Salto Ángel, der höchste Wasserfall der Welt?':{img:'h-fall',r:.573,f:.99},'Wie groß ist ein Kaiserpinguin?':{img:'h-pinguin',r:.562,f:1},'Wie hoch hängt ein Basketballkorb?':{img:'h-korb',r:.373,f:.82},
  'Wie hoch hängt das Volleyballnetz bei den Männern?':{img:'h-netz',r:.605,f:.985},'Wie hoch ist ein Stapel aus 1000 Ein-Euro-Münzen (je 2,33 mm dick)?':{img:'h-muenzen',r:.231,f:1},
  'Ein 0,1 mm dickes Blatt Papier wird 20-mal gefaltet. Wie dick wäre der Stapel theoretisch?':{img:'h-papier',r:.334,f:1}};
/* Szene mit waagerechter Leiste (js/03-szenen.js): oben Karte, Zeitstrahl, Abzählen …, unten stehen die Schätzungen auf einer Leiste, die sich bis zur Antwort füllt */
function arLeiste(q,sp,gs,best){
  const a=q[1],{from,to}=arScale(q,gs),pz=v=>Math.max(0,Math.min(100,(v-from)/(to-from)*100)),still=!C.fx||matchMedia('(prefers-reduced-motion:reduce)').matches;
  const L=gs.map((g,i)=>({i,g})).filter(o=>o.g!=null).map(o=>Object.assign(o,{x:pz(o.g),out:o.g>to?'▶':o.g<from?'◀':''})).sort((p,r)=>p.x-r.x),n=L.length,two=n>5,step=two?2:1,gap=20;
  for(let r=0;r<step;r++){const R=L.filter((_,k)=>k%step===r);R.forEach((o,k)=>{o.r=r;o.p=Math.max(4,o.x,k?R[k-1].p+gap:0)});for(let k=R.length-1,mx=96;k>=0;k--){R[k].p=Math.min(R[k].p,mx);mx=R[k].p-gap}}
  const stepT=Math.min(.45,2/Math.max(1,n)),at=still?0:.3+n*stepT+.4,up=szDauer(sp),end=still?0:at+up,pa=pz(a),seq=shuffle(L.map((_,k)=>k)),T=`animation-duration:${up}s;animation-delay:${at.toFixed(2)}s`;
  const unten=two?164:n>0?148:52,y0=52,ch=two?46:0,u=q[2]&&q[2]!=='Jahr'?q[2]:'',f=v=>q[2]==='Jahr'?String(v):Math.abs(v)>=1e9?fmt(+(v/1e9).toPrecision(3))+' Mrd.':Math.abs(v)>=1e6?fmt(+(v/1e6).toPrecision(3))+' Mio.':fmt(v);
  const d={s:sp,a,f:from,to,at:+at.toFixed(2),up:still?0:up,u,g:['weg','flaeche'].includes(sp.t)&&n<=5?L.map(o=>[S.P[o.i],o.g]):[]};
  const big=fmt(a,dec(a)).length+u.length>11,br=n<4&&!two;   // br = genug Platz für lange Namen (breite Bildschirme)
  return {from,at,end,up,html:`<canvas class="szc" data-sz="${esc(JSON.stringify(d))}" style="height:${AR_H-unten}px" aria-hidden="true"></canvas>
  <div class="trk" style="height:${unten}px"><svg viewBox="0 0 100 ${unten}" preserveAspectRatio="none">${L.map((o,k)=>`<path d="M${o.p.toFixed(1)} ${unten-68-o.r*ch}L${o.x.toFixed(1)} ${unten-y0}" vector-effect="non-scaling-stroke"/>`).join('')}</svg>
  <div class="trb"></div><div class="trb on" style="width:${pa.toFixed(2)}%;${T}"></div>${L.map(o=>`<i style="left:${o.x.toFixed(1)}%"></i>`).join('')}
  ${L.map((o,k)=>`<div class="trc${two?' k':br?' br':''}${best[o.i]?' b':''}" style="left:${o.p.toFixed(1)}%;bottom:${68+o.r*ch}px;animation-delay:${still?0:(.3+seq[k]*stepT).toFixed(2)}s">${two?'':`<small>${esc(S.P[o.i])}</small>`}${av(o.i,'',two?26:34)}<b>${o.out==='◀'?'<em>◀</em>':''}${f(o.g)}${o.out==='▶'?'<em>▶</em>':''}</b></div>`).join('')}
  ${u&&n?`<small class="tre${pa>50?'':' r'}">Schätzungen in ${esc(u)}</small>`:''}
  <div class="tru" style="width:${pa.toFixed(2)}%;animation-duration:.2s,${up}s;animation-delay:${Math.max(0,at-.2).toFixed(2)}s,${at.toFixed(2)}s"><div class="arnum${big?' s':''}" style="transform:translateX(${(100-pa).toFixed(1)}%)"><span id="cu">${q[2]==='Jahr'?Math.round(from):fmt(from)}</span>${u?` <small>${esc(u)}</small>`:''}</div></div></div>`};
}
const arBild=q=>q.own?null:ARBILD[q[0].replace(' ungefähr?','?')];
const arForm=q=>q[2]==='°C'?'thermo':q[2]==='%'&&q[1]>=0&&q[1]<=100?'glas':'';   // Säule als Thermometer oder als Glas, das sich füllt
const AR_H=390,AR_G=22,AR_U=318,AR_UP=2.8;   // Höhe der Szene, Boden, nutzbare Höhe, Dauer des Anstiegs (s)
function arScale(q,gs){   // Maßstab: from/to = Werte am Boden und oben; Ausreißer liegen außerhalb und werden am Rand gezeigt
  const a=q[1],v=gs.filter(g=>g!=null),b=arBild(q);
  if(b&&b.v)return {from:0,to:b.v/b.h*AR_U};
  if(arForm(q)==='glas')return {from:0,to:100};
  if(!arAbs(q))return {from:0,to:Math.max(a*(b?Math.max(1,AR_U/b.f/350):1),Math.min(Math.max(a,...v),a*4))};   // Bilder, die über die Antwort hinausragen, brauchen oben Platz
  const ds=v.map(g=>Math.abs(g-a)).sort((x,y)=>x-y),r=Math.max(10,4*(ds[Math.floor((ds.length-1)/2)]||0)),near=v.filter(g=>Math.abs(g-a)<=r).concat(a);
  const lo=Math.min(...near),hi=Math.max(...near),pad=Math.max(hi-lo,4)*.25;
  return {from:Math.floor(lo-pad),to:hi===a?hi:Math.ceil(hi)};
}
function arScene(q,gs,best,worst){
  const sp=arBild(q)?null:szOf(q);if(sp)return arLeiste(q,sp,gs,best);
  const a=q[1],bi=arBild(q),bild=bi&&bi.v?bi:null,form=bi?'':arForm(q),{from,to}=arScale(q,gs),y=v=>(v-from)/(to-from)*AR_U,clamp=v=>Math.max(0,Math.min(AR_U,v));
  const still=!C.fx||matchMedia('(prefers-reduced-motion:reduce)').matches;
  const L=gs.map((g,i)=>({i,g})).filter(o=>o.g!=null).map(o=>Object.assign(o,{y:clamp(y(o.g)),out:y(o.g)>AR_U+1?'▲':y(o.g)<-1?'▼':''})).sort((p,r)=>p.y-r.y);
  const n=L.length,sz=n<=6?36:26,gap=Math.min(sz+10,(AR_U+20)/Math.max(1,n-1)),stepT=Math.min(.45,2/Math.max(1,n));
  L.forEach((o,k)=>{o.p=Math.max(o.y,k?L[k-1].p+gap:0)});                                        // Schilder nach oben auseinanderschieben …
  for(let k=n-1,mx=AR_U+20;k>=0;k--){L[k].p=Math.min(L[k].p,mx);mx=L[k].p-gap}                       // … und am oberen Rand wieder herunter
  const at=still?0:.3+n*stepT+.4,end=still?0:at+AR_UP,ya=y(a),T=`animation-delay:${at.toFixed(2)}s`,big=fmt(a,dec(a)).length+(q[2]||'').length>11;
  const seq=shuffle(L.map((_,k)=>k));   // zufällige Reihenfolge, damit sie nichts verrät
  const mk=bi||typeof arMarken!=='function'?[]:arMarken(q,from,to).filter(m=>y(m[1])>36&&(y(m[1])<ya||y(m[1])>ya+64)),marks=mk.map(m=>`<div class="arx arm" style="bottom:${(AR_G+y(m[1])).toFixed(1)}px"><span>${esc(m[0])}<br>${q[2]==='Jahr'?m[1]:fmt(Number(m[1].toPrecision(3)))}</span></div>`).join('');   // Vergleichsgrößen statt nackter Zahlen
  const ticks=bi?'':mk.length?marks:[.25,.5,.75,1].map(t=>{const v=from+(to-from)*t,r=q[2]==='Jahr'?Math.round(v):Number(v.toPrecision(2));return Math.abs(y(r)-AR_U*t)>AR_U*.08||(y(r)>ya&&y(r)<ya+64)||r>to*1.001&&to>0?'':`<div class="arx" style="bottom:${(AR_G+y(r)).toFixed(1)}px"><span>${q[2]==='Jahr'?r:fmt(r)}</span></div>`}).join('');
  const eh=q[2]&&q[2]!=='Jahr'?` <u>${esc(q[2])}</u>`:'';   // Einheit auch bei den Schätzungen
  const unit=q[2]&&q[2]!=='Jahr'?` <small>${esc(q[2])}</small>`:'';
  const lit=ya+(bild?bild.ground:0),floor=AR_G-(bild?bild.ground:0);
  return {from,at,end,html:`<div class="arsky"></div>${ticks}
  ${bild?`<img class="arimg" src="css/bild/${bild.img}-dunkel.webp" style="width:${bild.w}px;height:${bild.ih}px;bottom:${floor}px" alt="">
  <div class="arclip arimg" style="width:${bild.w}px;height:${lit.toFixed(1)}px;bottom:${floor}px;${T}"><div style="height:100%;${T}"><img src="css/bild/${bild.img}-hell.webp" style="width:${bild.w}px;height:${bild.ih}px" alt=""></div></div>`
  :bi?`<div class="arclip arimg" style="width:${(ya/bi.f*bi.r).toFixed(1)}px;height:${(ya/bi.f).toFixed(1)}px;bottom:${AR_G}px;${T}"><div style="height:100%;${T}"><img src="css/bild/${bi.img}.webp" style="width:100%;height:100%" alt=""></div></div>`
  :`<div class="arcol ${form}" style="height:${AR_U}px;bottom:${AR_G}px"></div>${form==='thermo'?`<div class="arkug${a<0?' kalt':''}"></div>`:''}<div class="arcol on ${form}${a<0?' kalt':''}" style="height:${ya.toFixed(1)}px;bottom:${AR_G}px;${T}"></div>`}
  <div class="arfloor" style="height:${AR_G}px"></div>
  ${bi?`<div class="arbar" style="height:${ya.toFixed(1)}px;bottom:${AR_G}px;${T}"></div>`:''}
  ${L.map((o,k)=>`<div class="arg${best[o.i]?' b':''}${worst[o.i]?' w':''}" style="bottom:${(AR_G+o.p-sz/2).toFixed(1)}px;height:${sz}px;animation-delay:${still?0:(.3+seq[k]*stepT).toFixed(2)}s">${av(o.i,'',sz)}<div class="arn"><small>${esc(S.P[o.i])}</small><b>${q[2]==='Jahr'?o.g:fmt(o.g)}${eh}${o.out?` <i>${o.out}</i>`:''}</b></div><div class="arv" style="margin-right:${bi?3:form==='thermo'?-22:form==='glas'?-4:-7}px"><svg style="height:${AR_H}px;bottom:${(sz/2-AR_G-o.p).toFixed(1)}px" viewBox="0 0 100 ${AR_H}" preserveAspectRatio="none"><path d="M0 ${(AR_H-AR_G-o.p).toFixed(1)}L100 ${(AR_H-AR_G-o.y).toFixed(1)}" vector-effect="non-scaling-stroke"/></svg></div></div>`).join('')}
  <div class="arup" style="height:${ya.toFixed(1)}px;bottom:${AR_G}px;animation-delay:${Math.max(0,at-.2).toFixed(2)}s,${at.toFixed(2)}s"><div class="arline"></div><div class="arnum${big?' s':''}"><span id="cu">${fmt(from)}</span>${unit}</div></div>`};
}
function arCount(){   // Zahl am Balken: gleiche Kurve wie die Animation, höchstens 20 Schritte pro Sekunde (jede Änderung geht an alle Geräte)
  const r=G.rv,el=$('cu');if(!r||!el)return;
  const show=v=>{const t=G.q[2]==='Jahr'?String(Math.round(v)):fmt(v,r.d);if(el.textContent!==t)el.textContent=t};
  if(!r.end){show(r.to);return}
  const t0=performance.now()+r.at*1000;
  const iv=setInterval(()=>{
    if(!document.body.contains(el)){clearInterval(iv);return}
    const k=Math.max(0,Math.min(1,(performance.now()-t0)/(r.up*1000))),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    show(k>=1?r.to:r.from+(r.to-r.from)*e);if(k>=1)clearInterval(iv);
  },50);
}
function arReplay(){const s=$('arsc');if(!s)return;const h=s.innerHTML;s.innerHTML='';s.innerHTML=h;$('cu').textContent=G.q[2]==='Jahr'?String(Math.round(G.rv.from)):fmt(G.rv.from);s.scrollIntoView({block:'center',behavior:'smooth'});arCount()}
function arFinish(){
  const mxc=Math.max(...G.cards),loser=S.P.filter((_,i)=>G.cards[i]===mxc&&mxc>0);
  finish({extra:loser.length?`<div class="card late" style="--d:1.2s;text-align:center;border-color:var(--red)"><div class="sm">Arschkarte des Abends</div>${gico('arsch',110)}<div class="big" style="color:var(--red2)">${esc(loser.join(', '))}</div><div class="sm">${mxc}× am weitesten danebengelegen</div></div>`:''});
}


GAMES.arsch.weiter={arPar:null,arGuess:null,arTip:null,arResult:null};   // nach dem Neuladen weiterspielen (js/55-weiter.js)
