/* Regressionen aus der Fehlersuche: Podest, Abbrechen, Raum im Hintergrund, Rechte, Doppeltipp, Spielerwechsel */
const {chromium}=require('playwright');const fs=require('fs');
const URL=(process.env.BASE||'http://127.0.0.1:8765')+'/index.html',MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:390,height:800},hasTouch:true});await ctx.addInitScript(MOCK);
 const mk=async(label,hash,init)=>{const p=await ctx.newPage();
  await p.addInitScript(pre=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.getItem=function(k){return g.call(this,pre+k)};Storage.prototype.setItem=function(k,v){return s.call(this,pre+k,v)};Storage.prototype.removeItem=function(k){return r.call(this,pre+k)}},label+':');
  if(init)await p.addInitScript(init);
  p.on('pageerror',e=>errs.push(label+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(label+': '+m.text())});
  await p.goto(URL+(hash||''));await p.waitForSelector('#app .screen');return p};
 const T=async(name,f)=>{try{await f()}catch(e){ok(false,name+' (Abbruch: '+String(e.message).split('\n')[0]+')')}};

 console.log('== Ein Gerät ==');
 const L=await mk('Lokal');
 await T('Podest',async()=>{
  for(const id of ['c4','ttt','bs']){
   const r=await L.evaluate(id=>{S.names=['Ada','Bo','Cem','Dora'];S.mode='solo';S.P=null;Object.assign(OPT[id],{vs:'mensch',a:2,b:3});startSession(id);G.pts=[0,2];finish({unit:' Siege'});return [...document.querySelectorAll('.podi .pn')].map(e=>e.textContent).join()},id);
   ok(r.includes('Dora')&&r.includes('Cem')&&!/Ada|Bo/.test(r),`Podest bei ${id} zeigt die beiden, die gespielt haben (${r})`);
  }
  const r=await L.evaluate(()=>{Object.assign(OPT.ttt,{vs:'cpu',a:2});startSession('ttt');G.pts=[0,2];finish({unit:' Siege'});return [...document.querySelectorAll('.podi .pn')].map(e=>e.textContent).join()});
  ok(r.includes('Computer')&&r.includes('Cem'),'Gegen den Computer steht „Computer“ auf dem Podest ('+r+')');
 });
 await T('Reif',async()=>{
  const r=await L.evaluate(async()=>{OPT.ttt.vs='mensch';OPT.slf.mode='digital';startSession('slf');await new Promise(r=>setTimeout(r,300));hmGo();await new Promise(r=>setTimeout(r,7200));return !!document.querySelector('.grid')});
  ok(r,'Hauptmenü während des Buchstaben-Rads: bleibt im Hauptmenü');
 });
 await T('Doppelt',async()=>{
  const r=await L.evaluate(async()=>{const out={};
   const go=async(id,set)=>{S.names=['Ada','Bo','Cem','Dora'];Object.assign(OPT[id],set);startSession(id);HF();const o=document.querySelector('.opt');o.click();o.click();await new Promise(r=>setTimeout(r,650));out[id]=G.i};
   await go('most',{timer:0});await go('hilo',{timer:0});await go('never',{timer:0});return out});
  ok(r.most===1&&r.hilo===1&&r.never===1,'Doppeltes Auslösen einer Antwort überspringt niemanden '+JSON.stringify(r));
 });
 await T('Zeit',async()=>{
  for(const [id,okf,pick] of [['pant','pOk','pPick'],['taboo','tOk','tPick']]){
   const r=await L.evaluate(async([id,okf,pick])=>{S.names=['Ada','Bo','Cem'];S.mode='solo';startSession(id);HF();if(id==='pant'){G.tw=TW[0];pPlay()}window[okf]();G.end=Date.now()-1;await new Promise(r=>setTimeout(r,300));const da=!!$('pk');if(da)window[pick](1);await new Promise(r=>setTimeout(r,300));return {da,pts:G.pts[1],um:/Zeit ist um/.test(app.innerText)}},[id,okf,pick]);
   ok(r.da&&r.pts===1&&r.um,id+': Zeit läuft während „Wer hat\'s erraten?“ ab, der Rater bekommt trotzdem seinen Punkt '+JSON.stringify(r));
  }
 });
 await T('Bluff',async()=>{
  const r=await L.evaluate(()=>{S.names=['Ada','Bo','Cem'];OPT.bluff.timer=0;startSession('bluff');G.fk=[{pi:0,text:'constructor',n:'constructor'},{pi:1,text:'x',n:'x'}];try{bBuild();return G.opts.length}catch(e){return String(e)}});
  ok(r===3,'Bluff: Antwort „constructor“ stört nicht ('+r+')');
 });
 await T('Mindestzahl',async()=>{
  const r=await L.evaluate(()=>{S.names=['Ada','Bo'];startSession('spy');return document.body.classList.contains('live')});
  ok(!r,'Zu wenige Spieler: Spiel startet nicht');
 });
 await T('Reflex',async()=>{
  await L.evaluate(()=>{S.names=['Ada','Bo'];startSession('react');HF()});
  await L.waitForFunction(()=>G.rs==='go',null,{timeout:8000});const bx=await L.evaluate(()=>{const r=$('rx').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  await L.evaluate(()=>{window.__n=G.i});const yb=await L.evaluate(()=>0);
  // Tipp genau dorthin, wo danach „Weiter“ steht
  await L.evaluate(()=>{const o=rxTap;window.rxTap=function(x){o(x);const b=document.querySelector('#rx button');if(b){const r=b.getBoundingClientRect();window.__b=[r.left+r.width/2,r.top+r.height/2]}}});
  await L.touchscreen.tap(bx[0],bx[1]);await sleep(200);let p=await L.evaluate(()=>window.__b);
  await L.evaluate(()=>{rxHand();HF()});await L.waitForFunction(()=>G.rs==='go',null,{timeout:8000});
  await L.touchscreen.tap(p[0],p[1]);await sleep(300);
  ok(await L.evaluate(()=>G.i===0&&G.rs==='done'),'Reflex: Tipp löst nicht gleich „Weiter“ aus');
  await L.evaluate(()=>home());
 });

 await T('Klein',async()=>{
  await L.setViewportSize({width:320,height:568});
  for(const id of ['memo','hang','dots']){
   const r=await L.evaluate(async id=>{S.names=['Ada','Bo','Cem','Dora'];startSession(id);app.scrollTop=60;const a=app.scrollTop;({memo:()=>mmFlip(3),hang:()=>hgGuess('E'),dots:()=>dsEdge('h',1,1)})[id]();await new Promise(r=>setTimeout(r,60));return [a,app.scrollTop]},id);
   ok(r[0]>20&&r[0]-r[1]<=10,id+': Seite springt beim Spielen nicht nach oben '+r);
  }
  const w=await L.evaluate(()=>{S.names=['Spieler lang 1','Spieler lang 2'];OPT.c4.vs='mensch';startSession('c4');return app.scrollWidth-app.clientWidth});
  ok(w<=0,'4 Gewinnt mit langen Namen passt auf 320 px ('+w+')');
  await L.evaluate(()=>{hmGo()});
 });

 console.log('== Raum ==');
 const H=await mk('Host');await H.evaluate(()=>{localStorage.setItem('pb_dnote','1');netHostStart('Hosti')});
 await H.waitForFunction(()=>NET.on&&NET.host&&NET.code);const code=await H.evaluate(()=>NET.code);
 const join=async n=>{const k=await H.evaluate(()=>NET.m.length),p=await mk(n,'#'+code);await p.fill('#myn',n);await p.evaluate(c=>netJoinStart(c),code);await H.waitForFunction(k=>NET.m.length===k+1&&NET.m[k].conn&&NET.m[k].conn.open,k);await sleep(400);return p};
 const A=await join('Anna'),B=await join('Ben');
 await T('Start',async()=>{
  const r=await H.evaluate(()=>{startScreen();return {on:NET.on,start:!!document.querySelector('.start'),qr:!!document.querySelector('.qrbox')}});
  ok(!r.start&&r.qr,'Offener Raum: Einstieg führt zurück in den Raum statt einen zweiten zu öffnen');
 });
 await T('Figur',async()=>{
  const r=await H.evaluate(()=>{home();profOpen('home');PED.c.f=(PED.c.f+1)%4;const w=PED.c.f;$('pfn').value='Hosti';profSave();return NET.m[0].av&&NET.m[0].av.f===w});
  ok(r,'Gastgeber ändert seine Figur im offenen Raum: gilt sofort');
 });
 await T('Spion',async()=>{
  await H.evaluate(()=>{startSession('spy');parEnd();G.spy=1;spyTalk()});await sleep(500);
  await B.getByText('Ich bin der Spion').click();await sleep(400);
  ok(await H.evaluate(()=>/Fragerunde/.test(app.innerText)),'Spion: Wer nicht der Spion ist, kann ihn nicht auffliegen lassen');
  await A.getByText('Ich bin der Spion').click();await sleep(400);
  ok(await H.evaluate(()=>/deckt auf/.test(app.innerText)),'... der Spion selbst darf aufdecken');
 });
 await T('Scrollen',async()=>{
  await A.setViewportSize({width:320,height:500});await H.evaluate(()=>startSession('memo'));await sleep(400);await A.evaluate(()=>{app.scrollTop=60});const a=await A.evaluate(()=>app.scrollTop);
  await H.evaluate(()=>mmFlip(2));await sleep(400);const z=await A.evaluate(()=>app.scrollTop);ok(a>20&&a===z,'Mitspieler-Handy springt auch nicht nach oben '+a+'/'+z);await H.evaluate(()=>hmGo());await sleep(300);
 });
 await T('Zuschauer',async()=>{
  await H.evaluate(()=>{OPT.slf.mode='zettel';OPT.slf.timer=60;startSession('slf');slfPlay();slfReelGo()});await sleep(400);
  ok(await A.evaluate(()=>getComputedStyle($('tmr')).display!=='none'),'Stadt, Land, Fluss mit Zettel: Mitspieler sehen die Zeit laufen');
  const C=await join('Cleo');
  await C.locator('button',{hasText:'Stopp!'}).click().catch(()=>{});await sleep(500);
  const r=await H.evaluate(()=>app.innerText);ok(!/undefined/.test(r)&&!PARbad(r),'Später Dazugekommene können die Runde nicht stoppen');
  function PARbad(t){return /Stopp von/.test(t)}
  await A.locator('button',{hasText:'Stopp!'}).click();await sleep(500);
  ok(/Stopp von Anna/.test(await H.evaluate(()=>app.innerText+hwEl.innerText)),'... Mitspieler weiterhin schon');
  await H.evaluate(()=>hmGo());await sleep(400);
  ok(await A.evaluate(()=>getComputedStyle($('tmr')).display==='none'),'Zurück im Menü ist die Zeit bei allen weg');
  await C.evaluate(()=>netLeave());await sleep(600);await C.close();
 });
 await T('Wellenlänge',async()=>{
  await H.evaluate(()=>{S.mode='solo';startSession('wave');G.team=true;G.tm=[[0,1,2]];G.tof=[0,0,0];G.ents=G.ents.slice(0,1);G.pts=[0];G.e=0;G.a=0;ACT=null;waGuess()});await sleep(400);
  await A.getByText('Ich stimme zu').click();await sleep(300);
  await B.evaluate(()=>{NET.conn.close=NET.conn.close;netLeave()});await sleep(700);
  ok(await H.evaluate(()=>!$('wag')),'Wellenlänge: Letzter fehlender Rater geht, es geht trotzdem weiter');
  await H.evaluate(()=>hmGo());await sleep(300);
 });
 const D=await join('Dana');
 await T('Glücksrad',async()=>{
  await H.evaluate(()=>{S.names=NET.m.map(x=>x.name);CUR='pant';S.mode='team';S.nt=2;gameSetup('pant');wheel(()=>gameSetup(CUR),'Weiter');});
  await D.evaluate(()=>netLeave());await sleep(700);
  const r=await H.evaluate(async()=>{const n=S.names.length;W.busy=false;spin(50);await new Promise(r=>setTimeout(r,300));return {n,all:W.rem.concat(...W.tm).length,max:Math.max(...W.rem.concat(...W.tm))}});
  ok(r.all===r.n&&r.max<r.n,'Glücksrad: Geht jemand, wird mit den Übrigen neu gelost '+JSON.stringify(r));
  await H.evaluate(()=>{S.mode='solo';home()});
 });
 await T('Beenden',async()=>{
  const r=await A.evaluate(async()=>{netClientLost();const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='Beenden');b.click();document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,300));return {on:NET.on,sess:localStorage.getItem('pb_sess')}});
  ok(!r.on&&!r.sess,'„Beenden“ nach Verbindungsabbruch: kein ungewolltes Wiederverbinden '+JSON.stringify(r));
 });
 await T('Abbrechen',async()=>{
  const X=await mk('Xaver','',()=>{const o=window.setTimeout;window.setTimeout=(f,ms,...a)=>o(f,ms===25000?1500:ms,...a)});
  const r=await X.evaluate(async()=>{netJoin('ZZZZZ','Xaver');await new Promise(r=>setTimeout(r,300));netLeave();startScreen();await new Promise(r=>setTimeout(r,2000));return !!document.querySelector('.start')});
  ok(r,'Beitritt abgebrochen: später erscheint keine Fehlermeldung mehr');
  const s=await X.evaluate(async()=>{netHostRestore({code:'ABCDE',name:'Xaver',t:Date.now()});hostRestoreCancel();await new Promise(r=>setTimeout(r,400));return NET.on});
  ok(!s,'Wiederherstellen abgebrochen: Raum geht nicht doch noch auf');
 });
 ok(!errs.length,'Keine Fehler im Browser '+errs.slice(0,5).join(' | '));
 await b.close();console.log(fails?`FEHLGESCHLAGEN: ${fails}`:'alles ok');process.exit(fails?1:0);
})().catch(e=>{console.log('Abbruch',e);process.exit(1)});
