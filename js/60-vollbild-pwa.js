/* ---------- Vollbild-Knopf (nur Geräte mit Maus oder großem Bildschirm, siehe #fs im Stil) ---------- */
const fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function toggleFs(){
  try{
    const d=document,e=d.documentElement;
    const r=fsOn()?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(e.requestFullscreen||e.webkitRequestFullscreen).call(e);
    if(r&&r.catch)r.catch(()=>{});
  }catch(e){}
}
function fsSync(){
  const b=$('fs'),sa=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
  b.classList.toggle('show',!sa&&!!(document.fullscreenEnabled||document.webkitFullscreenEnabled));
  $('fsp').setAttribute('d',fsOn()?'M3 8h5V3M21 8h-5V3M3 16h5v5M21 16h-5v5':'M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5');
}
['fullscreenchange','webkitfullscreenchange'].forEach(t=>document.addEventListener(t,fsSync));
fsSync();
// Eigener Server: Manifest, das über den Familien-Link startet (die App auf dem Home-Bildschirm kann eigene Cookies haben)
(function(){const fc=famCode();if(fc)document.querySelector('link[rel=manifest]').href='/f/'+fc+'/app.webmanifest'})();
// Mac: versehentliches Zoomen mit zwei Fingern auf dem Trackpad schneidet sonst Knöpfe am Rand ab (Cmd und + geht weiter)
['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>{if(matchMedia('(pointer:fine)').matches)e.preventDefault()},{passive:false}));
