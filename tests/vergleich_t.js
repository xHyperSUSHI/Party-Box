const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});const errs=[];const p=await b.newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForSelector('#app .screen');
 const r=await p.evaluate(()=>{
  const all=[].concat(Q,...Object.values(QX)),out={};
  for(const g of GEN)for(let i=0;i<150;i++)all.push(g());
  // Fragen mit Einheit, die die Tabelle nicht kennt, sind Mengen (Stück): Maßeinheiten dürfen dort nicht landen
  const mass=/^(mm|cm|m|km|Mio\. km|g|kg|t|km\/h|°C|m²|km²|Mio\. km²|kcal|%|Jahr|Jahre|s|Sekunden|Minuten|Stunden|Tage|Monate|Mio\. Jahre|Mrd\. Jahre)$/;
  out.un=all.filter(q=>mass.test(q[2])&&arArt(q)==='menge').map(q=>q[0]+' '+q[2]);
  out.art=all.filter(q=>!ARMASS[arArt(q)]).map(q=>q[0]);
  const art=t=>arArt(all.find(q=>q[0].startsWith(t)));
  out.bsp=[art('Wie hoch ist die Zugspitze'),art('Wie lang wird ein Blauwal'),art('Wie tief ist der Bodensee'),art('Wie lang ist der Rhein')].join();
  out.mark=[];
  for(const q of all){const a=Math.abs(q[1]),von=q[2]==='Jahr'?q[1]-200:q[1]<0?q[1]*1.5:0,bis=q[2]==='Jahr'?q[1]+100:von+a*2;
   const m=arMarken(q,von,bis);if(m.length>3||m.some(([k,v])=>!k||!isFinite(v)||v<von||v>bis||Math.abs(v-q[1])<(bis-von)*.05))out.mark.push(q[0])}
  return out;
 });
 ok(!r.un.length&&!r.art.length,'Jede Frage mit Maßeinheit hat eine Vergleichsart '+r.un.concat(r.art).slice(0,5));
 ok(r.bsp==='hoehe,laenge,tiefe,laenge','Höhe, Länge und Tiefe richtig erkannt: '+r.bsp);
 ok(await p.evaluate(()=>Object.values(ARMASS).every(l=>l.every(([k])=>k.length<=16))),'Namen der Marken sind kurz genug');
 ok(!r.mark.length,'Marken liegen im Bild und nie auf der Antwort '+r.mark.slice(0,5));
 console.log('Fehler:',errs.length?errs:'keine');await b.close();process.exit(fails||errs.length?1:0);
})().catch(e=>{console.error('Abbruch',e);process.exit(2)});
