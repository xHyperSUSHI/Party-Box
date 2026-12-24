// Runde übersteht ein Neuladen des Geräts, auf dem das Spiel läuft (js/55-weiter.js): im Raum und an einem Handy
const {chromium}=require('playwright');const fs=require('fs');
const URL='http://127.0.0.1:8765/index.html',MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:390,height:800}});await ctx.addInitScript(MOCK);
 const mk=async(label,hash)=>{const p=await ctx.newPage();
  await p.addInitScript(pre=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.getItem=function(k){return g.call(this,pre+k)};Storage.prototype.setItem=function(k,v){return s.call(this,pre+k,v)};Storage.prototype.removeItem=function(k){return r.call(this,pre+k)}},label+':');
  p.on('pageerror',e=>errs.push(label+': '+e.message));p.on('console',m=>{if((m.type()==='error'&&!/navigator.vibrate/.test(m.text()))||/nicht wiederherstellbar/.test(m.text()))errs.push(label+': '+m.text())});
  await p.goto(URL+(hash||''));await p.waitForSelector('#app .screen');return p};
 const txt=p=>p.evaluate(()=>document.body.innerText);
 const start=(p,id,o)=>p.evaluate(([id,o])=>{Object.assign(OPT[id],o||{});home();CUR=id;gameSetup(id);startSession(id)},[id,o]);

 const raum=async()=>{
 console.log('== Raum und ein Handy (gleichzeitig) ==');
 const H=await mk('Host');await H.evaluate(()=>{localStorage.setItem('pb_dnote','1');onlineMenu()});await H.fill('#myn','Hosti');await H.evaluate(()=>netHostStart());
 await H.waitForFunction(()=>NET.on&&NET.host&&NET.code);const code=await H.evaluate(()=>NET.code);
 const join=async n=>{const p=await mk(n,'#'+code);await p.fill('#myn',n);await p.evaluate(c=>netJoinStart(c),code);await H.waitForFunction(n=>NET.m.some(m=>m.name===n&&isOpen(m)),n);return p};
 const A=await join('Anna'),B=await join('Ben');await sleep(300);
 const T=await mk('TV','#tv='+code);await H.waitForFunction(()=>NET.tvs.some(isOpen));   // Fernseher schaut zu
 const zurueck=p=>p.evaluate(()=>netJoin(NET.code,NET.name,true));
 const neu=async wer=>{await sleep(250);await H.reload();await H.waitForFunction(()=>NET.on&&NET.host,null,{timeout:8000});
  for(const p of wer||[A,B])await zurueck(p);
  if(!wer){await H.waitForFunction(()=>!RUNW,null,{timeout:8000});await sleep(400)}};

 await start(H,'arsch',{rounds:5,timer:60});await sleep(400);
 const q=await H.evaluate(()=>G.q[0]);
 await A.evaluate(()=>{document.querySelector('[data-f="g"]').value='123';document.querySelector('[data-sub="g"]').click()});await sleep(200);
 await B.evaluate(()=>{const e=document.querySelector('[data-f="g"]');e.value='77';e.dispatchEvent(new Event('input',{bubbles:true}))});await sleep(500);
 await H.evaluate(()=>{document.querySelector('#hw [data-f="g"]').value='55'});await H.evaluate(()=>{PAR.end-=20000;runSave()});
 const rest=await H.evaluate(()=>PAR.end-Date.now());
 await neu([]);await sleep(300);
 let t=await txt(H);
 ok(t.includes("Gleich geht's weiter")&&t.includes('Ohne Anna und Ben weiter')&&!t.includes(q),'Gastgeber wartet auf die Mitspieler, ohne die Frage zu zeigen');
 await zurueck(A);await sleep(1500);
 ok(await H.evaluate(()=>!!RUNW)&&(await txt(A)).includes("Gleich geht's weiter"),'Anna ist da, auf Ben wird noch gewartet');
 await T.evaluate(()=>tvConnect(true));await H.waitForFunction(()=>NET.tvs.some(isOpen),null,{timeout:8000});await sleep(500);t=await txt(T);ok(t.includes("Gleich geht's weiter")&&!t.includes(q),'Fernseher wartet mit');
 ok(!(await A.evaluate(()=>[...document.querySelectorAll('.honly')].some(e=>e.offsetParent))),'Knopf „Ohne … weiter“ nur beim Gastgeber');
 await sleep(1500);await zurueck(B);await H.waitForFunction(()=>!RUNW,null,{timeout:8000});await sleep(500);
 let s=await H.evaluate(()=>({q:G.q[0],g:G.g[1],st:PAR.st,rest:PAR.end-Date.now(),h:document.querySelector('#hw [data-f="g"]').value,n:NET.m.map(m=>m.name).join()}));
 ok(s.q===q&&s.g===123&&s.st.join()==='0,1,0'&&s.n==='Hosti,Anna,Ben','Gleiche Frage, Annas Schätzung zählt noch, alle am selben Platz');
 ok(Math.abs(s.rest-rest)<4000,'Die Uhr stand still ('+Math.round(rest/1000)+' s → '+Math.round(s.rest/1000)+' s)');
 t=await txt(T);const tr=parseInt(await T.evaluate(()=>$('tmr').textContent));ok(t.includes(q)&&!t.includes('123')&&Math.abs(tr-s.rest/1000)<4,'Fernseher zeigt wieder die Frage mit der richtigen Restzeit ('+tr+' s), keine Schätzung');
 ok(s.h==='55'&&await B.evaluate(()=>document.querySelector('[data-f="g"]').value==='77'),'Schon Getipptes steht wieder im Feld (Gastgeber und Ben)');
 ok(await A.evaluate(()=>!!document.querySelector('[data-sub="t"]')),'Anna ist beim Tippen, nicht wieder beim Schätzen');
 await H.evaluate(()=>{G.pts=[4,2,1];parSkip()});await sleep(300);
 const pts=await H.evaluate(()=>G.pts.join()+'|'+G.cards.join());await neu();
 ok(await H.evaluate(()=>G.pts.join()+'|'+G.cards.join())===pts&&(await txt(A)).includes('Richtige Antwort'),'Auflösung: Punkte zählen nicht doppelt ('+pts+')');

 await start(H,'pant',{rounds:1,secs:60});await H.evaluate(()=>{G.plan[0]={a:1,e:1};pHand()});await sleep(200);
 await H.evaluate(()=>{G.tw=TW.find(x=>x[4]===1)||TW[0];pPlay()});await sleep(200);
 await H.evaluate(()=>{pOk();pPick(2);pSkip();pOk()});const w=await H.evaluate(()=>G.w[0]);
 await neu([]);t=await txt(H);ok(!t.includes(w),'Pantomime: Begriff bleibt beim Warten geheim');
 for(const p of [A,B])await zurueck(p);await H.waitForFunction(()=>!RUNW);await sleep(400);
 s=await H.evaluate(()=>({w:G.w[0],c:G.cor.length,k:G.skips,p:G.pts.join(),pk:!!$('pk'),act:ACT}));
 ok(s.w===w&&s.c===2&&s.k===1&&s.p==='0,0,1'&&s.pk&&s.act===1,'Pantomime: Begriff, Treffer, Punkte und offene Frage „Wer hat\'s erraten?“ sind da '+JSON.stringify(s));
 ok((await txt(A)).includes(w)&&!(await txt(B)).includes(w)&&(await txt(B)).includes('Ratet laut mit'),'Nur Anna sieht den Begriff');

 await start(H,'spy',{rounds:3,mins:4});await sleep(200);const ort=await H.evaluate(()=>{G.spy=1;scr(parScreen());NET.m.forEach(m=>m.oh=null);syncViews();return G.loc[0]});await sleep(200);
 await H.evaluate(()=>{document.querySelector('#hw [data-sub]').click()});for(const p of [A,B])await p.evaluate(()=>document.querySelector('[data-sub]').click());
 await H.waitForFunction(()=>!PAR);await H.evaluate(()=>{G.end-=60000});await sleep(100);await neu();
 s=await H.evaluate(()=>({l:G.loc[0],s:G.spy,r:Math.round((G.end-Date.now())/1000)}));
 ok(s.l===ort&&s.s===1&&s.r<185&&s.r>170,'Der Spion: Ort, Rolle und Restzeit bleiben ('+s.r+' s)');
 await H.evaluate(()=>document.querySelector('[data-tg="karte"]').click());ok((await txt(H)).includes(ort),'Gastgeber kann seine Karte nochmal ansehen');
 await H.evaluate(()=>{karteZu();spyGuess('self')});await sleep(150);
 await A.evaluate(o=>{[...document.querySelectorAll('.lo')].find(b=>b.innerText.includes(o)).click()},ort);await sleep(300);
 ok(await H.evaluate(()=>G.pts.join())==='0,3,0','Richtig geratener Ort wird auch nach dem Neuladen erkannt');

 await start(H,'c4',{vs:'mensch',best:3,a:0,b:1});await sleep(200);await H.evaluate(()=>{c4Drop(3);c4Drop(4);c4Drop(3)});await neu();
 s=await H.evaluate(()=>({b:G.bd.flat().join(''),t:G.turn,d:document.querySelectorAll('#c4b i.d').length,p:permOf()}));
 ok(s.d===3&&s.t===1&&s.p===1,'4 Gewinnt: Steine liegen, Anna ist am Zug');
 await H.evaluate(()=>{c4Drop(4);c4Drop(3);c4Drop(4);c4Drop(3)});await sleep(900);await neu();
 ok(await H.evaluate(()=>G.pts.join())==='1,0'&&(await txt(B)).includes('gewinnt die Runde'),'4 Gewinnt: Rundensieg zählt einmal');

 await start(H,'krimi',{});await sleep(3600);const kp=await A.evaluate(()=>{for(let c=0;c<KAG.K.N**2&&KAG.s.pos.filter(x=>x!=null).length<2;c++)kaTap(c);kaSave();return KAG.s.run+KAG.s.pos.join()});await sleep(200);
 await neu();ok(await A.evaluate(()=>KAG&&KAG.s.run+KAG.s.pos.join())===kp&&await H.evaluate(()=>G.prog[1])===2,'Kein Alibi: Annas Figuren stehen noch auf der Karte');

 await H.evaluate(()=>{home();CUPS.ids=['hilo','arsch'];cupStart();cupPlay();G.pts=[3,2,1];parEnd();finish()});await sleep(200);const cs=()=>H.evaluate(()=>CUP.k+':'+CUP.pl.map(cupSum).join());const cv=await cs();
 await neu([A,B]);await sleep(400);ok(await cs()===cv&&(await txt(H)).includes('Zur Turniertabelle'),'Turnier: Ergebnis zählt nur einmal in der Tabelle ('+cv+')');
 await H.evaluate(()=>{cupTable();cupPlay()});await sleep(200);await neu();ok(await H.evaluate(()=>G.cup&&G.id==='arsch'&&G.o!==OPT.arsch&&G.o.rounds===5),'Turnier: Spiel läuft mit den Turnier-Einstellungen weiter');await H.evaluate(()=>{cupClear();G={};home()});

 // Mitspieler, der den Raum verlassen hat, hält niemanden auf; Neue kommen hinten dazu
 await start(H,'wave',{rounds:1});await sleep(200);await B.close();await sleep(300);await H.evaluate(()=>{NET.m[2].last=Date.now()-200000;runSave()});
 await neu([A]);await H.waitForFunction(()=>!RUNW,null,{timeout:8000}).catch(()=>{});
 ok(await H.evaluate(()=>!RUNW&&NET.m.length===3&&G.id==='wave'),'Wer schon länger weg war, wird nicht abgewartet');

 await start(H,'hilo',{rounds:1});await H.evaluate(()=>{G.pk=[0,0,0];parEnd();hiResult();const v=G.pts.slice();finish()});await sleep(300);
 const st=await H.evaluate(()=>localStorage.getItem('pb_stats'));await neu([A]);await sleep(400);
 ok((await txt(H)).includes('Nochmal')&&await H.evaluate(()=>localStorage.getItem('pb_stats'))===st,'Endergebnis kommt wieder, Statistik zählt nur einmal');
 await H.evaluate(()=>home());await sleep(150);ok(await H.evaluate(()=>localStorage.getItem('pb_run')===null),'Zurück im Menü: nichts mehr gemerkt');
 await H.reload();await H.waitForFunction(()=>NET.on&&NET.host);await sleep(200);ok(await H.evaluate(()=>!NET.inGame&&NET.scr==='lobby'),'Ohne laufende Runde landet der Gastgeber im Raum');

 };
 const lokal=async teil=>{   // drei Handys teilen sich die Spiele, damit der Test kürzer dauert
 const L=await mk('Lokal'+teil);await L.evaluate(()=>{localStorage.setItem('pb_dnote','1');S.names=['Mia','Tom','Lea','Jan'];saveCfg()});
 ok(await L.evaluate(()=>Object.keys(GAMES).every(id=>GAMES[id].weiter&&Object.keys(GAMES[id].weiter).every(n=>window[n]&&window[n].rn===n))),'Jedes Spiel nennt seine Bildschirme (GAMES.<id>.weiter)');
 const kern=()=>L.evaluate(()=>JSON.stringify(JSON.parse(runPack(G)),(k,v)=>['end','t0','td','lastS','nextBeat','rs','ag','lastg','drag','cb','sg'].includes(k)?undefined:v));
 for(const id of (await L.evaluate(()=>Object.keys(GAMES))).filter((_,i)=>i%3===teil)){
  await start(L,id);
  let alles=true,wo='';
  for(let k=0;k<3;k++){
   // ein paar zufällige Tipps im Spiel
   for(let i=0;i<5;i++){await L.evaluate(()=>{if(!LIVE)return;document.querySelectorAll('#app input.num').forEach(e=>e.value='42');document.querySelectorAll('#app input.txt').forEach(e=>e.value='Wort'+Math.floor(Math.random()*999));const l=[...document.querySelectorAll('#app button:not([disabled]):not(.qm)')].filter(b=>b.offsetParent&&b.onclick&&!/home|gameSetup|startSession/.test(b.getAttribute('onclick')));if(l.length)l[Math.floor(Math.random()*l.length)].click()});await sleep(id==='memo'?250:460)}
   await sleep(id==='memo'?1200:id==='bs'||id==='ttt'||id==='c4'?900:100);
   if(!await L.evaluate(()=>LIVE))break;
   const vor=await kern(),f=await L.evaluate(()=>{runSave();return RUN.f});await L.reload();await L.waitForSelector('#app .screen');
   if(!(await txt(L)).includes("Weiter geht's")){alles=false;wo=f+': kein Weiterspielen';break}
   await L.evaluate(()=>runOhne());await sleep(120);const nach=await kern();
   if(!await L.evaluate(id=>LIVE&&G.id===id,id)||(vor!==nach&&!['pTwist','boRound'].includes(f))){alles=false;wo=f+'\n     '+vor.slice(0,1500)+'\n     '+nach.slice(0,1500)}
  }
  ok(alles,'Ein Handy: '+id+(wo?': '+wo:''));
 }
 if(teil)return;
 await start(L,'arsch');await L.reload();await L.waitForSelector('#app .screen');await L.evaluate(()=>runWeg());await L.reload();await L.waitForSelector('#app .screen');
 ok(await L.evaluate(()=>!!document.querySelector('.start')),'„Runde beenden“ vergisst die Runde');
 await start(L,'arsch');await L.evaluate(()=>{runSave();const r=JSON.parse(localStorage.getItem('pb_run'));r.g='{"kaputt":1}';RUN=null;localStorage.setItem('pb_run',JSON.stringify(r))});
 await L.reload();await L.waitForSelector('#app .screen');await sleep(200);{const i=errs.findIndex(e=>/nicht wiederherstellbar/.test(e)&&e.startsWith('Lokal0'));if(i>=0)errs.splice(i,1)}   // hier gewollt
 ok(await L.evaluate(()=>!!document.querySelector('.start')||!!document.querySelector('.grid')),'Kaputter Stand: normaler Start statt Absturz');
 };
 await Promise.all([raum(),lokal(0),lokal(1),lokal(2)]);
 console.log('\nFehler im Browser:',errs.length?errs:'keine');if(errs.length)fails++;console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error('Abbruch',e);process.exit(2)});
