/* ================= Eigene Fragen (Familie) =================
   Auf jedem Gerät selbst geschrieben, gespeichert nur dort (pb_own): [{q:Frage, a:Antwort, w:Verfasser}], w leer = Besitzer dieses Geräts.
   Antwort mit Zahl („12 km“) → Arschkarte, alles andere → Bluff. Im Raum bringt jedes Handy seine Fragen mit (Paket 'own', nur im Speicher
   des Gastgebers). Wer die Frage geschrieben hat, kennt die Antwort und setzt beim Raten aus (G.au). Nichts davon geht ins Repo oder in die Meldeliste. */
const OWN_MAX=60,OWNK='pb_own';
const ownKey=q=>q.toLowerCase().replace(/[^a-z0-9äöüß]/g,'');
function ownOk(l){   // eigene Daten, fremde Pakete und Links: nur kurze Texte, keine doppelten Fragen
  if(!Array.isArray(l))return [];const seen=new Set(),out=[],t=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'';
  for(const x of l.slice(0,OWN_MAX)){if(!x||typeof x!=='object')continue;const q=t(x.q,160),a=t(x.a,60),k=ownKey(q);if(!k||!a||seen.has(k))continue;seen.add(k);out.push({q,a,w:t(x.w,16)})}
  return out;
}
function ownGet(){try{return ownOk(JSON.parse(localStorage.getItem(OWNK)||'[]'))}catch(e){return []}}
function ownSet(l){try{localStorage.setItem(OWNK,JSON.stringify(l));return true}catch(e){return false}}
const ownMe=()=>NET.host?NET.m[0].name:(profGet().n||myName());
function ownNum(a,q){   // „12“, „3,5 km“, „1.200 €“ → [Zahl, Einheit], sonst null
  const m=/^(-?(?:\d{1,3}(?:\.\d{3})+|\d{1,12})(?:,\d{1,3})?)(?:\s*([€%])|\s+([^\s\d]{1,14}))?$/.exec(a);if(!m)return null;
  const v=arParse(m[1]);if(!v)return null;
  const u=m[2]||m[3]||'';
  return [v,!u&&Number.isInteger(v)&&v>=1000&&v<=2100&&/jahr|wann/i.test(q)?'Jahr':u];
}
function ownAll(){   // alles, was gerade verfügbar ist: dieses Gerät und im Raum die Handys der anderen
  const out=[],seen=new Set(),add=(l,me)=>l.forEach(x=>{const k=ownKey(x.q);if(seen.has(k))return;seen.add(k);out.push({q:x.q,a:x.a,w:x.w||me})});
  add(ownGet(),ownMe());if(NET.host)NET.m.forEach((m,i)=>{if(i>0&&m.own)add(m.own,m.name)});
  return out;
}
const ownIdx=(w,ps)=>{const k=(w||'').trim().toLowerCase();return k?ps.findIndex(n=>n.trim().toLowerCase()===k):-1};
function ownFor(g){   // als Spielfragen im Format der jeweiligen Liste
  const ps=S.P||S.names,out=[];
  ownAll().forEach(x=>{
    const n=ownNum(x.a,x.q);if((g==='arsch')!==!!n)return;
    if(n&&ps.length<3&&ownIdx(x.w,ps)>=0)return;   // zu zweit könnte nur einer schätzen
    if(!n&&!norm(x.a))return;
    const q=n?[x.q,n[0],n[1]]:[x.q,x.a];q.own=x.w||' ';out.push(q);
  });
  return out;
}
const ownAu=q=>{const i=q.own?ownIdx(q.own,S.P):-1;return i<0?null:i};   // Spielerindex des Verfassers
/* ---------- Auswahl vor dem Spiel ---------- */
function ownRow(g){
  const n=ownFor(g).length;
  return `<div class="ownr">${n?`<span class="chip ${OPT[g].own?'on':''}" onclick="ownTog('${g}',this)">${ic('pen')} Eigene (${n})</span>`:''}<button class="sec" onclick="ownScreen('${g}')">${ic('pen')} Eigene Fragen schreiben</button></div>`;
}
function ownTog(g,el){OPT[g].own=!OPT[g].own;el.classList.toggle('on',OPT[g].own)}
/* ---------- Schreiben und verwalten ---------- */
let OWB='',OWE='';   // OWB: wohin „Zurück“ führt (Spiel oder leer = Einstellungen), OWE: Meldung unter den Feldern
function ownScreen(back){
  if(back!=null)OWB=back;
  setLive(false);stopAll();TH=['var(--red2)','var(--red)'];S.P=null;const l=ownGet();
  scr(`${topb('ownBack()','Eigene Fragen')}
  <div class="card"><h2>Neue Frage</h2><input id="owq" maxlength="160" autocomplete="off" enterkeyhint="next" placeholder="Wer hat Omas Vase zerbrochen?">
  <input id="owa" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="Antwort, z. B. Onkel Karl" oninput="ownHint()"><p class="sm" id="owh" style="margin:8px 0 0"></p>
  <button onclick="ownAdd()">Speichern</button></div>
  ${l.length?l.map((x,i)=>`<div class="card owi"><div class="q" style="font-size:18px">${esc(x.q)}</div><p style="margin:6px 0 0">${x.w?`<span class="sm">von ${esc(x.w)} · </span><span class="owv" role="button" tabindex="0" onclick="this.textContent=ownGet()[${i}].a">Antwort zeigen</span>`:`<b style="color:var(--tx)">${esc(x.a)}</b>`}</p>
  <div class="ownf"><span class="sm">${ownNum(x.a,x.q)?'Arschkarte':'Bluff'}</span><button class="sec" onclick="ownDel(${i})">Löschen</button></div></div>`).join(''):''}
  ${l.length?'<button class="sec" onclick="ownShare()">'+ic('link')+' Fragen sichern oder verschicken</button>':''}
  <p class="sm">${kIn()?'Die Fragen liegen in deinem Account und sind auf allen deinen Geräten da.':'Die Fragen bleiben auf diesem Handy.'} Spielst du in einem Raum mit, sind sie automatisch dabei. Bei deiner eigenen Frage setzt du beim Raten aus.</p>`);
  ownHint();
}
function ownHint(){
  const e=$('owh');if(!e)return;const a=$('owa').value.trim();
  e.textContent=OWE||(!a?'Antwort mit Zahl (z. B. „12 km“) kommt bei Arschkarte dran, alles andere bei Bluff.':ownNum(a,$('owq').value)?'Kommt bei Arschkarte dran.':'Kommt bei Bluff dran.');OWE='';
}
function ownBack(){if(OWB&&GAMES[OWB])gameSetup(OWB);else settings()}
function ownAdd(){
  const x=ownOk([{q:$('owq').value,a:$('owa').value}])[0],l=ownGet();
  if(!x){OWE='Bitte Frage und Antwort eintragen.';ownHint();return}
  if(l.some(y=>ownKey(y.q)===ownKey(x.q))){OWE='Diese Frage gibt es schon.';ownHint();return}
  if(l.length>=OWN_MAX){OWE='Mehr als '+OWN_MAX+' Fragen passen nicht. Lösche zuerst eine.';ownHint();return}
  if(!ownNum(x.a,x.q)&&!norm(x.a)){OWE='Die Antwort braucht Buchstaben oder eine Zahl.';ownHint();return}
  if(!ownSet([x].concat(l))){OWE='Speichern hat nicht geklappt (Speicher gesperrt?).';ownHint();return}
  const g=ownNum(x.a,x.q)?'arsch':'bluff';OPT[g].own=true;sfx.ok();toast('Gespeichert');ownScreen();$('owq').focus();
}
function ownDel(i){const l=ownGet(),x=l[i];if(!x||!confirm('Diese Frage löschen?\n\n'+x.q))return;l.splice(i,1);ownSet(l);keepScroll(()=>ownScreen())}
/* ---------- Link zum Sichern und Verschicken: die Fragen stehen hinter dem # und gehen damit nicht an den Server ---------- */
const ownLink=()=>{
  const b=new TextEncoder().encode(JSON.stringify(ownGet().map(x=>[x.q,x.a,x.w||ownMe()])));let s='';b.forEach(c=>s+=String.fromCharCode(c));
  return (famCode()?location.origin+'/f/'+famCode():location.href.split('#')[0])+'#fragen='+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
};
function ownShare(){
  const link=ownLink();
  try{if(navigator.share){navigator.share({title:'Party Box',text:'Eigene Fragen für die Party Box',url:link}).catch(()=>{});return}}catch(e){}
  try{navigator.clipboard.writeText(link).then(()=>toast('Link kopiert'),()=>toast('Kopieren hat nicht geklappt'))}catch(e){toast('Kopieren hat nicht geklappt')}
}
let OWI=null;   // Fragen aus einem geöffneten Link, warten auf „Übernehmen“
(function(){
  const m=/^#fragen=([\w-]{1,40000})$/.exec(location.hash||'');if(!m)return;history.replaceState(null,'',location.pathname);OWI=[];
  try{const s=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),l=JSON.parse(new TextDecoder().decode(Uint8Array.from(s,c=>c.charCodeAt(0))));OWI=ownOk(l.map(x=>({q:x[0],a:x[1],w:x[2]})))}catch(e){}
})();
function ownImport(){
  const me=(profGet().n||myName()||'').toLowerCase(),have=new Set(ownGet().map(x=>ownKey(x.q))),neu=OWI.filter(x=>!have.has(ownKey(x.q)));
  OWI=neu.map(x=>x.w.toLowerCase()===me?{q:x.q,a:x.a,w:''}:x);const n=OWI.length,ws=[...new Set(OWI.map(x=>x.w).filter(Boolean))];
  scr(`${logo('Eigene Fragen',1)}<div class="card"><h2>${n?(n===1?'1 neue Frage':n+' neue Fragen')+(ws.length?' von '+esc(ws.join(', ')):''):'Keine neuen Fragen'}</h2>
  <p style="margin:0">${n?'Auf diesem Handy speichern? Die Antworten bleiben verdeckt, damit du mitraten kannst.':'In diesem Link ist nichts, was du nicht schon hast.'}</p>${n?'<button onclick="ownTake()">Speichern</button>':''}<button class="sec" onclick="OWI=null;startScreen()">${n?'Nicht speichern':'Weiter'}</button></div>`);
}
function ownTake(){
  const l=ownGet(),n=OWI.slice(0,OWN_MAX-l.length),all=OWI.length;OWI=null;
  if(!ownSet(l.concat(n))){toast('Speichern hat nicht geklappt');startScreen();return}
  toast(n.length<all?`Nur ${n.length} von ${all} passten noch rein`:'Gespeichert');startScreen();
}
