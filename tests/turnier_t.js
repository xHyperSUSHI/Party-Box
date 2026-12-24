/* Turnier: Vorbereitung, Punkte, Tabelle, Abbruch, Neuladen, Siegerehrung – an einem Gerät und im Raum (kommen, gehen, Gastgeber lädt neu) */
const {chromium}=require('playwright');const fs=require('fs');
const URL=(process.env.BASE||'http://127.0.0.1:8765')+'/index.html',MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:375,height:667},hasTouch:true,deviceScaleFactor:process.env.SHOTS?2:1});await ctx.addInitScript(MOCK);
 const mk=async(label,hash)=>{const p=await ctx.newPage();
  await p.addInitScript(pre=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.getItem=function(k){return g.call(this,pre+k)};Storage.prototype.setItem=function(k,v){return s.call(this,pre+k,v)};Storage.prototype.removeItem=function(k){return r.call(this,pre+k)}},label+':');
  p.on('pageerror',e=>errs.push(label+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(label+': '+m.text())});
  await p.goto(URL+(hash||''));await p.waitForSelector('#app .screen');return p};
 const T=async(name,f)=>{try{await f()}catch(e){ok(false,name+' (Abbruch: '+String(e.message).split('\n')[0]+')')}};
 const shot=async(p,n)=>{if(process.env.SHOTS){await sleep(1900);await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})}};
 const text=p=>p.evaluate(()=>document.getElementById('app').innerText);
 const breit=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.cupz,.cups,.cupx table')].every(e=>e.scrollWidth<=e.clientWidth+1));

 console.log('== Ein Gerät ==');
 const L=await mk('Lokal');
 await T('Vorbereitung',async()=>{
  await L.evaluate(()=>{S.names=['Ada'];home()});await L.click('.cupr');ok(await L.evaluate(()=>!!document.querySelector('.cupr')),'Allein geht kein Turnier');
  await L.evaluate(()=>{S.names=['Ada','Bo','Cem','Maximiliane-Sop'];saveCfg();home()});await shot(L,'uebersicht');await L.click('.cupr');
  ok(await L.locator('.cups').count()===5,'Fünf Spiele sind vorgeschlagen');ok(await breit(L),'Nichts ragt über den Rand');await shot(L,'vorbereiten');
  const alle=await L.evaluate(()=>{const s=new Set();for(let i=0;i<200;i++)for(const id of cupMix(7))s.add(id);const m=cupMix(7);return {l:[...s],d:new Set(m).size===m.length}});
  ok(!alle.l.some(id=>['never','kings','c4','ttt','bs'].includes(id))&&alle.d,'Keine Trinkspiele, zu viert keine Duelle, nichts doppelt');
  ok(await L.evaluate(()=>{const n=S.names;S.names=['A','B'];const r=cupAll();S.names=n;return r.includes('c4')&&!r.includes('spy')}),'Zu zweit sind Duelle dabei');
  await L.getByText('Kurz',{exact:false}).first().click();ok(await L.locator('.cups').count()===3,'„Kurz“ sind drei Spiele');
  await L.locator('.cups .ib').nth(1).click();ok(await L.locator('.cups').count()===2,'Spiel lässt sich entfernen');
  await L.getByText('+ Spiel dazu').click();await L.locator('.cupa .chip').first().click();ok(await L.locator('.cups').count()===3,'Spiel lässt sich dazunehmen');
 });
 await T('Doppelte Namen',async()=>{
  await L.evaluate(()=>{S.names=['Ada','ada','Cem'];cupSetup()});await L.click('.go');ok(await L.evaluate(()=>!CUP),'Gleiche Namen werden abgelehnt');
  await L.evaluate(()=>{S.names=['Ada','Bo','Cem','Maximiliane-Sop']});
 });
 await T('Punkte',async()=>{
  await L.evaluate(()=>{OPT.arsch.rounds=20;S.mode='team';CUPS.ids=['arsch','bomb','hilo'];CUPS.fin=true;cupSetup()});await L.click('.go');await shot(L,'start');
  ok(/Spiel 1 von 3/.test(await text(L)),'Start zeigt das erste Spiel');await L.click('.go');
  ok(await L.evaluate(()=>G.id==='arsch'&&G.cup&&!G.team&&G.o.rounds===5&&OPT.arsch.rounds===20),'Kurze Turnier-Einstellungen, eigene bleiben unberührt, keine Teams');
  await L.evaluate(()=>{G.pts=[3,9,9,1];finish()});ok(!/Nochmal/.test(await text(L)),'Nach dem Spiel geht es nur zur Tabelle');
  await L.getByText('Zur Turniertabelle').click();ok(await L.evaluate(()=>CUP.pl.map(cupSum).join())==='2,5,5,1','Punkte 2,5,5,1 bei Gleichstand an der Spitze');
  ok(await L.evaluate(()=>[...document.querySelectorAll('.cupz .cupn')].map(e=>e.textContent).join(''))==='1.1.3.4.','Gleicher Stand, gleicher Platz');
  await L.click('.go');await L.evaluate(()=>{G.pts=[0,3,1,1];finish({asc:true,unit:''})});await L.getByText('Zur Turniertabelle').click();
  ok(await L.evaluate(()=>CUP.pl.map(cupSum).join())==='7,6,8,4','Bombe: wenige Explosionen gewinnen');ok(await L.locator('.cupm').count()>0,'Platzwechsel werden angezeigt');
  ok(/Finale · zählt doppelt/.test(await text(L)),'Finale ist angekündigt');ok(await breit(L),'Tabelle passt auf 375 px');await shot(L,'tabelle');
 });
 await T('Abbruch und Neuladen',async()=>{
  await L.click('.go');await L.click('#hm');ok(/zählt nicht/.test(await L.locator('#hmc').innerText()),'Menü erklärt den Abbruch');await L.click('.hme2');
  ok(await L.evaluate(()=>CUP.k===2&&CUPV==='table'),'Abbruch führt zur Tabelle, Stand bleibt');
  await L.click('.go');const sp=await L.evaluate(()=>G.id);await L.reload();await L.getByText('Weiterspielen').click();ok(await L.evaluate(id=>G.id===id&&G.cup&&LIVE,sp),'Neu laden mitten im Spiel: Das Turnierspiel geht weiter');
  await L.reload();await L.getByText('Runde beenden').click();ok(await L.evaluate(()=>CUP.k===2&&CUP.pl.map(cupSum).join()==='7,6,8,4'),'„Runde beenden“ nach dem Neuladen führt zur Tabelle, Stand bleibt');
  await L.click('.back');ok(/Turnier fortsetzen/.test(await text(L)),'Übersicht bietet „Turnier fortsetzen“ an');await L.click('.cupr');
 });
 await T('Ende',async()=>{
  await L.click('.go');await L.evaluate(()=>{G.pts=[9,1,2,0];finish()});await L.getByText('Zur Siegerehrung').click();
  ok(await L.evaluate(()=>G.pts.join())==='17,14,10,6','Finale zählt doppelt');ok(/Turniersieger/.test(await text(L))&&await L.locator('.podi .pd').count()===3,'Siegerehrung mit Podest');
  await shot(L,'ende');ok(await breit(L),'Siegerehrung passt');
  await L.getByText('Neues Turnier').click();ok(await L.evaluate(()=>!CUP&&CUPV==='setup'&&S.names.length===4&&!localStorage.getItem('pb_cup')),'Neues Turnier beginnt frisch');
 });
 await T('Früher aufhören',async()=>{
  await L.evaluate(()=>{CUPS.ids=['arsch','hilo','hang'];cupStart();cupSkip()});ok(await L.evaluate(()=>CUP.ids.join())==='hilo,hang','Überspringen');
  await L.evaluate(()=>cupSwap());ok(await L.evaluate(()=>!['hilo','hang'].includes(CUP.ids[0])),'Austauschen');
  await L.evaluate(()=>{cupPlay();G.pts=G.pts.map((_,i)=>i);finish();cupTable();cupAsk()});await L.locator('#cupq button').nth(1).click();ok(/Turniersieger/.test(await text(L)),'Vorzeitig beenden ehrt den Führenden');
  await L.evaluate(()=>{localStorage.setItem('pb_cup','{"v":1,"ids":["x"],"pl":[{}],"k":0,"t":'+Date.now()+'}')});await L.reload();await L.waitForSelector('#app .screen');ok(await L.evaluate(()=>!CUP),'Kaputter Speicher wird ignoriert');
 });
 await T('Zehn Spieler, sieben Spiele',async()=>{
  await L.evaluate(()=>{S.names=Array.from({length:10},(_,i)=>'Mitspieler Nr '+(i+1));CUPS.ids=cupMix(7);cupStart();for(let i=0;i<6;i++){cupPlay();G.pts=G.pts.map(()=>Math.floor(Math.random()*9));finish();cupTable()}});ok(await breit(L),'Auch die volle Tabelle passt');await shot(L,'voll');
  await L.setViewportSize({width:320,height:568});await sleep(100);ok(await breit(L),'Auch auf 320 px');await L.setViewportSize({width:1180,height:820});ok(await breit(L),'Auch auf dem iPad quer');await shot(L,'ipad');await L.setViewportSize({width:375,height:667});
 });
 /* Jedes Turnierspiel startet und lässt sich werten */
 await T('Alle Spiele',async()=>{
  const r=await L.evaluate(()=>{const o=[];for(const n of [2,4]){S.names=['Ada','Bo','Cem','Dora'].slice(0,n);for(const id of cupAll()){CUPS.ids=[id,'arsch'];cupStart();CUP.ids=[id,'arsch'];cupPlay();if(G.id!==id||G.ents.length!==n){o.push(id+n);continue}finish();if(CUP.k!==1||CUP.pl.some(p=>!(p.g[0]>0)))o.push(id+n)}}cupClear();G={};home();return o});
  ok(!r.length,'Jedes Spiel startet im Turnier und bringt Punkte '+r);
 });
 await L.close();

 console.log('== Raum ==');
 const H=await mk('Host');await H.evaluate(()=>netHostStart('Sushi'));await H.waitForFunction(()=>NET.on&&NET.code);const code=await H.evaluate(()=>NET.code);
 const join=async n=>{const p=await mk(n,'#'+code);await p.evaluate(([c,n])=>netJoin(c,n),[code,n]);await sleep(600);return p};
 const A=await join('Anna'),B=await join('Ben');
 await T('Raum',async()=>{
  await H.evaluate(()=>{home();cupOpen()});await sleep(400);ok(/Diese Spiele/.test(await text(A)),'Mitspieler sehen die Auswahl live');
  await H.evaluate(()=>{CUPS.ids=['react','hilo','bomb'];cupStart()});await sleep(400);ok(/Spiel 1 von 3/.test(await text(A))&&!/Überspringen/.test(await text(A)),'Mitspieler sehen die Tabelle ohne Gastgeber-Knöpfe');
  await A.locator('.go').click({force:true}).catch(()=>{});await sleep(300);ok(await H.evaluate(()=>!NET.inGame),'Nur der Gastgeber startet das nächste Spiel');
  await H.evaluate(()=>{cupPlay();G.pts=[1,5,3];finish();cupTable()});await sleep(500);ok(/\+4/.test(await text(B)),'Tabelle erscheint bei allen');await shot(A,'raum-mitspieler');
  await B.close();await H.evaluate(()=>{NET.m[2].conn.close();netMembersChanged()});await sleep(500);ok(/macht Pause/.test(await text(H)),'Wer geht, bleibt mit seinen Punkten in der Tabelle');
  const C=await join('Cleo');ok(/Cleo/.test(await text(H)),'Wer dazukommt, steht mit 0 in der Tabelle');
  await H.evaluate(()=>{cupPlay();G.pts=[0,1,2];finish();cupTable()});await sleep(300);
  ok(await H.evaluate(()=>CUP.pl.map(p=>p.n+cupSum(p)).join())==='Sushi2,Anna6,Ben2,Cleo4','Punkte gehen an die richtigen Leute');
 });
 await T('Gastgeber lädt neu',async()=>{
  await H.evaluate(()=>{hostSave();cupPlay()});await sleep(200);await H.reload();await H.waitForFunction(()=>NET.on&&NET.host,null,{timeout:70000});
  await A.waitForFunction(()=>/Euer Raum|Sushi/.test(document.body.innerText)&&!document.getElementById('hwait'),null,{timeout:40000});await H.waitForFunction(()=>S.names.length>1,null,{timeout:40000});
  await H.waitForFunction(()=>!RUNW,null,{timeout:40000}).catch(()=>{});ok(await H.evaluate(()=>!!G.cup&&NET.inGame&&!RUNW),'Das Turnierspiel geht nach dem Neuladen weiter');
  await H.evaluate(()=>{stopAll();G={};lobbyScreen()});await H.reload();await H.waitForFunction(()=>NET.on&&NET.host,null,{timeout:70000});await A.evaluate(()=>netJoin(NET.code,NET.name,true));await H.waitForFunction(()=>S.names.length>1,null,{timeout:40000});
  await H.getByText('Turnier fortsetzen').click();await sleep(400);ok(await H.evaluate(()=>CUP.k===2&&cupSum(CUP.pl[1])===6)&&/Finale/.test(await text(A)),'Der Stand hat das Neuladen überlebt');
  await H.evaluate(()=>{cupPlay();G.pts=G.pts.map((_,i)=>i);finish();cupTable()});await sleep(500);ok(/Turniersieger/.test(await text(A)),'Siegerehrung bei allen');await shot(A,'raum-ende');
 });
 ok(!errs.length,'Keine Fehler im Browser '+errs.slice(0,5).join(' | '));
 await b.close();console.log(fails?`FEHLGESCHLAGEN: ${fails}`:'alles ok');process.exit(fails?1:0);
})();
