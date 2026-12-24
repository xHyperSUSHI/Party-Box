// Familienmodus: Schalter, ausgeblendete Spiele und Inhalte (lokal und online), dazu Plausibilität der neuen Inhalte
const {chromium}=require('playwright');const fs=require('fs'),os=require('os');
const URL='http://127.0.0.1:8765/index.html',MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:390,height:664},deviceScaleFactor:2,isMobile:true,hasTouch:true});await ctx.addInitScript(MOCK);
 const mk=async(label,hash)=>{const p=await ctx.newPage();
  await p.addInitScript(pre=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.getItem=function(k){return g.call(this,pre+k)};Storage.prototype.setItem=function(k,v){return s.call(this,pre+k,v)};Storage.prototype.removeItem=function(k){return r.call(this,pre+k)}},label+':');
  p.on('pageerror',e=>errs.push(label+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(label+': '+m.text())});
  await p.goto(URL+(hash||''));await p.waitForSelector('#app .screen');return p};
 const txt=p=>p.evaluate(()=>app.innerText);
 const L=await mk('Lokal');

 console.log('== Inhalte ==');
 const r=await L.evaluate(()=>{
  const all=()=>({
   Arschkarte:famList([].concat(Q,...Object.values(QX)),q=>q[0]).map(q=>q.join(' ')),
   Bluff:famList([].concat(...Object.values(BPOOL)),q=>q[0]).map(q=>q.join(' ')+' '+qInfo(q)),
   Pantomime:[].concat(...Object.values(PW).map(l=>famList(l))),Tabu:[].concat(...Object.values(TBS).map(l=>famList(l,s=>s.split('|')[0]))),
   Spion:famList(LOCS,l=>l[0]).map(l=>l[0]),Bombe:famList(BC),'Wer am ehesten':[].concat(...Object.values(MQ).map(l=>famList(l))),
   Kategorien:famList(SLFA),'Wellenlänge':SP.map(s=>s.join(' ')),'Galgen':[].concat(...Object.values(HGW))});
  const raw={};const a0=all();for(const k in a0)raw[k]=a0[k].length;
  const keys=new Set([].concat(Q.map(q=>q[0]),...Object.values(QX).map(l=>l.map(q=>q[0])),...Object.values(BPOOL).map(l=>l.map(q=>q[0])),...Object.values(PW),...Object.values(TBS).map(l=>l.map(s=>s.split('|')[0])),LOCS.map(l=>l[0]),BC,...Object.values(MQ),SLFA));
  const orphan=[...FAMNO].filter(k=>!keys.has(k));
  C.fam=true;const f=all(),fam={},hits=[];C.fam=false;
  const re=/\b(bier|pils|wein(?!en\b|t\b|erlich)|rotwein|schnaps|likör|sekt|wodka|whisky|cocktail|alkohol|betrunken|besoffen|kneipe|casino|\bsex|nackt|\bhure|scheiß|arsch|kotze)/i;
  for(const k in f){fam[k]=f[k].length;f[k].forEach(x=>{if(re.test(x.replace(/ohne Alkohol|larmoyant/,'')))hits.push(k+': '+x.slice(0,90))})}
  const dup={};const d=(n,l)=>{const x=l.filter((v,i)=>l.indexOf(v)!==i);if(x.length)dup[n]=x};
  Object.keys(PW).forEach(k=>d('PW',PW[k]));d('PWalle',[].concat(...Object.values(PW)));d('SP',SP.map(s=>s.join('|')));d('LOCS',LOCS.map(l=>l[0]));d('BC',BC);d('MQ',[].concat(...Object.values(MQ)));d('HGW',[].concat(...Object.values(HGW)));d('BQ',[].concat(BQ,BQZ,BQW).map(q=>q[0]));d('PEOPLE',PEOPLE.map(p=>p[0]));d('CITY',CITY.map(p=>p[0]));d('MOUNT',MOUNT.concat(BUILD).map(p=>p[0]));d('EV',EV.map(p=>p[0]));d('HEV',HEV.map(p=>p[0]));d('MS',MS);d('MA',MA);
  return {raw,fam,orphan,hits,dup,hg:[].concat(...Object.values(HGW)).filter(w=>!/^[A-Z]+$/.test(w)||w.length>16),emo:LOCS.filter(l=>!l[1])}});
 console.log('   Umfang:',JSON.stringify(r.raw),'\n   Familie:',JSON.stringify(r.fam));
 ok(!r.orphan.length,'Jeder Eintrag der Familienliste gehört zu einem Inhalt '+r.orphan);
 ok(!r.hits.length,'Familienmodus: kein Alkohol, nichts Derbes'+(r.hits.length?'\n     '+r.hits.join('\n     '):''));
 ok(!Object.keys(r.dup).length,'Keine doppelten Inhalte '+JSON.stringify(r.dup));
 ok(!r.hg.length&&!r.emo.length,'Galgenmännchen nur A–Z '+r.hg);

 console.log('== Schalter ==');
 await L.evaluate(()=>{S.names=['Oma','Ben','Cem'];OPT.arsch.drink=true;setHCat('drink');settings()});
 let t=await txt(L);ok(t.includes('Familienmodus')&&t.includes('Kategorie „Trinkspiele“ anzeigen'),'Einstellungen: Familienmodus da und zunächst aus');
 await L.locator('.trow',{hasText:'Mit Kindern oder Oma'}).tap();await sleep(150);
 t=await txt(L);ok(await L.evaluate(()=>C.fam===true)&&!t.includes('Schlucke verteilen')&&!t.includes('„Trinkspiele“ anzeigen'),'Antippen schaltet ein, Trink-Einstellungen verschwinden');
 ok(await L.evaluate(()=>!OPT.arsch.drink),'Eine eingeschaltete Trink-Variante geht aus');
 await L.locator('.trow',{hasText:'Mit Kindern oder Oma'}).scrollIntoViewIfNeeded();await L.screenshot({path:os.tmpdir()+'/familie-einstellung.png'});
 await L.evaluate(()=>home());await sleep(200);
 ok(await L.evaluate(()=>HCAT==='all'&&document.querySelectorAll('.gt').length===19&&!/Trink|Königsrunde|noch nie/.test(app.innerText)),'Startseite: 19 Spiele, keine Trinkspiele');
 await L.screenshot({path:os.tmpdir()+'/familie-start.png'});
 ok(await L.evaluate(()=>DRKV.every(g=>{gameSetup(g);return !/Trink-Variante|Schlucke/.test(app.innerText)})),'Kein Spiel bietet Schlucke an');
 ok(await L.evaluate(()=>{OPT.slf.sel={Stadt:1,Land:1,Fluss:1,Cocktail:1,Laster:1};gameSetup('slf');return !/Cocktail|Laster|Date|Spicy/.test(app.innerText)&&slfAll().join()==='Stadt,Land,Fluss'}),'Stadt, Land, Fluss: Kategorien ab 18 weg, auch wenn sie gewählt waren');
 ok(await L.evaluate(()=>{for(let i=0;i<30;i++){OPT.bluff.rounds=12;OPT.bluff.cats={};startSession('bluff');if(G.qs.some(q=>FAMNO.has(q[0])))return 'bluff';startSession('spy');if(G.locs.some(l=>FAMNO.has(l[0])))return 'spy';spyGuess('self');if(/Casino|Bierzelt|Weinkeller/.test(app.innerText))return 'raten';startSession('taboo');if(G.pool.some(c=>FAMNO.has(c[1][0])))return 'tabu';startSession('pant');if(G.pool.some(c=>FAMNO.has(c[0])))return 'pant';OPT.arsch.cats={'Essen & Trinken 🍕':true};if(buildDeck(40).some(q=>FAMNO.has(q[0])))return 'arsch'}OPT.arsch.cats={};home();return true})===true,'30 Spielstarts: gesperrte Inhalte kommen nie vor');
 await L.reload();await L.waitForSelector('#app .screen');
 ok(await L.evaluate(()=>C.fam===true&&famOn()),'Bleibt nach Neuladen an');
 await L.evaluate(()=>{setC('fam',false);setHCat('all')});const n=await L.evaluate(()=>[document.querySelectorAll('.gt').length,HCAT,C.fam,C.drink]+'');ok(n.startsWith('21,'),'Ausschalten bringt alles zurück');

 console.log('== Raum ==');
 const H=await mk('Host');await H.evaluate(()=>onlineMenu());await H.fill('#myn','Hosti');await H.evaluate(()=>netHostStart());
 await H.waitForFunction(()=>NET.host&&NET.code);const code=await H.evaluate(()=>NET.code);
 const A=await mk('Anna','#'+code);await A.fill('#myn','Anna');await A.evaluate(c=>netJoinStart(c),code);
 await H.waitForFunction(()=>NET.m.length===2&&isOpen(NET.m[1]));
 await H.evaluate(()=>{setC('fam',true);home();pickGame('arsch')});await sleep(600);
 ok(!/Trink-Variante|Schlucke/.test(await txt(A)),'Der Schalter des Gastgebers gilt für alle: Anna sieht keine Trink-Variante');
 await H.evaluate(()=>startSession('arsch'));await sleep(600);
 ok(await A.evaluate(()=>!!document.querySelector('[data-f="g"]')),'Spiel läuft im Raum');
 console.log('Fehler im Browser:',errs.length?errs:'keine');if(errs.length)fails++;
 console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error('Abbruch',e);process.exit(2)});
