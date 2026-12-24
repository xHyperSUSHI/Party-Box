/* „Frage stimmt nicht“ und Verlauf im Raum: echter Verbindungsdienst, jedes Gerät ein eigener Browser-Kontext.
   Braucht das Paket „ws“: NODE_PATH=<ordner>/node_modules node tests/melden_t.js   (SHOT=<ordner> legt Bilder ab) */
const {chromium,devices}=require('playwright');const http=require('http'),net=require('net'),fs=require('fs'),os=require('os'),path=require('path');
const {spawn}=require('child_process');let WebSocket;try{WebSocket=require('ws')}catch(e){console.log('ÜBERSPRUNGEN: Paket „ws“ fehlt (npm i ws, dann NODE_PATH setzen)');process.exit(0)}
const ROOT=path.join(__dirname,'..'),RP=18095,WP=18096,HOST='party.localhost:'+WP,URL='http://'+HOST+'/index.html';
const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'pbox-'));
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let R;const up=async dir=>{const env={...process.env,RELAY_LISTEN:String(RP)};delete env.STATE_DIRECTORY;if(dir)env.STATE_DIRECTORY=dir;R=spawn('node',[path.join(ROOT,'server/relay.js')],{env,stdio:['ignore','pipe','inherit']});await new Promise(r=>R.stdout.once('data',r));await sleep(150)};
const down=()=>new Promise(r=>{R.once('exit',r);R.kill()});
const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png'};
const web=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'Content-Type':T[path.extname(f)]||'text/plain'});r.end(b)})});
web.on('upgrade',(q,s,h)=>{const u=net.connect(RP,'127.0.0.1',()=>{u.write(`GET ${q.url} HTTP/1.1\r\n`+Object.entries(q.headers).map(([k,v])=>k+': '+v).join('\r\n')+'\r\n\r\n');u.write(h);u.pipe(s);s.pipe(u)});u.on('error',()=>s.destroy());s.on('error',()=>u.destroy())});
const call=(m,ip)=>new Promise(res=>{const w=new WebSocket('ws://127.0.0.1:'+RP+'/ws',{headers:{Host:HOST,Origin:'http://'+HOST,'X-Forwarded-For':ip||'1.1.1.1'}});w.on('open',()=>w.send('{"k":"hello"}'));w.on('message',b=>{const d=JSON.parse(b);if(d.k==='open')w.send(JSON.stringify(m));else{res(d);w.close()}});w.on('error',()=>res(null));setTimeout(()=>res(null),2000)});
const rep=(o,ip)=>call(Object.assign({k:'rep',g:'arsch',q:'Frage?',a:'42',r:0,x:''},o),ip);
(async()=>{
 await new Promise(r=>web.listen(WP,'127.0.0.1',r));
 console.log('== Dienst ohne Datenordner (vor der Einrichtung) ==');
 await up();ok((await rep()).ok===false,'Meldung wird abgelehnt, Dienst läuft weiter');ok((await call({k:'list',key:''})).ok===false,'Liste bleibt zu');await down();

 console.log('== Dienst mit Datenordner ==');
 await up(DIR);const key=fs.readFileSync(DIR+'/listen-schluessel','utf8').trim();
 ok(/^[0-9a-f]{32}$/.test(key)&&(fs.statSync(DIR+'/listen-schluessel').mode&0o77)===0,'Schlüssel erzeugt, nur für den Dienst lesbar');
 ok((await rep()).ok&&(await rep({r:1,x:'<b>43</b>'})).ok,'Meldungen werden angenommen');
 for(const k of [undefined,'',key.slice(1),'0'.repeat(32),{},key+'0'])ok(!(await call({k:'list',key:k})).items,'Liste ohne richtigen Schlüssel: nichts ('+JSON.stringify(k)+')');
 let L=await call({k:'list',key});ok(L.items.length===1&&L.items[0].n===2&&L.items[0].r[0]===1&&L.items[0].x[0]==='<b>43</b>','Gleiche Frage wird zusammengezählt');
 ok(!(await rep({q:''})).ok&&!(await rep({g:'../x'})).ok&&!(await rep({q:5})).ok,'Unsinn wird abgelehnt');
 ok((await rep({q:'x'.repeat(5000),r:99}))&&(await call({k:'list',key})).items[0].q.length===300,'Überlanges wird gekürzt');
 ok(!(await call({k:'done',key:'0'.repeat(32),id:L.items[0].id})).ok,'Abhaken ohne Schlüssel geht nicht');
 let n=0;for(let i=0;i<70;i++)if((await rep({q:'Flut '+i},'9.9.9.9')).ok)n++;ok(n===60,'Höchstens 60 Meldungen pro Stunde und Anschluss ('+n+')');
 for(let i=0;i<25;i++)await call({k:'list',key:'0'.repeat(32)},'8.8.8.8');ok(!(await call({k:'list',key},'8.8.8.8')).ok,'Schlüssel raten wird gebremst');
 await down();fs.writeFileSync(DIR+'/meldungen.json','[]');await up(DIR);
 ok(fs.readFileSync(DIR+'/listen-schluessel','utf8').trim()===key,'Schlüssel bleibt nach Neustart gleich');

 console.log('== Im Spiel ==');
 const b=await chromium.launch({args:['--no-sandbox']});
 const mk=async(l,h,init)=>{const c=await b.newContext({...devices['iPhone 13']});if(init)await c.addInitScript(init);const p=await c.newPage();p.on('pageerror',e=>errs.push(l+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!m.location().url.includes('/konto/')&&!/WebSocket|favicon/.test(m.text()))errs.push(l+': '+m.text())});await p.goto(URL+(h||''));await p.waitForSelector('#app .screen');return p};
 const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/'+n+'.png'})};
 const H=await mk('Host');await H.evaluate(()=>onlineMenu());await H.fill('#myn','Anna');await H.evaluate(()=>netHostStart());
 await H.waitForFunction(()=>NET.host&&NET.code);const code=await H.evaluate(()=>NET.code);
 // Ben hatte vor 2 Tagen schon alle Wissensfragen bis auf drei
 const B=await mk('Ben');const rest=await B.evaluate(()=>{const q=QPOOL[QCATS[0]]().map(x=>x[0]);q.slice(3).forEach(k=>mark('q',k));const h=hGet('q');for(const k in h)h[k]-=2*864e5;localStorage.setItem('pb_h_q',JSON.stringify(h));return q.slice(0,3)});
 await B.goto('about:blank');await B.goto(URL+'#'+code);await B.waitForSelector('#myn');await B.fill('#myn','Ben');await B.click('button:has-text("Mitspielen")');
 ok(await H.waitForFunction(()=>HX.q&&Object.keys(HX.q).length>50,null,{timeout:8000}).then(()=>true,()=>false),'Gastgeber kennt den Verlauf von Ben');
 const deck=await H.evaluate(()=>ordered(QPOOL[QCATS[0]](),q=>q[0],'q').slice(0,3).map(q=>q[0]));
 ok(deck.every(q=>rest.includes(q)),'Gastgeber fragt zuerst, was Ben noch nicht hatte');
 await H.evaluate(()=>{OPT.arsch.rounds=1;OPT.arsch.timer=0;startSession('arsch')});
 const q=await H.evaluate(()=>G.q[0]);
 await B.waitForSelector('[data-sub="g"]');ok(await B.evaluate(k=>!(hGet('q')[k]>Date.now()-36e5),q),'Während des Spiels verrät der Verlauf nichts');
 await H.evaluate(()=>{parSub(0,{p:0,k:'g',v:null,f:{g:'5'}});parSub(1,{p:1,k:'g',v:null,f:{g:'9'}})});
 await B.waitForSelector('[data-rp]',{timeout:8000});await sleep(2500);
 await B.evaluate(()=>document.querySelector('[data-rp]').scrollIntoView({block:'end'}));await shot(B,'aufloesung');
 await B.click('[data-rp]');await B.waitForSelector('#rpd');ok(await H.evaluate(()=>!document.querySelector('#rpd')&&!!document.querySelector('#arsc')),'Melden bleibt auf dem eigenen Handy');
 await B.click('#rpd button:has-text("Melden")');ok(await B.evaluate(()=>!!$('rpd')),'Ohne Angabe wird nachgefragt');
 await B.click('#rpd .chip');await B.fill('#rpx','Es sind <i>7</i>');await sleep(300);await shot(B,'melden');await B.click('#rpd button:has-text("Melden")');
 await sleep(800);L=await call({k:'list',key});ok(L.items.length===1&&L.items[0].q===q&&L.items[0].x[0]==='Es sind <i>7</i>','Meldung liegt auf dem Server');
 await down();await H.evaluate(()=>{});await B.evaluate(()=>{rpAsk(['bluff','Ohne Netz?','Ja']);rpWhy(1,null);rpGo()});await sleep(1500);
 ok(await B.evaluate(()=>rpWait().length===1),'Ohne Verbindung wartet die Meldung auf dem Handy');
 await up(DIR);await B.evaluate(()=>rpSend());await sleep(800);
 ok(await B.evaluate(()=>rpWait().length===0)&&(await call({k:'list',key})).items.length===2,'… und geht später raus');
 await H.waitForFunction(()=>NET.m.length===2&&isOpen(NET.m[1]),null,{timeout:40000});
 await H.evaluate(()=>arFinish());ok(await B.waitForFunction(k=>hGet('q')[k]>Date.now()-36e5,q,{timeout:5000}).then(()=>true,()=>false),'Nach dem Spiel merkt sich auch Bens Handy die Frage');

 console.log('== Liste ==');
 ok(await B.evaluate(()=>!rpKey()&&(settings(),!/Gemeldete Fragen/.test(app.innerText))),'Andere sehen keinen Hinweis auf die Liste');
 const S=await mk('Sushi','#liste='+key);await S.waitForSelector('.rpi');await sleep(500);await shot(S,'liste');
 ok(await S.evaluate(()=>document.querySelectorAll('.rpi').length===2&&!document.querySelector('.rpi i')&&!location.hash),'Liste öffnet sich, fremder Text bleibt Text, Schlüssel ist aus der Adresse weg');
 await S.click('.rpi button');await S.waitForFunction(()=>document.querySelectorAll('.rpi').length===1);ok((await call({k:'list',key})).items.length===1,'Erledigt entfernt den Eintrag');
 ok(await S.evaluate(()=>(settings(),/Gemeldete Fragen/.test(app.innerText))),'Eintrag in den Einstellungen für den Besitzer');
 const X=await mk('Fremd','#liste='+'0'.repeat(32));await X.waitForFunction(()=>/stimmt nicht/.test(app.innerText),null,{timeout:9000}).then(()=>ok(true,'Falscher Link zeigt nichts'),()=>ok(false,'Falscher Link zeigt nichts'));

 console.log('== Verlauf ==');
 ok(await X.evaluate(()=>{clearHist();const l=['a','b','c','d'];mark('q','a');mark('q','b');const h=hGet('q');h.a=Date.now()-40*864e5;h.b=Date.now()-1000;for(let i=0;i<30;i++){const o=ordered(l,x=>x,'q').join('');if(!/^(cd|dc)ab$/.test(o))return false}return true}),'Reihenfolge: neu, dann lange her, dann kürzlich');
 ok(await X.evaluate(()=>{hTake({q:{'zz$':1,ab:'x',cd:1e12},evil:{a:1}});hTake(null);hTake([1]);return !HX.evil&&!Object.keys(HX.q||{}).length}),'Unsinniger Verlauf wird ignoriert');
 ok(await X.evaluate(()=>{for(let i=0;i<4000;i++)hGet('q')['Frage '+i]=Date.now();return JSON.stringify(hPack()).length<40000}),'Verlauf passt in eine Nachricht');
 console.log('Fehler im Browser: '+(errs.join('\n')||'keine'));if(errs.length)fails++;
 console.log(fails?'FEHLGESCHLAGEN':'alles ok');await b.close();await down();web.close();fs.rmSync(DIR,{recursive:true});process.exit(fails?1:0);
})().catch(e=>{console.log('Abbruch',e.message,errs);try{R.kill()}catch(_){}process.exit(1)});
