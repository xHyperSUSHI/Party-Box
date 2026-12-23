/* ---------- Familienmodus (C.fam): blendet Trinkspiele, Schlucke und einzelne Inhalte aus ---------- */
const famOn=()=>C.fam===true;
// Inhalte, die mit Kindern nicht vorkommen sollen (genauer Text: Frage, Aussage, Begriff, Ort oder Kategorie). Neue Inhalte zu Alkohol oder Derbem hier eintragen.
const FAMNO=new Set([
// Arschkarte
"Wie viele Kalorien hat ein Liter Pils ungefähr?",
// Bluff
"Wie heißt das japanische Getränk aus vergorenem Reis?","Wie nennt man das Sammeln von Bierdeckeln?","Wie heißt die Krippenfigur aus Katalonien, die gerade ihr großes Geschäft verrichtet?","Wie nennt man die Lehre vom Wein?",
"Vervollständige das Zitat: „Es ist ein Brauch von altersher: Wer Sorgen hat, hat auch …“","Vervollständige das Zitat: „Rotwein ist für alte Knaben eine von den besten …“",
"Was bedeutet das Wort „Hurenkind“ laut Duden? (kurz erklären)","Was bedeutet das Wort „Techtelmechtel“ laut Duden? (kurz erklären)",
// Pantomime
"Gipfelbier",
// Tabu
"Bier","Oktoberfest","Brezel",
// Spion
"Bierzelt","Casino","Weinkeller",
// Stadt, Land, Fluss
"Peinlicher Moment","Date-Ort","Cocktail","Laster"
]);
const famList=(l,key)=>famOn()?l.filter(x=>!FAMNO.has(key?key(x):x)):l;
