/* ================= Tabu ================= */
// Format je Karte: Begriff|verbotenes Wort 1|…|5
const TBS={
'Alltag 🏠':['Zahnbürste|Zähne|putzen|Bad|Zahnpasta|Mund','Wecker|Schlaf|Morgen|klingeln|aufstehen|Uhr','Regenschirm|Regen|nass|aufspannen|Wetter|Dach','Staubsauger|saugen|Boden|Teppich|Schmutz|putzen','Kühlschrank|kalt|Essen|Küche|Eis|Tür','Schlüssel|Schloss|Tür|aufsperren|Bund|Auto','Spiegel|Gesicht|Glas|reflektieren|Bad|schön','Handy|telefonieren|Anruf|Smartphone|App|Display','Kaffeemaschine|Kaffee|Bohnen|Tasse|Filter|morgens','Bügeleisen|Hemd|glatt|heiß|Wäsche|Falten','Fahrrad|Räder|treten|Sattel|fahren|Lenker','Brille|Augen|sehen|Gläser|Nase|scharf','Teppich|Boden|Wohnzimmer|Staub|weich|orientalisch','Geburtstag|Kuchen|Kerzen|Geschenke|feiern|Alter','Umzug|Kartons|Wohnung|Möbel|tragen|neu','Stau|Auto|Autobahn|Verkehr|warten|Ferien'],
'Essen & Trinken 🍕':['Pizza|Italien|Teig|Käse|Ofen|Tomaten','Spaghetti|Nudeln|Italien|Tomatensoße|lang|Gabel','Schokolade|süß|Kakao|Tafel|braun|Milch','Pommes|Kartoffel|frittiert|Ketchup|Imbiss|Fett','Brezel|Bayern|Salz|Laugen|Oktoberfest|Bäcker','Müsli|Frühstück|Haferflocken|Milch|Schüssel|Obst','Pfannkuchen|Pfanne|Teig|Eier|wenden|Ahornsirup','Eiscreme|kalt|Kugel|Sommer|Waffel|schlecken','Sushi|Japan|Reis|Fisch|Stäbchen|roh','Döner|Türkei|Fleisch|Spieß|Fladenbrot|Kebab','Popcorn|Kino|Mais|platzen|salzig|Tüte','Honig|Bienen|süß|Glas|Brot|golden','Gurke|grün|Salat|eingelegt|Wasser|Gemüse','Grillen|Fleisch|Kohle|Sommer|Würstchen|Feuer','Bier|Hopfen|Maß|Durst|Oktoberfest|Flasche','Kaffee|Tasse|Bohnen|Koffein|wach|Milch'],
'Tiere & Natur 🐾':['Pinguin|Antarktis|Eis|Frack|schwimmen|watscheln','Elefant|Rüssel|Afrika|groß|Ohren|grau','Giraffe|Hals|lang|Afrika|gefleckt|Blätter','Biene|Honig|Blume|summen|Stachel|Schwarm','Känguru|Australien|Beutel|hüpfen|Baby|boxen','Eichhörnchen|Nuss|Baum|klettern|Schwanz|rot','Schmetterling|Raupe|Flügel|bunt|Blume|fliegen','Hai|Meer|Zähne|Flosse|gefährlich|Fisch','Regenbogen|Farben|Regen|Sonne|Bogen|Himmel','Vulkan|Lava|Berg|Ausbruch|heiß|Asche','Gewitter|Blitz|Donner|Regen|Sturm|Wolken','Wasserfall|Wasser|fallen|Fluss|hoch|rauschen','Kuh|Milch|Weide|muh|Bauernhof|Euter','Faultier|langsam|schlafen|Baum|hängen|Dschungel','Marienkäfer|Punkte|rot|Glück|Käfer|sieben','Eisbär|weiß|Nordpol|Pelz|Eis|Robbe'],
'Orte & Reisen ✈️':['Flughafen|Flugzeug|Koffer|Check-in|Gate|abheben','Strand|Sand|Meer|Sonne|Urlaub|Muscheln','Campingplatz|Zelt|Wohnwagen|Urlaub|Natur|Lagerfeuer','Zoo|Tiere|Käfig|Eintritt|Gehege|Affen','Bahnhof|Zug|Gleis|Fahrkarte|Ankunft|Bahnsteig','Hotel|Zimmer|übernachten|Rezeption|Frühstück|Gäste','Museum|Kunst|Ausstellung|Bilder|Eintritt|ruhig','Schwimmbad|Wasser|Rutsche|Becken|Badehose|schwimmen','Bibliothek|Bücher|leise|ausleihen|lesen|Regal','Kino|Film|Leinwand|Popcorn|Karte|Saal','Freizeitpark|Achterbahn|Karussell|Eintritt|Spaß|Schlange','Skihütte|Berge|Schnee|Hütte|Skifahren|Winter','Weihnachtsmarkt|Glühwein|Dezember|Buden|Lichter|Mandeln','Oktoberfest|München|Bier|Dirndl|Wiesn|Maß','Leuchtturm|Meer|Licht|Küste|Schiffe|Turm','Schloss|König|Burg|Turm|Prinzessin|alt'],
'Sport & Freizeit ⚽':['Fußball|Tor|Ball|Mannschaft|Elfmeter|Schiedsrichter','Tennis|Schläger|Netz|Ball|Court|Aufschlag','Schach|Brett|Figuren|König|Dame|Schachmatt','Skateboard|Rollen|Brett|Tricks|Rampe|fahren','Yoga|Matte|entspannen|Dehnen|Übungen|Meditation','Angeln|Fisch|Rute|Köder|See|Haken','Lagerfeuer|Flammen|Holz|Marshmallow|Gitarre|Nacht','Karaoke|singen|Mikrofon|Text|Lied|Bar','Puzzle|Teile|zusammensetzen|Bild|Karton|legen','Schlittschuh|Eis|laufen|Kufen|Eishalle|gleiten','Gartenzwerg|Mütze|Garten|Bart|rot|Figur','Trampolin|springen|hüpfen|Federn|Garten|Luft','Basketball|Korb|Ball|dribbeln|Dunking|NBA','Bowling|Kugel|Kegel|Strike|Bahn|rollen','Dart|Pfeil|Scheibe|Bullseye|werfen|Treffer','Wandern|Berge|Schuhe|Rucksack|Gipfel|laufen']
};
TBS['Alltag 🏠'].push('Sofa|sitzen|Wohnzimmer|Couch|weich|Kissen','Toaster|Brot|Frühstück|heiß|Scheibe|braun','Waschmaschine|Wäsche|sauber|Trommel|schleudern|Kleidung','Taschentuch|Nase|schnäuzen|Schnupfen|Papier|weinen','Briefkasten|Post|einwerfen|gelb|Brief|Haus','Badewanne|Wasser|Schaum|baden|liegen|warm','Aufzug|hoch|runter|Knopf|Stockwerk|Treppe','Hausaufgaben|Schule|Lehrer|machen|Heft|Nachmittag','Friseur|Haare|schneiden|Schere|Salon|waschen','Zahnarzt|Bohrer|Zähne|Angst|Praxis|Karies');
TBS['Essen & Trinken 🍕'].push('Lebkuchen|Weihnachten|Gewürze|Nürnberg|Herz|backen','Spiegelei|Pfanne|Huhn|braten|gelb|Frühstück','Marmelade|Brot|Früchte|Glas|süß|Erdbeere','Suppe|Löffel|heiß|Teller|flüssig|Brühe','Banane|gelb|krumm|Affe|Schale|Obst','Zwiebel|weinen|schneiden|Schichten|scharf|Gemüse','Kaugummi|kauen|Blase|kleben|Minze|schlucken','Lasagne|Nudeln|Schichten|Hackfleisch|Italien|Käse','Wassermelone|grün|rot|Kerne|Sommer|Obst','Tee|Beutel|heiß|Wasser|Kräuter|Tasse');
TBS['Tiere & Natur 🐾'].push('Igel|Stacheln|Winterschlaf|Garten|klein|einrollen','Fledermaus|Nacht|fliegen|Vampir|Höhle|hängen','Schnecke|Haus|langsam|Schleim|Salat|kriechen','Krokodil|Zähne|Fluss|gefährlich|Maul|grün','Löwe|Mähne|König|Afrika|brüllen|Katze','Storch|Baby|Schnabel|Nest|Beine|Vogel','Specht|Baum|klopfen|Schnabel|Vogel|Loch','Schneeflocke|Winter|kalt|weiß|fallen|Kristall','Wüste|Sand|heiß|Kamel|trocken|Sahara','Kaktus|Stacheln|Wüste|grün|Pflanze|Wasser');
TBS['Orte & Reisen ✈️'].push('Bauernhof|Kühe|Tiere|Traktor|Stall|Land','Spielplatz|Kinder|Rutsche|Schaukel|Sandkasten|klettern','Tankstelle|Benzin|Auto|Zapfsäule|voll|Diesel','Supermarkt|einkaufen|Kasse|Lebensmittel|Wagen|Regal','Kreuzfahrt|Schiff|Meer|Kapitän|Kabine|Urlaub','Reisepass|Ausweis|Grenze|Foto|Ausland|Flughafen','Postkarte|Urlaub|schreiben|Briefmarke|Grüße|Bild','Insel|Meer|Wasser|Palme|einsam|Land','Eiffelturm|Paris|Frankreich|Stahl|hoch|Wahrzeichen','Pyramide|Ägypten|Pharao|Wüste|Dreieck|Grab');
TBS['Sport & Freizeit ⚽'].push('Schwimmen|Wasser|Becken|Badehose|tauchen|Kraulen','Skifahren|Schnee|Piste|Berg|Winter|Lift','Boxen|Ring|Handschuhe|schlagen|Kampf|K.o.','Reiten|Pferd|Sattel|Hof|Galopp|Turnier','Marathon|laufen|Kilometer|lang|Ziel|Ausdauer','Verstecken|suchen|finden|zählen|Kinder|Ecke','Würfel|sechs|Zahlen|Spiel|Augen|rollen','Drachensteigen|Wind|Herbst|Schnur|fliegen|Himmel','Gitarre|Saiten|zupfen|Instrument|Musik|Lagerfeuer','Zauberer|Hut|Kaninchen|Trick|Magie|Stab');
TBS['Feste & Weihnachten 🎄']=['Weihnachtsbaum|Tanne|Kugeln|schmücken|Lichter|Nadeln','Adventskalender|Türchen|Dezember|Schokolade|vierundzwanzig|öffnen','Nikolaus|Stiefel|Dezember|Sack|Bart|Rute','Schneemann|Karotte|Winter|bauen|Kugeln|kalt','Rentier|Schlitten|Rudolph|Nase|Geweih|ziehen','Plätzchen|backen|Teig|ausstechen|Advent|Kekse','Krippe|Jesus|Maria|Josef|Stall|Esel','Geschenkpapier|einpacken|Schleife|bunt|aufreißen|Paket','Silvester|Feuerwerk|Mitternacht|Neujahr|Raketen|Dezember','Osterhase|Eier|verstecken|Ohren|Frühling|Schokolade','Halloween|Kürbis|Süßes|Saures|verkleiden|gruselig','Fasching|Kostüm|Karneval|verkleiden|Krapfen|Umzug','Hochzeit|Braut|Ring|Kleid|heiraten|Kirche','Luftballon|aufblasen|platzen|Helium|bunt|Party','Wunschzettel|schreiben|Christkind|Geschenke|Kinder|Brief','Kerze|Wachs|Docht|Flamme|anzünden|Licht','Feuerwerk|Himmel|knallen|Raketen|Silvester|bunt','Schlitten|Schnee|Berg|Kufen|rodeln|ziehen'];
/* ---------- Mehr Karten ---------- */
TBS['Alltag 🏠'].push(...`Fernbedienung|Fernseher|umschalten|Knöpfe|Sofa|Batterie
Kopfkissen|Bett|schlafen|weich|Federn|Decke
Seife|Hände|waschen|Schaum|sauber|Bad
Föhn|Haare|trocknen|heiß|Luft|nass
Mülltonne|Abfall|wegwerfen|stinken|Straße|Deckel
Geldbeutel|Münzen|Scheine|Karte|bezahlen|Tasche
Steckdose|Strom|Kabel|Wand|Stecker|laden
Treppe|Stufen|hoch|runter|steigen|Geländer
Vorhang|Fenster|Stoff|zuziehen|Theater|dunkel
Rucksack|Rücken|tragen|Schule|wandern|Tasche
Sonnencreme|Haut|Sommer|einschmieren|Strand|Schutz
Kalender|Datum|Monat|Tage|Termine|Jahr
Einkaufszettel|Supermarkt|schreiben|Liste|vergessen|Lebensmittel
Gießkanne|Blumen|Wasser|Garten|Pflanzen|trocken
Leiter|Sprossen|klettern|hoch|Stufen|Wand
Hammer|Nagel|schlagen|Werkzeug|Holz|Wand
Klopapier|Toilette|Rolle|abwischen|weiß|Bad
Parkplatz|Auto|abstellen|Lücke|Schein|suchen
Rasenmäher|Gras|schneiden|Garten|laut|kurz
Mikrowelle|aufwärmen|Essen|Küche|schnell|Teller
Spülmaschine|Geschirr|Teller|sauber|Küche|einräumen
Hausschuhe|Füße|warm|Pantoffeln|gemütlich|Boden
Babysitter|Kinder|aufpassen|Eltern|Abend|Geld
Flohmarkt|gebraucht|verkaufen|Stand|handeln|alt
Pflaster|Wunde|Blut|kleben|Knie|Finger
Sicherheitsgurt|Auto|anschnallen|Unfall|Sitz|festhalten
Schlafanzug|Bett|Nacht|anziehen|Pyjama|Hose
Nachbar|wohnen|nebenan|Haus|Zaun|Tür
Blitzer|Auto|schnell|Foto|Strafe|Polizei
Knoten|Seil|binden|Schuhe|Schleife|lösen
Mittagsschlaf|müde|Sofa|Pause|hinlegen|Augen
Ohrwurm|Lied|Kopf|Musik|singen|Melodie`.split('\n'));
TBS['Essen & Trinken 🍕'].push(...`Hamburger|Brötchen|Fleisch|Ketchup|McDonald's|Pommes
Currywurst|Imbiss|Berlin|Soße|scharf|Pommes
Knödel|rund|Kartoffel|Semmel|Bayern|Braten
Weißwurst|Senf|Bayern|München|Frühstück|zuzeln
Käsespätzle|Schwaben|Nudeln|Zwiebeln|Pfanne|Allgäu
Apfelstrudel|Teig|Österreich|Vanillesoße|Zimt|Rosinen
Kaiserschmarrn|Österreich|Puderzucker|Pfanne|Apfelmus|zerrupft
Gummibärchen|süß|bunt|Haribo|Tüte|Gelatine
Nutella|Brot|Schokolade|Nuss|Glas|streichen
Senf|gelb|scharf|Wurst|Tube|Soße
Ananas|Hawaii|Pizza|gelb|Stacheln|Frucht
Erdbeere|rot|süß|pflücken|Sahne|Sommer
Zitrone|sauer|gelb|Saft|pressen|Frucht
Karotte|orange|Hase|Gemüse|Möhre|Augen
Knoblauch|Vampir|stinken|Zehe|Atem|Gewürz
Spinat|grün|Popeye|Gemüse|Eisen|Blubb
Mais|gelb|Kolben|Popcorn|Körner|Feld
Pilz|Wald|sammeln|giftig|Hut|Stiel
Salat|grün|Dressing|gesund|Blätter|Schüssel
Joghurt|Becher|Löffel|Milch|Frucht|Kühlschrank
Croissant|Frankreich|Hörnchen|Frühstück|Butter|Bäcker
Waffel|Eisen|Teig|Puderzucker|Kirschen|Sahne
Zuckerwatte|Jahrmarkt|klebrig|rosa|Stiel|süß
Limonade|Zitrone|süß|Getränk|Sprudel|Sommer
Smoothie|Obst|Mixer|gesund|trinken|Saft
Strohhalm|trinken|saugen|Glas|Plastik|Getränk
Essstäbchen|China|Besteck|Holz|Reis|zwei
Kochlöffel|Holz|rühren|Topf|Küche|Suppe
Buffet|Teller|holen|Hotel|satt|Auswahl
Trinkgeld|Kellner|Restaurant|Rechnung|bezahlen|extra
Fischstäbchen|paniert|Käpt'n|Pfanne|Kinder|tiefgekühlt
Tiramisu|Italien|Kaffee|Löffelbiskuit|Nachtisch|Mascarpone`.split('\n'));
TBS['Tiere & Natur 🐾'].push(...`Hund|bellen|Leine|Gassi|Haustier|Knochen
Katze|miauen|schnurren|Maus|Haustier|Krallen
Papagei|sprechen|bunt|Vogel|Käfig|nachplappern
Schildkröte|Panzer|langsam|alt|Salat|Reptil
Chamäleon|Farbe|wechseln|Zunge|tarnen|Echse
Delfin|Meer|schlau|springen|Flipper|Säugetier
Krake|Arme|acht|Meer|Tinte|Saugnapf
Zebra|Streifen|schwarz|Pferd|Afrika|weiß
Kamel|Höcker|Wüste|Wasser|reiten|Karawane
Hamster|Rad|Käfig|Backen|Haustier|klein
Maulwurf|Hügel|graben|blind|Erde|Garten
Wolf|heulen|Rudel|Rotkäppchen|Mond|Hund
Fuchs|rot|schlau|Wald|Schwanz|Gans
Waschbär|Maske|Mülltonne|Amerika|Pfoten|Streifen
Spinne|Netz|Beine|acht|Ekel|Fliege
Mücke|stechen|jucken|Blut|summen|Sommer
Ameise|klein|Haufen|fleißig|Straße|krabbeln
Frosch|quaken|grün|Teich|hüpfen|Prinz
Flamingo|rosa|Bein|stehen|Vogel|Krebse
Pfau|Rad|Federn|bunt|Vogel|eitel
Eule|Nacht|Augen|weise|Vogel|Harry Potter
Qualle|Meer|glibberig|brennen|durchsichtig|Strand
Dinosaurier|ausgestorben|Urzeit|groß|Jurassic|Knochen
Panda|Bambus|China|schwarz|weiß|Bär
Koala|Australien|Eukalyptus|Baum|schlafen|grau
Erdbeben|wackeln|Richterskala|Boden|Haus|zittern
Vollmond|Nacht|rund|Werwolf|hell|Himmel
Sternschnuppe|wünschen|Himmel|Nacht|leuchten|fallen
Nebel|grau|sehen|Herbst|dicht|Wolke
Sonnenblume|gelb|Kerne|groß|van Gogh|Garten
Gänseblümchen|Wiese|weiß|klein|Kranz|pflücken
Brennnessel|Pflanze|jucken|wehtun|berühren|Haut`.split('\n'));
TBS['Orte & Reisen ✈️'].push(...`Krankenhaus|Arzt|Bett|Operation|Patient|Schwester
Apotheke|Medikamente|Rezept|krank|Tabletten|kaufen
Friedhof|Grab|tot|Blumen|Kirche|Beerdigung
Gefängnis|Zelle|Gitter|Verbrecher|Strafe|ausbrechen
Aquarium|Fische|Glas|Wasser|Zoo|Becken
Zirkus|Clown|Zelt|Manege|Artisten|Löwen
Theater|Bühne|Schauspieler|Vorhang|Stück|klatschen
Stadion|Fußball|Fans|Tribüne|Rasen|jubeln
Sauna|schwitzen|heiß|Bademantel|Aufguss|Handtuch
Dachboden|oben|Haus|Staub|Kisten|alt
Keller|unten|dunkel|Haus|Treppe|Vorräte
Garage|Auto|Tor|parken|Haus|Werkzeug
Tunnel|Berg|dunkel|durchfahren|Röhre|Licht
Brücke|Fluss|überqueren|Golden Gate|drüber|Pfeiler
Raststätte|Autobahn|Pause|Toilette|essen|tanken
U-Bahn|Zug|unterirdisch|Stadt|Station|fahren
Taxi|gelb|Fahrer|bezahlen|Auto|mitfahren
Gondel|Venedig|Seilbahn|Boot|Berg|Kanal
Ballonfahrt|Himmel|Korb|heiß|Luft|schweben
Jugendherberge|übernachten|Stockbett|Klassenfahrt|billig|Zimmer
Souvenir|Urlaub|Andenken|mitbringen|kaufen|Erinnerung
Reiseführer|Buch|Urlaub|Tipps|Sehenswürdigkeiten|Stadt
Landkarte|Weg|Straßen|falten|Norden|Navi
Freiheitsstatue|New York|Fackel|Amerika|Krone|grün
Brandenburger Tor|Berlin|Säulen|Pferde|Wahrzeichen|Hauptstadt
Schloss Neuschwanstein|Ludwig|Bayern|Märchen|König|Touristen
Schiefer Turm von Pisa|Italien|krumm|kippen|umfallen|Foto
Venedig|Italien|Kanal|Gondel|Wasser|Brücken
Hawaii|Insel|Ananas|Surfen|Blumenkette|Amerika
Nordpol|kalt|Eis|Eisbär|Weihnachtsmann|oben
Safari|Afrika|Löwe|Jeep|Tiere|Fernglas
Labyrinth|verlaufen|Ausgang|Irrgarten|Weg|suchen`.split('\n'));
TBS['Sport & Freizeit ⚽'].push(...`Golf|Loch|Schläger|Rasen|VW|Ball
Surfen|Welle|Brett|Meer|Hawaii|Internet
Klettern|Berg|Seil|Wand|hoch|Griffe
Tischtennis|Platte|Ball|Schläger|Netz|Ping-Pong
Volleyball|Netz|Sand|pritschen|baggern|Mannschaft
Handball|Tor|werfen|Mannschaft|Halle|Kreis
Eishockey|Puck|Schläger|Tor|Kufen|Mannschaft
Formel 1|Auto|Rennen|schnell|Ferrari|Reifen
Olympische Spiele|Ringe|Medaille|Sport|vier Jahre|Fackel
Goldmedaille|Sieger|erster|Hals|Olympia|gewinnen
Schiedsrichter|Pfeife|Karte|Fußball|Regeln|Foul
Elfmeter|Fußball|Tor|Punkt|schießen|Foul
Liegestütze|Arme|Boden|hoch|Muskeln|trainieren
Fitnessstudio|Hanteln|Muskeln|trainieren|Geräte|Sport
Seilspringen|hüpfen|Schnur|Beine|Schulhof|schwingen
Fallschirm|Flugzeug|springen|öffnen|Himmel|landen
Judo|Gürtel|Matte|Kampf|Japan|werfen
Ballett|Tanz|Tutu|Spitzen|Schwanensee|Schuhe
Tauziehen|Seil|Mannschaft|stark|Kraft|fest
Minigolf|Schläger|Loch|Bahn|Ball|Hindernis
Monopoly|Spiel|Straßen|Geld|Schlossallee|würfeln
Mensch ärgere dich nicht|Würfel|Figuren|rauswerfen|Spiel|Haus
UNO|Karten|Farben|letzte|ziehen|Spiel
Memory|Karten|Paare|umdrehen|merken|Spiel
Kreuzworträtsel|Wörter|Kästchen|Zeitung|lösen|Buchstaben
Schnitzeljagd|suchen|Hinweise|Schatz|Kinder|Geburtstag
Sandburg|Strand|bauen|Schaufel|Eimer|Meer
Schaukel|Spielplatz|schwingen|Seil|hoch|sitzen
Klavier|Tasten|schwarz|weiß|spielen|Mozart
Schlagzeug|Trommel|laut|Stöcke|Band|Becken
Stricken|Nadeln|Wolle|Oma|Schal|Pullover
Picknick|Decke|Korb|draußen|essen|Wiese`.split('\n'));
TBS['Feste & Weihnachten 🎄'].push(...`Adventskranz|Kerzen|vier|Tanne|Sonntag|anzünden
Christkind|Weihnachten|Geschenke|Engel|bringen|Locken
Weihnachtsmann|Bart|rot|Geschenke|Rentiere|Sack
Lametta|Baum|glitzern|silber|hängen|früher
Mistelzweig|küssen|hängen|grün|Weihnachten|darunter
Stille Nacht|Lied|singen|heilig|Weihnachten|Kirche
Heiligabend|Dezember|Bescherung|Weihnachten|vierundzwanzig|Geschenke
Wichteln|Geschenk|ziehen|Zettel|heimlich|Kollegen
Zimtstern|Plätzchen|backen|Zacken|Glasur|Weihnachten
Christstollen|Rosinen|Puderzucker|Weihnachten|Kuchen|Dresden
Schneeballschlacht|Winter|werfen|kalt|Kinder|treffen
Eiszapfen|kalt|hängen|Dach|Winter|spitz
Nussknacker|Holz|Mund|Figur|Schale|Ballett
Lichterkette|Baum|leuchten|Weihnachten|Strom|Lämpchen
Krampus|Nikolaus|Hörner|böse|Rute|Fell
Dreikönigstag|Caspar|Melchior|Stern|Januar|Kreide
Dinner for One|Silvester|Tiger|Butler|Fernsehen|James
Vorsätze|Neujahr|Januar|abnehmen|durchhalten|aufhören
Countdown|zehn|rückwärts|zählen|Rakete|Silvester
Glücksschwein|Marzipan|Silvester|rosa|Neujahr|bringen
Wunderkerze|Funken|Silvester|anzünden|Stab|sprühen
Valentinstag|Februar|Liebe|Blumen|Herz|Rosen
Muttertag|Mama|Mai|Blumen|Sonntag|Frühstück
Aprilscherz|reinlegen|erster|Witz|Monat|lustig
Osternest|Eier|suchen|Hase|Gras|Schokolade
Maibaum|Bayern|aufstellen|klauen|Dorf|Stange
Sankt Martin|Laterne|Mantel|teilen|Pferd|November
Schultüte|erster|Süßigkeiten|Einschulung|Kinder|spitz
Konfetti|bunt|Papier|werfen|Party|Karneval
Brautstrauß|Hochzeit|werfen|fangen|Blumen|Kleid
Überraschungsparty|heimlich|verstecken|Geburtstag|Gäste|feiern
Topfschlagen|Löffel|Augen|Geburtstag|Kinder|heiß`.split('\n'));
TBS['Filme & Figuren 🎬']=`Harry Potter|Zauberer|Narbe|Brille|Hogwarts|Voldemort
Hogwarts|Schule|Zauberer|Potter|Dumbledore|Schloss
Star Wars|Weltraum|Vader|Jedi|Laserschwert|Yoda
Darth Vader|Helm|schwarz|Vater|Star Wars|atmen
Titanic|Schiff|Eisberg|untergehen|DiCaprio|Film
James Bond|Agent|geheim|007|London|Auftrag
Spider-Man|Netz|klettern|Superheld|Peter|Biss
Batman|Fledermaus|Joker|Robin|Superheld|Maske
Superman|fliegen|Umhang|stark|Held|Kryptonit
Hulk|grün|wütend|stark|Superheld|Muskeln
Micky Maus|Disney|Ohren|Minnie|Handschuhe|Goofy
Donald Duck|Ente|Entenhausen|Matrosenanzug|Neffen|Disney
SpongeBob|Schwamm|gelb|Meer|Patrick|Ananas
Pippi Langstrumpf|Zöpfe|rot|Pferd|Affe|Villa
Biene Maja|Willi|Honig|gelb|Insekt|Wiese
Pumuckl|Kobold|rot|Eder|unsichtbar|Schreiner
Schneewittchen|Zwerge|Apfel|Spiegel|giftig|Königin
Rotkäppchen|Wolf|Großmutter|Wald|Korb|Märchen
Aschenputtel|Schuh|Tauben|Ball|Prinz|Linsen
Rapunzel|Haare|Turm|Zopf|herunterlassen|Prinz
Dornröschen|schlafen|Prinz|hundert|Spindel|küssen
Hänsel und Gretel|Hexe|Lebkuchen|Ofen|Wald|Geschwister
Froschkönig|küssen|Kugel|Brunnen|Prinz|Märchen
Pinocchio|Nase|lügen|Holz|Puppe|lang
Peter Pan|fliegen|Hook|Nimmerland|erwachsen|Tinkerbell
Robin Hood|Bogen|Wald|Reiche|Arme|stehlen
Sherlock Holmes|Detektiv|Watson|London|Pfeife|Fall
Dracula|Vampir|Blut|Zähne|Sarg|Knoblauch
Frankenstein|Monster|Schrauben|Labor|grün|erschaffen
King Kong|Affe|groß|Hochhaus|New York|Gorilla
Findet Nemo|Fisch|orange|Clownfisch|Vater|Dorie
Der König der Löwen|Simba|Afrika|Mufasa|Musical|Disney
Die Eiskönigin|Elsa|Anna|Olaf|Schnee|Schwester
Shrek|Oger|grün|Esel|Sumpf|Fiona
Minions|gelb|Banane|klein|Brille|Gru
Die Simpsons|gelb|Homer|Bart|Springfield|Donuts
Asterix|Gallier|Obelix|Zaubertrank|Römer|klein
Winnetou|Indianer|Apache|Shatterhand|Karl May|Häuptling
Tatort|Krimi|Sonntag|Kommissar|Mord|Fernsehen
Pokémon|Pikachu|fangen|Ball|Karten|Trainer
Super Mario|Klempner|Nintendo|Luigi|Pilz|Prinzessin
Barbie|Puppe|Ken|pink|blond|Mädchen`.split('\n');
TBS['Berufe & Leute 👷']=`Feuerwehrmann|löschen|Brand|Schlauch|rot|Leiter
Polizist|Verbrecher|Uniform|Blaulicht|verhaften|Streife
Bäcker|Brot|früh|Semmeln|Ofen|Teig
Metzger|Wurst|Fleisch|schlachten|Messer|Theke
Lehrer|Schule|Unterricht|Tafel|Noten|Klasse
Pilot|Flugzeug|fliegen|Cockpit|Kapitän|landen
Kellner|Restaurant|bedienen|Tablett|bestellen|Trinkgeld
Schornsteinfeger|Glück|schwarz|Kamin|Dach|Ruß
Clown|Nase|Zirkus|lustig|geschminkt|rot
Detektiv|Fall|lösen|Lupe|Spuren|Sherlock
Astronaut|Weltall|Rakete|Mond|schweben|Anzug
Pirat|Schiff|Augenklappe|Schatz|Haken|Totenkopf
Ritter|Rüstung|Schwert|Burg|Pferd|Mittelalter
Cowboy|Hut|Pferd|Lasso|Wilder Westen|Rind
Hebamme|Baby|Geburt|schwanger|Mutter|helfen
Tierarzt|Hund|krank|Praxis|Spritze|Katze
Gärtner|Blumen|Pflanzen|Schaufel|gießen|Beete
Fotograf|Kamera|Bilder|knipsen|lächeln|Blitz
Architekt|Haus|zeichnen|Plan|bauen|entwerfen
Elektriker|Strom|Kabel|Steckdose|Schlag|Handwerker
Klempner|Rohr|Wasser|Toilette|verstopft|Mario
Postbote|Briefe|Pakete|gelb|bringen|Hund
Müllmann|Tonne|orange|abholen|leeren|Abfall
Bademeister|Schwimmbad|Pfeife|aufpassen|Becken|retten
Richter|Gericht|Urteil|Hammer|Robe|schuldig
Bürgermeister|Stadt|Rathaus|gewählt|Chef|Politik
Bundeskanzler|Deutschland|Berlin|Politik|Regierung|Merkel
Papst|Rom|Vatikan|Kirche|weiß|katholisch
Dirigent|Orchester|Stab|Musik|fuchteln|Konzert
DJ|Musik|Party|auflegen|Platten|Club
Influencer|Instagram|Werbung|Follower|Handy|Internet
Einbrecher|stehlen|Nacht|Maske|Haus|Dieb
Zwillinge|gleich|zwei|Geschwister|Geburt|verwechseln
Schwiegermutter|Hochzeit|Mann|Frau|Familie|Verwandte
Trauzeuge|Hochzeit|Ringe|Freund|unterschreiben|Rede
Napoleon|Frankreich|klein|Kaiser|Waterloo|Hut
Kleopatra|Ägypten|Königin|Caesar|Nase|Schlange
Albert Einstein|Physik|Relativität|Zunge|schlau|Haare
Mozart|Musik|Komponist|Salzburg|Wunderkind|Zauberflöte
Christoph Kolumbus|Amerika|entdecken|Schiff|Indien|Seefahrer`.split('\n');
TBS['Schule & Technik 💻']=`Tafel|Kreide|schreiben|Schule|Schwamm|Lehrer
Zeugnis|Noten|Schule|Ferien|Jahr|sitzenbleiben
Pausenbrot|essen|Schule|Dose|schmieren|Mutter
Radiergummi|Bleistift|wegmachen|Fehler|reiben|Mäppchen
Spickzettel|schummeln|Prüfung|abschreiben|klein|verstecken
Taschenrechner|Zahlen|Mathe|tippen|plus|Ergebnis
Klassenfahrt|Schüler|Bus|Lehrer|Ausflug|Jugendherberge
Abitur|Schule|Prüfung|Gymnasium|Abschluss|studieren
Nachsitzen|Strafe|Schule|länger|Lehrer|bleiben
Sommerferien|Schule|frei|sechs Wochen|Urlaub|August
Lineal|messen|gerade|Zentimeter|Strich|zeichnen
Zirkel|Kreis|Mathe|Spitze|zeichnen|rund
Globus|Erde|drehen|Kugel|Länder|Welt
Mikroskop|klein|vergrößern|Biologie|Linse|Zellen
Magnet|anziehen|Kühlschrank|Eisen|Pole|haften
Wörterbuch|nachschlagen|Duden|Sprache|übersetzen|Seiten
Alphabet|Buchstaben|ABC|sechsundzwanzig|Reihenfolge|lesen
Passwort|geheim|Computer|einloggen|merken|Buchstaben
WLAN|Internet|Router|Verbindung|Handy|kabellos
Tastatur|tippen|Computer|Buchstaben|schreiben|Maus
Drucker|Papier|Tinte|Computer|ausdrucken|Patrone
Kopfhörer|Ohren|Musik|hören|Kabel|leise
Selfie|Foto|Handy|selbst|Stange|Kamera
Emoji|Gesicht|Nachricht|lachen|gelb|Smiley
WhatsApp|Nachricht|schreiben|Handy|Gruppe|Haken
Sprachnachricht|WhatsApp|reden|Handy|aufnehmen|lang
YouTube|Video|Internet|Kanal|schauen|abonnieren
Google|suchen|Internet|Antwort|Maschine|Frage
Akku|leer|laden|Handy|Batterie|Prozent
Navi|Auto|Weg|Stimme|abbiegen|Karte
Roboter|Maschine|Metall|Mensch|programmieren|Zukunft
Drohne|fliegen|Kamera|Propeller|steuern|Luft
Künstliche Intelligenz|Computer|ChatGPT|schlau|Roboter|denken
Satellit|Weltall|Fernsehen|Erde|kreisen|Schüssel
Rakete|Mond|Weltall|starten|fliegen|Astronaut
Hubschrauber|fliegen|Rotor|landen|Rettung|Luft
U-Boot|tauchen|Meer|unten|gelb|Periskop
Traktor|Bauer|Feld|langsam|Reifen|ziehen
Bagger|graben|Baustelle|Schaufel|gelb|Loch
Ampel|rot|grün|warten|Kreuzung|Straße
Videokonferenz|Kamera|Zoom|Arbeit|Mikrofon|Homeoffice
Spam|E-Mail|Werbung|nervig|löschen|Ordner`.split('\n');
TBS['Körper & Gefühle ❤️']=`Schluckauf|hicksen|erschrecken|Luft|anhalten|trinken
Gänsehaut|kalt|Arme|Haare|gruselig|frieren
Muskelkater|Sport|weh|morgen|Beine|Training
Sonnenbrand|rot|Haut|Creme|Sommer|wehtun
Schnurrbart|Gesicht|Lippe|Mann|rasieren|Haare
Sommersprossen|Punkte|Gesicht|Haut|Nase|rothaarig
Glatze|Haare|Kopf|kahl|Mann|Friseur
Bauchnabel|Baby|Mitte|Loch|Schnur|Piercing
Zunge|Mund|lecken|schmecken|rausstrecken|rot
Daumen|Finger|Hand|drücken|dick|Glück
Ellenbogen|Arm|Gelenk|knicken|Mitte|stoßen
Wimpern|Augen|Tusche|lang|klimpern|Haare
Fingernagel|Hand|schneiden|lackieren|kauen|lang
Milchzahn|Kind|ausfallen|Fee|wackeln|erster
Zahnspange|Draht|gerade|Teenager|Mund|Kieferorthopäde
Tattoo|Haut|Nadel|Tinte|stechen|Bild
Gips|gebrochen|Bein|Arm|weiß|unterschreiben
Fieber|heiß|krank|Thermometer|Temperatur|Stirn
Schnupfen|Nase|laufen|Erkältung|Taschentuch|niesen
Schnarchen|schlafen|laut|Nase|Nacht|sägen
Gähnen|müde|Mund|ansteckend|offen|Hand
Niesen|Nase|Gesundheit|Hatschi|Schnupfen|Pfeffer
Kitzeln|lachen|Füße|Bauch|berühren|Finger
Träne|weinen|Auge|traurig|nass|Wasser
Herzklopfen|aufgeregt|verliebt|Brust|schnell|pochen
Liebeskummer|traurig|Trennung|weinen|verlassen|Freund
Schmetterlinge im Bauch|verliebt|Gefühl|kribbeln|fliegen|Liebe
Eifersucht|Freund|Partner|Neid|andere|misstrauisch
Heimweh|Zuhause|vermissen|traurig|weg|Kind
Langeweile|nichts|tun|öde|warten|Zeit
Lampenfieber|Bühne|aufgeregt|Auftritt|nervös|Angst
Höhenangst|Turm|unten|schwindlig|fürchten|Berg
Schadenfreude|lachen|andere|Pech|hinfallen|gemein
Albtraum|schlafen|schlecht|Nacht|Angst|aufwachen
Umarmung|Arme|drücken|begrüßen|festhalten|lieb
Kuss|Lippen|Mund|Liebe|Paar|knutschen
Lachanfall|Witz|aufhören|Tränen|Bauch|kichern
Geheimnis|verraten|flüstern|niemand|wissen|erzählen
Notlüge|Wahrheit|sagen|Ausrede|schwindeln|falsch
Schlechtes Gewissen|schuldig|fühlen|falsch|entschuldigen|bereuen`.split('\n');
const TBCATS=Object.keys(TBS);
