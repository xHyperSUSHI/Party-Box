/* ================= Euer Raum: Wohnzimmer mit allen Mitspielern =================
   Hintergrund ist ein gerendertes Bild (css/bild/raum.webp, 3:2). Alle Plätze sind Prozent dieses Bildes: x = Mitte der Figur,
   y = Fußsohlen von unten, h = Höhe der Figur. Die ersten drei sitzen auf dem Sofa, danach füllt sich der Teppich von außen nach innen.
   Ab sechs Personen steht jemand vor den hinteren fünf, dann schweben deren Namen über dem Kopf (.up). */
const LRSIT=33;                                       // Sofakante in Prozent von unten
const LRHIP=.255;                                      // Sitzfläche in der Pose „sit“, Anteil der Figurhöhe von unten
const LRSEAT=[50,35,65].map(x=>({x,h:48,y:LRSIT-LRHIP*48,p:'sit'}));
const LRFREE=[[17,19,47,'wave'],[83,19,47,'stand'],[25,11,50,'stand'],[75,11,50,'wave'],[36,8,51,'wave'],[64,8,51,'stand'],[50,6,52,'wave']].map(([x,y,h,p])=>({x,y,h,p}));
function roomScene(meIdx){
  const all=(NET.m||[]).length,spots=LRSEAT.concat(LRFREE);
  const figs=(NET.m||[]).slice(0,spots.length).map((m,i)=>{
    const o=spots[i],on=i===0||isOpen(m);
    return `<div class="lrf${i<3?' lrs':''}${on?'':' off'}${all>5&&i<5?' up':''}" style="left:${o.x}%;bottom:${o.y.toFixed(1)}%;height:${o.h}%;z-index:${Math.round(40-o.y)}">${figSVG(m.av,{pose:o.p,ini:m.name})}<span class="lrn${i===meIdx?' me':''}">${i===0?gico('kings',16):''}${esc(m.name)}${i===meIdx?' (du)':''}</span></div>`;
  }).join('');
  const lab=`<div class="lrlab">Im Raum (${all})${all?' · Gastgeber: '+esc(NET.m[0].name):''}${all<2?'<br><small>Warte auf Mitspieler …</small>':''}</div>`;
  return `<div class="lroom" aria-label="Wohnzimmer">${lab}<div class="lrst${all<5?' few':''}">${figs}</div></div>`;
}
