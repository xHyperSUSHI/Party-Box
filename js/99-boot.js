if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener('load',()=>{try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}})}
applyTheme();
optLoad();
cupLoad();
kBoot();
(function(){
  if(OWI){ownImport();return}   // geöffnet über einen Link mit eigenen Fragen (js/10-eigene-fragen.js)
  if(RPL){rpList();return}   // geöffnet über den geheimen Listen-Link (js/64-melden.js)
  if(tvBoot())return;   // Fernseher-Ansicht (js/54-tv.js)
  const hh=(location.hash||'').replace('#','').toUpperCase().replace(/[^A-Z0-9]/g,''),ss=sessGet();
  // Gemerkte Lobby (gleicher Code oder kein Code im Link): automatisch wieder verbinden
  if(window.Peer&&ss&&(hh.length!==APP_CODE_LEN||hh===ss.code)){netJoin(ss.code,ss.name);return}
  // Host war gerade noch in einer Lobby (Seite wurde neu geladen): Lobby unter demselben Code wieder aufbauen
  const hs=hostGet();
  if(window.Peer&&hs&&hh.length!==APP_CODE_LEN){netHostRestore(hs);return}
  if(hh.length===APP_CODE_LEN&&window.Peer)joinScreen(hh);else if(!runLokal()&&!cupBoot()){if(neuWo()==='home')home();else startScreen()}
})();
window.addEventListener('load',()=>setTimeout(figPreload,3000));
