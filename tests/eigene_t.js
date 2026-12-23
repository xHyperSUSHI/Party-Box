/* Eigene Fragen: schreiben, spielen (ein Gerät und Raum), Verfasser setzt aus, Privatsphäre, Link */
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const URL='http://localhost:8765/index.html',MOCK=fs.readFileSync(path.join(__dirname,'mock.js'),'utf8');
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 const c=await b.newContext({...devices['iPhone 13']});
 const mk=async(l,h)=>{const p=await c.newPage();await p.addInitScript(`(()=>{const P='${l}:',o=Storage.prototype,g=o.getItem,s=o.setItem,r=o.removeItem;o.getItem=function(k){return g.call(this,P+k)};o.setItem=function(k,v){return s.call(this,P+k,v)};o.removeItem=function(k){return r.call(this,P+k)}})()`);await p.addInitScript(MOCK);
  p.on('pageerror',e=>errs.push(l+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errs.push(l+': '+m.text())});p.on('dialog',d=>d.accept());await p.goto(URL+(h||''));await p.waitForSelector('#app .screen');return p};
 const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/'+n+'.png'})};
 const add=async(p,q,a)=>{await p.fill('#owq',q);await p.fill('#owa',a);await p.click('button:has-text("Speichern")')};
 const txt=p=>p.evaluate(()=>app.innerText);

 console.log('== Schreiben ==');
 const L=await mk('L');
 ok(await L.evaluate(()=>{const t=(a,q)=>JSON.stringify(ownNum(a,q||''));return t('12 km')==='[12,"km"]'&&t('3,5')==='[3.5,""]'&&t('1.200 €')==='[1200,"€"]'&&t('1987','In welchem Jahr?')==='[1987,"Jahr"]'&&['12. Mai','24.12.1999','0','Onkel Karl','2 Brüder und ein Hund','1. FC Köln'].every(a=>ownNum(a,'')===null)}),'Zahl oder Text wird richtig erkannt');
 await L.evaluate(()=>{S.names=['Anna','Ben','Cem'];ownScreen('bluff')});
 await add(L,'','');ok(/Frage und Antwort/.test(await txt(L)),'Leere Eingabe wird erklärt');
 await add(L,'Wer hat Omas <b>Vase</b> zerbrochen?','Onkel Karl');await add(L,'wer hat omas <b>vase</b> zerbrochen','x');
 ok(/gibt es schon/.test(await txt(L)),'Doppelte Frage wird abgelehnt');
 await add(L,'Wie viele Kilometer fährt Papa zur Arbeit?','12 km');await sleep(300);await shot(L,'eigene-schreiben');
 ok(await L.evaluate(()=>ownGet().length===2&&!app.querySelector('.owi b b, .owi .q b')&&OPT.bluff.own&&OPT.arsch.own),'Gespeichert, fremdes HTML bleibt Text, gleich ausgewählt');
 await L.reload();ok(await L.evaluate(()=>ownGet().length===2),'Nach Neuladen noch da');
 await L.evaluate(()=>{S.names=['Anna','Ben','Cem'];gameSetup('bluff')});await L.click('.ownr .chip');await L.evaluate(()=>app.querySelector('.ownr').scrollIntoView({block:'center'}));await shot(L,'eigene-auswahl');

 console.log('== Ein Gerät ==');
 ok(await L.evaluate(()=>{OPT.bluff.timer=0;startSession('bluff');return G.rounds===1&&G.q[1]==='Onkel Karl'&&G.au===null}),'Nur eigene gewählt: Runde wird kürzer, nichts doppelt');
 ok(await L.evaluate(()=>{profSet({n:'Anna',av:null});G={};S.P=null;S.names=['Anna','Ben','Cem'];startSession('bluff');if(G.au!==0)return false;HF();['a1','b1','c1'].forEach((t,i)=>{if(i)HF();$('bt').value=t;bSubmit()});return G.i===1}),'Verfasserin schreibt mit, stimmt aber nicht ab');
 await L.evaluate(()=>{HF();G.votes[1]=G.opts.findIndex(o=>o.real);bNextV();HF();G.votes[2]=G.opts.findIndex(o=>o.text==='a1');bNextV()});
 ok(await L.evaluate(()=>G.pts.join()==='1,2,0'&&!/Keine Stimme/.test(app.innerText)&&/hat nicht mit abgestimmt/.test(app.innerText)),'Punkte stimmen');
 ok(await L.evaluate(()=>{OPT.arsch.timer=0;OPT.arsch.own=true;startSession('arsch');return G.rounds===1&&G.au===0&&G.i===1&&!G.tip&&G.q[1]===12&&G.q[2]==='km'}),'Arschkarte: Verfasserin setzt aus');
 await L.evaluate(()=>{HF();$('g').value='10';arSubmit();HF();$('g').value='50';arSubmit()});
 ok(await L.evaluate(()=>G.pts.join()==='1,2,0'&&G.cards.join()==='0,0,1'&&/Hat die Frage geschrieben/.test(app.innerText)&&!/Zeit abgelaufen/.test(app.innerText)),'Arschkarte: Punkte stimmen');
 ok(await L.evaluate(()=>{S.P=null;S.names=['Anna','Ben'];return ownFor('arsch').length===0}),'Zu zweit entfällt die eigene Zahlenfrage');
 ok(await L.evaluate(()=>{S.names=['X','Y','Z'];clearHist();OPT.arsch.cats={[QCATS[0]]:true};const d=buildDeck(10);const r=d.length===10&&d.filter(q=>q.own).length===1;OPT.arsch.cats={};OPT.arsch.own=false;return r&&!buildDeck(10).some(q=>q.own)}),'Gemischt mit Kategorie, ohne Auswahl keine eigenen');
 ok(await L.evaluate(()=>{OPT.bluff.own=false;OPT.bluff.cats={[BCATS[0]]:true,[BCATS[1]]:true};OPT.bluff.rounds=8;S.P=null;startSession('bluff');const z=G.qs.filter(q=>/^Vervollständige/.test(q[0])).length;OPT.bluff.cats={};return z===4}),'Bluff mit zwei Fragenarten nimmt beide');

 console.log('== Link ==');
 const link=await L.evaluate(()=>ownLink());const I=await mk('I','#'+link.split('#')[1]);
 ok(/2 neue Fragen von Anna/.test(await txt(I))&&!/Karl/.test(await txt(I))&&await I.evaluate(()=>!location.hash),'Link zeigt Anzahl und Absender, aber keine Antworten');
 await I.click('button:has-text("Speichern")');await I.evaluate(()=>ownScreen(''));ok(!/Karl/.test(await txt(I))&&await I.evaluate(()=>ownGet().every(x=>x.w==='Anna')),'Übernommen, Antworten verdeckt');
 await I.click('.owv >> nth=1');ok(/Karl|12 km/.test(await txt(I)),'Antwort lässt sich aufdecken');
 for(const bad of ['AAAA','bnVsbA','eyJhIjoxfQ']){const X=await mk('X'+bad,'#fragen='+bad);ok(/Keine neuen Fragen/.test(await txt(X)),'Kaputter Link stört nicht ('+bad+')');await X.close()}

 console.log('== Raum ==');
 const H=await mk('H');await H.evaluate(()=>onlineMenu());await H.fill('#myn','Hanna');await H.evaluate(()=>netHostStart());await H.waitForFunction(()=>NET.host&&NET.code);const code=await H.evaluate(()=>NET.code);
 const G1=await mk('B');await G1.evaluate(()=>{ownSet([{q:'Wo hat Ben seinen Schuh verloren?',a:'Im Zoo',w:''},{q:'Wie alt war Ben beim ersten Schwimmen?',a:'5 Jahre',w:''}])});await G1.goto('about:blank');await G1.goto(URL+'#'+code);
 const G2=await mk('C','#'+code);for(const [p,n] of [[G1,'Ben'],[G2,'Cem']]){await p.fill('#myn',n);await p.click('button:has-text("Mitspielen")')}
 await H.waitForFunction(()=>NET.m.length===3&&NET.m[1].own&&NET.m[1].own.length===2,null,{timeout:9000});
 ok(await H.evaluate(()=>{gameSetup('bluff');return /Eigene \(1\)/.test(app.innerText)}),'Fragen von Bens Handy sind im Raum dabei');await sleep(400);
 // Gastgeber schreibt im Raum eine Frage: Mitspieler dürfen sie nicht sehen
 await H.evaluate(()=>{window.__s=[];const o=JSON.stringify;NET.m.forEach((m,i)=>{if(i){const s=m.conn.send.bind(m.conn);m.conn.send=d=>{window.__s.push(o(d));s(d)}}})});
 await H.click('.ownr button');await add(H,'Geheime Hostfrage?','Geheimantwort');await sleep(500);
 ok(await H.evaluate(()=>window.__s.length>0&&!window.__s.some(x=>/Geheim|Zoo/.test(x))),'Beim Schreiben wird nichts an die anderen geschickt');
 await H.evaluate(()=>{ownDel(0);OPT.bluff.timer=0;OPT.bluff.own=true;gameSetup('bluff');startSession('bluff')});
 ok(await H.evaluate(()=>G.au===1&&PAR&&PAR.st.join()==='0,0,0'),'Alle drei schreiben eine Fälschung');
 await H.evaluate(()=>[0,1,2].forEach(p=>parSub(p,{p,k:'w',f:{w:'falsch'+p}})));
 ok(await H.evaluate(()=>PAR.st.join()==='0,1,0'),'Ben stimmt nicht mit ab');await sleep(500);
 ok(/Ben hat die Frage geschrieben/.test(await txt(G1))&&!(await G1.$('[data-sub]')),'Bens Handy erklärt das');await shot(G1,'eigene-aussetzen');
 await H.evaluate(()=>{const r=G.opts.findIndex(o=>o.real);[0,2].forEach(p=>parSub(p,{p,k:'v',v:String(r),f:{}}))});await sleep(400);
 ok(await H.evaluate(()=>G.pts.join()==='2,0,2'),'Auflösung mit richtigen Punkten');
 await H.evaluate(()=>{OPT.arsch.timer=0;OPT.arsch.own=true;gameSetup('arsch');startSession('arsch')});
 ok(await H.evaluate(()=>G.au===1&&PAR.st[1]===PAR.steps.length&&(parSub(0,{p:0,k:'g',f:{g:'4'}}),parSub(2,{p:2,k:'g',f:{g:'9'}}),G.pts.join()==='2,1,0')),'Arschkarte im Raum: Ben setzt aus und bekommt 1 Punkt');
 await sleep(300);await shot(G1,'eigene-arschkarte');
 ok(await H.evaluate(()=>{const o=ownOk([{q:'a'.repeat(999),a:'b'.repeat(999),w:'c'.repeat(99)},null,5,{q:1,a:2}]);return o.length===1&&o[0].q.length===160&&o[0].a.length===60&&ownOk('x').length===0}),'Unsinnige Pakete werden bereinigt');
 console.log('Fehler im Browser: '+(errs.join('\n')||'keine'));if(errs.length)fails++;
 console.log(fails?'FEHLGESCHLAGEN':'alles ok');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.log('Abbruch',e.message,errs);process.exit(1)});
