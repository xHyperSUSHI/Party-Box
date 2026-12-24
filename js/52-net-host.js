/* ---------- Host: Lobby ---------- */
function onlineMenu(){
  setLive(false);stopAll();ACT=null;PERM=null;NET.scr=null;TH=['var(--red2)','var(--red)'];
  const nm=myName()||(/^Spieler \d+$/.test((S.names[0]||'').trim())?'':(S.names[0]||''));
  scr(`${topb('startScreen()','Raum öffnen')}
  <div class="card"><h2>Wie heißt du?</h2><input id="myn" maxlength="16" value="${esc(nm)}" placeholder="Dein Name" autocomplete="off" enterkeyhint="go"><button onclick="netHostStart()">Raum öffnen</button>${profMini('online')}</div>
  <p class="sm">Danach bekommst du einen QR-Code für die anderen. Lass die Party Box auf deinem Handy offen, solange ihr spielt.</p>`);
  if(!nm){const e=$('myn');if(e)e.focus()}
}
function netStatus(txt,back){
  scr(`${logo('Online')}<div class="card" style="text-align:center"><div style="font-size:42px">${gico('boxs',96)}</div><p style="margin:8px 0 0">${txt}</p></div>${back?`<button class="sec" onclick="${back}">Zurück</button>`:''}`);
}
function netHostStart(name){   // name: schon bekannt (Einstieg), sonst aus dem Feld
  const e=$('myn'),n=cleanName(name||(e?e.value:''),'');
  if(!n){toast('Bitte einen Namen eingeben');if(e)e.focus();return}
  setMyName(n);
  if(!window.Peer){toast('Online ist hier nicht verfügbar');return}
  netStatus('Raum wird geöffnet …');
  netTryHost(0,n);
}
function netTryHost(tries,name){
  const code=netCode();let opened=false;
  let p;try{p=newPeer(PRE+code)}catch(e){netStatus('Verbindung nicht möglich.','onlineMenu()');return}
  p.on('error',e=>{
    if(e&&e.type==='unavailable-id'&&tries<6){try{p.destroy()}catch(_){}netTryHost(tries+1,name);return}
    if(!opened)netStatus('Keine Verbindung zum Server ('+((e&&e.type)||'Fehler')+').<br><span class="sm">Prüfe dein Internet und versuche es nochmal.</span>','onlineMenu()');
    else toast('Netzwerk: '+((e&&e.type)||'Fehler'));
  });
  p.on('disconnected',()=>{if(opened&&NET.peer===p){try{p.reconnect()}catch(e){}}});
  p.on('open',()=>{
    opened=true;lostInfo=null;sessClear();NET.peer=p;NET.on=true;NET.host=true;NET.client=false;NET.code=code;NET.inGame=false;
    NET.localNames=S.names.slice();
    NET.m=[{name,av:charLocal(name),conn:null,last:Date.now(),view:'mirror',perm:true}];S.names=[name];
    startMirror();wake();hbStart();
    p.on('connection',netOnConn);
    hostSave();lobbyScreen();zAdd('r');
  });
}
/* Host-Lobby merken: Wird die Seite im Hintergrund vom System beendet/neu geladen, baut der Host die Lobby beim nächsten Start unter
   demselben Code wieder auf; die Mitspieler warten ja bis zu 3 Minuten und verbinden sich dann still neu. Ein laufendes Spiel geht danach weiter (js/55-weiter.js). */
function hostSave(){try{if(NET.host&&NET.code&&NET.m&&NET.m[0])localStorage.setItem('pb_host',JSON.stringify({code:NET.code,name:NET.m[0].name,t:Date.now()}))}catch(e){}}
function hostClear(){try{localStorage.removeItem('pb_host')}catch(e){}}
function hostGet(){try{const x=JSON.parse(localStorage.getItem('pb_host')||'null');if(x&&x.code&&x.name&&Date.now()-x.t<SESS_MAX)return x}catch(e){}return null}
let HREST=0;   // zählt Wiederherstellungen: abgebrochene Versuche dürfen den Raum nicht mehr öffnen
function hostRestoreCancel(){HREST++;hostClear();home()}
function netHostRestore(h,tries){
  tries=tries||0;const run=tries?HREST:++HREST;
  if(tries===0)netStatus('Raum '+esc(h.code)+' wird wiederhergestellt …<br><span class="sm">Deine Mitspieler warten und kommen gleich zurück.</span>','hostRestoreCancel()');
  let p;try{p=newPeer(PRE+h.code)}catch(e){hostClear();home();return}
  let opened=false;
  p.on('error',e=>{
    if(run!==HREST)return;
    if(opened){if(!(e&&e.type==='unavailable-id'))toast('Netzwerk: '+((e&&e.type)||'Fehler'));return}
    try{p.destroy()}catch(_){}
    if(tries<20){setTimeout(()=>{if(run===HREST&&!NET.on&&hostGet())netHostRestore(h,tries+1)},3000);return}   // der alte Eintrag beim Server braucht einen Moment, oder das Handy hat noch kein Netz
    hostClear();toast('Raum konnte nicht wiederhergestellt werden');home();
  });
  p.on('disconnected',()=>{if(opened&&NET.peer===p){try{p.reconnect()}catch(e){}}});
  p.on('open',()=>{
    if(run!==HREST){try{p.destroy()}catch(_){}return}
    opened=true;NET.peer=p;NET.on=true;NET.host=true;NET.client=false;NET.code=h.code;NET.inGame=false;
    NET.localNames=S.names.slice();
    NET.m=[{name:h.name,av:charLocal(h.name),conn:null,last:Date.now(),view:'mirror',perm:true}];S.names=[h.name];
    startMirror();wake();hbStart();
    p.on('connection',netOnConn);
    hostSave();const r=runHolen(h.code);
    if(r)runRaum(r);else{lobbyScreen();toast('Raum '+h.code+' wiederhergestellt – deine Mitspieler kommen gleich zurück')}
  });
}
function netOnConn(c){
  let mem=null;
  c.on('data',d=>{
    if(!d||typeof d!=='object'||!NET.host)return;
    if(d.t==='hi'){
      if(mem)return;
      if(d.tv===1){mem=tvJoin(c,d);return}
      const nm0=cleanName(d.n,'Gast'),cid=(typeof d.id==='string'&&d.id)?d.id.slice(0,40):'';
      // 1) dasselbe Gerät (gleiche ID) übernimmt seinen Platz, auch wenn die alte Verbindung noch offen wirkt
      // 2) sonst darf ein getrennter Spieler mit gleichem Namen zurück (alte Clients ohne ID)
      let m=(cid&&NET.m.find((x,i)=>i>0&&x.cid===cid))||NET.m.find((x,i)=>i>0&&x.name===nm0&&!isOpen(x));
      if(m){const oc=m.conn;m.conn=null;try{oc&&oc.close()}catch(e){}if(cid)m.cid=cid}
      else{
        if(NET.m.length>=10){try{c.send({t:'bye',why:'Der Raum ist voll (max. 10).'})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},400);return}
        let nm=nm0,k=2;while(NET.m.some(x=>x.name.toLowerCase()===nm.toLowerCase()))nm=nm0.slice(0,13)+' '+(k++);
        m={name:nm,cid};NET.m.push(m);
      }
      m.av=charOk(d.av);m.conn=c;m.last=Date.now();m.view='none';m.perm=null;m.wh=null;m.oh=null;m.rh=null;m.tmId=null;mem=m;
      sendTo(m,{t:'welcome',idx:NET.m.indexOf(m),name:m.name,code:NET.code});
      netMembersChanged();
      return;
    }
    if(!mem||mem.conn!==c)return;
    mem.last=Date.now();
    if(d.t==='ev')netEvent(mem,d);
    else if(d.t==='seen'&&!mem.hx){mem.hx=true;hTake(d.h)}
    else if(d.t==='own')mem.own=ownOk(d.l);
  });
  c.on('close',()=>{if(mem&&mem.conn===c){mem.view='none';if(mem.tv)tvGone(mem);else netMembersChanged()}});
  c.on('error',()=>{});
}
/* Nach jedem Spiel: Gespieltes auch auf den Handys der Mitspieler merken (erst danach, sonst verriete es z. B. dem Spion den Ort) */
function seenFlush(){const k=HNEW;HNEW=[];if(NET.host)NET.m.forEach((m,i)=>{if(i>0&&isOpen(m))sendTo(m,{t:'seen',k})})}
function netMembersChanged(){
  if(!NET.host)return;
  netPrune();
  S.names=NET.m.map(x=>x.name);
  if(NET.scr==='lobby')lobbyScreen();else if(NET.scr==='home')home();else if(NET.scr==='cup')cupRe();
  else if(NET.setup&&CUR&&!(document.activeElement&&app.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'))keepScroll(()=>gameSetup(CUR));
  else if($('wh')&&W.who!==S.names.join('\n'))wheel(S.after,S.alabel);   // Glücksrad: mit den Übrigen neu losen
  else if(NET.inGame&&G.id==='wave')waCheck();
  syncViews();
}
function netPrune(){
  if(!NET.host||NET.inGame)return;
  NET.m=NET.m.filter((x,i)=>i===0||isOpen(x));
  S.names=NET.m.map(x=>x.name);
}
function lobbyScreen(){
  setLive(false);ACT=null;parEnd();PERM=null;NET.scr='lobby';NET.setup=false;TH=['var(--red2)','var(--red)'];stopAll();S.P=null;
  const link=roomLink();
  const addr=(location.host+location.pathname).replace(/(index\.html)?$/,'').replace(/\/$/,'');
  let qr='';try{const q=qrcode(0,'M');q.addData(link);q.make();qr=q.createSvgTag({cellSize:6,margin:0,scalable:true})}catch(e){}
  scr(`${topb('home()','Euer Raum')}
  <div class="lbgrid"><div class="card lbcode"><div class="qrbox">${qr}</div><div class="lbc"><div class="sm">Raum-Code</div><div class="big">${NET.code}</div><p class="sm">${famCode()?`Mit der Kamera scannen. Wer schon freigeschaltet ist, kann auch <b>${esc(addr)}</b> öffnen und den Code eingeben.`:`Mit der Kamera scannen – oder <b>${esc(addr)}</b> öffnen und den Code eingeben.`}</p><button class="sec" onclick="netShare()">${ic('link')} Link teilen</button></div></div>
  ${roomScene()}
  <div class="lbbtn">${cupOn()?'<button onclick="cupTable()">Turnier fortsetzen</button>':'<button onclick="home()">Spiel auswählen</button>'}<div class="lbr"><button class="sec" onclick="tvHilfe()" aria-label="Auf dem Fernseher zeigen">${ic(NET.tvs.length?'ok':'tv')} Fernseher</button><button class="sec" onclick="lobClose()">${ic('door')} Raum schließen</button></div></div></div>`);
  if(NET.host)syncViews();
}
function lobClose(){
  if(document.getElementById('lcd'))return;
  const d=document.createElement('div');d.className='pk';d.id='lcd';d.style.zIndex=70;
  d.innerHTML=`<div><h2>Raum schließen?</h2><p style="margin-top:-4px">Alle Mitspieler werden getrennt, der Raum ${esc(NET.code)} ist danach weg.</p><button class="sec" onclick="lobNo()">Abbrechen</button><button onclick="lobYes()">Raum schließen</button></div>`;
  document.body.appendChild(d);setTimeout(()=>{const b=d.querySelector('button.sec');if(b)b.focus()},30);
}
function lobNo(){const d=document.getElementById('lcd');if(d)d.remove()}
function lobYes(){lobNo();netStop();home();toast('Raum geschlossen')}
function netShare(){
  const link=roomLink();
  try{if(navigator.share){navigator.share({title:'Party Box',text:'Spiel mit in der Party Box! Raum-Code: '+NET.code,url:link}).catch(()=>{});return}}catch(e){}
  try{navigator.clipboard.writeText(link).then(()=>toast('Link kopiert'),()=>toast(link))}catch(e){toast(link)}
}
function netStop(){
  hostClear();
  if(NET.host){
    tvStop();
    NET.m.forEach((m,i)=>{if(i>0&&isOpen(m)){sendTo(m,{t:'bye',why:'Der Raum wurde geschlossen.'});setTimeout(()=>{try{m.conn.close()}catch(e){}},300)}});
    stopMirror();hbStop();
    try{NET.peer&&NET.peer.destroy()}catch(e){}
    if(NET.localNames)S.names=NET.localNames;
  }
  NET.on=false;NET.host=false;NET.m=[];NET.peer=null;NET.localNames=null;NET.inGame=false;NET.scr=null;NET.code='';
  ACT=null;parEnd();PERM=null;hostView(true);
}

/* ---------- Host: Eingaben der Clients ---------- */
function netEvent(m,d){
  if(m.tv){if(d.ty==='resync'){m.view=m.th=m.tmId=null;tvSync()}return}   // Fernseher: nur zusehen
  const idx=NET.m.indexOf(m);
  if(idx<0)return;
  if(d.ty==='resync'){m.view=null;m.oh=m.rh=m.wh=m.tmId=null;syncViews();return}
  if(d.ty==='sub'){parSub(idx,d);return}
  if(d.ty==='draft'){parDraft(idx,d);return}
  if(d.ty==='rx'){rxRemote(idx,d);return}
  if(!canAct(idx))return;
  if(d.vals&&typeof d.vals==='object'){
    for(const k in d.vals){
      const el=app.querySelector('[data-n="'+(+k)+'"]');
      if(el&&/^(INPUT|TEXTAREA)$/.test(el.tagName))el.value=String(d.vals[k]).slice(0,200);
    }
  }
  const el=app.querySelector('[data-n="'+(+d.n)+'"]');
  if(!el)return;
  const ty=d.ty;NET.syn=true;NET.who=idx;
  try{
    if(ty==='click')el.click();
    else if(ty==='in'){if(/^(INPUT|TEXTAREA)$/.test(el.tagName))el.value=String(d.v==null?'':d.v).slice(0,200)}
    else if(ty==='key'){
      if(/^(INPUT|TEXTAREA)$/.test(el.tagName)&&d.v!=null)el.value=String(d.v).slice(0,200);
      el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
    }
    else if(/^pointer(down|move|up|cancel)$/.test(ty)){
      const r=el.getBoundingClientRect();
      const x=r.left+Math.max(0,Math.min(1,+d.rx||0))*r.width,y=r.top+Math.max(0,Math.min(1,+d.ry||0))*r.height;
      el.dispatchEvent(new PointerEvent(ty,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,isPrimary:true,pointerType:'touch'}));
    }
  }catch(e){}
  NET.syn=false;NET.who=null;
}

/* ---------- Herzschlag ---------- */
let hbT=0,hbPrev=0;
/* Host im Hintergrund (andere App, Display aus): Die Zeitgeber stehen still, danach sähe jeder Mitspieler „lange stumm“ aus.
   Darum: Merkt der Host eine Lücke, bekommen alle Verbindungen eine Gnadenfrist und laufende Zeitfenster werden verlängert. */
function netGrace(gap){
  NET.m.concat(NET.tvs).forEach(m=>{if(isOpen(m))m.last=Date.now()});
  if(gap>0){
    if(PAR&&PAR.end){PAR.end+=gap;NET.tvs.forEach(m=>{m.tmId=null});NET.m.forEach(m=>{m.tmId=null});try{syncViews()}catch(e){}}
    if(typeof TM!=='undefined'&&TM&&TM.end){TM.end+=gap;if(NET.tmA)tmAll(TM.end-Date.now())}
  }
}
function hbTick(){
  const now=Date.now();
  if(NET.host){
    const gap=hbPrev?now-hbPrev:0;hbPrev=now;
    hostSave();
    if(gap>9000)netGrace(gap);
    if(NET.peer){if(NET.peer.destroyed)netPeerRevive();else if(NET.peer.disconnected){try{NET.peer.reconnect()}catch(e){}}}
    tvTick();
    NET.m.forEach((m,i)=>{
      if(i===0||!m.conn)return;
      sendTo(m,{t:'hb'});
      if(isOpen(m)&&Date.now()-m.last>16000){try{m.conn.close()}catch(e){}m.view='none';netMembersChanged()}
    });
  }else if(NET.client){
    try{NET.conn&&NET.conn.open&&NET.conn.send({t:'ev',ty:'hb'})}catch(e){}
    if(NET.lastHost&&Date.now()-NET.lastHost>16000)netWaitStart();
  }
}
function netPeerRevive(){   // Peer wurde zerstört (z. B. nach langer Pause im Hintergrund): unter derselben Lobby-ID neu anmelden
  if(!NET.host||NET.reviving)return;NET.reviving=true;
  const code=NET.code;let p;try{p=newPeer(PRE+code)}catch(e){NET.reviving=false;return}
  p.on('open',()=>{NET.reviving=false;if(!NET.host||NET.code!==code){try{p.destroy()}catch(e){}return}   // Raum inzwischen geschlossen
    NET.peer=p;p.on('connection',netOnConn);toast('Verbindung zum Server wiederhergestellt')});
  p.on('error',()=>{NET.reviving=false});
  p.on('disconnected',()=>{if(NET.peer===p){try{p.reconnect()}catch(e){}}});
}
function hbStart(){hbStop();hbPrev=Date.now();hbT=setInterval(hbTick,4000)}
function hbStop(){clearInterval(hbT);hbT=0}
/* Client: Host ist kurz weg – bis zu 3 Minuten warten (Bild bleibt stehen, Verbindung wird still erneuert) */
const NET_GRACE=180000;
function netWaitBanner(on,ms){
  let b=document.getElementById('hwait');
  if(!on){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='hwait';document.body.appendChild(b)}
  const left=Math.max(0,Math.round((NET_GRACE-(ms||0))/1000));
  b.textContent='Der Gastgeber ist kurz weg – ich warte … (noch '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+')';
}
function netWaitStart(){
  if(!NET.client||NET.wait)return;
  NET.wait={t0:Date.now()};netWaitBanner(true,0);
  NET.wait.iv=setInterval(()=>{
    if(!NET.client||!NET.wait){netWaitStop();return}
    const el=Date.now()-NET.wait.t0;
    if(el>NET_GRACE){netWaitStop();netClientLost();return}
    netWaitBanner(true,el);
    // Nach Hintergrund/Funkloch ist eine Verbindung oft nur noch scheinbar „offen“: nach 10 s Stille trotzdem neu aufbauen (höchstens alle 8 s)
    if(Date.now()-(NET.wait.tr||0)>=8000&&(!(NET.conn&&NET.conn.open)||el>=10000)){NET.wait.tr=Date.now();netJoin(NET.code,NET.name,true)}
  },5000);
}
function netWaitStop(){if(NET.wait){clearInterval(NET.wait.iv);NET.wait=null}netWaitBanner(false)}

