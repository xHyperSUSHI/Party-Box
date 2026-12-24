/* Party Box – Service Worker: Netzwerk zuerst (immer die neueste Version), bei fehlendem Netz aus dem Cache. */
const CACHE='pbox-v47';
/* Bilder der Figuren (viele kleine Teile): eigener Cache, zuerst aus dem Cache. Name erhöhen, wenn sich Bilder in css/figur/ ändern.
   Nachgeladen werden sie im Hintergrund von der Seite (figPreload in js/09-charakter.js). */
const FIGUR='pbox-figur-v2';
/* Karten von „Kein Alibi“ (css/bild/krimi/): ebenso, werden beim ersten Ansehen gespeichert. Ändert sich ein vorhandenes Bild, hier erhöhen. */
const KARTEN='pbox-karten-v1';
const ASSETS=[
  'index.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'favicon-32.png',
  'css/style.css',
  'css/figur.css',
  'css/raum.css',
  'css/geraete.css',
  'css/ablauf.css',
  'css/turnier.css',
  'css/krimi.css',
  'css/tv.css',
  'css/fonts/red-hat-display.woff2',
  'css/fonts/red-hat-text.woff2',
  'css/bild/arsch.webp',
  'css/bild/bluff.webp',
  'css/bild/bomb.webp',
  'css/bild/boxs.webp',
  'css/bild/bs.webp',
  'css/bild/c4.webp',
  'css/bild/code.webp',
  'css/bild/dice.webp',
  'css/bild/dom-dunkel.webp',
  'css/bild/dom-hell.webp',
  'css/bild/dots.webp',
  'css/bild/h-baum.webp',
  'css/bild/h-burj.webp',
  'css/bild/h-everest.webp',
  'css/bild/h-fall.webp',
  'css/bild/h-korb.webp',
  'css/bild/h-muenzen.webp',
  'css/bild/h-netz.webp',
  'css/bild/h-olympus.webp',
  'css/bild/h-papier.webp',
  'css/bild/h-pinguin.webp',
  'css/bild/h-statue.webp',
  'css/bild/h-zugspitze.webp',
  'css/bild/hang.webp',
  'css/bild/hero.webp',
  'css/bild/hilo.webp',
  'css/bild/krimi.webp',
  'css/bild/kings.webp',
  'css/bild/memo.webp',
  'css/bild/most.webp',
  'css/bild/never.webp',
  'css/bild/pant.webp',
  'css/bild/phone.webp',
  'css/bild/pokal.webp',
  'css/bild/raum.webp',
  'css/bild/react.webp',
  'css/bild/slf.webp',
  'css/bild/spy.webp',
  'css/bild/taboo.webp',
  'css/bild/ticket.webp',
  'css/bild/ttt.webp',
  'css/bild/wave.webp',
  'lib/peerjs.min.js',
  'lib/qrcode.js',
  'js/01-core.js',
  'js/02-fragen.js',
  'js/03-fragen-kategorien.js',
  'js/03-vergleiche.js',
  'js/03-karte-daten.js',
  'js/03-szenen.js',
  'js/03-szenen-mehr.js',
  'js/04-info.js',
  'js/05-woerter-twists.js',
  'js/05-familienmodus.js',
  'js/06-ui-basis.js',
  'js/07-ui-einstellungen.js',
  'js/08-ui-session.js',
  'js/09-figur-daten.js',
  'js/09-charakter.js',
  'js/09-raum.js',
  'js/10-eigene-fragen.js',
  'js/11-ablauf.js',
  'js/games/arsch.js',
  'js/games/pant.js',
  'js/games/spy.js',
  'js/games/wave.js',
  'js/games/bluff-daten.js',
  'js/games/bluff.js',
  'js/games/react.js',
  'js/games/bomb.js',
  'js/games/c4.js',
  'js/games/most.js',
  'js/games/taboo-daten.js',
  'js/games/taboo.js',
  'js/games/hilo.js',
  'js/games/memo.js',
  'js/games/hang.js',
  'js/games/code.js',
  'js/games/ttt.js',
  'js/games/dots.js',
  'js/games/slf.js',
  'js/games/bs.js',
  'js/games/krimi-orte.js',
  'js/games/krimi-faelle.js',
  'js/games/krimi-logik.js',
  'js/games/krimi-bild.js',
  'js/games/krimi.js',
  'js/40-kategorien-trinken.js',
  'js/games/never.js',
  'js/games/kings.js',
  'js/41-startseite.js',
  'js/42-turnier.js',
  'js/49-net-relay.js',
  'js/50-net-basis.js',
  'js/51-net-rechte.js',
  'js/52-net-host.js',
  'js/53-net-client.js',
  'js/54-tv.js',
  'js/55-weiter.js',
  'js/60-vollbild-pwa.js',
  'js/61-tastatur.js',
  'js/62-diagnose.js',
  'js/63-eingaben.js',
  'js/64-melden.js',
  'js/65-konto.js',
  'js/66-zaehlen.js',
  'js/67-neu.js',
  'js/99-boot.js'
];
const INDEX=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(a=>fetch(new Request(a,{cache:'no-cache'})).then(r=>{if(!r.ok)throw new Error(a);return c.put(new URL(a,self.registration.scope).href,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==FIGUR&&x!==KARTEN).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin)return;   // PeerJS/WebSocket und alles Fremde läuft am Cache vorbei
  if(u.searchParams.has('c'))return;      // Update-Prüfung der App: immer echt ans Netz (offline soll sie scheitern)
  const fest=u.pathname.includes('/css/figur/')?FIGUR:u.pathname.includes('/css/bild/krimi/')?KARTEN:'';
  if(fest){
    e.respondWith(caches.open(fest).then(async c=>{
      const hit=await c.match(r.url);if(hit)return hit;
      const res=await fetch(r);if(res.ok&&res.type==='basic')c.put(r.url,res.clone());return res;
    }));return;
  }
  const isIndex=u.pathname.endsWith('/')||u.pathname.endsWith('/index.html');
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const res=await Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,j)=>setTimeout(j,5000))]);
      if(res&&res.ok&&res.type==='basic')c.put(isIndex?INDEX:r.url,res.clone());
      return res;
    }catch(_){
      if(r.mode==='navigate'&&u.pathname.includes('/f/'))return Response.redirect(self.registration.scope+u.hash);   // Familien-Link ohne Netz: Seite liegt unter der Startadresse
      const hit=await c.match(isIndex?INDEX:r.url);
      return hit||(isIndex?Response.error():Response.error());
    }
  })());
});
