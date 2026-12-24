// Anzeige-Fehler, die keine Fehlermeldung auslösen: Figuren nebeneinander, Sieger nicht vorab verraten, lange Wörter ganz, Buchstaben-Rad ohne Maske
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
const V={'iPhone SE':[320,568],'iPhone':[390,664],'iPhone quer':[852,340],'iPad quer':[1180,746],'Mac':[1440,790]};
const base=`S.names=['Sascha','Leni','Max','Oma Gerda'];S.mode='solo';Object.keys(OPT).forEach(k=>{if(OPT[k].timer!=null)OPT[k].timer=0});`;
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 await Promise.all(Object.keys(V).map(async v=>{
  const [w,h]=V[v],ctx=await b.newContext({viewport:{width:w,height:h}}),p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(v+': '+e.message));
  await p.goto(URL);await p.waitForSelector('#app .screen');
  for(const [n,s] of [['Spion',"startSession('spy');spyEnd('tie')"],['Mehr oder weniger',"startSession('hilo');G.pk=[0,1,0,1];hiResult()"]]){
   await p.evaluate(base+s);
   const r=await p.evaluate(()=>{const y=[...app.querySelectorAll('.frow .ff')].map(e=>Math.round(e.getBoundingClientRect().bottom));return {n:y.length,d:Math.max(...y)-Math.min(...y),o:app.scrollWidth-app.clientWidth}});
   ok(r.n===4&&r.d<4&&r.o<=0,`${v}: ${n}, vier Figuren nebeneinander ${JSON.stringify(r)}`);
  }
  await p.evaluate(base+"startSession('arsch');G.pts=[9,5,3,1];finish()");await p.waitForTimeout(400);
  const s=await p.evaluate(()=>{const e=[...app.querySelectorAll('*')].filter(e=>/^Gewinner:/.test(e.textContent.trim())).pop();let o=1;for(let x=e;x&&x!==app;x=x.parentElement)o*=+getComputedStyle(x).opacity;return e?o:-1});
  ok(s>=0&&s<.1,`${v}: „Gewinner“ steht nicht vor der Siegerehrung da (${s})`);
  await p.evaluate(base+'home()');ok(await p.evaluate(()=>app.scrollWidth<=app.clientWidth),v+': Übersicht läuft nicht über');
  if(w<400){
   const lang=await p.evaluate(()=>{   // jedes lange Wort muss in eine Zeile passen
     const out=[];S.names=['Sascha','Leni','Max'];startSession('pant');HF();pPlay();stopAll();const el=app.querySelector('.word'),h=t=>{el.innerHTML=`<span${wf(t)}>${t}</span>`;const s=el.firstChild,r=document.createRange();r.selectNodeContents(s);return new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size};
     const W=[].concat(...Object.values(PW)).map(x=>Array.isArray(x)?x[0]:x).filter(x=>typeof x==='string'&&/^\S{12,}$/.test(x)&&!x.includes('-'));
     for(const t of W)if(h(t)>1)out.push(t);return {n:W.length,out}});
   ok(lang.n>5&&!lang.out.length,`${v}: ${lang.n} lange Wörter bleiben in einer Zeile ${lang.out}`);
  }
  await ctx.close();
 }));
 const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForSelector('#app .screen');
 // Safari ließ den Buchstaben im Rad verschwinden, sobald eine Maske auf dem 3D-Bereich lag
 ok(await p.evaluate(()=>{const d=document.createElement('div');d.className='slfw';document.body.appendChild(d);const c=getComputedStyle(d),m=c.webkitMaskImage||c.maskImage;d.remove();return m==='none'}),'Buchstaben-Rad ohne Maske');
 for(const g of ['c4','ttt','bs']){
  const r=await p.evaluate(g=>{S.names=['A'];OPT[g].vs='mensch';gameSetup(g);const allein=/Schwierigkeit/.test(app.textContent);S.names=['A','B'];gameSetup(g);return {allein,zuZweit:OPT[g].vs}},g);
  ok(r.allein&&r.zuZweit==='mensch',g+': allein gegen den Computer, zu zweit danach wieder gegeneinander');
 }
 const e0=errs.length;await p.evaluate(()=>{S.names=['A','B'];S.mode='solo';startSession('c4');for(const c of [0,1,0,1,0,1,0])c4Drop(c);home()});await p.waitForTimeout(900);
 ok(errs.length===e0,'4 Gewinnt: Verlassen direkt nach dem Siegzug ohne Fehler');
 console.log('Fehler im Browser:',errs.length?errs:'keine');if(errs.length)fails++;
 console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error('Abbruch',e.message);process.exit(2)});
