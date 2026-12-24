/* ================= Spiele zählen (nur mit eigenem Server) =================
   Für die Verwaltung (server/verwaltung.js): Welches Spiel wird wie oft gestartet und zu Ende gespielt, mit wie vielen Leuten, im Raum oder an
   einem Gerät. Nie Namen, Kennungen, Uhrzeiten oder Ergebnisse. Es zählt nur das Gerät, auf dem das Spiel läuft (im Raum der Gastgeber).
   Ohne Netz wartet die Zählung in pb_cnt; server/relay.js zählt nur Tagessummen. */
const zGet=()=>{try{const l=JSON.parse(localStorage.getItem('pb_cnt')||'[]');return Array.isArray(l)?l:[]}catch(e){return []}};
const zPut=l=>{try{l.length?localStorage.setItem('pb_cnt',JSON.stringify(l)):localStorage.removeItem('pb_cnt')}catch(e){}};
let ZB=false;
function zAdd(e,g,n){   // e: 's' = Spiel gestartet, 'f' = zu Ende gespielt, 'r' = Raum geöffnet
  if(!RELAY)return;
  const o={e,d:new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})};if(g){o.g=g;o.n=n;o.o=NET.on?1:0}
  zPut(zGet().concat(o).slice(-60));zSend();
}
async function zSend(){
  if(ZB||!RELAY)return;ZB=true;
  try{for(let l=zGet();l.length;l=zGet()){const k=l.slice(0,20),r=await rpCall({k:'cnt',l:k});if(!r||!r.ok)break;zPut(zGet().slice(k.length))}}catch(e){}
  ZB=false;
}
if(RELAY)setTimeout(zSend,5000);
