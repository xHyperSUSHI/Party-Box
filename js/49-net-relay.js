/* ================= Verbindung über den eigenen Server =================
   Auf dem eigenen Server laufen alle Online-Daten über einen kleinen Dienst (server/relay.js, WebSocket unter /ws) statt
   direkt von Handy zu Handy: klappt damit in jedem Netz, ganz ohne STUN/TURN. RelayPeer hat dieselbe Oberfläche wie der
   benutzte Teil von PeerJS (on/connect/reconnect/destroy, Verbindungen mit on/send/close/open).
   Auf GitHub Pages und lokal (Tests) gibt es den Dienst nicht: dort bleibt PeerJS. */
const RELAY=/^https?:$/.test(location.protocol)&&!/(^|\.)github\.io$|^localhost$|^127\.|^\[/.test(location.hostname);
/* Familien-Link (server/Caddyfile): freigeschaltete Geräte tragen den Code im Cookie. Raum-Links und QR-Code enthalten ihn, damit Gäste gleich mit freigeschaltet werden. */
const famCode=()=>(document.cookie.match(/(?:^|; ?)pb_fam=([A-Z0-9]+)/)||[])[1]||'';
const roomLink=()=>(famCode()?location.origin+'/f/'+famCode():location.href.split('#')[0])+'#'+NET.code;
/* Geheimer Schlüssel dieses Geräts: Nur wer die Lobby eröffnet hat, darf sie nach einem Abbruch unter demselben Code weiterführen */
function relayKey(){
  const mk=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  try{let k=localStorage.getItem('pb_rk');if(!k){k=mk();localStorage.setItem('pb_rk',k)}return k}catch(e){return relayKey.k||(relayKey.k=mk())}
}
class RelayEv{
  constructor(){this._h={}}
  on(e,f){(this._h[e]=this._h[e]||[]).push(f);return this}
  _e(e,a){(this._h[e]||[]).slice().forEach(f=>f(a))}
}
class RelayConn extends RelayEv{
  constructor(p,remote,cid){super();this._p=p;this.peer=remote;this.cid=cid;this.open=false}
  send(d){if(this.open)this._p._tx({k:'data',cid:this.cid,d})}
  close(){if(this._x)return;this._p._tx({k:'close',cid:this.cid});this._end()}
  _end(){if(this._x)return;this._x=true;this.open=false;this._p._c.delete(this.cid);this._e('close')}
}
class RelayPeer extends RelayEv{
  constructor(id){
    super();this.id=id;this._c=new Map();this._n=0;this._was=false;this.open=false;this.disconnected=false;this.destroyed=false;
    this._dial();
  }
  _tx(o){const w=this._w;if(w&&w.readyState===1)w.send(JSON.stringify(o))}
  _dial(){
    const w=this._w=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');
    const to=setTimeout(()=>{if(this._w===w&&!this.open){this._drop(w);try{w.close()}catch(e){}}},10000);
    w.onopen=()=>w.send(JSON.stringify(this.id?{k:'hello',id:this.id,key:relayKey()}:{k:'hello'}));
    w.onmessage=ev=>{if(this._w!==w)return;let m;try{m=JSON.parse(ev.data)}catch(e){return}if(m.k==='open')clearTimeout(to);this._rx(m)};
    w.onclose=()=>{clearTimeout(to);if(this._w===w)this._drop(w)};
  }
  _rx(m){
    const c=this._c.get(m.cid);
    if(m.k==='open'){this.id=m.id;this.open=true;this.disconnected=false;this._n=0;if(!this._was){this._was=true;this._e('open',this.id)}}   // nach reconnect() nicht nochmal melden, sonst begänne die Lobby von vorn
    else if(m.k==='req'){const n=new RelayConn(this,m.from,m.cid);n.open=true;this._c.set(m.cid,n);this._tx({k:'ack',cid:m.cid});this._e('connection',n);n._e('open')}
    else if(m.k==='ack'){if(c&&!c.open){c.open=true;c._e('open')}}
    else if(m.k==='data'){if(c)c._e('data',m.d)}
    else if(m.k==='close'){if(c)c._end()}
    else if(m.k==='err'){if(c)c._end();if(m.type==='unavailable-id')this.destroy();this._e('error',{type:m.type})}
  }
  _drop(){   // Leitung zum Server weg: alle Verbindungen enden, die App baut neu auf (reconnect bzw. stilles Wiederverbinden)
    this._w=null;this.open=false;[...this._c.values()].forEach(c=>c._end());
    if(this.destroyed)return;
    this.disconnected=true;
    if(this._was)this._e('disconnected');else{this.destroyed=true;this._e('error',{type:'network'})}
  }
  reconnect(){   // mit wachsender Pause (0,3 s bis 5 s), damit ein Gerät ohne Netz nicht dauernd anklopft
    if(this.destroyed||this._w||this._rt)return;
    this._rt=setTimeout(()=>{this._rt=0;if(!this.destroyed&&!this._w)this._dial()},Math.min(5000,300*2**this._n++));
  }
  connect(to){
    const c=new RelayConn(this,to,Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join(''));
    this._c.set(c.cid,c);this._tx({k:'req',to,cid:c.cid});return c;
  }
  destroy(){
    if(this.destroyed)return;this.destroyed=true;this.open=false;clearTimeout(this._rt);
    const w=this._w;this._w=null;if(w){try{if(w.readyState===1)w.send('{"k":"bye"}');w.close()}catch(e){}}
    [...this._c.values()].forEach(c=>c._end());
  }
}
const newPeer=id=>RELAY?new RelayPeer(id):new Peer(id,peerOpts());
