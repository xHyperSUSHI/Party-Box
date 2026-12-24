// Geräte-Größen: iPhone hoch/quer, iPad hoch/quer, Mac – nichts läuft seitlich über, Haupt-Knopf ohne Scrollen, Querformat nutzt die Breite
const {chromium}=require('playwright');
const URL='http://127.0.0.1:8765/index.html';
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
const V={'iPhone':[393,745],'iPhone mit Safari-Leisten':[390,664],'iPhone quer':[852,340],'iPad hoch':[820,1106],'iPad quer':[1180,746],'Mac':[1440,790]};
const base=`S.names=['Sascha','Leni','Max','Oma Gerda'];S.mode='solo';C.fx=false;applyTheme();Object.keys(OPT).forEach(k=>{if(OPT[k].timer!=null)OPT[k].timer=0});`;
const H="if(app.querySelector('.hand'))HF();";
// [Name, Schritte, Haupt-Knopf muss ohne Scrollen sichtbar sein]
const T=[['Einstieg','startScreen()',1],['Übersicht','home()'],['Einstellungen','settings()'],['Statistik',"statRecord('Leni','arsch',{w:1,p:3});statsScreen()"],['Spieler','playersScreen()'],
 ['Setup',"pickGame('arsch')",1],['Weitergeben',"startSession('arsch')",1],['Schätzen',"startSession('arsch');"+H,1],['Auflösung',"startSession('arsch');G.g=[1,2,3,4];G.t=[1,0,1,2];arResult()"],
 ['Pantomime',"startSession('pant');HF();pPlay()",1],['Tabu',"startSession('taboo');HF()",1],['Bombe',"startSession('bomb');boLight()",1],['Spion Ende',"startSession('spy');spyEnd('tie')",1],
 ['Wellenlänge',"startSession('wave');waGuess();waLock()",1],['4 Gewinnt',"startSession('c4')"],['Memory',"startSession('memo')"],['Drei gewinnt',"startSession('ttt')"],['Käsekästchen',"startSession('dots')"],
 ['Galgenmännchen',"startSession('hang')"],['Codeknacker',"startSession('code');HF()",1],['Schiffe',"startSession('bs');HF()"],['Reflex',"startSession('react');"+H],['Königsrunde',"startSession('kings');kiDraw()",1],
 ['Siegerehrung',"startSession('arsch');G.pts=[9,5,3,1];finish()"]];
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 await Promise.all(Object.keys(V).map(async v=>{
  const [w,h]=V[v],ctx=await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),p=await ctx.newPage();
  await p.addInitScript(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}});   // immer dieselben Fragen
  p.on('pageerror',e=>errs.push(v+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/peerjs|ERR_/i.test(m.text()))errs.push(v+': '+m.text())});
  await p.goto(URL);await p.waitForSelector('#app .screen');
  const over=[],below=[],hoch=[];
  for(const [n,s,main] of T){
   await p.evaluate(base+s);await p.waitForTimeout(60);await p.evaluate(()=>Promise.all(app.firstElementChild.getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().endTime<1e4).map(a=>a.finished.catch(()=>{}))).then(()=>0));
   const r=await p.evaluate(()=>{const g=kbPrimary(app),bo=app.querySelector('.c4b,.mmb,.ttb,.dsb');return {o:app.scrollWidth-app.clientWidth,b:g?Math.round(g.getBoundingClientRect().bottom-innerHeight):0,bo:bo?Math.round(bo.getBoundingClientRect().bottom-innerHeight):0}});
   if(r.o>0)over.push(n+' '+r.o);if(main&&r.b>2)below.push(n+' '+r.b);if(r.bo>0)hoch.push(n+' '+r.bo);
  }
  ok(!over.length,v+': nichts läuft seitlich über '+over);
  ok(!below.length,v+': Haupt-Knopf ohne Scrollen sichtbar '+below);
  below.length=0;   // Rundenende: Der Knopf klebt unten im Bild
  for(const [n,s] of [['Arschkarte',"startSession('arsch');G.g=[1,2,3,4];G.t=[1,0,1,2];arResult()"],['Wer würde',"startSession('most');G.v=[1,1,2,1];moResult()"],['Mehr oder weniger',"startSession('hilo');G.pk=[0,1,0,1];hiResult()"],
    ['Reflex',"startSession('react');G.times=[230,310,Infinity,280];rxResult()"],['Tabu',"startSession('taboo');HF();G.cor=['Affe'];tEnd()"],['Spion',"startSession('spy');spyEnd('tie')"],['Ende',"startSession('arsch');G.pts=[9,5,3,1];finish()"]]){
   await p.evaluate(base+s);await p.waitForTimeout(60);await p.evaluate(()=>Promise.all(app.firstElementChild.getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().endTime<1e4).map(a=>a.finished.catch(()=>{}))).then(()=>0));
   const y=await p.evaluate(()=>Math.round(Math.max(...[...app.querySelectorAll('.two button:not(.sec,.opt,.rpb)')].map(b=>b.getBoundingClientRect().bottom))-innerHeight));if(y>0)below.push(n+' '+y)}
  ok(!below.length,v+': Rundenende, Knopf ohne Scrollen erreichbar '+below);
  await p.evaluate(base+"startSession('bomb');boLight()");await p.waitForTimeout(60);await p.evaluate(()=>Promise.all(app.firstElementChild.getAnimations({subtree:true}).filter(a=>a.effect.getComputedTiming().endTime<1e4).map(a=>a.finished.catch(()=>{}))).then(()=>0));
  const bk=await p.evaluate(()=>Math.round($('bk').getBoundingClientRect().bottom-innerHeight));ok(bk<=0,v+': Bombe, „Falsch“ sichtbar '+bk);
  ok(!hoch.length,v+': Spielbretter passen ganz ins Bild '+hoch);
  await p.evaluate(base+"pickGame('arsch')");
  const two=await p.evaluate(()=>{const [a,b]=document.querySelectorAll('.setup>div');return b.getBoundingClientRect().left>=a.getBoundingClientRect().right});
  ok(two===(w>h),v+(w>h?': Setup zweispaltig':': Setup untereinander'));
  await ctx.close();
 }));
 console.log('Fehler im Browser:',errs.length?errs:'keine');if(errs.length)fails++;
 console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error('Abbruch',e.message);process.exit(2)});
