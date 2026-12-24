/* Verwaltung (server/verwaltung.js + .html) und Zählung (js/66-zaehlen.js) mit echten Diensten. Tailscale spielt hier ein kleiner Vermittler, der wie
   das Original mitgeschickte Namen entfernt, den echten einsetzt und bei Unix-Sockets den Host durch „localhost“ ersetzt.
   Braucht das Paket „ws“: NODE_PATH=<ordner>/node_modules node tests/verwaltung_t.js   (SHOT=<ordner> legt Bilder ab) */
const {chromium,devices}=require('playwright');const http=require('http'),net=require('net'),fs=require('fs'),os=require('os'),path=require('path');
const {spawn,spawnSync}=require('child_process');let WebSocket;try{WebSocket=require('ws')}catch(e){console.log('ÜBERSPRUNGEN: Paket „ws“ fehlt');process.exit(0)}
const ROOT=path.join(__dirname,'..'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'verw-')),SHOT=process.env.SHOT;
const RP=18295,KP=18296,WP=18297,TP=18298,KA=dir+'/k.sock',VS=dir+'/v.sock',HOST='party.localhost:'+WP,VH='server.localhost:'+TP,ICH='ich@example.com';
let fails=0;const errs=[],ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++},sleep=ms=>new Promise(r=>setTimeout(r,ms));
const P={};process.on('exit',()=>{for(const k in P)try{P[k].kill()}catch(e){}});
const up=async(n,env)=>{const p=P[n]=spawn('node',[ROOT+'/server/'+n+'.js'],{env:{...process.env,...env},stdio:['ignore','pipe','inherit']});await new Promise(r=>p.stdout.once('data',r));await sleep(150)};
const down=n=>new Promise(r=>{P[n].once('exit',r);P[n].kill()});
fs.mkdirSync(dir+'/relay');fs.mkdirSync(dir+'/konten');
const relayUp=()=>up('relay',{RELAY_LISTEN:''+RP,STATE_DIRECTORY:dir+'/relay'}),kontenUp=()=>up('konten',{KONTEN_LISTEN:''+KP,KONTEN_ADMIN:KA,STATE_DIRECTORY:dir+'/konten'});
const verwUp=wer=>up('verwaltung',{VERWALTUNG_LISTEN:VS,VERWALTUNG_WER:wer,KONTEN_ADMIN:KA,RELAY_LISTEN:''+RP,RELAY_DATEN:dir+'/relay'});
const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const web=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'Content-Type':T[path.extname(f)]||'text/plain'});r.end(b)})});
web.on('upgrade',(q,s,h)=>{const u=net.connect(RP,'127.0.0.1',()=>{u.write(`GET ${q.url} HTTP/1.1\r\n`+Object.entries(q.headers).map(([k,v])=>k+': '+v).join('\r\n')+'\r\n\r\n');u.write(h);u.pipe(s);s.pipe(u)});u.on('error',()=>s.destroy());s.on('error',()=>u.destroy())});
let WER=ICH;
const ts=http.createServer((q,r)=>{const h={...q.headers,host:'localhost','x-forwarded-host':q.headers.host};for(const k in h)if(/^tailscale-/.test(k))delete h[k];if(WER==='funnel')h['tailscale-funnel-request']='?1';else if(WER)h['tailscale-user-login']=WER;
  const u=http.request({socketPath:VS,path:q.url,method:q.method,headers:h},s=>{r.writeHead(s.statusCode,s.headers);s.pipe(r)});u.on('error',()=>{r.writeHead(502);r.end()});q.pipe(u)});
const req=(p,o={})=>new Promise(r=>{const q=http.request({host:'127.0.0.1',port:o.port||TP,path:p,method:o.b!==undefined?'POST':'GET',headers:{Host:VH,...(o.b!==undefined?{'Content-Type':'application/json',Origin:'http://'+VH}:{}),...o.h}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>{let j=null;try{j=JSON.parse(b)}catch(e){}r({s:s.statusCode,b,j,h:s.headers})})});q.on('error',()=>r({s:0,b:''}));q.end(o.b!==undefined?JSON.stringify(o.b):undefined)});
const ws=(m,ip)=>new Promise(res=>{const w=new WebSocket('ws://127.0.0.1:'+RP+'/ws',{headers:{Host:HOST,Origin:'http://'+HOST,'X-Forwarded-For':ip||'1.1.1.1'}});w.on('open',()=>w.send('{"k":"hello"}'));w.on('message',b=>{const d=JSON.parse(b);if(d.k==='open')w.send(JSON.stringify(m));else{res(d);w.close()}});w.on('error',()=>res(null));setTimeout(()=>res(null),2000)});
const kreq=(w,b,c)=>req('/konto/'+w,{port:KP,b,h:{Host:HOST,Origin:'http://'+HOST,'X-Frei':'1',...(c?{Cookie:c}:{})}});
const anlegen=async(n,data,d)=>{const r=await kreq('neu',{n,pw:'geheim1234',d:d||'iPhone'}),c=r.h['set-cookie'][0].split(';')[0];if(data)await kreq('speichern',{rev:0,op:'A'.repeat(22),data},c);return c};
const heute=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'}),vor=n=>new Date(Date.parse(heute+'T12:00:00Z')-n*864e5).toISOString().slice(0,10);
const Z=()=>JSON.parse(fs.readFileSync(dir+'/relay/zahlen.json','utf8')).d,tun=(b,h)=>req('/tun',{b,h});
(async()=>{
 await new Promise(r=>web.listen(WP,'127.0.0.1',r));await new Promise(r=>ts.listen(TP,'127.0.0.1',r));
 await relayUp();await kontenUp();await verwUp(ICH);
 console.log('== Zugang ==');
 ok((fs.statSync(VS).mode&0o777)===0o600,'Socket nur für den Dienst (und root) offen');
 ok((await req('/')).s===200&&(await req('/daten')).s===200,'Besitzer kommt hinein');
 for(const w of ['','fremd@example.com','funnel']){WER=w;ok((await req('/',{h:{'Tailscale-User-Login':ICH}})).s===403&&(await req('/daten')).s===403&&(await tun({was:'sperren',id:'0'.repeat(32)})).s===403,'Kein Zugriff: '+(w||'ohne Namen'))}
 WER=ICH;ok((await tun({was:'sperren',id:'0'.repeat(32)},{Origin:'https://boese.example'})).s===403&&(await tun({},{'Content-Type':'text/plain'})).s===403&&(await req('/tun')).s===403,'Fremde Seiten können nichts auslösen');
 for(const p of ['/css/bild/../../server/konten.js','/server/konten.js','/css/fonts/..%2f..%2fCLAUDE.md','/CLAUDE.md'])ok((await req(p)).s===404,'Nicht abrufbar: '+p);
 await down('verwaltung');await verwUp('');WER='';ok((await req('/daten')).s===403,'Ohne eingetragenen Besitzer bleibt alles zu');WER=ICH;await down('verwaltung');await verwUp(ICH);
 let r=await req('/daten');ok(r.j.konten.length===0&&r.j.meld.length===0&&!Object.keys(r.j.tage).length&&Object.keys(r.j.spiele).length===20&&r.j.spiele.arsch==='Arschkarte','Leerer Stand, Spielnamen kommen aus dem Spiel');

 console.log('== Zählung ==');
 ok((await ws({k:'cnt',l:[{e:'r',d:heute},{e:'s',g:'arsch',n:4,o:1,d:heute},{e:'f',g:'arsch',n:4,o:1,d:heute}]})).ok,'Angenommen');
 for(const x of [{e:'s',g:'__proto__',n:2,d:heute},{e:'s',g:'constructor',n:99,d:heute},{e:'s',g:'arsch',n:-1,d:heute},{e:'s',g:'arsch',n:2,d:vor(40)},{e:'s',g:'arsch',n:2,d:'__proto__'},null,5,{e:'x',d:heute}])await ws({k:'cnt',l:[x]});
 ok(JSON.stringify(Z())===JSON.stringify({[heute]:{r:1,g:{arsch:{s:1,f:1,p:4,o:1}}}}),'Unsinn zählt nicht, gespeichert sind nur Summen');
 ok(!(await ws({k:'cnt',l:'x'})).ok&&!(await ws({k:'cnt',l:Array(21).fill({e:'r',d:heute})})).ok,'Falsche Form abgelehnt');
 for(let i=0;i<25;i++)await ws({k:'cnt',l:Array(20).fill({e:'s',g:'ttt',n:2,o:0,d:heute})},'9.9.9.9');ok(Z()[heute].g.ttt.s===400,'Höchstens 400 pro Stunde und Anschluss');
 await down('relay');await relayUp();ok(Z()[heute].g.ttt.s===400&&(await ws({k:'cnt',l:[{e:'r',d:heute}]})).ok&&Z()[heute].r===2,'Übersteht einen Neustart');
 await down('relay');fs.rmSync(dir+'/relay/zahlen.json');await relayUp();
 const b=await chromium.launch({args:['--no-sandbox']});
 const mk=async(l,u,o)=>{const c=await b.newContext({...devices['iPhone 13'],...o});const p=await c.newPage();p.on('pageerror',e=>errs.push(l+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/\/konto\//.test(m.location().url)&&!/WebSocket/.test(m.text()))errs.push(l+': '+m.text())});await p.goto(u);return p};
 const H=await mk('Spiel','http://'+HOST+'/index.html');await H.waitForSelector('.start');
 await H.evaluate(()=>{S.names=['Anna','Ben','Cem'];startSession('hilo');finish();finish()});await H.waitForFunction(()=>!zGet().length);
 ok(JSON.stringify(Z()[heute])===JSON.stringify({r:0,g:{hilo:{s:1,f:1,p:3,o:0}}}),'Ein Gerät: Start und Ende einmal gezählt');
 ok(!/Anna|Ben/.test(fs.readFileSync(dir+'/relay/zahlen.json','utf8')),'Keine Namen gespeichert');
 await down('relay');await H.evaluate(()=>{startSession('kings');kiEnd()});await sleep(800);ok(await H.evaluate(()=>zGet().length===2),'Ohne Verbindung wartet die Zählung');
 await relayUp();await H.evaluate(()=>zSend());ok(Z()[heute].g.kings.s===1&&Z()[heute].g.kings.f===1,'… und kommt später an');
 await H.evaluate(()=>{setMyName('Anna');netHostStart('Anna')});await H.waitForFunction(()=>NET.host&&NET.code);await sleep(500);
 const G=await mk('Gast','http://'+HOST+'/index.html#'+await H.evaluate(()=>NET.code));await G.waitForSelector('#myn');await G.fill('#myn','Ben');await G.click('button:has-text("Mitspielen")');await H.waitForFunction(()=>NET.m.length===2&&isOpen(NET.m[1]));
 await H.evaluate(()=>startSession('arsch'));await sleep(1200);ok(Z()[heute].r===1&&JSON.stringify(Z()[heute].g.arsch)==='{"s":1,"f":0,"p":2,"o":1}','Raum: zählt nur beim Gastgeber');
 r=await req('/daten');ok(r.j.jetzt.raum===1&&r.j.jetzt.gast===1,'Zeigt den offenen Raum');await G.context().close();await H.context().close();

 console.log('== Accounts ==');
 const st=(o)=>({st:Object.fromEntries(Object.entries(o).map(([k,[n,w]])=>[k,{n,w,p:0,s:{},m:{},t:1}])),own:[{q:'Geheime Frage?',a:'42'}],av:{f:1}});
 const cz=await anlegen('Zoé',st({arsch:[12,5],hilo:[7,2],spy:[3,1],bluff:[1,0]}));await kreq('rein',{n:'Zoé',pw:'geheim1234',d:'Mac'});
 await anlegen('Ben',st({bomb:[4,4]}),'Android');await anlegen('Lena');for(const n of ['Oma','Klara','Malik','Yuki','Opa Hans'])await anlegen(n,st({most:[3,1]}));
 const krumm=await anlegen('Krumm',{st:{arsch:{n:'<img src=x>',w:{}},'<b>':{n:3},hilo:null}});
 r=await req('/daten');const zo=r.j.konten.find(a=>a.n==='Zoé');ok(r.j.konten.length===9&&zo.ses.length===2&&zo.g[0].join()==='arsch,12,5'&&zo.pw===true,'Alle Accounts mit Spielen und Geräten');
 ok(!/Geheime Frage|geheim1234|"av"|"h":/.test(r.b)&&!r.b.includes(cz.slice(7))&&r.j.konten.find(a=>a.n==='Krumm').g.length===0,'Keine Fragen, Figuren, Passwörter oder Sitzungen; Unsinn fällt heraus');
 ok((await req('/daten',{port:KP})).s===404&&!(await tun({was:'daten',id:zo.id})).j.ok&&!(await tun({was:'sperren',id:'0'.repeat(32)})).j.ok&&!(await tun(null)).j.ok,'Unbekanntes wird abgelehnt');

 console.log('== Seite ==');
 for(let i=0;i<3;i++)await ws({k:'rep',g:'arsch',q:'Wie hoch ist <b>der Turm</b>?',a:'324 Meter',r:0,x:i?'':'330 Meter <i>seit 2022</i>'});await ws({k:'rep',g:'bluff',q:'Was bedeutet das Wort „Mumpitz“?',a:'Unsinn',r:1,x:''});
 {const d=Z(),sp=['arsch','hilo','bluff','bomb','spy','slf','most','taboo','c4','memo','wave'];let s=7;const z=n=>(s=(s*1103515245+12345)%2147483648)%n;
  await down('relay');for(let i=0;i<330;i++){const t=d[vor(i)]={r:0,g:{}},we=[5,6,0].includes(new Date(vor(i)).getUTCDay());if(z(10)<(we?8:3)){t.r=1+z(we?3:1);sp.forEach((g,k)=>{const n=z(Math.max(1,we?7-(k>>1):3));if(n)t.g[g]={s:n,f:n-(z(4)===0?1:0),p:n*(3+z(4)),o:n}})}}
  fs.writeFileSync(dir+'/relay/zahlen.json',JSON.stringify({v:1,d}));await relayUp()}
 const U='http://'+VH+'/',V=await mk('Verwaltung',U);await V.waitForSelector('.feld');const shot=async(p,n,f)=>{if(SHOT){await sleep(300);await p.screenshot({path:SHOT+'/'+n+'.png',fullPage:!!f})}};
 const text=()=>V.innerText('body');ok(/Beliebteste Spiele/.test(await text())&&(await V.$$('.sp')).length===30,'Zahlen für 30 Tage');await shot(V,'zahlen',true);
 const summe=n=>{let s=0;const d=Z();for(let i=0;i<n;i++)for(const g of Object.values((d[vor(i)]||{g:{}}).g))s+=g.s;return s};
 for(const n of [30,7]){await V.click(`[data-zeit="${n}"]`);ok(await V.innerText('.zahl')===summe(n).toLocaleString('de-DE')&&(await V.$$('.sp')).length===n,n+' Tage: Summe stimmt')}
 await V.locator('.sp:has(i)').last().click();ok(/Am meisten/.test(await V.innerText('#tip')),'Tippen auf einen Tag zeigt Einzelheiten');
 await V.click('[data-zeit="365"]');ok((await V.$$('.sp')).length===12&&(await V.$$eval('.sp',l=>l.reduce((a,e)=>a+ +e.getAttribute('aria-label').replace(/.*: |\.| Spiele?/g,''),0)))===+(await V.innerText('.zahl')).replace('.',''),'12 Monate: Säulen und Summe passen zusammen');
 await V.click('[data-seite="konten"]');ok((await V.$$('.zeile')).length===9,'Accountliste');await shot(V,'accounts');
 await V.fill('#such','zo');ok((await V.$$('.zeile')).length===1,'Suche');await V.click('.zeile');ok(/23 Spiele, 8 Siege/.test(await V.innerText('dialog'))&&/Arschkarte \(12\)/.test(await V.innerText('dialog')),'Einzelheiten');await shot(V,'account');
 await V.click('[data-frage="passwort"]');await shot(V,'passwort-frage');await V.click('[data-zurueck]');ok((await kreq('daten',{},cz)).s===200,'Abbrechen ändert nichts');
 await V.click('[data-frage="passwort"]');await V.click('[data-ja]');await V.waitForSelector('.pw');const pw=await V.innerText('.pw');await shot(V,'passwort');
 ok((await kreq('daten',{},cz)).s===401&&(await kreq('rein',{n:'Zoé',pw})).j.ok,'Neues Passwort gilt, alte Anmeldungen sind weg');await V.click('[data-zu]');await sleep(100);ok(!(await V.content()).includes(pw),'Passwort bleibt nicht auf der Seite');
 await V.click('.zeile');await V.click('[data-frage="sperren"]');await V.click('[data-ja]');await V.waitForSelector('[data-frage="entsperren"]');ok((await kreq('rein',{n:'Zoé',pw})).j.err==='gesperrt','Sperren');
 await V.click('[data-frage="entsperren"]');await V.click('[data-ja]');await V.waitForSelector('[data-frage="sperren"]');ok((await kreq('rein',{n:'Zoé',pw})).j.ok,'Entsperren');
 await V.click('[data-frage="loeschen"]');await shot(V,'loeschen');await V.click('[data-ja]');await V.waitForFunction(()=>!document.getElementById('dlg').open);ok((await kreq('rein',{n:'Zoé',pw})).j.err==='falsch'&&(await req('/daten')).j.konten.length===8,'Löschen');
 await V.click('[data-seite="meld"]');ok(/<b>der Turm<\/b>/.test(await text())&&/3-mal/.test(await text()),'Meldungen, fremder Text bleibt Text');await shot(V,'meldungen',true);
 await V.locator('.meld:has-text("Turm") button').click();await V.waitForFunction(()=>document.querySelectorAll('.meld').length===1);ok(JSON.parse(fs.readFileSync(dir+'/relay/meldungen.json')).length===1,'Erledigt entfernt die Meldung');
 ok((await req('/intern/erledigt?id=x',{port:RP,b:{},h:{'X-Schluessel':'0'.repeat(32)}})).s===403,'Abhaken braucht den Schlüssel');
 for(const [w,h] of [[320,568],[375,667],[390,844],[768,1024],[1280,800]]){await V.setViewportSize({width:w,height:h});for(const s of ['zahlen','konten','meld']){await V.click(`[data-seite="${s}"]`);const o=await V.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)ok(false,`${s} zu breit bei ${w}: ${o}`)}}ok(true,'Breiten von 320 bis 1280 geprüft');
 const M=await mk('Mac',U,{viewport:{width:1280,height:900},isMobile:false,hasTouch:false,deviceScaleFactor:2});await M.waitForSelector('.feld');await M.hover('.sp:nth-child(24)');await shot(M,'zahlen-mac');
 await down('konten');await down('relay');await V.click('#neu');await V.waitForFunction(()=>/antwortet nicht/.test(document.getElementById('jetzt').textContent));await V.click('[data-seite="konten"]');ok(/nicht erreichbar/.test(await text()),'Dienste aus: verständliche Hinweise statt leerer Seite');

 console.log('== setup.sh ==');
 ok(spawnSync('bash',['-n',ROOT+'/server/setup.sh']).status===0,'setup.sh ist fehlerfrei geschrieben');
 {const sh=fs.readFileSync(ROOT+'/server/setup.sh','utf8'),bin=dir+'/bin',log=dir+'/ts.json';fs.mkdirSync(bin);
  // Nachgebautes tailscale und curl: prüft Anmeldenamen, Freigabe und dass Port 443 unberührt bleibt
  const st={Self:{UserID:7,DNSName:'server.netz.ts.net.'},User:{7:{LoginName:ICH}}};fs.writeFileSync(dir+'/st.json',JSON.stringify(st));
  fs.writeFileSync(bin+'/tailscale',`#!/bin/bash\ncase "$*" in "status --json") cat ${dir}/st.json;; "serve status --json") cat ${log};; version) echo 1.96.0;; "serve --bg --https=8443 unix:/run/partybox-verwaltung/seite.sock") [ -z "$ALT" ] || { echo "invalid target"; exit 1; }; node -e 'const f="${log}",j=JSON.parse(fs.readFileSync(f));j.TCP["8443"]={HTTPS:true};j.Web["server.netz.ts.net:8443"]={Handlers:{"/":{Proxy:"unix:/run/partybox-verwaltung/seite.sock"}}};fs.writeFileSync(f,JSON.stringify(j))';; *) exit 9;; esac\n`,{mode:0o755});
  fs.writeFileSync(bin+'/curl','#!/bin/bash\necho ok\n',{mode:0o755});
  const teil=(sh.match(/^WEM=""[\s\S]*?^fi$/m)||[''])[0]+'\n'+(sh.match(/^rest\(\)[\s\S]*?^verwaltung \|\|.*$/m)||[''])[0],lauf=(j,env)=>{fs.writeFileSync(log,JSON.stringify(j));const p=spawnSync('bash',['-c','set -euo pipefail\n'+teil+'\necho "WEM=$WEM"'],{env:{...process.env,...env,PATH:bin+':'+process.env.PATH},encoding:'utf8'});return p.stdout+p.stderr};
  const dash={TCP:{443:{HTTPS:true}},Web:{'server.netz.ts.net:443':{Handlers:{'/':{Proxy:'http://127.0.0.1:8080'}}}}};
  let o=lauf(dash);const n=JSON.parse(fs.readFileSync(log));ok(/https:\/\/server\.netz\.ts\.net:8443/.test(o)&&o.includes('WEM='+ICH)&&!/ACHTUNG/.test(o)&&JSON.stringify(n.Web['server.netz.ts.net:443'])===JSON.stringify(dash.Web['server.netz.ts.net:443']),'Freigabe auf 8443, Dashboard auf 443 unverändert');
  ok(/:8443/.test(lauf(n))&&!/belegt/.test(lauf(n)),'Zweiter Lauf klappt genauso');
  ok(/schon belegt/.test(lauf({TCP:{8443:{HTTPS:true}},Web:{'server.netz.ts.net:8443':{Handlers:{'/':{Proxy:'http://127.0.0.1:9'}}}}})),'Fremder Eintrag auf 8443 bleibt stehen');
  ok(/1\.94/.test(lauf(dash,{ALT:'1'})),'Altes Tailscale: verständlicher Hinweis');
  fs.writeFileSync(dir+'/st.json',JSON.stringify({Self:{UserID:7,Tags:['tag:x'],DNSName:'x.'},User:{7:{LoginName:'tagged-devices'}}}));ok(/nicht freigegeben/.test(lauf(dash)),'Server ohne Besitzer: keine Freigabe');}
 console.log('Fehler im Browser: '+(errs.join('\n')||'keine'));if(errs.length)fails++;
 console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();web.close();ts.close();fs.rmSync(dir,{recursive:true,force:true});process.exit(fails?1:0);
})().catch(e=>{console.log('Abbruch',e.message,errs);process.exit(1)});
