/* Rund ums Spielen: Menü, gemerkte Einstellungen, Dauer, Display, Zuschauer im Raum, Wellenlänge heimlich, langsame Spieler, Spion-Karte */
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

 const shot=async(p,n)=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})};   // SHOTS=ordner legt Bilder ab
 const wl=()=>{let n=0;window.WL={n:0};Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{window.WL.n++;return {released:false,release(){this.released=true;window.WL.n--;return Promise.resolve()}}}}})};
 const text=p=>p.evaluate(()=>{const h=document.getElementById('hw');return (h.style.display==='block'?h:document.getElementById('app')).innerText});

 console.log('== Ein Gerät ==');
 const L=await mk('Lokal','',wl);
 await T('Menü',async()=>{
  await L.evaluate(()=>{S.names=['Ada','Bo','Cem','Dora'];S.mode='solo';OPT.arsch.timer=30;OPT.arsch.rounds=5;gameSetup('arsch')});await sleep(200);await shot(L,'setup');
  ok(/Dauert ungefähr \d+ Minuten/.test(await text(L)),'Vor dem Spiel steht die geschätzte Dauer');
  ok(await L.evaluate(()=>WL.n===0),'Im Menü darf das Display ausgehen');
  await L.evaluate(()=>{startSession('arsch');HF()});await sleep(300);
  ok(await L.evaluate(()=>WL.n===1),'Während des Spiels bleibt das Display an');
  await L.click('#hm');await sleep(200);const a=await L.evaluate(()=>TM.end-Date.now());await sleep(1200);const c=await L.evaluate(()=>TM.end-Date.now());
  ok(Math.abs(a-c)<150,'Im Menü steht die Uhr still ('+Math.round(a-c)+' ms verloren)');
  const vor=await L.evaluate(()=>C.sound);await L.click('#hmt');ok(await L.evaluate(()=>C.sound)!==vor,'Ton lässt sich im Menü umschalten');await L.click('#hmt');
  await L.click('.hmr summary');ok((await L.locator('.hmr div').innerText()).length>50,'Regeln lassen sich im Spiel nachlesen');await shot(L,'menue');
  await L.click('.hme2');await sleep(300);ok(await L.evaluate(()=>!!document.querySelector('.grid')&&WL.n===0),'Beenden führt zur Übersicht, Display darf wieder ausgehen');
 });
 await T('Gemerkt',async()=>{
  await L.evaluate(()=>{localStorage.setItem('pb_opt',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('pb_opt')),{bomb:{fuse:5,rounds:3},wave:null})))});
  await L.reload();await L.waitForSelector('#app .screen');
  const o=await L.evaluate(()=>[OPT.arsch.rounds,OPT.bomb.fuse,OPT.bomb.rounds,!!OPT.arsch.drink]);
  ok(o[0]===5&&o[2]===3,'Einstellungen sind nach dem Neuladen noch da');ok(typeof o[1]==='string','Ungültige gespeicherte Werte werden ignoriert');ok(!o[3],'Trink-Variante ist nie vorausgewählt');
 });
 await T('Spieler',async()=>{
  await L.evaluate(()=>{S.names=['Ada','Bo','Cem'];playersScreen()});await L.getByLabel('Spieler 2 entfernen').click();
  ok(await L.evaluate(()=>S.names.join())==='Ada,Cem','Ein einzelner Spieler lässt sich entfernen');
 });
 await T('Kleinigkeiten',async()=>{
  const r=await L.evaluate(()=>{const o={};S.names=['Ada','Bo'];startSession('bomb');G.pts=[1,2];finish({asc:true,unit:''});o.fin=/\b[12] P\b/.test($('app').innerText);
   startSession('hang');G.w='KLAPPERSCHLANGE';hgScreen();const l=[...document.querySelectorAll('.hl')].map(e=>e.getBoundingClientRect());o.eine=new Set(l.map(x=>Math.round(x.top))).size===1&&l[l.length-1].right<=innerWidth;
   o.dau=Object.keys(GAMES).filter(id=>!(dauMin(id)>0&&dauMin(id)<200));return o});
  ok(!r.fin,'Zähler ohne Einheit bekommen kein „P“');ok(r.eine,'Galgenmännchen: 15 Buchstaben stehen in einer Zeile');ok(!r.dau.length,'Jedes Spiel hat eine Dauer '+r.dau);
  await L.evaluate(()=>hmGo());
 });
 await L.close();

 console.log('== Raum mit vier Geräten ==');
 const H=await mk('Host');await H.evaluate(()=>{localStorage.setItem('pb_dnote','1');netHostStart('Sushi')});await H.waitForFunction(()=>NET.on&&NET.code);const code=await H.evaluate(()=>NET.code);
 const join=async n=>{const p=await mk(n,'#'+code);await p.evaluate(([c,n])=>netJoin(c,n),[code,n]);await sleep(500);return p};
 const A=await join('Anna'),B=await join('Ben'),C=await join('Cleo');
 await T('Tabu',async()=>{
  await H.evaluate(()=>{S.mode='team';S.nt=2;home();pickGame('taboo');S.tm=[[0,1],[2,3]];S.tmKey=tmKey();startSession('taboo');G.a=1;G.e=0;hand(1,'',tPlay,'')});await sleep(400);
  await A.evaluate(()=>[...document.querySelectorAll('#app button')].pop().click());await sleep(600);
  const wort=await H.evaluate(()=>G.card[1][0]),t=[await text(H),await text(B)];await shot(B,'tabu-gegner');await shot(H,'tabu-team');
  ok(!t[0].includes(wort)&&t[0].includes('Ratet laut mit'),'Tabu: Das eigene Team soll raten und sieht die Karte nicht');
  ok(t[1].includes(wort)&&t[1].includes('Passt auf'),'Tabu: Das andere Team sieht die Karte zum Aufpassen');
  for(const [p,n] of [[H,'Host'],[B,'Ben']])ok(await p.evaluate(()=>getComputedStyle($('tmr')).display!=='none'),'Tabu: '+n+' sieht die Zeit');
  await A.getByText('Erraten').click();await sleep(500);ok(/1\s*erraten/.test(await text(H))&&!(await text(H)).includes(await H.evaluate(()=>G.card[1][0])),'Tabu: Der Zähler läuft bei den anderen mit, die neue Karte bleibt geheim');
  await H.evaluate(()=>tEnd());await sleep(400);ok(await B.evaluate(()=>getComputedStyle($('tmr')).display==='none'),'Danach ist die Zeit überall weg');
  await sleep(1300);ok((await B.locator('#wer').innerText())==='Sushi macht weiter','Mitspieler sehen, wer weitermacht');
 });
 await T('Pantomime',async()=>{
  await H.evaluate(()=>{S.mode='solo';home();pickGame('pant');startSession('pant');G.a=1;G.tw=TW[0];hand(1,'',pPlay,'')});await sleep(400);
  await A.evaluate(()=>[...document.querySelectorAll('#app button')].pop().click());await sleep(500);
  const w=await A.evaluate(()=>$('app').innerText),h=await H.evaluate(()=>G.w[0]);ok(w.includes(h)&&!(await text(H)).includes(h)&&!(await text(B)).includes(h),'Pantomime: nur wer vorspielt, sieht den Begriff');await H.evaluate(()=>hmGo());await sleep(300);
 });
 await T('Wellenlänge',async()=>{
  await H.evaluate(()=>{OPT.wave.rounds=1;home();pickGame('wave');startSession('wave');G.a=0;ACT=null;G.target=70;waGuess()});await sleep(500);
  const tipp=async(p,x)=>{const b=await p.locator('input.wrg').boundingBox();await p.mouse.click(b.x+b.width*x,b.y+8);await p.click('[data-sub="g"]');await sleep(250)};
  await tipp(A,.7);await shot(H,'welle-warten');ok(!/70/.test(await text(B)),'Wellenlänge: Ben sieht Annas Tipp nicht');await tipp(B,.62);await shot(C,'welle-raten');await tipp(C,.1);await sleep(2200);await shot(H,'welle');
  const g=await H.evaluate(()=>[G.pts,document.querySelectorAll('.wpin').length]);
  ok(g[0].slice(1).join()==='4,3,0'&&g[0][0]===2,'Jeder bekommt seine eigenen Punkte, der Hinweisgeber den Durchschnitt ('+g[0]+')');ok(g[1]===3,'Alle drei Tipps sind auf dem Balken zu sehen');
  await H.evaluate(()=>hmGo());await sleep(300);
 });
 await T('Langsam',async()=>{
  await H.evaluate(()=>{OPT.arsch.timer=0;home();pickGame('arsch');startSession('arsch')});await sleep(400);
  ok(await H.evaluate(()=>!document.querySelector('#psk button')),'Kein Überspringen gleich am Anfang');
  await H.evaluate(()=>{PAR.t0-=20000;for(const p of [0,1,2])PAR.st[p]=PAR.steps.length});   /* alle außer Cleo sind fertig, 20 s sind um */ await sleep(1300);await shot(H,'ohne');
  const s=await H.evaluate(()=>{const b=document.querySelector('#psk button');return b&&b.textContent});ok(s==='Ohne Cleo weiter','Nach einer Weile: „'+s+'“');
  await H.evaluate(()=>document.querySelector('#psk button').click());await sleep(400);ok(await H.evaluate(()=>!PAR&&!!$('arsc')),'Es geht ohne Cleo weiter');
  await H.evaluate(()=>{hmGo();OPT.arsch.timer=30});await sleep(300);
 });
 await T('Spion',async()=>{
  await H.evaluate(()=>{home();pickGame('spy');startSession('spy')});await sleep(500);const eigen=await B.evaluate(()=>document.querySelector('[data-keep]').innerText);
  await H.evaluate(()=>{parEnd();spyTalk()});await sleep(400);await B.click('[data-tg="karte"]');await sleep(200);await shot(B,'spion');
  ok(await B.evaluate(()=>document.querySelector('#krt [data-keep]').innerText)===eigen,'Spion: eigene Karte nochmal ansehen');
  ok(await H.evaluate(()=>!$('krt'))&&await A.evaluate(()=>!$('krt')),'… nur auf dem eigenen Gerät');await B.click('#krt button');ok(await B.evaluate(()=>!$('krt')),'Karte wieder verdeckt');
 });
 await T('Später',async()=>{
  const D=await join('Dina');await sleep(1600);ok((await D.locator('#wer').innerText()).includes('ab dem nächsten Spiel'),'Wer später kommt, erfährt, ab wann es losgeht');await shot(D,'spaeter');
  await A.click('#hm');await sleep(100);const t=await A.locator('#hmc').innerText();ok(t.includes('Spion')&&t.includes('Raum verlassen')&&!t.includes('Beenden'),'Menü auf Mitspieler-Handys: Regeln und „Raum verlassen“');await shot(A,'menue-gast');
  await A.keyboard.press('Escape');await A.mouse.click(200,400);
  await H.evaluate(()=>hmGo());await sleep(400);ok(await D.evaluate(()=>!$('wer')),'Nach dem Spiel verschwindet der Hinweis');
 });
 ok(!errs.length,'Keine Fehler im Browser '+errs.slice(0,5).join(' | '));
 await b.close();console.log(fails?`FEHLGESCHLAGEN: ${fails}`:'alles ok');process.exit(fails?1:0);
})().catch(e=>{console.log('Abbruch',e);process.exit(1)});
