// Rothirsch (v0.75): Tier halboffener Landschaften. Einstand in Wald, Dickicht und Hecke, Äsung auf Wiesen am Waldrand, Jagd macht scheu. Dazu: Mäusebussard brütet auch tiefer im Wald.
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.75.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const kopie = () => JSON.parse(JSON.stringify(basis));
const K = w => S.capacities(w).rothirsch;
const zuWiese = t => { t.t = 'wiese'; t.wood = 0.05; t.age = 0; t.forst = null; };
const zuDickicht = t => { t.t = 'brache'; t.wood = 0.6; t.age = 0; t.forst = null; };
// Welt mit genau nWald Waldflächen, nDick Dickichten, der Rest offen
const formen = (nWald, nDick) => { const w = kopie(); let wa = 0, di = 0;
  w.tiles.forEach(t => { const holzig = t.t === 'wald' || t.t === 'hecke' || (t.t === 'brache' && t.wood > 0.4);
    if (!holzig) return; if (t.t === 'wald' && wa < nWald) { wa++; return; } if (di < nDick) { zuDickicht(t); di++; return; } zuWiese(t); });
  return w; };
// Welt mit nWald Waldflächen als zusammenhängendem Block und nDick Dickichten daneben, der Rest offene Wiese
const bau = (nWald, nDick) => { const w = kopie(); let wa = 0, di = 0;
  w.tiles.forEach(t => { if (t.t === 'hof' || t.t === 'bach' || t.t === 'feucht') return;
    if (wa < nWald) { t.t = 'wald'; t.wood = 0.9; t.age = 80; t.forst = null; wa++; } else if (di < nDick) { zuDickicht(t); di++; } else zuWiese(t); });
  return w; };
// 1. halboffen: 12 Waldflächen, 12 Dickichte, viele Wiesen. Früher fast kein Hirsch, jetzt ja
{ const w = bau(12, 12), k = K(w); pruef(k >= 1, `12 Wald, 12 Dickicht, sonst offen: Tragfähigkeit ${k.toFixed(2)} Hirsche (mindestens 1)`); }
// 2. ganz offen ohne Deckung: kein Hirsch
{ const w = bau(0, 0), k = K(w); pruef(k < 0.3, `ganz offen, ohne Deckung: ${k.toFixed(2)} (unter 0,3)`); }
// 3. ein waldreiches Tal bleibt etwa wie vorher
{ const w = bau(50, 6), k = K(w), alt = 50 * 0.06; pruef(k > 0.6 * alt && k < 1.4 * alt, `waldreiches Tal mit 50 Waldflächen: ${k.toFixed(2)} statt früher ${alt.toFixed(2)}`); }
// 4. keine harte Wand: mit wachsender Deckung steigt die Tragfähigkeit schrittweise
{ const ks = [6, 9, 12, 15, 18].map(n => K(bau(n, 0))); const steigt = ks.every((k, j) => j === 0 || k >= ks[j - 1] - 1e-9);
  const sprung = Math.max(...ks.slice(1).map((k, j) => k - ks[j])) / ks[ks.length - 1];
  pruef(steigt && sprung < 0.45, `6, 9, 12, 15, 18 Waldflächen: ${ks.map(k => k.toFixed(2)).join(', ')} (steigt, größter Schritt ${(sprung * 100).toFixed(0)} %)`); }
// 5. Jagd macht scheu
{ const w = bau(30, 6), k0 = K(w); w.angst = 1; const k1 = K(w); pruef(k1 < 0.8 * k0 && k1 > 0.5 * k0, `nach Jagd (Angst 1): ${k1.toFixed(2)} statt ${k0.toFixed(2)}`); }
// 6. Hirsche äsen auf Wiesen nah am Wald
{ const w = bau(12, 12); w.season = 3; const a = JSON.parse(JSON.stringify(w)), b = JSON.parse(JSON.stringify(w)); a.pops.rothirsch = 3; b.pops.rothirsch = 0;
  S.stepSeason(a); S.stepSeason(b); const gras = x => x.tiles.reduce((s, t) => s + (t.t === 'wiese' ? (t.wildGras || 0) : 0), 0), d = gras(a) - gras(b);
  const eig = S.suitMap(w), wiesen = w.tiles.map((t, i) => [t, i]).filter(([t]) => t.t === 'wiese'), rand = wiesen.filter(([t, i]) => eig.ctx[i].woodNb > 0.4), fern = wiesen.filter(([t, i]) => eig.ctx[i].woodNb <= 0.4);
  const mittel = L => L.reduce((s, [t, i]) => s + eig.m.rothirsch[i], 0) / Math.max(1, L.length);
  pruef(d > 0, `drei Hirsche grasen auf den Wiesen mit (Wildfraß auf Wiesen ${gras(b).toFixed(3)} ohne, ${gras(a).toFixed(3)} mit Hirschen)`);
  pruef(rand.length && fern.length ? mittel(rand) > mittel(fern) : true, `Wiesen am Waldrand eignen sich besser als Wiesen fern der Deckung (${mittel(rand).toFixed(2)} gegen ${mittel(fern).toFixed(2)})`); }
// 7. weniger Hirsche im geschlossenen Wald lassen den Wald dichter werden; der Mäusebussard brütet dann tiefer im Wald und jagt über das Tal hinaus
{ const w = bau(500, 0); w.tiles.forEach(t => { if (t.t === 'feucht') { t.t = 'wald'; t.wood = 0.9; } }); w.pops.feldmaus = 20; const k = S.capacities(w).maeusebussard; pruef(k >= 0.5, `Mäusebussard im geschlossenen Wald mit wenig Mäusen: Tragfähigkeit ${k.toFixed(2)} (mindestens 0,5)`); }
console.log(fehler ? fehler + ' Fehler' : 'alles gut');
