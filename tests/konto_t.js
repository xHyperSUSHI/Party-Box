/* Accounts (server/konten.js, js/65-konto.js, server/gesperrt.html) mit echtem Caddy, echten Diensten und virtuellem Passkey-Gerät.
   Braucht caddy und das Paket „ws“: CADDY=<pfad>/caddy NODE_PATH=<ordner>/node_modules node tests/konto_t.js   (SHOT=<ordner> legt Bilder ab) */
const {chromium,devices}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const {spawn,spawnSync}=require('child_process');
const CADDY=process.env.CADDY||'caddy';
let da=spawnSync(CADDY,['version']).status===0;try{require.resolve('ws')}catch(e){da=false}
if(!da){console.log('ÜBERSPRUNGEN: caddy oder Paket „ws“ fehlt');process.exit(0)}
const ROOT=path.join(__dirname,'..'),RP=18193,WP=18194,KP=18195,AP=18196,HOST='party.localhost:'+WP,U='http://'+HOST,CODE='TESTCQDE',NEU='NEUERCQD',SHOT=process.env.SHOT;
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'konto-')),DATA=dir+'/daten',cf=dir+'/Caddyfile';fs.mkdirSync(DATA);
const conf=code=>fs.writeFileSync(cf,'{\n\tadmin off\n\tauto_https off\n\tpersist_config off\n}\n'+fs.readFileSync(ROOT+'/server/Caddyfile','utf8').replace(/^\{[\s\S]*?^\}\n/m,'')
  .replace('__DOMAIN__ {','http://party.localhost:'+WP+' {').replace('bind __IP__','bind 127.0.0.1').replace(/__CODE__/g,code).replace(/\/srv\/partybox\/app/g,ROOT).replace('unix//run/partybox/relay.sock','127.0.0.1:'+RP).replace(/unix\/\/run\/partybox-konten\/konten\.sock/g,'127.0.0.1:'+KP));
let W,R,Q;
process.on('exit',()=>{for(const p of [W,R,Q])try{p.kill()}catch(_){}});for(const x of ['SIGTERM','SIGINT'])process.on(x,()=>process.exit(1));
const req=(p,o={})=>new Promise(r=>{const q=http.request({host:'127.0.0.1',port:o.port||WP,path:p,method:o.m||(o.b!==undefined?'POST':'GET'),headers:{Host:HOST,...(o.b!==undefined?{'Content-Type':'application/json',Origin:U}:{}),...(o.c?{Cookie:o.c}:{}),...o.h}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>{let j=null;try{j=JSON.parse(b)}catch(e){}r({s:s.statusCode,b,j,h:s.headers,ck:((s.headers['set-cookie']||[]).find(x=>/^pb_kto=/.test(x))||'').split(';')[0]})})});q.on('error',()=>r({s:0,b:'',h:{}}));q.end(o.b!==undefined?(typeof o.b==='string'?o.b:JSON.stringify(o.b)):undefined)});
const webUp=async c=>{conf(c);W=spawn(CADDY,['run','--adapter','caddyfile','--config',cf],{stdio:'ignore',env:{...process.env,HOME:dir}});for(let i=0;i<50;i++){await sleep(100);if((await req('/')).s)return}throw Error('Caddy startet nicht')};
const webDown=()=>new Promise(r=>{W.once('exit',r);W.kill()});
const kUp=async()=>{Q=spawn('node',[ROOT+'/server/konten.js'],{env:{...process.env,KONTEN_LISTEN:''+KP,KONTEN_ADMIN:''+AP,STATE_DIRECTORY:DATA},stdio:['ignore','pipe','inherit']});await new Promise(r=>Q.stdout.once('data',r));await sleep(150)};
const kDown=()=>new Promise(r=>{Q.once('exit',r);Q.kill()});
const F='pb_fam='+CODE,k=(w,b,c,h)=>req('/konto/'+w,{b:b||{},c,h});
(async()=>{
 R=spawn('node',[ROOT+'/server/relay.js'],{env:{...process.env,RELAY_LISTEN:''+RP},stdio:'ignore'});await kUp();await webUp(CODE);
 console.log('== Dienst: Einladung und Anmelden ==');
 let r=await k('status');ok(r.s===200&&!r.j.neu&&!r.j.in,'Ohne Einladung: Dienst erreichbar, Anlegen nicht');
 ok((await k('neu',{n:'Eve',pw:'geheim1234'})).j.err==='einladung'&&(await k('neu',{n:'Eve',pw:'geheim1234'},null,{'X-Frei':'1'})).j.err==='einladung'&&(await k('start',{art:'neu',n:'Eve'})).j.err==='einladung','Ohne Einladung kein Account, auch nicht mit gefälschter Kopfzeile');
 ok((await k('status',{},F)).j.neu,'Mit Einladung darf angelegt werden');
 for(const n of ['','  ','<b>x</b>','Spieler 3','x'.repeat(17),5,null,'a\u202eb'])ok((await k('neu',{n,pw:'geheim1234'},F)).j.err==='name','Name abgelehnt: '+JSON.stringify(n));
 ok((await k('neu',{n:'Eve',pw:'kurz'},F)).j.err==='pwkurz','Kurzes Passwort abgelehnt');
 r=await k('neu',{n:'Zoé',pw:'geheim1234',d:'iPhone'},F);const c1=r.ck;ok(r.j.ok&&/HttpOnly; Secure; SameSite=Lax/.test(r.h['set-cookie'].join()),'Account mit Passwort angelegt, Cookie abgesichert');
 ok((await k('neu',{n:'zoé',pw:'geheim1234'},F)).j.err==='vergeben','Gleicher Name (andere Schreibweise) ist vergeben');
 const two=await Promise.all([1,2].map(()=>k('neu',{n:'Doppel',pw:'geheim1234'},F)));ok(two.filter(x=>x.j.ok).length===1,'Zwei gleichzeitig mit gleichem Namen: nur einer gewinnt');
 r=await k('rein',{n:' ZOÉ ',pw:'geheim1234',d:'Mac'});const c2=r.ck;ok(r.j.ok&&c2&&c2!==c1,'Anmelden ohne Einladung klappt');
 ok((await k('rein',{n:'Zoé',pw:'falsch1234'})).j.err==='falsch'&&(await k('rein',{n:'Niemand',pw:'falsch1234'})).j.err==='falsch','Falsches Passwort und unbekannter Name: gleiche Meldung');
 ok((await req('/konto/daten',{b:{},c:c1,h:{Origin:'http://boese.example'}})).s===403&&(await req('/konto/daten',{b:'{}',c:c1,h:{'Content-Type':'text/plain'}})).s===405&&(await req('/konto/daten',{c:c1})).s===405,'Fremde Seiten können nichts auslösen');
 ok((await k('daten',{},'pb_kto='+'A'.repeat(43))).s===401&&(await k('constructor',{},c1)).s===404,'Erfundene Sitzung und unbekannte Aufgabe abgelehnt');
 const f=()=>fs.readdirSync(DATA+'/k').map(x=>fs.readFileSync(DATA+'/k/'+x,'utf8')).join();
 ok(!f().includes('geheim1234')&&!f().includes(c1.slice(7))&&(fs.statSync(DATA+'/k').mode&0o77)===0,'Auf der Platte stehen weder Passwort noch Sitzung, Ordner nur für den Dienst');
 console.log('== Dienst: Speichern ==');
 r=await k('daten',{},c1);ok(r.j.rev===0&&r.j.data===null&&r.j.ses.length===2&&!r.b.includes(c2.slice(7)),'Neuer Account ist leer, beide Geräte sichtbar');
 const op='A'.repeat(22);ok((await k('speichern',{rev:0,op,data:{x:1}},c1)).j.rev===1&&(await k('speichern',{rev:0,op:'B'.repeat(22),data:{x:2}},c2)).j.err==='veraltet','Zweites Gerät mit altem Stand überschreibt nichts');
 ok((await k('speichern',{rev:1,op,data:{x:'y'.repeat(210000)}},c1)).s===413&&(await k('speichern',{rev:1,op,data:[]},c1)).s===400,'Zu groß oder Unsinn abgelehnt');
 await kDown();await kUp();r=await k('daten',{},c2);ok(r.j&&r.j.data.x===1&&r.j.ops[0]===op,'Nach Neustart ist alles noch da');
 console.log('== Zugang über den Account ==');
 ok((await req('/',{c:c1})).s===200&&/pb_fam=TESTCQDE/.test((await req('/',{c:c1})).h['set-cookie'].join()),'Angemeldet ohne Einladungslink: Spiel lädt, Gäste-Code ist da');
 ok((await req('/js/01-core.js',{c:c1})).s===200&&(await req('/CLAUDE.md',{c:c1})).s===404&&(await req('/server/konten.js',{c:c1})).s===404,'Dateien laden, Interna nicht');
 r=await req('/',{c:'pb_kto='+'A'.repeat(43)});ok(r.s===403&&/Privates Spiel/.test(r.b),'Erfundenes Account-Cookie: Sperrseite');
 r=await req('/f/ALTERCDE',{c:c1});ok(r.s===302&&r.h.location==='/','Alter Einladungslink führt Angemeldete ins Spiel');
 console.log('== Verwaltung ==');
 const adm=(p,m)=>req(p,{port:AP,m:m||'POST'});r=await adm('/passwort?name='+encodeURIComponent('zoé'));const np=(/: (\w{10})\s*$/.exec(r.b)||[])[1];
 ok(np&&(await k('daten',{},c1)).s===401&&(await k('rein',{n:'Zoé',pw:'geheim1234'})).j.err==='falsch'&&(await k('rein',{n:'Zoé',pw:np})).j.ok,'Passwort zurücksetzen: altes weg, alle Geräte abgemeldet, neues gilt');
 ok((await adm('/passwort?name=Wer')).s===404&&(await k('passwort?name=Zoe',{})).s===401,'Verwaltung ist von außen nicht erreichbar');
 let n429=0;for(let i=0;i<14;i++)if((await k('rein',{n:'Doppel',pw:'raten12345'})).s===429)n429++;ok(n429===4,'Passwort raten wird nach 10 Versuchen gebremst');
 // Caddy setzt X-Forwarded-For selbst; hier direkt am Dienst, um andere Anschlüsse zu spielen
 const von=(ip,n,pw)=>req('/konto/rein',{port:KP,b:{n,pw},h:{'X-Forwarded-For':ip}});
 ok((await von('9.9.9.9','Doppel','geheim1234')).j.ok,'Wer rät, sperrt die Person selbst nicht aus');
 let g=0;for(let i=0;i<70;i++)if((await von('8.8.8.'+(i>>3),'Doppel','raten12345')).s===429)g++;ok(g>=9,'Raten von vielen Anschlüssen wird insgesamt gebremst');
 console.log('== Accounts verwalten ==');
 const sock=dir+'/v.sock',px=require('net').createServer(c=>{const z=require('net').connect(AP,'127.0.0.1');c.on('error',()=>{});z.on('error',()=>{});c.pipe(z).pipe(c)}).listen(sock);
 const konto=(a,ein)=>new Promise(r=>{const p=spawn('bash',[ROOT+'/server/konto.sh',...a],{env:{...process.env,KONTEN_ADMIN:sock}});let o='';p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('close',c=>r({c,o}));p.stdin.end(ein||'')});
 const wurzel=process.getuid()===0;if(!wurzel)console.log('  (konto.sh braucht root, übersprungen)');else{
 r=await k('neu',{n:'Frau Üb',pw:'geheim1234'},F);let cu=r.ck;let t=await konto(['liste']);ok(t.c===0&&/Zoé {2}angelegt \d\d\.\d\d\.\d{4}/.test(t.o)&&/Frau Üb/.test(t.o)&&/3 Accounts/.test(t.o),'Liste zeigt alle Accounts');
 t=await konto(['sperren','frau üb']);ok(/gesperrt/.test(t.o)&&(await k('daten',{},cu)).s===401&&(await k('rein',{n:'Frau Üb',pw:'geheim1234'})).j.err==='gesperrt'&&(await req('/',{c:cu})).s===403&&/GESPERRT/.test((await konto(['liste'])).o),'Sperren: überall abgemeldet, kein Anmelden, kein Spiel über den Account');
 await kDown();await kUp();ok((await k('rein',{n:'Frau Üb',pw:'geheim1234'})).j.err==='gesperrt','Sperre übersteht einen Neustart');
 await konto(['entsperren','Frau Üb']);r=await k('rein',{n:'Frau Üb',pw:'geheim1234'});cu=r.ck;ok(r.j.ok,'Entsperren');
 r=await k('rein',{n:'Frau Üb',pw:'geheim1234'});const c3=r.ck;await k('passwort',{pw:'ganzneu1234'},cu);ok((await k('daten',{},cu)).j.ok&&(await k('daten',{},c3)).s===401,'Passwort geändert: andere Geräte sind abgemeldet, dieses nicht');
 t=await konto(['loeschen','Frau Üb'],'nein\n');ok(t.c===1&&(await k('daten',{},cu)).j.ok,'Löschen ohne Bestätigung passiert nicht');
 t=await konto(['loeschen','Frau Üb'],'Frau Üb\n');ok(/gelöscht/.test(t.o)&&(await k('daten',{},cu)).s===401&&!f().includes('Frau'),'Löschen entfernt den Account');
 ok(/gibt es nicht/.test((await konto(['sperren','Wer'])).o)&&(await konto([])).c===1&&(await konto(['sperren','Zoé','x'])).c===1,'Falsche Eingaben werden erklärt')}
 px.close();
 console.log('== Volle Platte ==');
 const voll=dir+'/voll';fs.mkdirSync(voll);if(spawnSync('mount',['-t','tmpfs','-o','size=64k','tmpfs',voll]).status!==0)console.log('  (kleine Platte lässt sich hier nicht anlegen, übersprungen)');
 else{const VP=18197,v=()=>new Promise(r=>{const p=spawn('node',[ROOT+'/server/konten.js'],{env:{...process.env,KONTEN_LISTEN:''+VP,KONTEN_ADMIN:'',STATE_DIRECTORY:voll},stdio:['ignore','pipe','ignore']});p.stdout.once('data',()=>setTimeout(()=>r(p),150))}),vk=(w,b,c)=>req('/konto/'+w,{port:VP,b,c,h:{'X-Frei':'1'}});
  let p=await v();try{const c=(await vk('neu',{n:'Eng',pw:'geheim1234'})).ck;await vk('speichern',{rev:0,op:'A'.repeat(22),data:{x:'a'.repeat(34000)}},c);const s=await vk('speichern',{rev:1,op:'B'.repeat(22),data:{x:'b'.repeat(34000)}},c);
   ok(s.s===500&&(await vk('daten',{},c)).j.data.x[0]==='a','Platte voll: Speichern meldet den Fehler, der alte Stand gilt weiter');p.kill();await sleep(200);p=await v();const d=await vk('daten',{},c);ok(d.j&&d.j.rev===1&&d.j.data.x.length===34000&&!fs.readdirSync(voll+'/k').some(x=>/neu$/.test(x)),'Nach Neustart ist der Account vollständig da');
  }finally{p.kill();await sleep(100);spawnSync('umount',[voll])}}

 console.log('== Sicherung ==');
 const S=dir+'/sicherung',sich=()=>spawnSync('bash',[ROOT+'/server/sicherung.sh'],{env:{...process.env,KONTEN_DIR:DATA,STATE_DIRECTORY:S},encoding:'utf8'});fs.mkdirSync(S);
 fs.writeFileSync(S+'/konten-2020-01-01.tar.gz','x');fs.utimesSync(S+'/konten-2020-01-01.tar.gz',1,1);const vor=f();let z=sich();const T=fs.readdirSync(S);
 ok(z.status===0&&T.length===1&&(fs.statSync(S+'/'+T[0]).mode&0o77)===0,'Sicherung geschrieben, alte aufgeräumt, nur für root lesbar');
 await kDown();fs.rmSync(DATA+'/k',{recursive:true});spawnSync('tar',['-xzf',S+'/'+T[0],'-C',DATA]);ok(f()===vor,'Zurückspielen stellt alles wieder her');await kUp();ok((await k('rein',{n:'Zoé',pw:np})).j.ok,'Anmelden klappt nach dem Zurückspielen');

 console.log('== Im Spiel: anlegen mit Passkey ==');
 const b=await chromium.launch({args:['--no-sandbox']});
 const mk=async(l,p,o)=>{const c=await b.newContext({...devices['iPhone 13'],...o});const s=await c.newPage();s.on('pageerror',e=>errs.push(l+': '+e.message));s.on('console',m=>{if(m.type()==='error'&&!/40[0-9]|429|502|WebSocket|ERR_/.test(m.text()))errs.push(l+': '+m.text())});
  const cdp=await c.newCDPSession(s);await cdp.send('WebAuthn.enable');s.auth=(await cdp.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}})).authenticatorId;s.cdp=cdp;await s.goto(U+p);return s};
 const shot=async(p,n)=>{if(SHOT){await sleep(700);await p.screenshot({path:SHOT+'/'+n+'.png'})}};
 const text=p=>p.innerText('body'),wait=(p,f,a)=>p.waitForFunction(f,a,{timeout:10000}).then(()=>true,()=>false),fertig=p=>wait(p,()=>K&&!KBUSY&&K.base&&!K.pend);
 const A=await mk('iPhone','/f/'+CODE);ok(await wait(A,()=>/Account/.test(document.getElementById('kbtn').textContent)),'Startseite zeigt „Account“');await shot(A,'start');
 await A.evaluate(()=>{profSet({n:'Ben',av:{...charRand(),h:3}});setMyName('Ben');for(let i=0;i<4;i++)statRecord('Ben','arsch',{w:i<2,p:10,x:{s:{near:1}}});statRecord('Ben','react',{w:1,p:1,x:{m:{ms:300}}});statRecord('Oma','arsch',{w:1,p:5});ownSet([{q:'Wie alt ist Oma?',a:'80 Jahre',w:''},{q:'Wo ist der Hund?',a:'Garten',w:'Oma'}]);mark('q','frage eins');C.theme='ozean';saveCfg();startScreen()});
 await A.click('.kacc');await A.waitForSelector('#kn');ok(/5 Spiele, 3 Siege/.test(await text(A))&&/2 Stück/.test(await text(A)),'Zeigt, was vom Handy mitkommt');await shot(A,'anlegen');
 await A.fill('#kn','Doppel');await A.click('.kto>button:not(.sec)');ok(await wait(A,()=>/gibt es schon/.test(document.getElementById('kmsg').textContent)),'Vergebener Name: verständliche Meldung');
 await A.fill('#kn','Ben');await A.click('.kto>button:not(.sec)');ok(await A.waitForSelector('.kdone',{timeout:10000}).then(()=>true,()=>false),'Mit Passkey angelegt');await sleep(900);await shot(A,'fertig');
 await A.fill('#kp','bens-passwort');await A.click('.card button');ok(await wait(A,()=>KD&&KD.pw&&KD.pk.length===1),'Passwort für fremde Geräte gespeichert');
 await A.click('.kto>button');await A.waitForSelector('.start');ok(/Ben/.test(await A.innerText('.kacc')),'Startseite zeigt den Account');await shot(A,'start-ben');

 console.log('== Zweites Gerät ohne Einladung ==');
 const M=await mk('Mac','/',{viewport:{width:1280,height:800},isMobile:false,hasTouch:false,userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'});
 ok(/Privates Spiel/.test(await text(M)),'Sperrseite');await shot(M,'sperre-mac');await M.click('#an');
 await M.fill('#n','Ben');await M.fill('#p','falschfalsch');await M.click('#g button');ok(await wait(M,()=>/stimmt nicht/.test(document.getElementById('m2').textContent)),'Falsches Passwort: Meldung');
 await M.fill('#p','bens-passwort');await M.click('#g button');await M.waitForSelector('.start');ok(await fertig(M),'Mit Passwort angemeldet, Spiel öffnet');
 const st=p=>p.evaluate(()=>({n:profGet().n,av:profGet().av,own:ownGet(),a:(stGet()['n:ben']||{g:{}}).g,oma:!!stGet()['n:oma'],th:C.theme,kn:known('q','frage eins')}));
 let sa=await st(A),sm=await st(M);ok(sm.n==='Ben'&&JSON.stringify(sm.av)===JSON.stringify(sa.av)&&sm.a.arsch.n===4&&sm.a.arsch.w===2&&sm.a.react.m.ms===300&&sm.own.length===2&&sm.th==='ozean'&&sm.kn,'Figur, Statistik, Fragen, Farbwelt und Verlauf sind da');
 ok(!sm.oma&&sa.oma,'Omas Statistik bleibt auf dem ersten Handy');
 const X=await mk('Passkey','/');const creds=(await A.cdp.send('WebAuthn.getCredentials',{authenticatorId:A.auth})).credentials;await X.cdp.send('WebAuthn.addCredential',{authenticatorId:X.auth,credential:creds[0]});
 await shot(X,'sperre');await X.click('#an');await shot(X,'anmelden');await X.click('#pb');await X.waitForSelector('.start',{timeout:10000});ok(await fertig(X)&&(await st(X)).a.arsch.n===4,'Drittes Gerät: Anmelden mit Passkey, ohne einen Namen zu tippen');

 console.log('== Abgleich ==');
 const spiel=(p,ms)=>p.evaluate(ms=>{statRecord('Ben','arsch',{w:1,p:10,x:{s:{near:1}}});statRecord('Ben','react',{w:0,p:1,x:{m:{ms}}})},ms);
 await A.context().setOffline(true);await M.context().setOffline(true);await spiel(A,250);await spiel(M,280);await spiel(M,290);
 await A.evaluate(()=>{ownDel=0;ownSet(ownGet().filter(x=>x.a!=='Garten'));kSync()});await M.evaluate(()=>{ownSet([{q:'Neu vom Mac?',a:'ja',w:''}].concat(ownGet()));chSet;const p=profGet();p.av.h=5;profSet(p);return kSync()});
 ok(await A.evaluate(()=>KBUSY||true).then(()=>A.evaluate(()=>KERR)),'Ohne Netz: nichts geht verloren, wird nachgeholt');
 await A.context().setOffline(false);await M.context().setOffline(false);
 await A.evaluate(()=>kSync());await M.evaluate(()=>kSync());await A.evaluate(()=>kSync());sa=await st(A);sm=await st(M);
 ok(sa.a.arsch.n===7&&sm.a.arsch.n===7&&sa.a.arsch.w===5&&sa.a.arsch.p===70&&sa.a.arsch.s.near===7&&sa.a.react.m.ms===250,'Beide offline gespielt: Siege werden zusammengezählt, nichts doppelt ('+sa.a.arsch.n+'/'+sm.a.arsch.n+')');
 ok(sa.own.map(x=>x.a).join()==='ja,80 Jahre'&&JSON.stringify(sa.own)===JSON.stringify(sm.own),'Neue Frage kommt an, gelöschte bleibt gelöscht');ok(sa.av.h===5&&sm.av.h===5,'Geänderte Figur kommt an');
 // Antwort des Servers geht verloren, nachdem er gespeichert hat
 await spiel(A,400);await A.route('**/konto/speichern',async x=>{const h=await x.request().allHeaders();await req('/konto/speichern',{b:x.request().postData(),c:h.cookie});await x.abort()});await A.evaluate(()=>kSync());await A.unroute('**/konto/speichern');await spiel(A,400);await A.evaluate(()=>kSync());await M.evaluate(()=>kSync());
 ok((await st(A)).a.arsch.n===9&&(await st(M)).a.arsch.n===9,'Verlorene Antwort: trotzdem nichts doppelt');
 // Gleichzeitig
 await spiel(A,400);await spiel(M,400);await spiel(X,400);await Promise.all([A,M,X].map(p=>p.evaluate(()=>kSync())));await Promise.all([A,M,X].map(p=>p.evaluate(()=>kSync())));
 ok((await Promise.all([A,M,X].map(st))).every(s=>s.a.arsch.n===12),'Drei Geräte gleichzeitig: alle zeigen 12 Spiele');
 const rev=await A.evaluate(async()=>(await kPost('daten')).rev);await A.evaluate(()=>kSync());await A.evaluate(()=>kSync());ok(await A.evaluate(async()=>(await kPost('daten')).rev)===rev,'Ohne Änderung wird nichts neu gespeichert');
 await M.evaluate(()=>{clearHist();return kSync()});await A.evaluate(()=>kSync());ok(!(await st(A)).kn&&!(await st(M)).kn,'Verlauf zurücksetzen gilt überall');
 await A.evaluate(()=>{mark('q','spaeter')});await spiel(A,1);await A.reload();await fertig(A);ok((await st(A)).a.arsch.n===13,'Neu laden: nichts doppelt');

 // Sicherung zurückgespielt: Server steht wieder auf einem älteren Stand
 {const kf=fs.readdirSync(DATA+'/k').find(x=>fs.readFileSync(DATA+'/k/'+x,'utf8').includes('"n":"Ben"')),alt=fs.readFileSync(DATA+'/k/'+kf);
 await spiel(A,400);await A.evaluate(()=>kSync());await M.evaluate(()=>kSync());await spiel(M,400);await M.evaluate(()=>{ownSet([{q:'Nach der Sicherung?',a:'klar',w:''}].concat(ownGet()));return kSync()});
 await kDown();fs.writeFileSync(DATA+'/k/'+kf,alt);await kUp();for(const p of [A,M,X,A,M])await p.evaluate(()=>kSync());const z=await Promise.all([A,M,X].map(st));
 ok(z.every(s=>s.a.arsch.n===15&&s.own.some(q=>q.a==='klar')),'Ältere Sicherung zurückgespielt: nichts fehlt, nichts doppelt ('+z.map(s=>s.a.arsch.n)+')');
 await spiel(X,400);for(const p of [X,A,M])await p.evaluate(()=>kSync());ok((await Promise.all([A,M,X].map(st))).every(s=>s.a.arsch.n===16),'Danach zählt alles normal weiter');}
 console.log('== Name, Profil, Geräte ==');
 await A.evaluate(()=>{profOpen('konto')});await A.fill('#pfn','Doppel');await A.evaluate(()=>profSave());await A.waitForSelector('.khero');await wait(A,()=>!KBUSY&&profGet().n==='Ben');ok((await st(A)).n==='Ben','Umbenennen in einen vergebenen Namen: bleibt beim alten');
 await A.evaluate(()=>{profOpen('konto')});await A.fill('#pfn','Benni');await A.evaluate(()=>profSave());await wait(A,()=>K.n==='Benni'&&!KBUSY);await M.evaluate(()=>kSync());
 ok(await M.evaluate(()=>profGet().n==='Benni'&&stGet()['n:benni'].g.arsch.n===16&&!stGet()['n:ben']&&S.names[0]==='Benni'),'Neuer Name samt Statistik auf dem anderen Gerät');
 await A.evaluate(()=>kontoScreen());await fertig(A);await sleep(300);ok(/Dieses Gerät/.test(await text(A))&&/Mac/.test(await text(A))&&/29 Spiele, 15 Siege/.test(await text(A)),'Profil zeigt Statistik und Geräte');await shot(A,'profil');
 for(const [w,h] of [[320,568],[375,667],[390,664]]){await A.setViewportSize({width:w,height:h});for(const s of ['kontoScreen(true)','kZugang()',"kInfo('kontoScreen()')","kLogin('home()')","kNeu('home()')",'kFertig(false)','startScreen()','home()']){await A.evaluate(s);await sleep(60);const o=await A.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('.start')?document.documentElement.scrollHeight-innerHeight:0]);if(o[0]>0||o[1]>1)ok(false,`${s} passt nicht auf ${w}×${h}: `+o)}}
 ok(true,'Alle Account-Seiten in drei iPhone-Größen geprüft');await A.setViewportSize({width:390,height:664});
 for(const [s,n] of [['kZugang()','zugang'],["kInfo('kontoScreen()')",'daten'],['home()','uebersicht']]){await A.evaluate(s);await shot(A,n)}
 for(const [w,h] of [[320,568],[375,667],[390,664]]){const L=await mk('Sperre','/',{viewport:{width:w,height:h}});await L.waitForLoadState('networkidle');ok(await L.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth&&document.querySelector('.hero').naturalWidth>0),`Sperrseite passt ohne Scrollen auf ${w}×${h}`);await L.context().close()}
 await A.evaluate(()=>kontoScreen());await fertig(A);await sleep(300);await A.evaluate(()=>kWeg(KD.ses.find(s=>s.d==='Mac').i));await wait(A,()=>!KBUSY&&KD.ses.every(s=>s.d!=='Mac'));await M.evaluate(()=>kSync());ok(await M.evaluate(()=>K.out===true&&stGet()['n:benni'].g.arsch.n===16),'Mac aus der Ferne abgemeldet, sein Stand bleibt liegen');
 await M.evaluate(()=>{statRecord('Benni','arsch',{w:1,p:1});kLogin('startScreen()')});await M.fill('#kp','bens-passwort');await M.click('.card button');await M.waitForSelector('.start');await fertig(M);await A.evaluate(()=>kSync());ok(await M.evaluate(()=>stGet()['n:benni'].g.arsch.n)===17&&await A.evaluate(()=>stGet()['n:benni'].g.arsch.n)===17,'Wieder angemeldet: nur das neue Spiel kommt dazu');

 console.log('== Handy einer anderen Person ==');
 const O=await mk('Oma','/f/'+CODE);await O.evaluate(()=>{profSet({n:'Oma',av:{...charRand(),h:1}});setMyName('Oma');statRecord('Oma','arsch',{w:1,p:5});ownSet([{q:'Omas Geheimnis?',a:'Kuchen',w:''}]);S.names[0]='Oma';saveCfg();kLogin('startScreen()')});
 await O.fill('#kn','Benni');await O.fill('#kp','bens-passwort');await O.click('.card button');await O.waitForSelector('.start');await fertig(O);
 ok(await O.evaluate(()=>profGet().n==='Benni'&&!ownGet().some(x=>x.a==='Kuchen')&&S.names[0]==='Benni')&&await O.evaluate(async()=>!JSON.stringify((await kPost('daten')).data).includes('Kuchen')),'Omas Fragen landen nicht in Bens Account');
 await O.evaluate(()=>{kontoScreen()});await fertig(O);await sleep(300);await O.evaluate(()=>kRaus());await shot(O,'abmelden');await O.click('#kask button:last-child');await O.waitForSelector('.start');
 ok(await O.evaluate(()=>!K&&profGet().n==='Oma'&&profGet().av.h===1&&ownGet()[0].a==='Kuchen'&&!stGet()['n:benni']&&stGet()['n:oma'].g.arsch.n===1&&S.names[0]==='Oma'),'Nach dem Abmelden ist Omas Handy wieder wie vorher');

 console.log('== Raum und neuer Einladungscode ==');
 await webDown();await webUp(NEU);await M.goto(U+'/');ok(await M.waitForSelector('.start',{timeout:8000}).then(()=>true,()=>false)&&await M.evaluate(()=>famCode())===NEU,'Code gewechselt: Angemeldete kommen weiter rein und haben den neuen Code');
 await M.evaluate(()=>startRoom());await M.waitForFunction(()=>NET.host&&NET.code);const link=await M.evaluate(()=>roomLink());const G=await mk('Gast',link.slice(U.length));await G.fill('#myn','Gast');await G.click('button:has-text("Mitspielen")');
 ok(await M.waitForFunction(()=>NET.m.length===2&&isOpen(NET.m[1]),null,{timeout:15000}).then(()=>true,()=>false),'Gast kommt über den QR-Code in den Raum, ganz ohne Account');
 console.log('== Passwort-Ersatz mit Passkey ==');
 r=await adm('/passwort?name=Benni');ok(/Ein Passkey gilt weiter/.test(r.b),'Weist auf den Passkey hin, der weiter gilt');
 r=await adm('/passwort?name=Benni&passkeys=weg');const bp=(/: (\w{10})\s*$/.exec(r.b)||[])[1];ok(/entfernt/.test(r.b),'Auf Wunsch wird auch der Passkey entfernt');
 await X.goto(U+'/');await X.evaluate(()=>{});if(await X.$('#an')){await X.click('#an');await X.click('#pb');ok(await wait(X,()=>/keinen Account mehr/.test(document.getElementById('m2').textContent)),'Alter Passkey kommt nicht mehr rein')}else ok(await X.evaluate(async()=>{try{await kPost('rein',await kUse(await kPost('start',{art:'rein'})));return false}catch(e){return e.err==='unbekannt'}}),'Alter Passkey kommt nicht mehr rein');
 await A.goto(U+'/');if(await A.$('#an')){await A.click('#an');await A.fill('#n','Benni');await A.fill('#p',bp);await A.click('#g button')}else await A.evaluate(async pw=>{const r=await kPost('rein',{n:'Benni',pw});kAdopt(r,false);await kSync()},bp);await A.waitForSelector('.start');await fertig(A);
 console.log('== Löschen ==');
 await A.goto(U+'/');await A.waitForSelector('.start');await fertig(A);await A.evaluate(()=>{kontoScreen()});await fertig(A);await sleep(300);await A.evaluate(()=>kDel());await A.click('#kask button:last-child');await A.waitForSelector('.start');
 ok(await A.evaluate(()=>!K&&stGet()['n:benni'].g.arsch.n===17)&&!f().includes('Benni')&&(await k('rein',{n:'Benni',pw:'bens-passwort'})).j.err==='falsch','Account ist vom Server verschwunden, Spielstand bleibt auf dem Handy');
 await kDown();await A.evaluate(()=>{KST={on:false,neu:false}});await A.reload();await A.waitForSelector('.start');await sleep(500);ok(await A.evaluate(()=>!document.querySelector('.kacc')),'Ohne Account-Dienst: Spiel läuft, nichts von Accounts zu sehen');
 const V=await mk('Vorher','/');await sleep(400);ok(!await V.isVisible('#an')&&await V.isVisible('#c'),'Sperrseite ohne Account-Dienst: kein Anmelden, der Einladungscode geht');
 console.log('Fehler im Browser:',errs.length?errs:'keine');if(errs.length)fails++;
 console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();await webDown();R.kill();fs.rmSync(dir,{recursive:true,force:true});process.exit(fails?1:0);
})().catch(e=>{console.log('Abbruch',e.message);for(const p of [W,R,Q])try{p.kill()}catch(_){}process.exit(1)});
