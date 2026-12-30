// Wolf (v0.78): ein Habitatgeneralist. Er braucht genug Beute und ruhige Rückzugsorte, jagt auch auf offenem Land; keine harte Grenze bei 20 Deckungsflächen
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.87.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const W = S.SPECIES.find(s => s.id === 'wolf'), K = w => S.capacities(w).wolf;
// Welt mit nWald Waldflächen, nDick Dickichten, der Rest offene Wiese; Beute nach Wunsch
const bau = (nWald, nDick, beute) => { const w = JSON.parse(JSON.stringify(basis)); let wa = 0, di = 0;
  w.tiles.forEach(t => { if (t.t === 'hof' || t.t === 'bach' || t.t === 'feucht') return;
    if (wa < nWald) { t.t = 'wald'; t.wood = 0.9; t.age = 80; t.forst = null; wa++; } else if (di < nDick) { t.t = 'brache'; t.wood = 0.6; t.age = 0; t.forst = null; di++; } else { t.t = 'wiese'; t.wood = 0.05; t.age = 0; t.forst = null; } });
  w.herden = {}; Object.assign(w.pops, { reh: 0, wildschwein: 0, rothirsch: 0 }, beute); return w; };
const viel = { reh: 25, rothirsch: 2 };
// 1. offenes Tal mit wenig Wald, aber Dickichten und viel Wild: der Wolf zieht durch
{ const k = K(bau(10, 8, viel)); pruef(k >= 0.6, `10 Wald, 8 Dickichte, sonst Wiesen, viel Wild: Tragfähigkeit ${k.toFixed(2)} (mindestens 0,6)`); }
// 2. ohne Beute kein Wolf
{ const k = K(bau(50, 10, {})); pruef(k === 0, `viel Wald, aber kein Wild: ${k.toFixed(2)}`); }
// 3. keine harte Wand: mit mehr Rückzugsorten steigt es schrittweise
{ const ks = [4, 8, 12, 16, 20, 24].map(n => K(bau(n, 0, viel))); const steigt = ks.every((k, j) => j === 0 || k >= ks[j - 1] - 1e-9);
  const sprung = Math.max(...ks.slice(1).map((k, j) => k - ks[j])) / ks[ks.length - 1];
  pruef(steigt && sprung < 0.4, `4 bis 24 Waldflächen: ${ks.map(k => k.toFixed(2)).join(', ')} (steigt, größter Schritt ${(sprung * 100).toFixed(0)} %)`); }
// 4. ein waldreiches Tal mit Wild trägt etwa so viel wie vorher
{ const w = bau(50, 6, viel), k = K(w), alt = (50 + 6 * 0.6) * 0.03; pruef(k > 0.6 * alt && k < 1.4 * alt, `50 Wald mit Wild: ${k.toFixed(2)} statt früher etwa ${alt.toFixed(2)}`); }
// 5. offenes Land zählt als Jagdgebiet, der Hof nicht
{ const sw = W.suit({ t: 'wiese', wood: 0 }, {}), sh = W.suit({ t: 'hof', wood: 0 }, {}); pruef(sw > 0 && sh === 0, `Wiese als Jagdgebiet: ${sw}, Hof: ${sh}`); }
// 6. die Beschreibung nennt Beute und Rückzugsorte
pruef(/Beute/.test(W.info) && /Rückzug/.test(W.info), 'die Beschreibung nennt Beute und Rückzugsorte');
console.log(fehler ? fehler + ' Fehler' : 'alles gut');
