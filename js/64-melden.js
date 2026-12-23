/* ================= „Frage stimmt nicht“ =================
   Knopf unter der Auflösung (Arschkarte, Bluff, Mehr oder weniger). Die Meldung geht an den eigenen Server (server/relay.js) und liegt nur dort,
   ohne Namen. Lesen kann die Liste nur, wer den geheimen Listen-Link hat (setup.sh zeigt ihn an): …#liste=SCHLÜSSEL, gemerkt in pb_lk.
   Ohne eigenen Server (GitHub Pages, lokal) gibt es den Knopf nicht. */
const RPR=['Antwort ist falsch','Frage ist unklar','Veraltet','Passt nicht für alle'];
const RPN={arsch:'Arschkarte',bluff:'Bluff',hilo:'Mehr oder weniger'};
const rpOn=()=>RELAY;
const rpKey=()=>{try{return localStorage.getItem('pb_lk')||''}catch(e){return ''}};
let RPL=false,RPQ=null,RPW=null;   // RPL: Start über den Listen-Link, RPQ: gerade gemeldete Frage, RPW: gewählter Grund
(function(){const m=/^#liste=([0-9a-f]{32})$/.exec(location.hash||'');if(!m)return;try{localStorage.setItem('pb_lk',m[1])}catch(e){}history.replaceState(null,'',location.pathname);RPL=true})();
function rpBtn(g,q,a){return rpOn()?`<button class="sec rpb" data-rp="${esc(JSON.stringify([g,q,a]))}">⚑ Frage stimmt nicht</button>`:''}
// Läuft auf jedem Gerät für sich (auch bei Mitspielern), der Gastgeber und das Spiel merken nichts davon
document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-rp]');if(!t||!app.contains(t))return;
  e.stopImmediatePropagation();e.preventDefault();
  let d;try{d=JSON.parse(t.getAttribute('data-rp'))}catch(x){return}
  if(Array.isArray(d)&&d.length===3)rpAsk(d.map(String));
},true);
function rpAsk(d){
  if($('rpd'))return;RPQ=d;RPW=null;
  const o=document.createElement('div');o.className='pk';o.id='rpd';o.style.zIndex=70;
  o.innerHTML=`<div><h2>Was stimmt nicht?</h2><p style="margin:-4px 0 12px">${esc(d[1])}<br><b style="color:var(--tx)">${esc(d[2])}</b></p>
  <div class="chips">${RPR.map((r,i)=>`<span class="chip" role="button" tabindex="0" onclick="rpWhy(${i},this)">${r}</span>`).join('')}</div>
  <input id="rpx" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Was wäre richtig? (freiwillig)">
  <button onclick="rpGo()">Melden</button><button class="sec" onclick="rpNo()">Abbrechen</button></div>`;
  document.body.appendChild(o);
}
function rpWhy(i,el){RPW=i;document.querySelectorAll('#rpd .chip').forEach(c=>c.classList.toggle('on',c===el))}
function rpNo(){const o=$('rpd');if(o)o.remove()}
function rpGo(){
  const x=$('rpx').value.trim();
  if(RPW==null&&!x){toast('Tippe an, was nicht stimmt');return}
  const l=rpWait();l.push({g:RPQ[0],q:RPQ[1].slice(0,300),a:RPQ[2].slice(0,200),r:RPW==null?-1:RPW,x:x.slice(0,200)});rpStore(l.slice(-30));
  rpNo();toast('Danke, ist gemeldet');rpSend();
}
/* Meldungen warten auf dem Gerät (pb_rep), bis der Server sie bestätigt hat: klappt auch bei Funkloch */
function rpWait(){try{const l=JSON.parse(localStorage.getItem('pb_rep')||'[]');return Array.isArray(l)?l:[]}catch(e){return []}}
function rpStore(l){try{l.length?localStorage.setItem('pb_rep',JSON.stringify(l)):localStorage.removeItem('pb_rep')}catch(e){}}
let RPB=false;
async function rpSend(){
  if(RPB||!rpOn())return;RPB=true;
  try{for(let l=rpWait();l.length;l=rpWait()){const r=await rpCall(Object.assign({k:'rep'},l[0]));if(!r||!r.ok)break;rpStore(rpWait().slice(1))}}catch(e){}
  RPB=false;
}
function rpCall(m){   // eine Frage an den Server, eine Antwort (null = nicht erreichbar)
  return new Promise(res=>{
    let w,t;const end=v=>{clearTimeout(t);res(v);try{w.close()}catch(e){}};
    t=setTimeout(()=>end(null),8000);
    try{w=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws')}catch(e){end(null);return}
    w.onopen=()=>w.send('{"k":"hello"}');
    w.onclose=()=>end(null);
    w.onmessage=ev=>{let d;try{d=JSON.parse(ev.data)}catch(e){return}if(d.k==='open')w.send(JSON.stringify(m));else if(d.k===m.k)end(d)};
  });
}
if(rpOn())setTimeout(rpSend,4000);
/* ---------- Die Liste (nur mit Schlüssel) ---------- */
let RPI=[];
async function rpList(){
  setLive(false);stopAll();TH=['var(--red2)','var(--red)'];
  const top=`<button class="sec back" onclick="home()">← Spiele</button>${logo('Gemeldete Fragen',1)}`;
  scr(`${top}<div class="card" id="rpl"><p style="margin:0">Wird geladen …</p></div>`);
  const r=await rpCall({k:'list',key:rpKey()});
  if(!$('rpl'))return;
  if(!r||!r.ok){$('rpl').innerHTML=`<p style="margin:0">${!r?'Keine Verbindung zum Server. Versuche es gleich nochmal.':'Der Listen-Link stimmt nicht (mehr) oder die Liste ist auf dem Server noch nicht eingerichtet.'}</p>`;return}
  RPI=r.items;
  scr(`${top}${RPI.length?`<button class="sec" onclick="rpCopy()">📋 Alles kopieren (${RPI.length})</button>`:'<div class="card" id="rpl"><p style="margin:0">Keine Meldungen offen. 🎉</p></div>'}
  ${RPI.map(i=>`<div class="card rpi"><div class="sm">${esc(RPN[i.g]||i.g)} · ${new Date(i.t).toLocaleDateString('de-DE')}${i.n>1?` · ${i.n}× gemeldet`:''}</div>
  <div class="q" style="font-size:18px;margin:6px 0">${esc(i.q)}</div><p style="margin:0">Antwort im Spiel: <b style="color:var(--tx)">${esc(i.a)}</b></p>
  <p style="margin:6px 0 0">${rpWhys(i).map(esc).join('<br>')}</p>
  <button class="sec" onclick="rpDone('${esc(i.id)}',this)">✓ Erledigt</button></div>`).join('')}`);
}
const rpWhys=i=>i.r.map((n,k)=>n?RPR[k]+(n>1?` (${n}×)`:''):'').filter(Boolean).concat(i.x.map(x=>'„'+x+'“'));
async function rpDone(id,b){
  b.disabled=true;const r=await rpCall({k:'done',key:rpKey(),id});
  if(r&&r.ok)rpList();else{b.disabled=false;toast('Hat nicht geklappt, versuche es nochmal')}
}
function rpCopy(){
  const t='Gemeldete Fragen in der Party Box:\n\n'+RPI.map(i=>`- ${RPN[i.g]||i.g}: ${i.q}\n  Antwort im Spiel: ${i.a}\n  Meldung: ${rpWhys(i).join('; ')}`).join('\n');
  try{navigator.clipboard.writeText(t).then(()=>toast('Kopiert'),()=>toast('Kopieren hat nicht geklappt'))}catch(e){toast('Kopieren hat nicht geklappt')}
}
