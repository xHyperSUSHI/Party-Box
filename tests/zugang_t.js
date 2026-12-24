/* Familien-Link (server/Caddyfile, server/gesperrt.html) mit echtem Caddy und echtem Verbindungsdienst, jedes Gerät ein eigener Browser-Kontext.
   Braucht caddy und das Paket „ws“: CADDY=<pfad>/caddy NODE_PATH=<ordner>/node_modules node tests/zugang_t.js */
const {chromium,devices}=require('playwright');const fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const {spawn,spawnSync}=require('child_process');
const CADDY=process.env.CADDY||'caddy';
let da=spawnSync(CADDY,['version']).status===0;try{require.resolve('ws')}catch(e){da=false}
if(!da){console.log('ÜBERSPRUNGEN: caddy oder Paket „ws“ fehlt');process.exit(0)}
const ROOT=path.join(__dirname,'..'),RP=18093,WP=18094,HOST='party.localhost:'+WP,U='http://'+HOST,CODE='TESTCQDE',NEU='NEUERCQD';
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'zugang-')),cf=path.join(dir,'Caddyfile'),SHOT=process.env.SHOT;
/* Die echte Datei, nur Adresse, Pfad und Socket auf den Testrechner umgebogen */
const conf=code=>fs.writeFileSync(cf,'{\n\tadmin off\n\tauto_https off\n\tpersist_config off\n}\n'+fs.readFileSync(ROOT+'/server/Caddyfile','utf8').replace(/^\{[\s\S]*?^\}\n/m,'')
  .replace('__DOMAIN__ {','http://party.localhost:'+WP+' {').replace('bind __IP__','bind 127.0.0.1').replace(/__CODE__/g,code).replace(/\/srv\/partybox\/app/g,ROOT).replace('unix//run/partybox/relay.sock','127.0.0.1:'+RP).replace(/unix\/\/run\/partybox-konten\/konten\.sock/g,'127.0.0.1:1'));
let W,R;const webUp=async c=>{conf(c);W=spawn(CADDY,['run','--adapter','caddyfile','--config',cf],{stdio:'ignore',env:{...process.env,HOME:dir}});for(let i=0;i<50;i++){await sleep(100);if((await get('/'))[0])return}throw Error('Caddy startet nicht')};
const webDown=()=>new Promise(r=>{W.once('exit',r);W.kill()});
const get=(p,cookie,h)=>new Promise(r=>http.get({host:'127.0.0.1',port:WP,path:p,headers:{Host:HOST,...(cookie?{Cookie:cookie}:{}),...h}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>r([s.statusCode,b,s.headers]))}).on('upgrade',(s,k)=>{k.destroy();r([101,'',{}])}).on('error',()=>r([0,'',{}])));
const WS={Connection:'Upgrade',Upgrade:'websocket','Sec-WebSocket-Version':'13','Sec-WebSocket-Key':'dGhlIHNhbXBsZSBub25jZQ==',Origin:U};
(async()=>{
 R=spawn('node',[ROOT+'/server/relay.js'],{env:{...process.env,RELAY_LISTEN:String(RP)},stdio:'ignore'});await webUp(CODE);
 console.log('== Ohne Freischaltung ==');
 for(const p of ['/','/index.html','/js/01-core.js','/sw.js','/css/style.css','/server/setup.sh','/CLAUDE.md','/f/FALSCH22','/f/FALSCH22/app.webmanifest']){const r=await get(p);ok(r[0]===403&&/Privates Spiel/.test(r[1])&&!r[2]['set-cookie'],p+' ist gesperrt')}
 ok((await get('/ws',null,WS))[0]===403,'Verbindungsdienst ist gesperrt');
 for(const c of ['pb_fam=FALSCH22','pb_fam='+CODE+'X','x_pb_fam='+CODE,'pb_fam='])ok((await get('/',c))[0]===403,'Cookie „'+c+'“ reicht nicht');
 let r=await get('/');ok(/noindex/.test(r[2]['x-robots-tag'])&&!r[1].includes(CODE),'Suchmaschinen ausgesperrt, Code steht nirgends auf der Seite');
 ok((await get('/manifest.webmanifest'))[0]===200&&(await get('/icon-192.png'))[0]===200,'Name und Symbol bleiben abrufbar');
 console.log('== Mit Freischaltung ==');
 r=await get('/f/'+CODE);ok(r[0]===302&&r[2].location==='/'&&/Max-Age=34560000; Secure; SameSite=Lax/.test(r[2]['set-cookie']),'Familien-Link setzt das Cookie und führt zum Spiel');
 const ck='a=1; pb_fam='+CODE+'; b=2';r=await get('/',ck);ok(r[0]===200&&/APP_VERSION/.test(r[1])&&!!r[2]['set-cookie'],'Spiel lädt, Freischaltung wird verlängert');
 ok((await get('/ws',ck,WS))[0]===101,'Verbindungsdienst ist offen');
 ok((await get('/server/setup.sh',ck))[0]===404&&(await get('/CLAUDE.md',ck))[0]===404,'Interne Dateien bleiben verborgen');
 r=await get('/f/'+CODE+'/app.webmanifest');let man={};try{man=JSON.parse(r[1])}catch(e){}ok(man.start_url==='/f/'+CODE&&man.scope==='/'&&/manifest\+json/.test(r[2]['content-type']),'App auf dem Home-Bildschirm startet über den Familien-Link');

 const b=await chromium.launch({args:['--no-sandbox']});
 const mk=async(l,p)=>{const c=await b.newContext({...devices['iPhone 13']});const s=await c.newPage();s.on('pageerror',e=>errs.push(l+': '+e.message));s.on('console',m=>{if(m.type()==='error'&&!/\/konto\/|\/css\/figur\//.test(m.location().url)&&!/403|WebSocket|ERR_INTERNET/.test(m.text()))errs.push(l+': '+m.text())});await s.goto(U+p);return s};
 console.log('== Sperrseite ==');
 const X=await mk('Fremd','/');if(SHOT)await X.screenshot({path:SHOT+'/gesperrt.png'});
 const msg=()=>X.evaluate(()=>document.getElementById('m').textContent);
 await X.fill('#c','ABCDE');await X.click('#f button');ok(/Raum-Code/.test(await msg()),'Raum-Code eingetippt: verständlicher Hinweis');
 await X.fill('#c','falsch22');await X.click('#f button');await X.waitForURL('**/f/FALSCH22');ok(/stimmt nicht/.test(await msg()),'Falscher Code: Meldung');
 await X.fill('#c',CODE.toLowerCase());await X.click('#f button');await X.waitForSelector('.start');ok(new URL(X.url()).pathname==='/','Richtiger Code (klein getippt): Spiel öffnet');
 console.log('== Raum ==');
 const H=await mk('Host','/f/'+CODE);await H.waitForSelector('.start');
 await H.evaluate(()=>onlineMenu());await H.fill('#myn','Anna');await H.evaluate(()=>netHostStart());await H.waitForFunction(()=>NET.host&&NET.code&&document.querySelector('.lbcode'));
 const link=await H.evaluate(()=>roomLink()),rc=await H.evaluate(()=>NET.code);ok(link===U+'/f/'+CODE+'#'+rc,'QR-Code/Raum-Link enthält die Freischaltung');
 for(const [w,h] of [[375,667],[390,664]]){await H.setViewportSize({width:w,height:h});await H.evaluate(()=>lobbyScreen());await sleep(400);ok(await H.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),`Raum passt ohne Scrollen auf ${w}×${h}`)}
 if(SHOT)await H.screenshot({path:SHOT+'/raum.png'});
 const G=await mk('Gast',link.slice(U.length));await G.fill('#myn','Ben');await G.click('button:has-text("Mitspielen")');
 ok(await H.waitForFunction(()=>NET.m.length===2&&isOpen(NET.m[1]),null,{timeout:15000}).then(()=>true,()=>false),'Neuer Gast scannt den QR-Code und ist sofort im Raum');
 const D=await mk('Tipper','/#'+rc);await D.fill('#c',CODE);await D.click('#f button');await D.waitForSelector('#myn');ok(await D.evaluate(c=>location.hash==='#'+c,rc),'Raum-Code im Link übersteht das Freischalten');
 console.log('== Offline und neuer Code ==');
 await X.evaluate(()=>navigator.serviceWorker.ready);await X.reload();await X.waitForSelector('.start');
 ok(await X.evaluate(()=>!!navigator.serviceWorker.controller&&document.querySelector('link[rel=manifest]').getAttribute('href').startsWith('/f/')),'Service Worker aktiv, eigenes Manifest gesetzt');
 await X.goto(U+'/f/'+CODE+'#ABCDE');ok(await X.evaluate(()=>location.pathname+location.hash)==='/#ABCDE','Familien-Link klappt auch mit Service Worker');
 await X.context().setOffline(true);await X.goto(U+'/f/'+CODE);ok(await X.waitForFunction(()=>typeof GAMES==='object'&&location.pathname==='/'&&!!document.querySelector('.start'),null,{timeout:8000}).then(()=>true,()=>false),'Ohne Netz startet das Spiel trotzdem über den Familien-Link');
 await X.context().setOffline(false);
 await webDown();await webUp(NEU);
 await X.goto(U+'/');ok(/Privates Spiel/.test(await X.innerText('body')),'Nach neuem Code ist das alte Handy gesperrt');
 await X.goto(U+'/f/'+NEU);ok(await X.waitForSelector('.start',{timeout:8000}).then(()=>true,()=>false),'Neuer Link schaltet es wieder frei');
 console.log('Fehler im Browser:',errs.length?errs:'keine');if(errs.length)fails++;
 console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();await webDown();R.kill();process.exit(fails?1:0);
})().catch(e=>{console.log('Abbruch',e.message);try{W.kill();R.kill()}catch(_){}process.exit(1)});
