const {chromium}=require('playwright');const fs=require('fs');
const URL='http://127.0.0.1:8765/index.html';
const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
let fails=0;const errs=[];
const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:390,height:800}});
 await ctx.addInitScript(MOCK);
 async function mk(label,hash){
  const p=await ctx.newPage();p.label=label;await p.addInitScript(pre=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.getItem=function(k){return g.call(this,pre+k)};Storage.prototype.setItem=function(k,v){return s.call(this,pre+k,v)};Storage.prototype.removeItem=function(k){return r.call(this,pre+k)}},label+':');
  p.on('pageerror',e=>errs.push(label+' pageerror: '+e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(label+' console: '+m.text())});
  await p.goto(URL+(hash||''));await p.waitForSelector('#app .screen');
  await p.evaluate(l=>{window.Peer=window.__MockPeer;NET.cid='cid-'+l},label);return p;
 }
 const H=await mk('Host');
 await H.evaluate(()=>onlineMenu());await H.fill('#myn','Hosti');await H.evaluate(()=>netHostStart());
 await H.waitForFunction(()=>NET.on&&NET.host&&NET.code);
 const code=await H.evaluate(()=>NET.code);console.log('Lobby',code);
 const cl={};
 for(const n of ['Anna']){
  const p=await mk(n,'#'+code);await p.fill('#myn',n);await p.evaluate(c=>netJoinStart(c),code);cl[n]=p;
 }
 await H.waitForFunction(()=>NET.m.length===2&&NET.m.every((m,i)=>i===0||m.conn&&m.conn.open));
 await sleep(400);

 console.log('== Bilder ==');
 const sw=fs.readFileSync(__dirname+'/../sw.js','utf8'),have=fs.readdirSync(__dirname+'/../css/bild');
 const ids=await H.evaluate(()=>Object.keys(GAMES).concat(['dice','boxs','ticket','phone','hero'],...Object.values(ARBILD).map(b=>b.v?[b.img+'-hell',b.img+'-dunkel']:[b.img])));
 ok(ids.every(i=>have.includes(i+'.webp')),'Jedes Spiel und jede Auflösung hat ihr Bild');
 ok(have.filter(f=>f!=='krimi').every(f=>sw.includes("'css/bild/"+f+"'")),'Alle Bilder sind für offline eingetragen');
 ok(await H.evaluate(()=>Object.keys(ARBILD).every(t=>[].concat(Q,...Object.values(QX)).some(q=>q[0].replace(' ungefähr?','?')===t))),'Bild-Auflösungen gehören zu vorhandenen Fragen');

 console.log('== Zahlenfeld ==');
 ok(await H.evaluate(()=>{const t=k=>k.split(' ').reduce((v,x)=>npType(v,x),'');return t('1 2 0 0')==='1.200'&&t('1 2 0 0 0 0 0')==='1.200.000'&&t('1 2 0 0 del')==='120'&&t(', 5')==='0,5'&&t('3 , , 1')==='3,1'&&t('2 7 3 neg')==='-273'&&t('5 del del')===''&&arParse('1.200.000')===1200000&&arParse('-273,15')===-273.15}),'Tausenderpunkte, Komma, Löschen, Minus');

 console.log('== Maßstab ==');
 ok(await H.evaluate(()=>{for(let n=0;n<3000;n++){const jahr=n%3===0,a=jahr?1000+Math.floor(Math.random()*1000):n%50===1?-273.15:Math.pow(10,Math.random()*9-1),gs=Array.from({length:1+n%10},()=>Math.random()<.1?null:jahr?Math.floor(Math.random()*2300):a*Math.pow(10,Math.random()*4-2)*(Math.random()<.05?-1:1));
   const q=['x',a,jahr?'Jahr':''],s=arScale(q,gs);if(!(s.to>s.from)||a<s.from||a>s.to)return false;
   S.P=gs.map((_,i)=>'P'+i);const h=arScene(q,gs,gs.map(()=>false),gs.map(()=>false)).html;if(/NaN|Infinity|undefined/.test(h))return false}S.P=null;return true}),'3000 Zufallsrunden: Antwort liegt immer im Bild, keine kaputten Werte');

 ok(await H.evaluate(()=>{const all=[].concat(Q,...Object.values(QX)),d=document.createElement('div');S.P=['A','B'];const bad=all.filter(q=>{if(!arBild(q)&&szOf(q))return false;const a=q[1],gs=[a*3,a*.5];d.innerHTML=arScene(q,gs,[false,false],[false,false]).html;const f=arForm(q),im=d.querySelector('.arimg');
   return !!arBild(q)!==!!im||!arBild(q)&&!!f!==!!d.querySelector('.arcol.on.'+(f||'x'))||[...d.querySelectorAll('[style*=height]')].some(e=>parseFloat(e.style.height)<0||parseFloat(e.style.height)>AR_H)});S.P=null;return bad.length===0}),'Jede feste Frage bekommt Bild, Szene, Thermometer, Glas oder Säule in passender Größe');
 console.log('== Auflösung im Raum ==');
 const A=cl.Anna,DOM='Wie viele Stufen hat der Südturm des Kölner Doms?';
 await H.evaluate(t=>{const o=buildDeck;buildDeck=n=>{const q=Q.find(q=>q[0]===t);return [q,q,q]};OPT.arsch.rounds=5;home();pickGame('arsch');startSession('arsch');buildDeck=o},DOM);await sleep(500);
 for(const k of ['5','0','0'])await A.click('[data-np="'+k+'"]');
 ok(await A.evaluate(()=>document.querySelector('[data-f="g"]').value==='500'),'Anna tippt 500 auf dem Zahlenfeld');
 await A.click('[data-sub="g"]');
 for(const k of ['1','2','0','0'])await H.click('#hw [data-np="'+k+'"]');
 await H.click('#hw [data-sub="g"]');await sleep(700);
 ok(await H.evaluate(()=>G.g.join()==='1200,500'),'Beide Schätzungen kommen richtig an');
 const see=p=>p.evaluate(()=>{const c=document.getElementById('cu');return c&&{n:c.textContent,t:document.getElementById('arsc').innerText,img:!!document.querySelector('.arimg')}});
 let a=await see(A);ok(a&&a.img&&a.n!=='533'&&/1\.200/.test(a.t)&&/500/.test(a.t),'Anna sieht Dom und beide Schätzungen, die Lösung noch nicht');
 await sleep(5200);a=await see(A);const h=await see(H);
 ok(a.n==='533'&&h.n==='533','Am Ende steht bei beiden 533');
 await H.evaluate(()=>arReplay());await sleep(500);ok((await see(A)).n!=='533','„Nochmal abspielen“ startet auch bei Anna neu');
 await sleep(4800);ok((await see(A)).n==='533','... und endet wieder bei 533');
 ok(await A.evaluate(()=>!!document.querySelector('.ard.b .p-cheer')&&!!document.querySelector('.ard.w .p-oh')),'Karten bei Anna: Beste jubelt, Arschkarte mit „Oh nein“');
 await H.evaluate(()=>{setC('fx',false);G.g=[1200,500];G.pts=[0,0];arResult()});await sleep(300);
 ok((await see(H)).n==='533'&&await H.evaluate(()=>!document.querySelector('.arre')),'Effekte aus: Lösung steht sofort da');
 await H.evaluate(()=>{G.g=[500,500];G.pts=[0,0];arResult()});await sleep(300);
 ok(await H.evaluate(()=>!!document.querySelector('.ard.b')&&!document.querySelector('.ardf')),'Gleichstand: Karte ohne einzelne Figur');

 {const p=await b.newPage({viewport:{width:1280,height:830}});p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForSelector('#app .screen');
  const r=await p.evaluate(()=>{S.names=['xHyperSUSHI','Leni'];C.fx=false;const o=buildDeck;buildDeck=()=>[1,2,3].map(()=>['Wie weit ist Testdorf?',149.6,'Mio. km']);home();pickGame('arsch');startSession('arsch');buildDeck=o;G.g=[100,90];G.t=[];arResult();
   const q=s=>document.querySelector(s).getBoundingClientRect(),n=q('.arg .arn'),l=q('.arg path'),c=q('.arcol'),k=[...document.querySelectorAll('.two button')].find(x=>x.textContent==='Nächste Frage');
   return {an:l.left-n.right,en:c.left-l.right,e:document.querySelector('.arg').textContent.includes('Mio. km'),sch:getComputedStyle(k).boxShadow,h:q('#arsc').height}});
  ok(r.an>0&&r.an<20&&Math.abs(r.en)<6&&r.e,'Linie reicht vom Namen bis zum Balken, Einheit steht dabei ('+[r.an,r.en].map(Math.round)+')');
  ok(!/-14px/.test(r.sch)&&r.h>440,'Kein Verlauf über den Karten, großes Fenster zeigt es größer ('+Math.round(r.h)+')')}
 console.log('Fehler im Browser:',errs.length?errs:'keine');if(errs.length)fails++;
 console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.log('Abbruch',e.message);process.exit(1)});
