// Fernseher-Ansicht: schaut nur zu, bekommt nie Geheimes geschickt, alles passt ohne Scrollen, findet nach Abbruch zurück
const {chromium}=require('playwright');const fs=require('fs');
const URL='http://127.0.0.1:8765/index.html',MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:390,height:800}});await ctx.addInitScript(MOCK);
 const mk=async(label,hash,vp)=>{const p=await ctx.newPage();if(vp)await p.setViewportSize(vp);
  await p.addInitScript(pre=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.getItem=function(k){return g.call(this,pre+k)};Storage.prototype.setItem=function(k,v){return s.call(this,pre+k,v)};Storage.prototype.removeItem=function(k){return r.call(this,pre+k)}},label+':');
  p.on('pageerror',e=>errs.push(label+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(label+': '+m.text())});
  await p.goto(URL+(hash||''));await p.waitForSelector('#app .screen');return p};
 console.log('== Verbinden ==');
 const H=await mk('Host');await H.evaluate(()=>{localStorage.setItem('pb_dnote','1');onlineMenu()});await H.fill('#myn','Hosti');await H.evaluate(()=>netHostStart());
 await H.waitForFunction(()=>NET.on&&NET.host&&NET.code);const code=await H.evaluate(()=>NET.code);
 for(const n of ['Anna','Ben','Cleo']){const p=await mk(n,'#'+code);await p.fill('#myn',n);await p.evaluate(c=>netJoinStart(c),code)}
 await H.waitForFunction(()=>NET.m.length===4);
 const T=await mk('TV','',{width:1280,height:720});
 ok(await T.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(b=>/Fernseher/.test(b.textContent));return !!e&&e.offsetHeight>0}),'Großer Bildschirm: Einstieg zeigt „Auf dem Fernseher zeigen“');
 await T.evaluate(()=>{window.toggleFs=()=>{};tvOpen()});await T.fill('#tvi',code.toLowerCase());
 await T.evaluate(()=>{window.__p=[];const f=window.netClientData;window.netClientData=d=>{window.__p.push(JSON.stringify(d));return f(d)}});   // alles, was je auf diesem Gerät ankommt
 await T.press('#tvi','Enter');await T.waitForSelector('.tvr');
 const got=()=>T.evaluate(()=>window.__p.join('\n')),clear=()=>T.evaluate(()=>{window.__p=[]}),txt=()=>T.evaluate(()=>app.innerText),fit=()=>T.evaluate(()=>tvPasst()&&app.scrollWidth<=app.clientWidth+1);
 ok(await H.evaluate(()=>NET.m.length===4&&S.names.length===4&&NET.tvs.length===1),'Der Fernseher ist kein Mitspieler');
 let t=await txt();ok(t.includes(code)&&['Hosti','Anna','Ben','Cleo'].every(n=>t.includes(n))&&await T.evaluate(()=>!!document.querySelector('.tvr .qrbox svg'))&&await fit(),'Raum mit QR-Code, Code und allen Namen, passt ohne Scrollen');
 ok(await T.evaluate(()=>!localStorage.getItem('pb_sess')&&location.hash==='#tv='+NET.code),'Keine Mitspieler-Sitzung gemerkt, Link steht in der Adresse');
 await H.evaluate(()=>{home();pickGame('bluff')});await sleep(300);t=await txt();
 ok(t.includes('Bluff')&&!t.includes('Einstellungen')&&await fit(),'Beim Einstellen: Regeln des Spiels statt der Schalter');
 await T.evaluate(()=>{sendC({ty:'click',n:1});sendC({ty:'sub',p:0,k:'w',f:{w:'TV'}})});

 console.log('== Nichts Geheimes ==');
 const start=async(id,f)=>{await H.evaluate(()=>{stopAll();G={};S.mode='solo';home()});await sleep(150);await clear();await H.evaluate(([id,f])=>{CUR=id;if(f)eval(f);startSession(id)},[id,f||'']);await sleep(300)};
 const sag=(l,s)=>!l.some(x=>s.includes(x));
 await start('arsch','OPT.arsch.timer=30');
 await H.evaluate(()=>{G.q[1]=987123.5;parSub(0,{p:0,k:'g',f:{g:'7654321'}})});await sleep(250);
 let g=await got();const q=await H.evaluate(()=>G.q[0]);
 ok(g.includes(JSON.stringify(q).slice(1,-1).split('"')[0].slice(0,30))&&sag(['7654321','7.654.321','987123','987.123'],g),'Arschkarte: Frage ja, Schätzung und Antwort nein');
 ok(await T.evaluate(()=>getComputedStyle(document.getElementById('tmr')).display==='block'),'Restzeit läuft mit');
 await H.evaluate(()=>{parSub(0,{p:0,k:'t',v:1})});await sleep(250);
 ok(await T.evaluate(()=>document.querySelectorAll('.tvp').length===4&&document.querySelectorAll('.tvp.fer').length===1&&document.querySelector('.tvc').textContent.startsWith('1 von 4')),'Wer fertig ist, jubelt mit Haken');
 await H.evaluate(()=>{G.g=[1,2,3,4];G.t=[1,2,3,0];parEnd();arResult()});await sleep(400);t=await txt();
 ok(t.includes('Richtige Antwort')&&!t.includes('Nächste Frage')&&await fit(),'Auflösung groß, ohne Knöpfe, passt ohne Scrollen');
 ok(await T.evaluate(()=>getComputedStyle(document.getElementById('tmr')).display==='none'),'Restzeit ist danach weg');
 await H.evaluate(()=>finish());await sleep(400);ok((await txt()).includes('Gewinner')||(await txt()).includes('Gleichstand'),'Siegerehrung');ok(await fit(),'… passt ohne Scrollen');

 await start('bluff');await H.evaluate(()=>{G.fk=S.P.map((p,i)=>({pi:i,text:'Lüge'+i,n:'l'+i}))});await sleep(100);
 const real=await H.evaluate(()=>G.q[1]);ok(!(await got()).includes('Lüge'),'Bluff, Schreiben: keine Antworten');
 await clear();await H.evaluate(()=>{bBuild();parEnd();bVotePar()});await sleep(250);g=await got();
 ok(g.includes('Lüge0')&&g.includes('Lüge3')&&await T.evaluate(r=>[...document.querySelectorAll('.tvo span')].every(e=>!e.className&&!e.dataset.v)&&[...document.querySelectorAll('.tvo span')].some(e=>e.textContent===r),real),'Bluff, Wählen: alle Antworten, die echte ist nicht markiert');

 await start('spy');const loc=await H.evaluate(()=>G.loc[0]);g=await got();
 ok(!g.includes(loc)&&!g.includes('Du bist')&&!g.includes('data-keep'),'Der Spion: keine Karte, kein Ort');
 await H.evaluate(()=>{parEnd();spyTalk()});await sleep(250);g=await got();ok(!g.includes('Du bist der Spion')&&(await txt()).includes('Fragerunde')&&await fit(),'… Fragerunde mit Uhr');

 for(const [id,w] of [['pant','[G.w[0]]'],['taboo','G.card[1]']])for(const team of [0,1]){
  await start(id,team?'S.mode="team";S.nt=2;S.tm=[[0,1],[2,3]];S.tmKey=tmKey()':'');
  const dran=await txt();
  if(id==='pant')await H.evaluate(()=>{G.tw=TW[0];pPlay()});await sleep(250);
  const s=await H.evaluate(w=>eval(w),w);await H.evaluate(id=>{(id==='pant'?pOk:tOk)();const p=$('pk');if(p)p.querySelector('button').click()},id);await sleep(250);
  const s2=await H.evaluate(w=>eval(w),w);g=await got();
  ok(sag(s.concat(s2).map(x=>'>'+x+'<'),g)&&/Hosti/.test(dran+await txt())&&(await txt()).includes('Ratet laut mit'),(id==='pant'?'Pantomime':'Tabu')+(team?' (Teams)':'')+': wer dran ist und die Trefferzahl, nie der Begriff');
 }
 await start('wave');g=await got();ok(!g.includes('Geheim')&&!g.includes('class=\\"band')&&!g.includes('mk tg'),'Wellenlänge: der geheime Punkt bleibt geheim');
 await H.evaluate(()=>{waGuess()});await sleep(200);await H.evaluate(()=>parSub(1,{p:1,k:'g',f:{g:'33.5'}}));await sleep(200);
 g=await got();ok(!g.includes('mk tg')&&!g.includes('33.5')&&(await txt()).includes('Wo liegt der Hinweis'),'… auch beim Raten');
 await start('code');g=await got();ok(!g.includes('ckp')&&(await txt()).includes('Hosti'),'Codeknacker: kein Blick auf die Versuche');
 await start('bs');g=await got();ok(!g.includes('bspl')&&!/ sx sp/.test(g),'Schiffe versenken: Aufstellung bleibt geheim');
 await start('most','OPT.most.timer=30');await H.evaluate(()=>parSub(0,{p:0,k:'v',v:2}));await sleep(200);ok(!(await got()).includes('data-v')&&!(await got()).includes('Gewählt von'),'Wer würde am ehesten: keine Stimmen vor der Auflösung');

 console.log('== Öffentliche Bildschirme passen ohne Scrollen ==');
 for(const id of ['c4','memo','ttt','dots','hang','bomb','kings']){await start(id);await sleep(150);ok(await fit()&&(await txt()).length>5,id)}

 console.log('== Turnier und Kein Alibi ==');
 await start('krimi','OPT.krimi.ort=KAIDS[0]');await H.evaluate(()=>{G.prog[1]=3;kaSend()});await sleep(200);g=await got();
 ok((await txt()).includes('Wer löst den Fall zuerst')&&/Anna\s+3\//.test(await txt())&&!g.includes('data-krimi'),'Kein Alibi: Karte und Zwischenstand, kein fremdes Brett');
 await H.evaluate(()=>{G.res=[70,80,null,null];parEnd();kaResult()});await sleep(300);ok(await fit(),'… Auflösung passt ohne Scrollen');
 await H.evaluate(()=>{G={};home();cupOpen()});await sleep(200);ok((await txt()).includes('bereitet ein Turnier vor'),'Turnier wird vorbereitet: Raum mit QR-Code');
 await H.evaluate(()=>{cupStart()});await sleep(250);ok((await txt()).includes('Punkte')&&(await txt()).includes('Cleo')&&await fit(),'Turniertabelle groß');
 await H.evaluate(()=>{CUP.pl.forEach((p,i)=>{p.g=CUP.ids.map((_,k)=>1+(i+k)%4)});CUP.k=CUP.ids.length;cupEnd()});await sleep(250);
 ok((await txt()).includes('Turniersieger')&&!(await txt()).includes('Neues Turnier')&&await fit(),'Siegerehrung des Turniers');await H.evaluate(()=>{cupClear();S.P=null;home()});

 console.log('== Verbindung ==');
 await start('hang');const vor=await H.evaluate(()=>JSON.stringify(G.gs));
 await T.evaluate(()=>{const e=app.querySelector('.hgk');sendC({ty:'click',n:+e.dataset.n})});await sleep(200);
 ok(await H.evaluate(()=>JSON.stringify(G.gs))===vor,'Der Fernseher kann nichts bedienen');
 await T.reload();await T.waitForSelector('.hgk',{timeout:8000});ok(await H.evaluate(()=>NET.tvs.length===1&&NET.m.length===4),'Neu geladen: von selbst wieder da, nicht doppelt');
 await H.evaluate(()=>{NET.tvs[0].conn.close()});await T.waitForFunction(()=>NET.conn&&NET.conn.open,null,{timeout:15000});await sleep(300);
 ok(await H.evaluate(()=>NET.tvs.length===1&&isOpen(NET.tvs[0])),'Verbindung abgerissen: verbindet sich selbst neu');
 await H.evaluate(()=>{lobbyScreen();tvHilfe()});ok((await H.evaluate(()=>$('tvst').textContent)).includes('verbunden'),'Anleitung im Raum zeigt, dass er verbunden ist');
 await H.evaluate(()=>{tvZu();netStop();home()});await T.waitForSelector('#tvi');ok(await T.evaluate(()=>!document.body.classList.contains('tv')&&!location.hash),'Raum geschlossen: zurück zur Code-Eingabe');
 await T.evaluate(()=>tvStart('ZZZZZ'));await T.evaluate(()=>tvLost());ok((await txt()).includes('nicht erreichbar')&&(await txt()).includes('Anderen Code'),'Raum nicht da: Hinweis, versucht es weiter');
 console.log('\nFehler im Browser:',errs.length?errs:'keine');console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();process.exit(fails||errs.length?1:0);
})().catch(e=>{console.error('Abbruch',e);process.exit(2)});
