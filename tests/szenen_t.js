// Bildszenen der Auflösung (js/03-szenen.js): Zuordnung, Mengen, Malen in mehreren Breiten, Raum
const {chromium}=require('playwright');const fs=require('fs');
const URL='http://127.0.0.1:8765/index.html',MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
let fails=0;const errs=[],ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++},sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']}),ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.addInitScript(MOCK);
 const mk=async(label,hash)=>{const p=await ctx.newPage();await p.addInitScript(pre=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.getItem=function(k){return g.call(this,pre+k)};Storage.prototype.setItem=function(k,v){return s.call(this,pre+k,v)};Storage.prototype.removeItem=function(k){return r.call(this,pre+k)}},label+':');
  p.on('pageerror',e=>errs.push(label+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(label+': '+m.text())});
  await p.goto(URL+(hash||''));await p.waitForSelector('#app .screen');await p.evaluate(l=>{window.Peer=window.__MockPeer;NET.cid='cid-'+l},label);return p};
 const H=await mk('Host');
 console.log('== Zuordnung ==');
 const r=await H.evaluate(()=>{
  const all=[].concat(Q,...Object.values(QX)),key=q=>q[0].replace(' ungefähr?','?').replace(' ungefähr ',' '),o={n:all.length};
  o.fremd=Object.keys(ARSZ).filter(t=>!all.some(q=>key(q)===t));o.fremdZ=ARZ.filter(z=>!all.some(q=>key(q).startsWith(z[0]))).map(z=>z[0]);
  o.zahl=all.filter(q=>{const s=szOf(q);if(!s)return false;if(s.t==='land')return s.w.length!==q[1]||new Set(s.w).size!==q[1]||s.w.some(k=>!kdat(s.d||'land').some(c=>c.k===k));if(s.t==='zahl')return [[320,234],[390,242],[620,234]].some(([w,h])=>{const L=SZL[s.k](q[1],w,h,s);return L.length!==q[1]||L.some(l=>!isFinite(l[0]+l[1]+l[2])||l[2]<=0)});return false}).map(q=>q[0]);
  o.un=kdat('land').filter(c=>!UNKEIN.includes(c.k)).length;o.szene=all.filter(q=>szOf(q)||arBild(q)||arForm(q)).length;
  o.eigen=szOf(Object.assign(['Wie viele Länder grenzen an China?',14,''],{own:'x'}));return o});
 ok(!r.fremd.length&&!r.fremdZ.length,'Jede Szene gehört zu einer vorhandenen Frage '+r.fremd.concat(r.fremdZ));
 ok(!r.zahl.length,'Karten und Abzählbilder zeigen genau so viele Teile wie die Antwort '+r.zahl);
 ok(r.un===193,'Weltkarte: 193 UN-Mitglieder ('+r.un+')');ok(r.eigen===null,'Eigene Fragen bekommen keine fremde Szene');console.log('  Fragen mit eigenem Bild:',r.szene,'von',r.n);
 const w=await H.evaluate(()=>{const all=[].concat(Q,...Object.values(QX)),F={g:1,kg:1000},bad=[];let wa=0,re=0;
  for(const q of all){const s=szOf(q);if(!s)continue;if(s.t==='waage'){wa++;if(Math.abs(s.g-q[1]*F[q[2]])>1e-6||!OBJ[s.o]||!OBJ[s.v[0]])bad.push(q[0])}
   if(s.t==='kcal'&&!OBJ[s.o])bad.push(q[0]);if(s.t==='mass'&&!SZM[s.o])bad.push(q[0]);if(s.t==='rennen'&&(!OBJ[s.o]||s.l.some(z=>!OBJ[z[0]])))bad.push(q[0])}
  const L=all.slice();for(let i=0;i<40;i++)for(const g of GEN)L.push(g());
  for(const q of L){const s=szOf(q);if(s&&s.t==='rechen'){re++;const z=s.l[s.l.length-1][0];if(typeof z!=='number'||Math.abs(z-q[1])>Math.max(1,q[1]*.005))bad.push(q[0]+' '+z)}if(s&&s.t==='kalender'&&Math.round((s.p[1]-s.p[0])/864e5)!==q[1])bad.push(q[0])}
  // Lage des Waagebalkens: links tief am Anfang, waagerecht am Ende
  const cv=document.createElement('canvas');cv.width=390;cv.height=242;const x=cv.getContext('2d',{willReadFrequently:true}),f=SZ.waage({s:szOf(all.find(q=>q[0].includes('Gehirn')&&q[2]==='g')),a:1400,f:0,to:2000,g:[]},390,242);
  const y=(k,n)=>{x.clearRect(0,0,390,242);f(x,k,n);const d=c=>{const p=x.getImageData(c,0,1,120).data;for(let i=0;i<120;i++)if(p[i*4+3]>200&&p[i*4]>190)return i;return -1};return d(90)-d(300)};
  return {bad,wa,re,lage:[y(0,0),y(.2,0),y(1,1)]}});
 ok(!w.bad.length&&w.wa>10&&w.re>20,'Waage, Rechenwege und Kalender passen zur Antwort '+w.bad);
 ok(w.lage[1]>8&&Math.abs(w.lage[0])<3&&Math.abs(w.lage[2])<3,'Die Waage kippt und pendelt sich ein ('+w.lage+')');
 console.log('== Malen ==');
 const m=await H.evaluate(()=>{const all=[].concat(Q,...Object.values(QX)),bad=[];for(const g of GEN)for(let i=0;i<8;i++)all.push(g());let n=0;
  const cv=document.createElement('canvas'),x=cv.getContext('2d',{willReadFrequently:true});S.P=['Anna','<b>Bö</b>','C'];
  for(const [i,q] of all.entries()){const s=arBild(q)?null:szOf(q);if(!s)continue;n++;const a=q[1],W=[320,390,620][i%3],gs=[a*.5,q[2]==='Jahr'?a+30:a*2.2,null],h=arScene(q,gs,[true,false,false],[false,true,false]);
   const d=document.createElement('div');d.innerHTML=h.html;if(/NaN|undefined|Infinity/.test(h.html)||d.querySelector('.trk b b')||h.html.length>9000)bad.push('HTML '+q[0]);
   try{const D=JSON.parse(d.querySelector('canvas.szc').dataset.sz),f=SZ[D.s.t](D,W,242);cv.width=W;cv.height=242;for(const [k,z] of [[0,0],[.5,0],[1,1]]){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,242);f(x,k,z);if(x.getTransform().a!==1)bad.push('Zustand '+q[0])}const p=x.getImageData(0,0,W,242).data;let c=0;for(let j=0;j<p.length;j+=4)if(Math.max(p[j],p[j+1])>190)c++;if(c<60)bad.push('leer '+q[0])}catch(e){bad.push(q[0]+': '+e.message)}}
  S.P=null;return {n,bad}});
 ok(!m.bad.length,m.n+' Szenen malen Anfang, Mitte und Ende ohne Fehler '+m.bad.slice(0,6).join(' | '));
 console.log('== Im Raum ==');
 await H.evaluate(()=>onlineMenu());await H.fill('#myn','Hosti');await H.evaluate(()=>netHostStart());await H.waitForFunction(()=>NET.on&&NET.host&&NET.code);
 const code=await H.evaluate(()=>NET.code),A=await mk('Anna','#'+code);await A.fill('#myn','Anna');await A.evaluate(c=>netJoinStart(c),code);
 await H.waitForFunction(()=>NET.m.length===2&&NET.m[1].conn&&NET.m[1].conn.open);await sleep(300);
 await H.evaluate(()=>{const o=buildDeck,q=Q.find(q=>/grenzen an China/.test(q[0]));buildDeck=()=>[q,q];home();pickGame('arsch');startSession('arsch');buildDeck=o;
  window.__mut=0;new MutationObserver(l=>l.forEach(m=>{if(m.target.nodeType===1&&m.target.matches('canvas.szc')&&m.attributeName!=='data-n')window.__mut++})).observe(app,{subtree:true,attributes:true})});await sleep(300);
 await A.click('[data-np="6"]');await A.click('[data-sub="g"]');await H.click('#hw [data-np="9"]');await H.click('#hw [data-sub="g"]');
 await A.waitForSelector('canvas.szc');const gold=p=>p.evaluate(()=>{const c=document.querySelector('canvas.szc'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=16)if(d[i]===240&&d[i+1]===182&&d[i+2]===63)n++;return n});
 await sleep(900);const g0=await gold(A);await sleep(6600);const g1=await gold(A),g2=await gold(H);
 ok(g0===0&&g1>1500&&g2>1500,`Karte leuchtet auf beiden Geräten erst mit der Lösung auf (${g0} → ${g1}/${g2})`);
 ok(await A.evaluate(()=>document.getElementById('cu').textContent==='14')&&await A.evaluate(()=>/Anna/.test(document.querySelector('.trk').innerText)&&/Hosti/.test(document.querySelector('.trk').innerText)),'Mitspieler sieht Antwort und beide Schätzungen');
 ok(await H.evaluate(()=>window.__mut<=2),'Malen verschickt nichts über die Spiegelung');   // cv.width/height einmalig
 ok(await H.evaluate(()=>!document.querySelector('.res')&&document.querySelectorAll('.ard').length===2),'Zu zweit steht das Ergebnis nur einmal da');
 await H.evaluate(()=>arReplay());await sleep(700);ok(await gold(A)===0,'„Nochmal abspielen“ startet die Karte auch beim Mitspieler neu');
 await H.setViewportSize({width:760,height:1000});await sleep(300);ok(await H.evaluate(()=>{const c=document.querySelector('canvas.szc');return Math.abs(c.width/c.clientWidth-Math.min(2,devicePixelRatio))<.05}),'Nach dem Drehen passt das Bild zur neuen Breite');
 await H.evaluate(()=>{setC('fx',false);G.g=[9,6];G.pts=[0,0];arResult()});await sleep(500);ok(await gold(H)>1500,'Effekte aus: fertige Karte steht sofort da');
 console.log('Fehler im Browser:',errs.length?errs:'keine');if(errs.length)fails++;
 console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.log('Abbruch',e.message,errs);process.exit(1)});
