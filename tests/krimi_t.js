// Kein Alibi: alle Karten (Daten, Bilder, genau eine Lösung), allein spielen, Wettrennen im Raum (geheim, Neuladen, Aufgeben, Restzeit, getrennt)
const {chromium}=require('playwright');const fs=require('fs');
const URL='http://127.0.0.1:8765/index.html',MOCK=fs.readFileSync(__dirname+'/mock.js','utf8'),BILD=process.env.BILDER;
let fails=0;const errs=[];const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:390,height:800}});await ctx.addInitScript(MOCK);
 const mk=async(label,hash)=>{const p=await ctx.newPage();p.setDefaultTimeout(6000);
  await p.addInitScript(pre=>{const g=Storage.prototype.getItem,s=Storage.prototype.setItem,r=Storage.prototype.removeItem;Storage.prototype.getItem=function(k){return g.call(this,pre+k)};Storage.prototype.setItem=function(k,v){return s.call(this,pre+k,v)};Storage.prototype.removeItem=function(k){return r.call(this,pre+k)}},label+':');
  p.on('pageerror',e=>errs.push(label+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(label+': '+m.text())});
  await p.goto(URL+(hash||''));await p.waitForSelector('#app .screen');return p};
 const txt=p=>p.evaluate(()=>document.body.innerText),bild=(p,n)=>BILD?p.screenshot({path:`${BILD}/${n}.png`}):0;
 const setz=async(p,wer,pos)=>{for(const i of wer){await p.click(`.kavl [data-p="${i}"]`);await p.click(`.kag [data-c="${pos[i]}"]`)}};
 const L=await mk('Lokal');
 console.log('== Karten ==');
 const d=await L.evaluate(async()=>{const f=[];for(const id in KAO){const o=KAO[id],K=kaOrt(id),N=K.N,F=kaFall(id),m=(t)=>f.push(id+': '+t),bel={};
   if(!KAIDS.includes(id))m('Stufe unbekannt');if(KAL[id].length!==1)m('nicht genau ein Fall');if(K.MAP.length!==N*N)m('Kartengröße');
   for(const k in o.ding)for(const [c,w=1,h=1] of o.ding[k].c){const z=[...Array(w*h).keys()].map(i=>c+i%w+(i/w|0)*N);if(new Set(z.map(x=>K.MAP[x])).size>1||c%N+w>N)m('Gegenstand über zwei Bereiche: '+k+c);z.forEach(x=>{if(bel[x])m('doppelt belegt '+x);bel[x]=k})}
   for(const r in o.raum){const z=[...K.MAP].map((x,i)=>x===r?i:-1).filter(i=>i>=0),s=new Set([z[0]]),q=[z[0]];while(q.length){const c=q.pop();for(const n of z)if(!s.has(n)&&(Math.abs(n-c)===N||(Math.abs(n-c)===1&&(n/N|0)===(c/N|0)))){s.add(n);q.push(n)}}if(s.size!==z.length)m('Bereich zerrissen '+r);if(K.MAP[o.raum[r][2]]!==r)m('Schild '+r)}
   if(K.count(F)!==1)m('Lösungen: '+K.count(F));if(!K.valid(F,F.pos))m('Lösung ungültig');if(F.ord.length!==N)m('nicht ohne Raten lösbar');if(F.clues.length!==N-1)m('Aussagen fehlen');if(/undefined/.test(F.clues.map(K.text).join()))m('Text');
   for(const x of ['karte','klein',...Object.keys(o.ding)])if(!(await fetch(o.bild+'/'+x+'.webp')).ok)m('Bild fehlt '+x)}
   return {f,n:KAIDS.length}});
 ok(!d.f.length,d.n+' Karten geprüft: je ein Fall, genau eine Lösung, ohne Raten lösbar, Bilder da '+d.f.join('; '));
 console.log('== Allein ==');
 await L.evaluate(()=>{S.names=['Anna'];home();pickGame('krimi')});await sleep(300);
 ok((await txt(L)).includes('Bäckerei')&&await L.evaluate(()=>{const l=[];for(const c of KAST){kaStufe(c);l.push(...[...document.querySelectorAll('.kao button b')].map(e=>e.textContent))}kaStufe(KAST[0]);return l.length===KAIDS.length&&new Set(l).size===KAIDS.length}),'Setup zeigt alle Karten, nach Stufen sortiert');await bild(L,'setup');
 await L.click('.kao button:nth-child(2)');ok((await L.textContent('.kaun')).includes('Bäckerei'),'Karte ausgewählt');await bild(L,'setup2');
 await L.click('.kaun .go');await L.waitForSelector('.kag button');
 const pos=await L.evaluate(()=>KAG.C.pos),op=await L.evaluate(()=>KAG.C.opfer),al=pos.map((_,i)=>i),vd=al.filter(i=>i!==op);
 await setz(L,vd.slice(0,3),pos);await sleep(100);await bild(L,'spiel');
 ok((await L.textContent('.kalo'))==='3 von 6 gesetzt','Personen setzen');
 await L.click('[data-a=x]');const frei=await L.evaluate(()=>KAG.K.free.find(c=>!KAG.s.pos.includes(c)&&!kaZu(c)));await L.click(`[data-c="${frei}"]`);
 ok(await L.evaluate(c=>KAG.s.x[c]===1,frei),'Kreuz gesetzt');await L.click('[data-a=un]');ok(await L.evaluate(c=>!KAG.s.x[c],frei),'Rückgängig');
 await L.evaluate(()=>home());await L.evaluate(()=>{pickGame('krimi');startSession('krimi')});
 ok(await L.evaluate(()=>KAG.s.pos.filter(x=>x!=null).length===3),'Weiterspielen nach dem Hauptmenü');
 await L.click('[data-a=s]');const [x,y]=vd.slice(-2),fa=pos.slice();[fa[x],fa[y]]=[fa[y],fa[x]];
 await setz(L,al.filter(i=>!vd.slice(0,3).includes(i)),fa);await L.click('.kalo');
 ok(await L.evaluate(()=>KAG.s.pen===30&&KAG.s.lock>0),'Falsche Lösung: 30 Sekunden Strafe');
 await L.evaluate(()=>{KAG.s.lock=0});for(const c of [fa[x],fa[y]])await L.click(`[data-c="${c}"]`);await setz(L,[x,y],pos);await L.click('.kalo');await sleep(400);
 ok(/war’s!/.test(await txt(L))&&(await txt(L)).includes('Neue Bestzeit'),'Gelöst: Auflösung mit Bestzeit');await bild(L,'ende');
 await L.evaluate(()=>gameSetup('krimi'));ok((await txt(L)).includes('Gelöst in'),'Karte ist als gelöst markiert');
 await L.evaluate(()=>{startSession('krimi')});await L.click('[data-a=ti]');ok(await L.evaluate(()=>KAG.s.pen===10&&KAG.s.pos.every(x=>x==null)&&!!document.querySelector('.kavl .tip')&&kaQ('.kams').textContent.includes('Nochmal „Tipp“')),'Tipp zeigt zuerst auf die passende Aussage (10 Sekunden)');
 await L.click('[data-a=ti]');ok(await L.evaluate(()=>KAG.s.pen===30&&KAG.s.pos.some(x=>x!=null)&&!KAG.s.tip),'Zweiter Tipp setzt die Person (20 Sekunden)');
 ok(await L.evaluate(()=>{const f=[];for(const id of KAIDS){const K=kaOrt(id),F=kaFall(id),da=F.pos.map(()=>null);for(let i=0;i<K.N;i++){const t=K.schritt(F,da);if(!t||da[t.p]!=null){f.push(id);break}
   if(t.art==='c'){let n=0;for(const c of K.free){if(da.some(q=>q!=null&&(K.row(q)===K.row(c)||K.col(q)===K.col(c))))continue;const v=da.slice();v[t.p]=c;if(t.cl.every(x=>{const k=F.clues[x];return k.t==='alone'||K.holds(k,v)})){if(!t.cl.some(x=>F.clues[x].t==='alone'))n++;}}if(!t.cl.some(x=>F.clues[x].t==='alone')&&n!==1)f.push(id+' '+n)}
   da[t.p]=F.pos[t.p]}if(K.schritt(F,da))f.push(id+' Ende')}return f.join()})==='','Tipps führen auf jeder Karte bis zur Lösung');
 await L.evaluate(()=>{kaRun('schule');[null,6,42,null,37,22,17].forEach((c,p)=>{if(c!=null)kaSetz(p,c)});KAG.s.nt={32:[0],33:[0,3],12:[3]};KAG.s.sel=0;kaDraw()});
 ok(await L.evaluate(()=>[...document.querySelectorAll('.kavl .ueb')].map(e=>e.innerText).join().includes('Emil')&&document.querySelectorAll('.kavl .ueb').length===1),'Ben gewählt: Emils Aussage über Ben ist markiert');
 await bild(L,'schule');await L.click('[data-a=ti]');ok((await L.textContent('.kams')).includes('Was Ben und Emil sagen'),'Tipp nennt beide Aussagen');await bild(L,'tipp');
 await L.click('.kag [data-c="32"]');ok(await L.evaluate(()=>JSON.stringify(KAG.s.nt)==='{"12":[3],"33":[3]}'),'Setzen entfernt alle „Vielleicht“ dieser Person, die der anderen bleiben');
 await L.click('[data-a=un]');ok(await L.evaluate(()=>KAG.s.pos[0]==null&&KAG.s.nt[32].join()==='0'&&KAG.s.nt[33].join()==='0,3'),'Rückgängig holt sie zurück');
 await L.click('[data-a=hp]');await L.click('[data-a=neu]');ok(await L.evaluate(()=>KAG.s.pen===0&&KAG.s.pos.every(x=>x==null)),'Von vorn anfangen');
 for(const [w,h] of [[320,568],[390,664],[820,1106],[1180,746],[852,340]]){await L.setViewportSize({width:w,height:h});
  const o=[];for(const id of await L.evaluate(()=>KAIDS)){await L.evaluate(i=>kaRun(i),id);const q=await L.evaluate(()=>[app.scrollWidth-app.clientWidth,Math.round(document.querySelector('.kab').getBoundingClientRect().width)]);if(q[0]>0||q[1]<200)o.push(id+q)}
  await L.evaluate(()=>gameSetup('krimi'));if(await L.evaluate(()=>app.scrollWidth-app.clientWidth)>0)o.push('Setup');ok(!o.length,w+'×'+h+': nichts läuft seitlich über '+o);await L.evaluate(()=>kaRun('museum'));if(BILD){await sleep(600);await bild(L,'g'+w);await L.evaluate(()=>gameSetup('krimi'));await sleep(600);await bild(L,'s'+w)}}
 console.log('== Karte lädt langsam ==');
 {const c2=await b.newContext({viewport:{width:390,height:800},serviceWorkers:'block'}),T=await c2.newPage();T.on('pageerror',e=>errs.push('Langsam: '+e.message));
  await T.goto(URL);await T.waitForSelector('#app .screen');let frei;const halt=new Promise(r=>frei=r);let n=0;
  await c2.route('**/krimi/museum/karte.webp*',async r=>{n++;await halt;await r.continue()});
  ok(await T.evaluate(()=>KAIDS.every(i=>KAO[i].bild.split('/').pop()===i)),'Ordner der Bilder heißen wie die Karte');
  await T.evaluate(()=>{S.names=['Anna'];home();pickGame('krimi');kaPick('museum')});await sleep(200);ok(n===1,'Karte wird schon in der Auswahl geladen');
  await T.evaluate(()=>startSession('krimi'));await sleep(1300);
  ok(await T.evaluate(()=>document.body.classList.contains('kawarte')&&getComputedStyle(document.querySelector('.kag')).visibility==='hidden'&&KAG.s.sec===0),'Solange die Karte fehlt, ist das Brett verdeckt und die Uhr steht');await bild(T,'laden');
  frei();await T.waitForFunction(()=>!document.body.classList.contains('kawarte'));
  const da=()=>T.evaluate(()=>{const c=document.querySelector('.kam');return c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]});
  ok(await da()===255,'Karte ist gemalt');await c2.unroute('**/krimi/museum/karte.webp*');await c2.route('**/krimi/museum/**',r=>r.abort());
  ok(await T.evaluate(async()=>{KAG.s.pos=KAG.C.pos.slice();kaLos();await null;const c=document.querySelector('.kares .kam');return !document.body.classList.contains('kawarte')&&c.getContext('2d').getImageData(600,600,1,1).data[3]===255}),'Auflösung: Karte sofort da, ohne neues Laden');
  ok(await T.evaluate(async()=>{for(const i of KAIDS){kaRun(i);await new Promise(r=>{const w=()=>document.body.classList.contains('kawarte')?setTimeout(w,20):r();setTimeout(w,20)});const c=document.querySelector('.kam'),b=new Image();b.src=KAO[i].bild+'/karte.webp';if(i==='museum')continue;await b.decode();if(b.naturalWidth!==c.width)return i}return ''})==='','Alle Karten in voller Schärfe');
  await c2.unroute('**/krimi/museum/**');await c2.close()}
 console.log('== Wettrennen ==');
 const H=await mk('H');await H.evaluate(()=>{setMyName('Anna');netHostStart('Anna')});await H.waitForFunction(()=>NET.host&&NET.code);const code=await H.evaluate(()=>NET.code);
 const join=async n=>{const p=await mk(n,'#'+code);await p.fill('#myn',n);await p.click('.card button');await p.waitForFunction(()=>NET.got);return p};
 const B=await join('Ben'),D=await join('Cem'),E=await join('Dana');await H.waitForFunction(()=>NET.m.length===4);
 const TV=await mk('TV','#tv='+code);await H.waitForFunction(()=>NET.tvs&&NET.tvs.length===1);
 await H.evaluate(()=>{home();pickGame('krimi');setOpt('krimi','rest',1);kaPick('museum')});await sleep(300);
 ok((await txt(B)).includes('Bitte nichts anfassen')&&await B.evaluate(()=>getComputedStyle(document.querySelector('.kaun button')).display==='none'),'Mitspieler sehen die Auswahl live, ohne Startknopf');
 await H.evaluate(()=>startSession('krimi'));await B.waitForSelector('.kag button');await H.waitForSelector('#hw .kag button');
 ok(await B.evaluate(()=>!!document.querySelector('.kacd')),'Gemeinsamer Countdown');await sleep(3300);ok(await B.evaluate(()=>!document.querySelector('.kacd')),'Countdown vorbei');
 ok(await TV.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('museum/karte.webp'))&&!document.querySelector('.kam')),'Fernseher lädt die Karte schon während des Rätsels');
 const F=await H.evaluate(()=>({pos:KAG.C.pos,op:KAG.C.opfer})),A=F.pos.map((_,i)=>i);
 await setz(B,[0,1,3],F.pos);await sleep(300);await bild(B,'rennen');
 ok(await D.evaluate(()=>document.querySelectorAll('[data-kr] u')[1].style.width.startsWith('42')),'Alle sehen, wie weit Ben ist');
 ok(!(await D.evaluate(()=>app.innerHTML)).includes('kabu'),'Cem sieht nichts von Bens Karte');
 await B.reload();await B.waitForSelector('.kag button');ok(await B.evaluate(()=>KAG.s.pos.filter(x=>x!=null).length===3&&!document.querySelector('.kacd')),'Nach Neuladen geht es an derselben Stelle weiter');
 await B.evaluate(()=>sendC({ty:'sub',p:1,k:'k',v:'ok',f:{pos:'1,2,3,4,5,6,7'}}));await sleep(200);ok(await H.evaluate(()=>PAR.st[1]===0),'Gastgeber nimmt eine falsche Lösung nicht an');
 await setz(B,A.filter(i=>![0,1,3].includes(i)),F.pos);await B.click('.kalo');await H.waitForFunction(()=>PAR.st[1]===1);await sleep(400);
 ok((await D.textContent('.kams')).includes('Ben hat den Fall gelöst')&&await H.evaluate(()=>PAR.dur[0]===60000)&&/\d+ s/.test(await D.textContent('#tmr')),'Ben ist fertig: Meldung und Restzeit bei den anderen');
 ok((await txt(B)).includes('Alle rätseln')&&(await H.evaluate(()=>!!document.querySelector('#hw .kag button'))),'Ben sieht den Stand, Anna rätselt weiter');await bild(B,'warten');
 await E.evaluate(()=>NET.peer.destroy());await E.close();
 await setz(H,A,F.pos);await H.click('#hw .kalo');await sleep(500);
 await H.evaluate(()=>{NET.m[3].conn.close&&NET.m[3].conn.close();syncViews()});await H.waitForFunction(()=>/Dana ist gerade nicht verbunden/.test(document.getElementById('hw').innerText));ok(true,'Getrennte Mitspielerin: Gastgeber kann ohne sie weitermachen');
 await H.click('#hw button[data-v=auf]');await sleep(300);
 await D.click('[data-a=hp]');await D.click('[data-a=auf]');ok(await H.evaluate(()=>!!PAR),'Aufgeben fragt nach');await D.click('[data-a=auf]');await sleep(500);
 ok(/war’s!/.test(await txt(H))&&/war’s!/.test(await txt(D))&&(await txt(D)).includes('nicht gelöst'),'Auflösung auf allen Geräten');await bild(D,'rennende');await bild(H,'rennendeH');
 const gemalt=p=>p.evaluate(()=>{const c=document.querySelector('.kares .kam');return !!c&&!document.body.classList.contains('kawarte')&&c.getContext('2d').getImageData(600,600,1,1).data[3]===255});
 ok(await gemalt(H)&&await gemalt(B)&&await gemalt(D)&&await gemalt(TV),'Karte ist auf allen Geräten und am Fernseher gemalt');await bild(TV,'tv');
 ok(await H.evaluate(()=>G.pts.join()==='2,3,0,0'),'Punkte: 3 für den Ersten, 2 für den Zweiten');
 await H.evaluate(()=>document.querySelector('.kares button').click());await sleep(300);ok(await H.evaluate(()=>PAR&&G.ort!=='museum'&&G.pts[1]===3),'Nächster Fall, Punkte bleiben');
 await H.evaluate(()=>{G.res[1]=5;PAR.dur=[1];PAR.k=0;PAR.end=Date.now()-2000;PAR.iv=setInterval(parTick,100)});await sleep(600);ok(/war’s!/.test(await txt(H)),'Zeit abgelaufen: Auflösung kommt von selbst');
 await H.evaluate(()=>finish());await sleep(300);ok((await txt(B)).includes('Gewinner: Ben'),'Siegerehrung');
 console.log(errs.length?'Fehler im Browser: '+errs.join(' | '):'  ✓ keine Fehler im Browser');
 await b.close();console.log(fails||errs.length?'FEHLGESCHLAGEN: '+fails:'alles ok');process.exit(fails||errs.length?1:0);
})().catch(e=>{console.error('Abbruch',e.message,errs);process.exit(2)});
