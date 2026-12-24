/* Verbindungsdienst (server/relay.js) mit echten WebSockets: kein Mock, jedes Gerät ein eigener Browser-Kontext.
   Braucht das Paket „ws“: NODE_PATH=<ordner>/node_modules node tests/relay_t.js */
const {chromium,devices}=require('playwright');const http=require('http'),net=require('net'),fs=require('fs'),path=require('path');
const {spawn}=require('child_process');let WebSocket;try{WebSocket=require('ws')}catch(e){console.log('ÜBERSPRUNGEN: Paket „ws“ fehlt (npm i ws, dann NODE_PATH setzen)');process.exit(0)}
const ROOT=path.join(__dirname,'..'),RP=18091,WP=18092,HOST='party.localhost:'+WP,URL='http://'+HOST+'/index.html';
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let R;const up=async()=>{R=spawn('node',[path.join(ROOT,'server/relay.js')],{env:{...process.env,RELAY_LISTEN:String(RP)},stdio:['ignore','pipe','inherit']});await new Promise(r=>R.stdout.once('data',r));await sleep(100)};
const down=()=>new Promise(r=>{R.once('exit',r);R.kill()});
const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png'};
const web=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'Content-Type':T[path.extname(f)]||'text/plain'});r.end(b)})});
web.on('upgrade',(q,s,h)=>{const u=net.connect(RP,'127.0.0.1',()=>{u.write(`GET ${q.url} HTTP/1.1\r\n`+Object.entries(q.headers).map(([k,v])=>k+': '+v).join('\r\n')+'\r\n\r\n');u.write(h);u.pipe(s);s.pipe(u)});u.on('error',()=>s.destroy());s.on('error',()=>u.destroy())});
/* rohe Verbindung für die Sicherheitsprüfungen */
const raw=(hello,origin)=>new Promise(res=>{const w=new WebSocket('ws://127.0.0.1:'+RP+'/ws',{headers:{Host:HOST,Origin:origin||'http://'+HOST}});w.got=[];w.st='';w.on('open',()=>hello&&w.send(JSON.stringify(hello)));w.on('message',b=>{w.got.push(JSON.parse(b));res(w)});w.on('error',()=>{w.st='err';res(w)});w.on('close',()=>{w.st='zu';res(w)});setTimeout(()=>res(w),1500)});
(async()=>{
 await up();await new Promise(r=>web.listen(WP,'127.0.0.1',r));
 console.log('== Schutz ==');
 const K1='a'.repeat(32),K2='b'.repeat(32),C1='1'.repeat(16);
 ok((await raw({k:'hello'},'https://fremd.example')).st!=='','Fremde Webseite wird abgewiesen');
 const h1=await raw({k:'hello',id:'pbox-AAAAA',key:K1});ok(h1.got[0].k==='open','Lobby angemeldet');
 ok((await raw({k:'hello',id:'pbox-AAAAA',key:K2})).got[0].type==='unavailable-id','Fremdes Gerät kann die Lobby nicht übernehmen');
 const g=await raw({k:'hello'}),x=await raw({k:'hello'});
 g.send(JSON.stringify({k:'req',to:'pbox-AAAAA',cid:C1}));await sleep(200);
 ok(h1.got.some(m=>m.k==='req'&&m.cid===C1),'Beitritt kommt beim Host an');
 const n0=h1.got.length;x.send(JSON.stringify({k:'data',cid:C1,d:'böse'}));x.send(JSON.stringify({k:'close',cid:C1}));await sleep(200);
 ok(h1.got.length===n0,'Fremde können nicht in eine Verbindung hineinfunken');
 x.send(JSON.stringify({k:'req',to:g.got[0].id,cid:'2'.repeat(16)}));await sleep(150);ok(x.got.at(-1).type==='peer-unavailable','Mitspieler sind nicht direkt anwählbar');
 h1.terminate();await sleep(200);ok(g.got.some(m=>m.k==='close'),'Mitspieler erfährt vom Abbruch');
 ok((await raw({k:'hello',id:'pbox-AAAAA',key:K2})).got[0].type==='unavailable-id','Code bleibt nach Abbruch reserviert');
 const h2=await raw({k:'hello',id:'pbox-AAAAA',key:K1});ok(h2.got[0].k==='open','Eigener Host kommt zurück');
 g.send('x'.repeat(70000));await sleep(200);ok(g.st!=='','Zu große Nachricht beendet die Verbindung');
 x.close();h2.close();

 console.log('== Spiel über den Dienst ==');
 const b=await chromium.launch({args:['--no-sandbox']});
 const mk=async(l,h)=>{const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();p.on('pageerror',e=>errs.push(l+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!m.location().url.includes('/konto/')&&!/WebSocket|favicon/.test(m.text()))errs.push(l+': '+m.text())});await p.goto(URL+(h||''));await p.waitForSelector('#app .screen');return p};
 const H=await mk('Host');ok(await H.evaluate(()=>RELAY),'Eigener Dienst wird benutzt');
 await H.evaluate(()=>onlineMenu());await H.fill('#myn','Anna');await H.evaluate(()=>netHostStart());
 await H.waitForFunction(()=>NET.on&&NET.host&&NET.code,null,{timeout:8000}).catch(async e=>{console.log(await H.evaluate(()=>document.body.innerText.slice(0,300)));throw e});const code=await H.evaluate(()=>NET.code);
 const G=[];for(const n of ['Ben','Cem']){const p=await mk(n,'#'+code);await p.fill('#myn',n);await p.click('button:has-text("Mitspielen")');G.push(p)}
 const all=()=>H.waitForFunction(()=>NET.m.length===3&&NET.m.slice(1).every(isOpen),null,{timeout:30000}).then(()=>true,()=>false);
 ok(await all(),'Zwei Handys treten per Link bei');
 await H.evaluate(()=>{OPT.arsch.rounds=5;OPT.arsch.timer=0;home();pickGame('arsch');startSession('arsch')});
 for(const p of G)await p.waitForSelector('[data-sub="g"]',{state:'attached',timeout:8000});
 ok(true,'Alle bekommen gleichzeitig ihre Frage');
 const shot=process.env.SHOT;if(shot)await G[0].screenshot({path:shot+'/spiel.png'});
 for(const p of G)await p.evaluate(()=>{document.querySelector('[data-p] [data-f="g"]').value='3500';document.querySelector('[data-p] [data-sub="g"]').click()});
 ok(await H.waitForFunction(()=>PAR&&PAR.st[1]===1&&PAR.st[2]===1,null,{timeout:5000}).then(()=>true,()=>false),'Antworten kommen beim Host an');

 console.log('== Dienst fällt kurz aus ==');
 await down();await sleep(3000);await up();
 ok(await all(),'Alle verbinden sich von selbst neu, die Runde bleibt');
 ok(await H.evaluate(()=>!!NET.inGame),'Spiel läuft weiter');
 ok(await H.evaluate(()=>PAR&&PAR.st[1]===1&&PAR.st[2]===1),'Abgegebene Antworten bleiben erhalten');

 console.log('== Host lädt die Seite neu ==');
 await H.evaluate(()=>{home()});await H.reload();
 await H.waitForFunction(c=>NET.on&&NET.host&&NET.code===c,code,{timeout:15000}).then(()=>ok(true,'Lobby lebt unter demselben Code weiter'),()=>ok(false,'Lobby lebt unter demselben Code weiter'));
 ok(await all(),'Mitspieler kommen von selbst zurück');
 if(shot){await H.evaluate(()=>lobbyScreen());await sleep(600);await H.screenshot({path:shot+'/lobby.png'})}

 console.log('== Rand ==');
 const W=await mk('Falsch','#ZZZZZ');await W.fill('#myn','Dora');await W.click('button:has-text("Mitspielen")');
 await W.waitForFunction(()=>/Stimmt der Code/.test(document.body.innerText),null,{timeout:8000}).then(()=>ok(true,'Falscher Code: sofort verständliche Meldung'),()=>ok(false,'Falscher Code: sofort verständliche Meldung'));
 await W.evaluate(()=>netDiag());await W.waitForFunction(()=>/Alles gut/.test(document.body.innerText),null,{timeout:8000}).then(()=>ok(true,'Verbindungstest meldet Erfolg'),()=>ok(false,'Verbindungstest meldet Erfolg'));
 await H.evaluate(()=>lobYes());
 await G[0].waitForFunction(()=>/Raum wurde geschlossen/.test(document.body.innerText),null,{timeout:8000}).then(()=>ok(true,'Raum schließen kommt an'),()=>ok(false,'Raum schließen kommt an'));
 console.log('Fehler im Browser: '+(errs.join('\n')||'keine'));if(errs.length)fails++;
 console.log(fails?'FEHLGESCHLAGEN':'alles ok');await b.close();await down();web.close();process.exit(fails?1:0);
})().catch(e=>{console.log('Abbruch',e.message,errs);try{R.kill()}catch(_){}process.exit(1)});
