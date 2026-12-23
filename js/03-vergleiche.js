/* ---------- Vergleichswerte für bildliche Auflösungen ----------
   arArt(q) ordnet jede Frage (auch erzeugte) einer Art zu, arMarken(q,von,bis) liefert passende Vergleichsgrößen in der Einheit der Frage.
   Nur nachgeschlagene Werte eintragen; nichts, was sich oft ändert. Grundeinheiten: m, g, km/h, °C, Tage, km², kcal, Jahreszahl. */
const ARMASS={
hoehe:[['Tür',2],['Basketballkorb',3.05],['Schiefer Turm von Pisa',56],['Freiheitsstatue',93],['Kölner Dom',157],['Eiffelturm',330],['Burj Khalifa',828],['Zugspitze',2962],['Mount Everest',8849]],
tiefe:[['Bodensee',251],['Baikalsee',1642],['Marianengraben',10935]],
laenge:[['A4-Blatt',.297],['Fußballtor',7.32],['Blauwal',30],['Fußballfeld',105],['Golden Gate Bridge',2737],['Marathon',42195],['Suezkanal',193000],['Rhein',1233000],['Nil',6650000],['Einmal um die Erde',40075000],['Bis zum Mond',384400000]],
gewicht:[['Tischtennisball',2.7],['2-Euro-Münze',8.5],['Tafel Schokolade',100],['Liter Wasser',1000],['Kugel beim Kugelstoßen',7260],['Elefantenbaby',100000]],
tempo:[['Fußgänger',5],['Strauß',70],['Gepard',104],['ICE',300],['Schall',1235]],
temperatur:[['Kälterekord der Erde',-89.2],['Wasser gefriert',0],['Wasser kocht',100],['Gold schmilzt',1064],['Eisen schmilzt',1538],['Sonnenoberfläche',5500]],
dauer:[['Fußballspiel',1/16],['1 Tag',1],['1 Woche',7],['Mondumlauf',27.3],['1 Jahr',365],['10 Jahre',3650],['100 Jahre',36500]],
flaeche:[['Fußballfeld',.00714],['Bodensee',536],['Bayern',70542],['Österreich',83900],['Deutschland',357600],['Sahara',9200000]],
energie:[['100 g Gurke',15],['100 g Apfel',52],['100 g Banane',89],['100 g Reis, gekocht',130],['100 g Gummibärchen',343],['100 g Nutella',539],['100 g Butter',740],['100 g Olivenöl',884]],
jahr:[['Pompeji',79],['Kaiser Karl der Große',800],['Kolumbus',1492],['Luthers Thesen',1517],['Französische Revolution',1789],['Eiffelturm',1889],['Mondlandung',1969],['Mauerfall',1989],['Erstes iPhone',2007]],
anteil:[],menge:[]};
// Einheit der Frage → [Art, Faktor zur Grundeinheit]; bei Längen entscheidet zusätzlich der Fragetext (hoch, tief)
const AREINH={'mm':['laenge',.001],'cm':['laenge',.01],'m':['laenge',1],'km':['laenge',1000],'Mio. km':['laenge',1e9],'Billionen km':['laenge',1e15],
'g':['gewicht',1],'kg':['gewicht',1000],'km/h':['tempo',1],'°C':['temperatur',1],'m²':['flaeche',1e-6],'km²':['flaeche',1],'Mio. km²':['flaeche',1e6],'kcal':['energie',1],'%':['anteil',1],'Jahr':['jahr',1],
's':['dauer',1/86400],'Sekunden':['dauer',1/86400],'Minuten':['dauer',1/1440],'Stunden':['dauer',1/24],'Tage':['dauer',1],'Monate':['dauer',365/12],'Jahre':['dauer',365],'Mio. Jahre':['dauer',365e6],'Mrd. Jahre':['dauer',365e9]};
function arEinh(q){
  const e=AREINH[q[2]]||['menge',1];
  if(e[0]!=='laenge')return e;
  return [/\bhoch\b|höher|höchste\b|Stapel/.test(q[0])?'hoehe':/\btief/.test(q[0])?'tiefe':'laenge',e[1]];
}
const arArt=q=>arEinh(q)[0];
// Höchstens n Marken [Name, Wert in der Einheit der Frage] zwischen von und bis, gleichmäßig verteilt. Liegt eine zu nah an der Antwort, fehlt sie (sie würde die Lösung verraten).
function arMarken(q,von,bis,n=3){
  const [art,f]=arEinh(q),a=q[1],sp=bis-von,out=[];
  const l=ARMASS[art].map(([k,v])=>[k,v/f]).filter(([k,v])=>v>von+sp*.06&&v<=bis&&Math.abs(v-a)>sp*.08&&!q[0].includes(k)).sort((x,y)=>y[1]-x[1]);
  for(const m of l)if(out.length<n&&out.every(o=>Math.abs(o[1]-m[1])>sp*.15))out.push(m);
  return out;
}
