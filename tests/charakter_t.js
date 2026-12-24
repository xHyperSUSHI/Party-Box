// Profil & Charakter: Prüfung fremder Daten, Speichern, Avatar überall, Podest, Online (Charakter bei allen Geräten, ungültige Daten abgelehnt)
const {chromium}=require('playwright');const fs=require('fs');
const URL='http://127.0.0.1:8765/index.html',MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const SHOT=process.env.PB_SHOT||'';
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:390,height:800}});await ctx.addInitScript(MOCK);
 const mk=async(label,hash)=>{const p=await ctx.newPage();
  await p.addInitScript(pre=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.getItem=function(k){return g.call(this,pre+k)};Storage.prototype.setItem=function(k,v){return s.call(this,pre+k,v)};Storage.prototype.removeItem=function(k){return r.call(this,pre+k)}},label+':');
  p.on('pageerror',e=>errs.push(label+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(label+': '+m.text())});
  await p.goto(URL+(hash||''));await p.waitForSelector('#app .screen');return p};

 console.log('== Prüfung (charOk) ==');
 const L=await mk('Lokal');
 const v=await L.evaluate(()=>{
  const good={f:1,h:2,c:0,g:1,e:0,y:1,m:0,t:1,o:0,p:0,q:0,s:0,k:0,a:0,b:0,n:4,w:1,i:2,u:3,v:5,z:1,x:7,j:4,l:12,d:5,r:18,O:4};
  return {
   good:JSON.stringify(charOk(good))===JSON.stringify(good),
   missing:(()=>{const r=charOk({h:3,n:0});return CH_PARTS.every(([k])=>r[k]===(k==='h'?3:0))})(),
   alt:(()=>{const r=charOk({f:1,h:3,c:0,g:0,e:3,y:1,m:4,t:1,o:0,p:0,q:0,s:0,k:0,a:2,b:7});return !!r&&r.n>=3&&r.w===1&&r.i===2&&r.a===0&&r.h===3&&r.b===7&&r.m<3&&JSON.stringify(charOk(r))===JSON.stringify(r)})(),
   auto:JSON.stringify(charAuto('Leni'))===JSON.stringify(charAuto(' leni '))&&JSON.stringify(charAuto('Leni'))!==JSON.stringify(charAuto('Max'))&&!!charOk(charAuto('Oma')),
   gross:(()=>{const o={};CH_PARTS.forEach(([k,,l])=>o[k]=l.length-1);return JSON.stringify(o).length<=CH_MAX&&!!charOk(o)})(),
   lang:Array.from({length:300},()=>JSON.stringify(charRand()).length).every(n=>n<=CH_MAX),
   teile:(()=>{for(let i=0;i<400;i++){const c=charOk(charRand());for(const p of FIG_P)for(const [n] of figList(c,p))if(!FIGT[n])return n}return true})(),
   extra:(()=>{const r=charOk(Object.assign({zz:'<img src=x onerror=alert(1)>'},good));return !!r&&!('zz' in r)})(),
   bad:[null,'abc',42,[1,2],{f:'1'},{f:1.5},{f:-1},{f:99},{h:18},{a:13},{b:NaN},{f:true},{f:{}},
        Object.assign({pad:'x'.repeat(300)},good)].map(x=>charOk(x)).every(r=>r===null),
   svgSafe:!/onerror|<script/i.test(figSVG(Object.assign({zz:'<img onerror=1>'},good)))
  }});
 ok(v.good,'Gültiger Charakter wird unverändert übernommen');
 ok(v.gross,'Auch der längste mögliche Charakter passt durch die Prüfung');
 ok(v.missing,'Fehlende Schlüssel = 0');
 ok(v.alt,'Charakter aus der alten Fassung: Gesicht/Statur ergänzt, Brille übernommen');
 ok(v.auto,'Namen ohne Charakter bekommen immer dieselbe Figur');
 ok(v.lang&&v.teile===true,'Zufallsfiguren passen in 200 Bytes, alle Einzelteile vorhanden');
 ok(v.extra,'Unbekannte Schlüssel werden verworfen');
 ok(v.bad,'Kaputte Daten (Text, Kommazahl, negativ, außerhalb der Liste, Arrays, > 200 Bytes) werden abgelehnt');
 ok(v.svgSafe,'Im Bild landet kein fremder Text');

 console.log('== Lokal: Profil, Spielerliste, Avatar ==');
 await L.evaluate(()=>{localStorage.setItem('pb_chars','{kaputt');CHM=null;S.names=['Spieler 1','Spieler 2'];home()});
 ok(await L.evaluate(()=>Object.keys(charsGet()).length===0&&!document.querySelector('.av.ch')),'Kaputter Speicher wird ignoriert, Standardnamen behalten den Initialen-Kreis');
 await L.evaluate(()=>profOpen());await L.fill('#pfn','Sascha');
 await L.evaluate(()=>{chSet('h',2);chSet('g',3);chTab('outfit');chSet('s',1)});
 ok(await L.evaluate(()=>document.querySelectorAll('.cho').length>20&&!!document.querySelector('.chstage canvas.fig')),'Editor mit Vorschau und Auswahl');
 await L.evaluate(()=>profSave());
 let r=await L.evaluate(()=>({p:JSON.parse(localStorage.getItem('pb_prof')),my:localStorage.getItem('pb_my'),n0:S.names[0],home:!!document.querySelector('.av.ch')}));
 ok(r.p&&r.p.v===1&&r.p.n==='Sascha'&&r.p.av.h===2&&r.p.av.g===3&&r.p.av.s===1,'Profil gespeichert (pb_prof: v, n, av)');
 ok(r.my==='Sascha'&&r.n0==='Sascha','Profilname = Online-Name und ersetzt "Spieler 1"');
 ok(r.home,'Charakter erscheint auf der Startseite');
 r=await L.evaluate(()=>{const out=[];
  S.names=['Spieler 1'];home();out.push(S.names.join());
  S.names=['Anna','Ben'];home();out.push(S.names.join());
  S.names=['Anna','sascha','Ben'];home();out.push(S.names.join());
  S.names=['Sascha','Leni','Max'];home();out.push(!!document.querySelector('.pbar .stack .av:first-child canvas')&&S.names[0]==='Sascha'&&document.querySelector('.pbar').innerText.includes('3 Spieler')?'leiste':'-');
  playersScreen();out.push(!!document.querySelector('#pl .pme')&&getComputedStyle(document.querySelector('#pl input[data-i="0"]')).display==='none'?'fest':'-');
  delP();delP();delP();out.push(S.names.join());S.names=['Sascha','Leni','Max'];return out});
 ok(r[0]==='Sascha','Profil ersetzt "Spieler 1"');
 ok(r[1]==='Sascha,Anna,Ben','Profil fehlt in der Liste → kommt nach vorne');
 ok(r[2]==='Sascha,Anna,Ben','Profil weiter hinten → rückt nach vorne (ein Eintrag)');
 ok(r[3]==='leiste','Spielerleiste zeigt das Profil');
 ok(r[4]==='fest','Spielerliste: eigene Zeile fest ("Das bist du"), Name nicht überschreibbar');
 ok(r[5]==='Sascha','"− Spieler" entfernt das Profil nie');
 await L.evaluate(()=>{playersScreen();charOpen(1)});
 ok(await L.evaluate(()=>PED&&PED.n==='Leni'&&PED.who==='name'),'Spielerliste: Tipp aufs Bild öffnet den Editor für Leni');
 await L.evaluate(()=>{chSet('h',3);profSave()});
 r=await L.evaluate(()=>({m:JSON.parse(localStorage.getItem('pb_chars')),n:document.querySelectorAll('#pl .av.ch').length}));
 ok(r.m&&r.m.leni&&r.m.leni.h===3,'pb_chars speichert Leni (Schlüssel = Name klein)');
 ok(r.n===3,'Spielerliste zeigt 3 Charaktere (Max automatisch aus dem Namen)');
 // Gemalt wird ohne Attribute zu ändern (sonst verschickt die Spiegelung alles doppelt)
 r=await L.evaluate(async()=>{const t=Date.now(),leer=()=>[...document.querySelectorAll('canvas.fig')].filter(c=>!c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data[3]).length;
  while(leer()&&Date.now()-t<8000)await new Promise(r=>setTimeout(r,50));
  let n=0;const o=new MutationObserver(l=>n+=l.length);o.observe(app,{attributes:true,subtree:true});document.querySelectorAll('canvas.fig').forEach(figPaint);await new Promise(r=>setTimeout(r,60));o.disconnect();return {leer:leer(),n}});
 ok(r.leer===0,'Alle Figuren sind gemalt');ok(r.n===0,'Malen ändert keine Attribute');
 ok(await L.evaluate(()=>{charsSet('Spieler 7',charRand());return !('spieler 7' in charsGet())}),'Standardnamen werden nicht gespeichert');
 ok(await L.evaluate(()=>{document.querySelector('#pl input[data-i="2"]').value='';charOpen(2);return !PED&&!!document.getElementById('pl')}),'Ohne Namen kein Editor');
 await L.evaluate(()=>{S.names=['Sascha','Leni','Max'];startSession('arsch');finish({vals:[3,9,5]})});
 r=await L.evaluate(()=>({pd:document.querySelectorAll('.podi .pd').length,first:document.querySelector('.pd1 .pn').textContent,fig:document.querySelectorAll('.podi canvas.fig').length,cheer:!!document.querySelector('.pd1 .p-cheer'),t:document.body.innerText}));
 ok(r.pd===3&&r.first==='Leni'&&r.fig===3&&r.cheer,'Siegerehrung: Podest mit 3 Figuren, Siegerin jubelt');
 ok(/Gewinner/.test(r.t),'... Gewinner-Zeile bleibt');
 r=await L.evaluate(async()=>{const o=e=>+getComputedStyle(document.querySelector(e)).opacity,w=ms=>new Promise(r=>setTimeout(r,ms));
  finish({vals:[3,9,5]});await w(1100);const a=[o('.pd3 .pf'),o('.pd1 .pf')];document.querySelector('.podi').click();await w(80);const b=[o('.pd1 .pf'),o('.pd1 .pn')];
  C.fx=false;applyTheme();finish({vals:[3,9,5]});await w(80);const c=o('.pd1 .pf');C.fx=true;applyTheme();return {a,b,c}});
 ok(r.a[0]>.9&&r.a[1]===0,'Siegerehrung deckt von hinten auf (Platz 3 da, Platz 1 noch nicht)');
 ok(r.b.every(x=>x===1),'... Tippen überspringt das Aufdecken');ok(r.c===1,'... ohne Effekte sofort alles sichtbar');
 r=await L.evaluate(()=>{startSession('hilo');G.d=hiMake();const k=hiOk(G.d);G.pk=[k,1-k,null];hiResult();return [...document.querySelectorAll('.frow canvas')].map(c=>c.dataset.fg.split(';')[1]).join()});
 ok(r==='cheer,oh,oh','Auflösung: richtig jubelt, falsch und keine Wahl ärgern sich');
 if(SHOT)await L.screenshot({path:SHOT+'/podest.png'});

 console.log('== Sitzen: Oberteil bleibt über dem Schoß ==');
 r=await L.evaluate(async()=>{
  const F=[],z=document.createElement('div');z.style.cssText='position:fixed;left:0;top:0;width:200px;height:400px';document.body.append(z);
  const warte=async cv=>{for(let i=0;i<200;i++){const c=cv.dataset.fg.split(';');if(FIGC.has(cv.dataset.fg+'|'+cv.width+'x'+cv.height))return true;await new Promise(r=>setTimeout(r,25))}return false};
  for(const w of [0,1])for(const t of [0,1,2,3,4,5,6,7,8,9,10])for(const p of [0,1,2,3,4,5,6,7,8,9,10]){
   const c={};CH_PARTS.forEach(([k])=>c[k]=0);Object.assign(c,{w,n:w*3,t,p,o:5,q:0});   // rotes Oberteil, blaue Hose
   z.innerHTML=figSVG(c,{pose:'sit',px:536});const cv=z.firstChild;if(!await warte(cv)){F.push([w,t,p,'nicht gemalt']);continue}
   const W=cv.width,H=cv.height,d=cv.getContext('2d').getImageData(0,0,W,H).data,k=H/FIG_C.full[3];let rot=0,n=0;
   for(let v=-6.7;v>-7.6;v-=.1)for(let x=-1.4;x<=1.4;x+=.1){const X=Math.round((x-FIG_C.full[0])*k),Y=Math.round((-11.78+FIG_C.full[3]-v)*k),i=(Y*W+X)*4;n++;if(d[i+3]>200&&d[i]>110&&d[i+1]<70&&d[i+2]<90)rot++}
   if(rot)F.push([w,t,p,rot]);
  }
  z.remove();return F;
 });
 ok(r.length===0,'Kein Stoff des Oberteils auf den Oberschenkeln (242 Kombinationen): '+JSON.stringify(r.slice(0,6)));

 console.log('== Jacken, Muster, Schuhe ==');
 r=await L.evaluate(async()=>{
  const z=document.createElement('div');z.style.cssText='position:fixed;left:0;top:0;width:200px;height:400px';document.body.append(z);const F=[];
  const bild=async(o,pose)=>{const c={};CH_PARTS.forEach(([k])=>c[k]=0);z.innerHTML=figSVG(Object.assign(c,{o:1,q:1},o),{pose,px:536});const cv=z.firstChild;for(let i=0;i<300&&!FIGC.has(cv.dataset.fg+'|'+cv.width+'x'+cv.height);i++)await new Promise(r=>setTimeout(r,20));return cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data};
  const rot=d=>{let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&d[i]>110&&d[i+1]<70&&d[i+2]<90)n++;return n};
  for(const pose of ['stand','cheer','sit'])for(const w of [0,1]){
   const leer=rot(await bild({w,n:w*3},pose));
   for(const [name,o] of [['Jacke',{j:1,l:5}],['Weste',{j:3,l:5}],['Muster',{v:1,x:5}],['Motiv',{v:13,x:5}],['Hosenmuster',{z:4,x:5}],['Schuhe',{r:6}],['Kleid',{p:12,o:5}],['Latzhose',{p:13,q:8}],['Schal',{d:3,u:5}]])
    if(rot(await bild(Object.assign({w,n:w*3},o),pose))<leer+60)F.push([pose,w,name]);
   if(rot(await bild({w,n:w*3,t:7,v:1,x:5},pose))>leer+60)F.push([pose,w,'Ringelshirt mit Muster']);
  }
  z.remove();return F;
 });
 ok(r.length===0,'Jacke, Weste, Muster, Motiv, Schuhe, Kleid, Latzhose und Schal erscheinen in der gewählten Farbe: '+JSON.stringify(r));

 console.log('== Online ==');
 const H=await mk('Host');
 await H.evaluate(()=>{profSet({n:'Hosti',av:{f:2,h:0,c:1,g:0,e:0,y:0,m:1,t:0,o:4,p:0,q:0,s:0,k:0,a:0,b:1}})});
 await H.evaluate(()=>onlineMenu());
 ok(await H.evaluate(()=>!!document.querySelector('.pmini .av.ch')),'Online-Menü zeigt den eigenen Charakter');
 await H.fill('#myn','Hosti');await H.evaluate(()=>netHostStart());
 await H.waitForFunction(()=>NET.on&&NET.host&&NET.code);const code=await H.evaluate(()=>NET.code);
 const A=await mk('Anna','#'+code);
 await A.evaluate(()=>profSet({n:'Anna',av:{f:0,h:3,c:5,g:0,e:1,y:2,m:0,t:2,o:6,p:4,q:0,s:1,k:0,a:6,b:4}}));
 await A.evaluate(c=>joinScreen(c),code);
 ok(await A.evaluate(()=>!!document.querySelector('.pmini .av.ch')),'Beitreten-Bildschirm zeigt den eigenen Charakter');
 await A.fill('#myn','Anna');await A.evaluate(c=>netJoinStart(c),code);
 const B=await mk('Ben','#'+code);await B.fill('#myn','Ben');await B.evaluate(c=>netJoinStart(c),code);
 await H.waitForFunction(()=>NET.m.length===3&&NET.m.every((m,i)=>i===0||m.conn&&m.conn.open));await sleep(800);
 r=await H.evaluate(()=>NET.m.map(m=>m.av?m.av.h:null));
 ok(JSON.stringify(r)==='[0,3,null]','Host kennt die Charaktere: Host, Anna (lang), Ben ohne');
 r=await H.evaluate(()=>({room:document.querySelectorAll('#app .lroom .lrf').length,sit:document.querySelectorAll('#app .lroom .lrs').length,ch:document.querySelectorAll('#app .av.ch').length}));
 ok(r.room===3&&r.sit===3,'Host-Lobby: Wohnzimmer mit 3 Figuren auf dem Sofa');
 r=await A.evaluate(()=>({room:document.querySelectorAll('#app .lroom .lrf').length,me:!!document.querySelector('#app .rmfig canvas.fig'),ch:document.querySelectorAll('#app .av.ch').length,on:[...document.querySelectorAll('#app [onclick],#app [onerror]')].length}));
 ok(r.room===3&&r.me&&await A.evaluate(()=>!!document.querySelector('.lrn.me')),'Annas Warteraum: Wohnzimmer, eigene Figur, sie ist markiert');
 ok(await A.waitForFunction(()=>[...document.querySelectorAll('#app .lrf canvas.fig')].every(c=>c.getContext('2d').getImageData(c.width>>1,c.height*.6|0,1,1).data[3]>0),null,{timeout:8000}).then(()=>true,()=>false),'... die Figuren sind auf dem Mitspieler-Gerät gemalt');
 ok(r.on===0,'... ohne ausführbare Attribute (strip)');
 ok(await H.evaluate(()=>app.scrollHeight<=app.clientHeight+1)&&await A.evaluate(()=>app.scrollHeight<=app.clientHeight+1),'Lobby (Host) und Warteraum passen ohne Scrollen auf den Bildschirm (390×800)');
 if(SHOT){await A.screenshot({path:SHOT+'/warteraum.png',fullPage:true});await H.screenshot({path:SHOT+'/lobby.png',fullPage:true})}
 // Spiel starten: Avatare kommen über die Spiegelung zu den Mitspielern
 await H.evaluate(()=>{localStorage.setItem('pb_dnote','1');CUR='most';gameSetup('most');startSession('most')});await sleep(900);
 r=await B.evaluate(()=>document.querySelectorAll('#app .av.ch,#hw .av.ch').length);
 ok(r>=1,'Im Spiel sieht Ben Charakter-Avatare der anderen (Spiegelung): '+r);

 console.log('== Online: ungültige Daten ==');
 await H.evaluate(()=>lobbyScreen());await sleep(300);
 const X=await mk('Böse');
 const send=async(nm,av)=>{await X.evaluate(([code,nm,av])=>new Promise(res=>{const p=new window.__MockPeer();p.on('open',()=>{const c=p.connect('pbox-'+code);c.on('open',()=>{c.send({t:'hi',n:nm,id:'cid-'+nm,av});setTimeout(res,300)})})}),[code,nm,av]);await sleep(300)};
 await send('Xa',{f:'<img src=x onerror=alert(1)>'});
 await send('Xb',{f:1,pad:'y'.repeat(500)});
 await send('Xc',[1,2,3]);
 await send('Xd',{f:1,h:2,evil:'<script>alert(1)</script>'});
 await send('Xe',{h:999});
 r=await H.evaluate(()=>NET.m.filter(m=>/^X/.test(m.name)).map(m=>[m.name,m.av]));
 ok(r.length===5&&r.filter(x=>x[1]===null).length===4,'Ungültige/zu große Charaktere abgelehnt (null): '+JSON.stringify(r.map(x=>x[0]+':'+(x[1]?'ok':'null'))));
 const xd=r.find(x=>x[0]==='Xd');ok(xd&&xd[1]&&xd[1].h===2&&!('evil' in xd[1]),'Gültiger Rest wird übernommen, fremder Schlüssel verworfen');
 r=await H.evaluate(()=>document.getElementById('app').innerHTML);
 ok(!/onerror|<script|evil/i.test(r),'Nichts davon landet im HTML');

 console.log('Fehler im Browser:',errs.length?errs:'keine');
 if(errs.length)fails++;
 console.log(fails?fails+' FEHLGESCHLAGEN':'alles ok');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error('Abbruch',e.message);process.exit(2)});
