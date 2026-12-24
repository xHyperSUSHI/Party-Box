/* ---------- Kein Alibi (Krimi-Rätsel): allein oder als Wettrennen im Raum ----------
   Daten: krimi-orte.js (Karten KAO), krimi-faelle.js (je Karte ein Fall KAL), krimi-logik.js (KA), krimi-bild.js (Karte und Porträts KAH).
   Das Rätsel läuft komplett auf dem Gerät, das spielt: Der Bildschirm enthält nur den Platzhalter [data-krimi], kaSeek() baut dort das Spiel auf.
   Im Raum ist es eine parallele Eingabe (parBegin, Schritt k): Das Gerät meldet nur, wie viele Personen gesetzt sind (draft), und am Ende die Lösung (sub). */
const KAST=['Leicht','Mittel','Schwer','Sehr schwer','Experte'],KAIDS=KAST.flatMap(s=>Object.keys(KAO).filter(o=>KAO[o].stufe===s));
const KACOL=['#c42a3a','#7a4fa8','#137a75','#27304a','#a86a00','#2f7d45','#1f6cab','#b8336f','#5d5a52'];
const KABEUTE=['Taschenuhr','Tortenstück','Portemonnaie','Glücksring','Konzertkarte','Schokolade'];
const KAC={},kaOrt=id=>KAC[id]||(KAC[id]=KA(KAO[id])),kaFall=id=>kaOrt(id).level(KAL[id][0]);
const kaT=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
const kaGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d}catch(e){return d}},kaPut=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const kaZeiten=()=>kaGet('pb_krimi',{});   // gelöste Karten auf diesem Gerät: {ort: Sekunden}
OPT.krimi={ort:KAIDS[0],rest:1};
const kaRegeln=w=>`<ul><li>In jeder Reihe und jeder Spalte steht genau eine Person.</li><li>Alle sagen die Wahrheit. „Neben“ heißt: direkt daneben, ${w[1]}.</li><li>Wo geklaut wurde, weiß niemand. Setze zuerst alle anderen. Die bestohlene Person gehört in die Reihe und Spalte, die übrig bleiben.</li><li>Wer mit ihr ${w[3]} ist, war’s!</li></ul>`;
GAMES.krimi={name:'Kein Alibi',e:'🔍',tag:'Wer war allein mit dem Opfer?',c:['#7a4fa8','#2b1c38'],min:1,teams:false,
  desc:'Setze alle Personen nach ihren Aussagen auf die Karte und finde heraus, wer geklaut hat. Allein, zusammen an einem Handy oder im Raum als Wettrennen auf derselben Karte.',
  rules:kaRegeln(['Bereich','im selben Bereich','','allein in einem Bereich'])+'<p>Eine falsche Lösung oder ein Tipp kostet Zeit. Im Wettrennen gibt es 3 Punkte für den ersten Platz, 2 für den zweiten und 1 für den dritten.</p>',
  opts:kaOpts,start:()=>kaRun(KAO[G.o.ort]?G.o.ort:KAIDS[0])};
function kaPick(id){sfx.pop();setOpt('krimi','ort',id)}
const kaVon=s=>KAIDS.filter(i=>KAO[i].stufe===s);
function kaStufe(s){const z=kaZeiten(),l=kaVon(s);kaPick(l.find(i=>!z[i])||l[0])}   // springt zur ersten noch ungelösten Karte der Stufe
function kaOpts(){
  const o=OPT.krimi,z=kaZeiten();if(!KAO[o.ort])o.ort=KAIDS[0];const st=KAO[o.ort].stufe,da=kaVon(st);
  return `${NET.on?`<p class="sm" style="margin:0 0 8px">Wenn der Erste fertig ist, haben die anderen noch</p>${seg('krimi','rest',[1,3,0],v=>v?v+' Min.':'Kein Limit')}`:''}
  <div class="kaw"><div class="chips">${KAST.map(s=>`<button class="chip kx${s===st?' on':''}" aria-pressed="${s===st}" onclick="kaStufe('${s}')">${s}</button>`).join('')}</div>
  <div class="kao">${da.map(i=>`<button class="kx${i===o.ort?' on':''}" aria-pressed="${i===o.ort}" onclick="kaPick('${i}')"><img src="${KAO[i].bild}/klein.webp" width="170" height="170" loading="lazy" alt=""><b${KAO[i].n.length>13?' class="lang"':''}>${KAO[i].n}</b><small>${z[i]?`${ic('ok')} Gelöst in ${kaT(z[i])}`:KAO[i].N+' Personen'}</small></button>`).join('')}</div><p class="sm">${da.filter(i=>z[i]).length} von ${da.length} gelöst</p></div>
  <div class="kaun" data-kv="${o.ort}"><p><b>${KAO[o.ort].n}</b> ${KAO[o.ort].satz}</p><button class="go" onclick="startSession('krimi')">Los geht's</button></div>`;
}
/* Karte starten: Wettrennen, sobald im Raum mehr als einer mitspielt, sonst ein gemeinsamer Bildschirm */
function kaRun(id){
  stopAll();OPT.krimi.ort=G.ort=id;optSave();G.res=S.P.map(()=>null);G.prog=S.P.map(()=>0);G.run=Date.now().toString(36);G.race=!!NET.host&&S.P.length>1;G.t0=Date.now()+3000;
  kaSpiel(id);
}
function kaSpiel(id){   // Bildschirm zu den Werten in G; nach dem Neuladen des Gastgebers mit derselben Kennung G.run, damit auf den Geräten alle Figuren stehen bleiben
  const da=(p,h)=>`<div class="ka" data-krimi="${id}" data-run="${p==null?'solo':G.run+'-'+p}"${p==null?'':' data-race="1"'}>${h}<p class="sm">Die Karte wird geladen …</p></div>`;
  if(!G.race){scr(da(null,''));return}
  const rv=`<div class="karv">${S.P.map((n,i)=>`<div data-kr="${i}"><span>${esc(n)}</span><i><u></u></i></div>`).join('')}</div>`;
  parBegin({head:()=>`<div class="sm" style="text-align:center">Kein Alibi: ${KAO[id].n}</div>`,msg:'Alle rätseln am selben Fall. Wer zuerst fertig ist, gewinnt.',done:kaResult,
    steps:[{k:'k',html:p=>devIdx(p)===p?da(p,rv):`<div class="card"><h2>${esc(S.P[p])} ist gerade nicht verbunden</h2><p>Kommt das Handy zurück, geht es dort weiter.</p><button data-sub="k" data-v="auf">Ohne ${esc(S.P[p])} weiter</button></div>`,
      sub:(p,d)=>kaSub(p,d),timeout:()=>{},draft:(p,f)=>{const n=+f.n;if(Number.isInteger(n)&&n>=0&&n<=KAO[id].N&&n!==G.prog[p]){G.prog[p]=n;kaSend()}}}]});
  kaSend();
}
function kaSub(p,d){
  if(d.v==='auf'){G.prog[p]=0;kaSend();return true}
  if(d.v!=='ok'||String(d.f.pos)!==kaFall(G.ort).pos.join(','))return false;
  const erst=G.res.every(x=>x==null);G.res[p]=Math.max(1,Math.round((Date.now()-G.t0)/1000));G.prog[p]=-1;
  if(erst&&G.o.rest&&!PAR.dur){   // der Erste ist fertig: Restzeit für alle anderen
    const ms=G.o.rest*60000;PAR.dur=[ms];PAR.k=0;PAR.end=Date.now()+ms;PAR.id=++PARID;PAR.iv=setInterval(parTick,250);tmrShow(ms);
  }
  kaSend();return true;
}
function kaSend(){NET.m.forEach((m,i)=>{if(i>0)sendTo(m,{t:'ka',s:G.prog})});kaRace(G.prog);tvSync()}
const kaNext=()=>{const z=kaZeiten(),i=KAIDS.indexOf(G.ort);return KAIDS.slice(i+1).concat(KAIDS.slice(0,i)).find(x=>!z[x])||KAIDS[(i+1)%KAIDS.length]};
const kaBrett=(K,sc,h)=>`<div class="kab" style="--n:${K.N};--in:${900/(K.N*100+18)}%">${KAH.draw(K)}<div class="kag">${h}</div>${KAH.schilder(K,sc)}</div>`;
/* Auflösung (für alle sichtbar) */
function kaResult(solo){
  const K=kaOrt(G.ort),C0=kaFall(G.ort),P=K.PPL,t=C0.thief,nx=kaNext();
  if(!G.race&&!G.rec){G.rec=true;zAdd('f','krimi',S.P.length)}
  let h;
  if(G.race){
    const l=S.P.map((n,i)=>[i,G.res[i]]).sort((a,b)=>(a[1]??1e9)-(b[1]??1e9));
    if(G.wert!==G.run){G.wert=G.run;l.forEach(([i,s],k)=>{if(s!=null)G.pts[i]+=Math.max(0,3-k)})}
    h=`<div class="card">${l.map(([i,s],k)=>`<div class="sb"><span style="width:20px;color:var(--mu)">${s==null?'–':k+1+'.'}</span>${av(i,'',30)}<span class="nm" style="width:auto;flex:1">${esc(S.P[i])}</span><span class="pt" style="width:auto">${s==null?'nicht gelöst':kaT(s)}</span></div>`).join('')}</div>${boardHTML(G.pts)}`;
  }else h=`<p>Zeit: <b>${kaT(solo.t)}</b>${solo.pen?` (davon ${solo.pen} s Strafe)`:''}. ${solo.neu?'Neue Bestzeit!':'Bestzeit: '+kaT(kaZeiten()[G.ort]||solo.t)}</p>`;
  const ut=KAH.unter(K),zelle=c=>{const p=C0.pos.indexOf(c);return `<div${ut.has(c)?' class="sl"':''}>${p<0?'':KAH.kopf[p]+(p===t?KAH.kringel():'')}</div>`};
  scr(`<div class="sm" style="text-align:center">Kein Alibi: ${K.ort.n}</div><div class="two ka kares"><div>${kaBrett(K,C0.scene,[...K.MAP].map((_,c)=>zelle(c)).join(''))}</div>
  <div><div class="card kat">${KAH.kopf[t]}<div><div class="big">${P[t]} war’s!</div><p>${P[t]} war ${K.ROOMS[C0.scene].i} allein mit ${P[C0.opfer]} und hat ${P[C0.opfer]}s ${KABEUTE[(KAIDS.indexOf(G.ort)+C0.opfer)%6]} geklaut.</p></div></div>
  ${h}<button data-kv="${nx}" onclick="kaRun('${nx}')">Nächster Fall: ${KAO[nx].n}</button><button class="sec" onclick="gameSetup('krimi')">Andere Karte wählen</button><button class="sec" onclick="${G.race?'finish()':'home()'}">${G.race?'Siegerehrung':'Alle Spiele'}</button></div></div>`);
  if(!G.race||G.res.some(x=>x!=null)){sfx.win();confetti(120,GOLD)}
}

GAMES.krimi.weiter={kaResult:null,kaSpiel(ms,weg){G.t0+=weg;if(G.race)kaSend()}};   // nach dem Neuladen weiterspielen (js/55-weiter.js)

/* ---------- Das Rätsel selbst (auf dem eigenen Gerät) ---------- */
let KAG=null;   // {el, S: Stand, K, C}; Stand (pb_kasp) übersteht Neuladen und erneutes Senden des Bildschirms
function kaSeek(){
  const el=document.querySelector(NET.client?'#app .own [data-krimi]:not([data-an])':'#hw [data-krimi]:not([data-an]),#app [data-krimi]:not([data-an])');
  if(!el||!KAO[el.getAttribute('data-krimi')])return;
  const id=el.getAttribute('data-krimi'),run=el.getAttribute('data-run'),race=el.hasAttribute('data-race'),K=kaOrt(id),C0=kaFall(id),N=K.N,P=K.PPL;
  let s=kaGet('pb_kasp',null),neu=!s||s.ort!==id||s.run!==run||!Array.isArray(s.pos)||s.pos.length!==N;
  if(neu)s={ort:id,run,pos:P.map(()=>null),nt:{},x:{},sel:C0.clues[0].p,mode:'s',log:[],sec:0,pen:0,lock:0,done:0};
  const st=[...(el.querySelector('.karv')?el.querySelectorAll('[data-kr]'):[])].length,rv=st?el.querySelector('.karv').outerHTML:'';
  el.setAttribute('data-an','1');
  const ds=Object.keys(K.OBJ),br=k=>Math.max(K.OBJ[k].n.length*6.6+3,K.ort.ding[k].c[0][1]>1?48:33),su=a=>a.reduce((x,k)=>x+br(k),10),leg=b=>ds.filter(k=>!!K.OBJ[k].block===b);
  el.innerHTML=`<header><h1>${K.ort.n}<small>${K.ort.stufe}</small></h1><button data-a="hp">Regeln</button><b class="katm"></b></header>${rv}
  ${kaBrett(K,null,'')}
  <div class="kalg${su(ds)>370?' voll':''}" style="grid-template-columns:${su(leg(false))}fr ${su(leg(true))}fr">${[false,true].map(b=>`<div class="${b?'nein':'ja'}"><b>${b?'Kein Platz':'Platz für jemand'}</b><span>${leg(b).map(k=>`<i style="flex:${br(k)} 0 auto"><img src="${K.ort.bild}/${k}.webp" alt="">${K.OBJ[k].n}</i>`).join('')}</span></div>`).join('')}</div>
  <div class="kasd"><div class="karg" hidden></div><p class="kams" role="status"></p>
  <div class="katl"><button data-a="s">Buchstabe</button><button data-a="n">Vielleicht</button><button data-a="x">Kreuz</button><button data-a="un" aria-label="Rückgängig"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-3"/></svg></button><button data-a="ti">Tipp</button></div>
  <div class="kavl"></div><button class="kalo go" data-a="lo"></button></div>`;
  KAG={el,s,K,C:C0,race,p:race?+run.split('-')[1]:0};
  kaBind();kaDraw();kaMeld();
  if(s.done){kaFertig();return}
  if(neu&&race){   // alle starten gemeinsam nach 3 Sekunden
    s.cd=3;const cd=document.createElement('div');cd.className='kacd';cd.textContent=3;el.appendChild(cd);const g=KAG;
    const iv=setInterval(()=>{if(KAG!==g){clearInterval(iv);return}if(--s.cd>0){cd.textContent=s.cd;sfx.tick()}else{s.cd=0;clearInterval(iv);cd.remove();sfx.pop();kaSave()}},1000);
  }else if(!neu&&!race&&s.pos.some(x=>x!=null))toast('Weiter, wo du aufgehört hast');
  s.cd=neu&&race?3:0;
}
const kaQ=q=>KAG.el.querySelector(q);
const kaSave=()=>{if(KAG)kaPut('pb_kasp',KAG.s)};
function kaMsg(t,bad){const e=kaQ('.kams');e.textContent=t;e.classList.toggle('bad',!!bad)}
/* Fortschritt an den Gastgeber melden bzw. auf dem eigenen Gerät anzeigen */
function kaMeld(){if(!KAG.race||KAG.s.done)return;const d={p:KAG.p,k:'k',f:{n:String(KAG.s.pos.filter(x=>x!=null).length)}};NET.host?parDraft(0,d):sendC(Object.assign({ty:'draft'},d))}
let KARV=null;
function kaRace(s){
  if(!Array.isArray(s))return;const vor=KARV;KARV=s;
  if(!KAG||!KAG.el.isConnected||!KAG.race)return;
  KAG.el.querySelectorAll('[data-kr]').forEach((e,i)=>{const n=+s[i]||0;e.classList.toggle('fin',n<0);e.querySelector('u').style.width=(n<0?100:n/KAG.K.N*100)+'%'});
  const i=s.findIndex((n,j)=>n<0&&!(vor&&vor[j]<0));
  if(i>=0&&i!==KAG.p&&!KAG.s.done){const e=KAG.el.querySelector(`[data-kr="${i}"] span`);if(e){kaMsg(e.textContent+' hat den Fall gelöst!',1);vib(60)}}
}
function kaZu(c){const K=KAG.K;return KAG.s.pos.some(p=>p!=null&&p!==c&&(K.row(p)===K.row(c)||K.col(p)===K.col(c)))}
function kaDraw(){
  const {s,K,C:F}=KAG,P=K.PPL,ut=KAH.unter(K),bu=p=>`<span style="color:${KACOL[p]}">${P[p][0]}</span>`;
  kaQ('.kag').innerHTML=[...K.MAP].map((_,c)=>{const p=s.pos.indexOf(c),o=K.objAt[c],bl=o&&K.OBJ[o].block,n=s.nt[c]||[],z=!bl&&p<0&&kaZu(c);
    return `<button data-c="${c}" aria-label="${K.ROOMS[K.room(c)].n}${o?', '+K.OBJ[o].n:''}${p>=0?', '+P[p]:''}" class="${p>=0&&p===s.sel?'an':''}${ut.has(c)?' sl':''}">${p>=0?`<span class="kabu" style="--c:${KACOL[p]}">${P[p][0]}</span>`:s.x[c]&&!bl?KAH.kreuz():z?KAH.kreuz().replace('kr','kr au'):n.length?`<span class="kant">${n.map(bu).join('')}</span>`:''}</button>`}).join('');
  kaQ('.kag').classList.toggle('zieh',s.mode==='x');
  const karte=(p,t,op,i=-1)=>`<button class="${op?'op ':''}${s.pos[p]!=null?'da ':''}${s.tip&&(s.tip.cl.includes(i)||(op&&s.tip.p===p))?'tip ':''}${F.clues.some(k=>k.p===p&&k.q===s.sel)&&s.sel!==p?'ueb':''}" data-p="${p}" aria-pressed="${s.sel===p}">${KAH.kopf[p]}<span><strong><i style="color:${KACOL[p]}">${P[p][0]}</i>${P[p].slice(1)}</strong>${t}</span>${F.clues.some(k=>k.p===p&&k.q===s.sel)&&s.sel!==p?`<small>über ${P[s.sel]}</small>`:''}</button>`;
  kaQ('.kavl').innerHTML=(K.ort.voll?'<p>Kein Bereich war leer: In jedem stand mindestens eine Person.</p>':'')+F.clues.map((c,i)=>karte(c.p,K.text(c),0,i)).join('')+karte(F.opfer,'<em>Bestohlen</em> Ich war <b>allein mit dem Dieb</b>.',1);
  KAG.el.querySelectorAll('.katl [data-a]').forEach(b=>b.setAttribute('aria-pressed',b.getAttribute('data-a')===s.mode));
  kaKnopf();
}
function kaKnopf(){
  const {s,K}=KAG,n=s.pos.filter(p=>p!=null).length,b=kaQ('.kalo');
  b.disabled=n<K.N||s.lock>0||!!s.done;b.textContent=s.done?'Gelöst!':s.lock>0?`Nochmal in ${s.lock} s`:n<K.N?`${n} von ${K.N} gesetzt`:'Fall lösen';
  kaQ('.katm').textContent=kaT(s.sec+s.pen);
}
const kaMerk=()=>{const s=KAG.s;s.log.push(JSON.stringify([s.pos,s.nt,s.x]));if(s.log.length>60)s.log.shift()};
const kaWeiter=()=>{const s=KAG.s,N=KAG.K.N,i=s.pos.map((_,k)=>(s.sel+k+1)%N).find(p=>s.pos[p]==null);if(i!=null)s.sel=i};
const kaNach=()=>{kaDraw();kaSave();kaMeld()};
/* Person setzen: Ihre „Vielleicht“-Buchstaben verschwinden überall (Rückgängig holt sie zurück) */
function kaSetz(p,c){const s=KAG.s;s.pos[p]=c;delete s.x[c];for(const k in s.nt){s.nt[k]=s.nt[k].filter(q=>q!==p);if(!s.nt[k].length)delete s.nt[k]}}
function kaTap(c){
  const {s,K}=KAG,o=K.objAt[c],p=s.pos.indexOf(c);if(s.done)return;
  if(o&&K.OBJ[o].block)return kaMsg(`${K.OBJ[o].n}: Hier kann niemand stehen.`);
  kaMsg(o?K.OBJ[o].n+' '+K.ROOMS[K.room(c)].i+'.':'');
  if(p>=0){kaMerk();s.sel=p;s.pos[p]=null}
  else if(s.mode==='x'){kaMerk();s.x[c]?delete s.x[c]:s.x[c]=1}
  else if(kaZu(c)&&!(s.mode==='s'&&!s.pos.some((q,i)=>i!==s.sel&&q!=null&&(K.row(q)===K.row(c)||K.col(q)===K.col(c)))))return kaMsg('In dieser Reihe oder Spalte steht schon jemand.',1);
  else if(s.mode==='n'){kaMerk();const n=s.nt[c]||[];s.nt[c]=n.includes(s.sel)?n.filter(q=>q!==s.sel):[...n,s.sel].sort()}
  else{kaMerk();kaSetz(s.sel,c);kaWeiter()}
  s.tip=null;vib(8);kaNach();
}
function kaLos(){
  const {s,K,C:F,race}=KAG;if(s.done||s.lock>0||s.pos.some(x=>x==null))return;
  if(!K.valid(F,s.pos)){s.lock=30;if(!race)s.pen+=30;sfx.bad();kaMsg(race?'Da stimmt etwas nicht. Du kannst umsetzen, aber erst in 30 Sekunden wieder prüfen.':'Da stimmt etwas nicht. 30 Sekunden Strafe.',1);kaKnopf();kaSave();return}
  s.done=1;const z=kaZeiten(),t=Math.max(1,s.sec+s.pen);s.neu=!z[s.ort]||t<z[s.ort];if(s.neu){z[s.ort]=t;kaPut('pb_krimi',z)}
  kaSave();kaFertig();
}
function kaFertig(){   // Gelöst: allein direkt zur Auflösung, im Raum an den Gastgeber (wird wiederholt, bis der Bildschirm wechselt)
  const {s,race,p}=KAG;kaKnopf();
  if(!race){try{localStorage.removeItem('pb_kasp')}catch(e){}KAG=null;kaResult({t:Math.max(1,s.sec+s.pen),pen:s.pen,neu:s.neu});return}
  kaMsg('Gelöst!');kaAb('ok',{pos:s.pos.join(',')});
}
function kaAb(v,f){const d={p:KAG.p,k:'k',v,f:f||{}};NET.host?parSub(0,d):sendC(Object.assign({ty:'sub'},d))}
/* Tipp in zwei Stufen: erst zeigen, welche Aussagen weiterhelfen, beim zweiten Mal die Person setzen */
function kaTipp(){
  const {s,K,C:F,race}=KAG,P=K.PPL,kosten=n=>race?`Prüfen geht erst in ${n} Sekunden wieder.`:`Das kostet ${n} Sekunden.`,preis=n=>{race?s.lock=Math.max(s.lock,n):s.pen+=n};
  if(!s.tip){
    const fa=P.map((_,p)=>p).filter(p=>s.pos[p]!=null&&s.pos[p]!==F.pos[p]),t=K.schritt(F,s.pos,fa);if(!t)return kaMsg('Alle stehen richtig. Du kannst den Fall lösen.');
    const n=P[t.p],wer=t.cl.map(i=>P[F.clues[i].p]);s.tip={p:t.p,cl:t.cl};s.sel=t.p;preis(10);
    kaDraw();kaSave();
    kaMsg((fa.length?`${P[fa[0]]} steht noch nicht richtig. `:'')+(t.art==='r'?`In Reihe ${t.v} von oben kann nur noch ${n} stehen.`:t.art==='s'?`In Spalte ${t.v} von links kann nur noch ${n} stehen.`
      :t.art==='w'?`Als Nächstes lässt sich ${n} finden. Streiche dafür alle Felder, die nicht mehr gehen.`:!wer.length?`Für ${n} ist nur noch ein Feld frei.`
      :wer.length===1?`Was ${wer[0]} sagt, lässt für ${n} nur ein Feld übrig.`:`Was ${wer.slice(0,-1).join(', ')} und ${wer[wer.length-1]} sagen, lässt für ${n} zusammen nur ein Feld übrig.`)+` ${kosten(10)} Nochmal „Tipp“ setzt ${n}.`);
    const m=KAG.el.querySelector('.kavl .tip');if(m)m.scrollIntoView({block:'nearest'});return}
  const p=s.tip.p,c=F.pos[p];s.tip=null;kaMerk();s.pos=s.pos.map((q,i)=>i!==p&&q!=null&&(K.row(q)===K.row(c)||K.col(q)===K.col(c))?null:q);kaSetz(p,c);preis(20);
  if(s.sel===p)kaWeiter();kaMsg(`${P[p]} steht jetzt richtig. ${kosten(20)}`);kaNach();
}
function kaHilfe(){
  const e=kaQ('.karg');e.hidden=!e.hidden;if(e.hidden)return;
  e.innerHTML=kaRegeln(KAG.K.ort.wo)+`<button data-a="hp" class="go">Weiter rätseln</button><button data-a="${KAG.race?'auf':'neu'}">${KAG.race?'Aufgeben':'Von vorn anfangen'}</button>`;e.scrollIntoView({block:'nearest'});
}
/* Kreuz-Stift: über mehrere Felder streichen; der erste Strich bestimmt, ob gesetzt oder radiert wird */
let KAZ=null,KAS=0;
function kaBind(){
  const el=KAG.el,g=kaQ('.kag'),fest=c=>{const {s,K}=KAG,o=K.objAt[c];return (o&&K.OBJ[o].block)||s.pos.includes(c)};
  const feld=e=>{const b=document.elementFromPoint(e.clientX,e.clientY),z=b&&b.closest('.kag [data-c]');return z?+z.getAttribute('data-c'):-1};
  const strich=c=>{if(!fest(c))KAZ.an?KAG.s.x[c]=1:delete KAG.s.x[c]};
  g.addEventListener('pointerdown',e=>{const c=feld(e);if(KAG&&KAG.s.mode==='x'&&!KAG.s.done&&c>=0&&!fest(c)){KAZ={a:c,an:!KAG.s.x[c],los:0};try{g.setPointerCapture(e.pointerId)}catch(_){}}});
  g.addEventListener('pointermove',e=>{if(!KAZ||!KAG)return;const c=feld(e);if(c<0||c===KAZ.b||(!KAZ.los&&c===KAZ.a))return;if(!KAZ.los){KAZ.los=1;kaMerk();strich(KAZ.a)}KAZ.b=c;strich(c);kaDraw()});
  const ende=e=>{if(!KAZ)return;if(KAZ.los){KAS=Date.now();kaSave()}else if(e.type==='pointerup'&&KAG){KAS=Date.now();kaTap(KAZ.a)}KAZ=null};
  g.addEventListener('pointerup',ende);g.addEventListener('pointercancel',ende);
  el.addEventListener('click',e=>{
    if(!KAG||KAG.el!==el)return;const s=KAG.s,b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-c')){if(Date.now()-KAS>80)kaTap(+b.getAttribute('data-c'));return}
    if(b.hasAttribute('data-p')){s.sel=+b.getAttribute('data-p');kaDraw();return}
    const a=b.getAttribute('data-a');
    if('snx'.includes(a)){s.mode=a;kaMsg({s:'',n:'Tippe Felder an, in denen die gewählte Person sein könnte.',x:'Tippe oder streiche über Felder, in denen niemand ist.'}[a]);kaDraw()}
    else if(a==='un'){const l=s.log.pop();if(l&&!s.done){[s.pos,s.nt,s.x]=JSON.parse(l);s.tip=null;kaNach()}}
    else if(a==='ti'){if(!s.done)kaTipp()}
    else if(a==='lo')kaLos();
    else if(a==='hp')kaHilfe();
    else if(a==='auf'){if(b.dataset.ja){s.done=2;kaAb('auf')}else{b.dataset.ja=1;b.textContent='Wirklich aufgeben?'}}
    else if(a==='neu'){try{localStorage.removeItem('pb_kasp')}catch(_){}KAG=null;kaRun(s.ort)}
  });
}
setInterval(()=>{
  if(!KAG)return;if(!KAG.el.isConnected){KAG=null;return}
  const s=KAG.s;if(document.hidden||s.cd||document.body.classList.contains('kawarte'))return;   // Uhr steht, bis die Karte da ist
  if(s.done){if(KAG.race&&++s.wdh%4===0)s.done===2?kaAb('auf'):kaAb('ok',{pos:s.pos.join(',')});s.wdh=s.wdh||1;return}
  s.sec++;if(s.lock>0&&!--s.lock)kaMsg('');
  kaKnopf();kaSave();
},1000);
