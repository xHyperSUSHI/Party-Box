// Einstieg: erster Bildschirm (Raum öffnen / Mitspielen / Ein Handy), Beitritt per Code und per Link, nur mit Tippen wie ein neuer Spieler
const {chromium}=require('playwright');const fs=require('fs'),os=require('os');
const URL='http://127.0.0.1:8765/index.html',MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:390,height:664},deviceScaleFactor:2,isMobile:true,hasTouch:true});await ctx.addInitScript(MOCK);
 const mk=async(label,hash,vp)=>{const p=await ctx.newPage();if(vp)await p.setViewportSize(vp);
  await p.addInitScript(pre=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.getItem=function(k){return g.call(this,pre+k)};Storage.prototype.setItem=function(k,v){return s.call(this,pre+k,v)};Storage.prototype.removeItem=function(k){return r.call(this,pre+k)}},label+':');
  p.on('pageerror',e=>errs.push(label+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(label+': '+m.text())});
  await p.goto(URL+(hash||''));await p.waitForSelector('#app .screen');return p};
 const tap=(p,t)=>p.locator('#app button',{hasText:t}).first().tap();
 const txt=p=>p.evaluate(()=>app.innerText);
 const foc=p=>p.evaluate(()=>document.activeElement&&document.activeElement.id);
 const shot=(p,n)=>p.screenshot({path:os.tmpdir()+'/einstieg-'+n+'.png'});

 console.log('== Erster Bildschirm ==');
 for(const [w,h] of [[320,568],[375,667],[390,664],[430,932],[1180,820]]){const p=await mk('g'+w,'',{width:w,height:h});await sleep(200);
  const r=await p.evaluate(()=>({n:[...document.querySelectorAll('.stb b')].map(e=>e.textContent).join(),x:app.scrollWidth-app.clientWidth,bot:Math.max(...[...document.querySelectorAll('.stb')].map(e=>e.getBoundingClientRect().bottom))-innerHeight}));
  ok(r.n==='Raum öffnen,Mitspielen,Ein Handy für alle'&&r.x<=0&&r.bot<=0,`${w}×${h}: alle drei Wege ohne Scrollen sichtbar (${Math.round(r.bot)})`);if(w===320||w===1180)await shot(p,'start-'+w);await p.close()}

 console.log('== Raum öffnen ==');
 const H=await mk('Host');await sleep(900);await shot(H,'start');
 await tap(H,'Raum öffnen');ok(await foc(H)==='myn','Neuer Spieler: nur der Name fehlt, Feld ist aktiv');await sleep(400);await shot(H,'raum-name');
 await tap(H,'Raum öffnen');ok(await H.evaluate(()=>!NET.on&&!!document.getElementById('myn')),'Ohne Namen geht es nicht weiter');
 await H.fill('#myn','Sushi');await tap(H,'Raum öffnen');
 await H.waitForFunction(()=>NET.host&&NET.code);const code=await H.evaluate(()=>NET.code);await sleep(500);await shot(H,'raum');
 let t=await txt(H);ok(t.includes(code)&&t.includes('127.0.0.1:8765')&&!t.includes('index.html')&&!/Lobby|Host\b/.test(t),'Raum mit Code, QR-Code und Adresse, ohne Fachwörter');

 console.log('== Mitspielen per Code ==');
 const A=await mk('Anna');await tap(A,'Mitspielen');ok(await foc(A)==='jc','Code-Feld ist aktiv');await sleep(400);await shot(A,'code');
 await A.keyboard.type(code.toLowerCase());ok(await foc(A)==='myn','Nach dem letzten Zeichen springt es zum Namen');
 await A.locator('.pmini').tap();await A.evaluate(()=>profCancel());ok(await A.evaluate(()=>document.getElementById('jc').value)===code,'Code bleibt nach dem Abstecher zum Charakter stehen');
 await A.fill('#myn','Anna');await A.keyboard.press('Enter');
 await A.waitForSelector('.room',{timeout:8000});t=await txt(A);ok(t.includes('Sushi startet gleich ein Spiel')&&!/Lobby|Host\b/.test(t),'Anna ist im Raum, Text nennt den Namen');

 console.log('== Mitspielen per QR-Code/Link ==');
 const B=await mk('Ben','#'+code);await sleep(400);await shot(B,'link');
 ok(await B.evaluate(()=>!document.getElementById('jc')&&!!document.getElementById('myn')),'Link: nur der Name wird gefragt');
 await B.fill('#myn','Ben');await tap(B,'Mitspielen');await B.waitForSelector('.room',{timeout:8000});await sleep(400);await shot(B,'warten');
 ok(await H.evaluate(()=>NET.m.map(m=>m.name).join())==='Sushi,Anna,Ben','Alle drei im Raum');
 await B.evaluate(()=>netLeave());ok(await B.evaluate(()=>!!document.querySelector('.start')&&!location.hash),'Verlassen führt zum Einstieg');
 await tap(B,'Raum öffnen');await B.waitForFunction(()=>NET.host&&NET.code);ok(await B.evaluate(()=>NET.m[0].name)==='Ben','Bekannter Name: „Raum öffnen“ führt mit einem Tipp in den Raum');

 console.log('== Falscher Code ==');
 const F=await mk('Falsch');await tap(F,'Mitspielen');await F.fill('#jc','ZZZZZ');await F.fill('#myn','Eva');await tap(F,'Mitspielen');await sleep(200);
 await F.evaluate(()=>netClientFail('Test'));await tap(F,'Code nochmal');ok(await F.evaluate(()=>document.getElementById('jc').value==='ZZZZZ'&&document.getElementById('myn').value==='Eva'),'Code nochmal eingeben: Eingaben sind noch da');
 await F.locator('[aria-label="Zurück"]').first().tap();ok(await F.evaluate(()=>!!document.querySelector('.start')),'Zurück führt zum Einstieg');

 console.log('== Ein Handy ==');
 const L=await mk('Lokal');await tap(L,'Ein Handy');await sleep(300);await shot(L,'spieler');
 ok(await L.evaluate(()=>!!document.getElementById('pl')),'Beim ersten Mal: „Wer spielt mit?“');
 await L.fill('#pl input[data-i="0"]','Oma');await tap(L,'Weiter zu den Spielen');await sleep(300);await shot(L,'spiele');
 ok(await L.evaluate(()=>!!document.querySelector('.gt')&&S.names[0]==='Oma'),'Danach die Spiele, Name übernommen');
 await L.locator('[aria-label="Zurück"]').tap();ok(await L.evaluate(()=>!!document.querySelector('.start')),'Pfeil oben links führt zurück zum Einstieg');
 await tap(L,'Ein Handy');ok(await L.evaluate(()=>!!document.querySelector('.gt')),'Beim zweiten Mal direkt zu den Spielen');

 console.log('Fehler im Browser:',errs.length?errs:'keine');if(errs.length)fails++;
 console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error('Abbruch',e.message);process.exit(2)});
