/* ---------- Einstieg: erster Bildschirm nach dem Öffnen (ohne Beitritts-Link) – drei Wege ins Spiel, keine Vorkenntnisse nötig ---------- */
const ICO={
  gear:'<svg class="ico" viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>',
  back:'<svg class="ico" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>'};
function startScreen(){
  if(NET.host){lobbyScreen();return}   // Raum ist noch offen: dorthin zurück, nie einen zweiten daneben öffnen
  setLive(false);stopAll();TH=['var(--red2)','var(--red)'];CUR=null;S.P=null;
  const nm=profGet().n||myName();
  const way=(cls,f,img,t,d)=>`<button class="stb ${cls}" onclick="${f}">${gico(img,64)}<div><b>${t}</b><small>${d}</small></div><em>›</em></button>`;
  scr(`<div class="start"><span id="kbtn">${kBtn()}</span><button class="sec ib stgear" onclick="settings()" aria-label="Einstellungen">${ICO.gear}</button>
  <img class="sthero" src="css/bild/hero.webp" alt="" draggable="false">
  <div class="sthead">${logo('Party Box')}<p>${nm&&!chDefault(nm)?`Hallo ${esc(nm)}! Wie`:'Wie'} wollt ihr spielen?</p></div>
  <div class="stways">${way('','startRoom()','boxs','Raum öffnen','Jeder am eigenen Handy')}${way('st2','joinScreen(\'\')','ticket','Mitspielen','Mit dem Code von Freunden')}
  <div class="stor"><span>oder ohne Raum</span></div>${way('st3 sec','startLocal()','phone','Ein Handy für alle','Ihr gebt es reihum weiter')}<button class="sec sttv" onclick="tvOpen()">${ic('tv')} Auf dem Fernseher zeigen</button></div></div>`);
}
/* Raum öffnen: Wer schon einen Namen hat, landet direkt im Raum */
function startRoom(){const n=myName();if(n&&!chDefault(n))netHostStart(n);else onlineMenu()}
/* Ein Handy: beim allerersten Mal zuerst fragen, wer mitspielt (pb_intro), danach direkt zu den Spielen */
function startLocal(){
  let first=false;try{first=!localStorage.getItem('pb_intro');localStorage.setItem('pb_intro','1')}catch(e){}
  if(first&&S.names.every(chDefault))playersScreen();else home();
}
/* ---------- Startseite mit Kategorien ---------- */
Object.keys(GCAT).forEach(k=>{if(GAMES[k])GAMES[k].cat=GCAT[k]});
const ORDER=['arsch','bluff','bomb','spy','pant','wave','taboo','react','most','hilo','slf','krimi','c4','hang','memo','code','bs','dots','ttt','never','kings'];   // Reihenfolge in „Alle“
/* Kurzzeile auf der Kachel (muss auf 320 px in eine Zeile passen); ohne Eintrag steht dort GAMES[id].tag */
const KURZ={arsch:'Gut schätzen!',bluff:'Lügen erwünscht',bomb:'Schnell antworten',spy:'Einer weiß nichts',pant:'Ohne Worte',wave:'Gleich denken',taboo:'Verbotene Wörter',react:'Wer ist schneller?',most:'Wer passt dazu?',hilo:'Was ist größer?',slf:'Der Klassiker',c4:'Vier in einer Reihe',hang:'Wörter erraten',memo:'Paare finden',code:'Farben knacken',bs:'Flotte finden',krimi:'Wer war der Dieb?',dots:'Kästchen sammeln',ttt:'Drei in einer Reihe',never:'Ehrlich sein',kings:'Karte ziehen'};
function home(){
  setLive(false);stopAll();TH=['var(--red2)','var(--red)'];CUR=null;S.P=null;profSync();
  const n=S.names.length,dr=drinkOn(),cats=CATS.filter(c=>dr||c.id!=='drink');
  if(HCAT!=='all'&&!cats.some(c=>c.id===HCAT))HCAT='all';
  const ids=Object.keys(GAMES).filter(id=>dr||GAMES[id].cat!=='drink');
  const show=(HCAT==='all'?ORDER.filter(id=>ids.includes(id)).concat(ids.filter(id=>!ORDER.includes(id))):ids.filter(id=>GAMES[id].cat===HCAT));
  const tile=(id,k)=>{const d=GAMES[id],few=n<d.min;return `<button class="gt${few?' dim':''}${d.name.length>15?' ln':''}" style="--k:${k};${gbg(id)}" onclick="pickGame('${id}')">${gico(id,130)}<b>${d.name}</b><small>${few?`ab ${d.min} Spielern`:KURZ[id]||d.tag}</small></button>`};
  const stack=S.names.slice(0,4).map((nm,i)=>av(i,'',34)).join('');
  const p=profGet(),who=NET.on?'lobbyScreen()':'playersScreen()';
  scr(`<div class="hgrid"><div class="hside">
  <div class="htop"><button class="sec ib" onclick="${NET.on?'lobbyScreen()':'startScreen()'}" aria-label="Zurück">${ICO.back}</button><div class="pbar" onclick="${who}"><div class="stack">${stack}</div><b>${NET.on?'Raum '+NET.code:n+' Spieler'}</b></div><button class="sec ib" onclick="settings()" aria-label="Einstellungen">${ICO.gear}</button></div>
  <div class="hstage" onclick="${who}">${S.names.slice(0,6).map((x,i)=>`<div class="hsf">${figOf(i,i===0?'wave':'stand')}<span>${esc(x.trim()||'?')}</span></div>`).join('')}</div>
  </div><div class="hmain">${logo('Was spielen wir?')}
  <div class="hcats">${[{id:'all',s:'Alle'}].concat(cats).map(c=>`<span class="chip${HCAT===c.id?' on':''}" onclick="setHCat('${c.id}')">${c.s}</span>`).join('')}</div>
  ${cupRow()}<div class="rnd" onclick="randomGame()">${gico('dice',38)}<b>Zufallsspiel</b><em>›</em></div>
  <div class="grid">${show.map(tile).join('')}</div>
  <div class="hend">${kRow()}<div class="hme" onclick="${kIn()?'kontoScreen()':"profOpen('home')"}">${p.av?charAv(p.av,'',44):`<div class="av" style="width:44px;height:44px;font-size:26px;background:var(--glass)">${ic('user')}</div>`}<div class="hmt"><b>${p.n?esc(p.n):'Profil anlegen'}</b><small>${kIn()?'Figur, Geräte und Account':'Name und Charakter'}</small></div><em>›</em></div>
  ${NET.on?'':`<div class="hme" onclick="statsScreen()"><div class="hmt"><b>Statistik</b><small>Siege, Punkte und Rekorde</small></div><em>›</em></div>`}</div>
  </div></div>`);
}
function pickGame(id){
  const d=GAMES[id];
  if(S.names.length<d.min){toast(`${d.name} braucht mindestens ${d.min} Spieler`);vib(60);return}
  const go=()=>{sfx.pop();CUR=id;if(!d.teams)S.mode='solo';gameSetup(id)};
  if(d.cat==='drink'){drinkGate(go);return}
  go();
}

