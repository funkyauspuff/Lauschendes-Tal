// Langzeit-Prüfungen (v0.71): Fuchs und Bussard im zugewachsenen Tal, Kalk vom Fels, Aue unter der Sättigung
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.77.js')); const S = globalThis.TalSim;
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const w = S.createWorld(7), T = w.tiles;
T.forEach(t => { if (['acker', 'wiese', 'hecke'].includes(t.t)) { t.t = 'brache'; t.age = 0; t.dung = false; t.spray = 0; } });
const geo = g => T.filter((t, i) => t.t !== 'bach' && S.geoOf(i) === g), m = (A, f) => A.reduce((a, t) => a + f(t), 0) / A.length;
let fuchsMin = 1e9, bussard = 0, n = 0;
for (let y = 1; y <= 150; y++) { for (let q = 0; q < 4; q++) S.stepSeason(w);
  if (y >= 40) { fuchsMin = Math.min(fuchsMin, w.pops.fuchs || 0); bussard += w.pops.maeusebussard || 0; n++; } }
const wald = T.filter(t => t.t === 'wald').length;
pruef(wald > 75, `das Tal ist zugewachsen: ${wald} Waldflächen nach 150 Jahren`);
pruef(fuchsMin > 0.3, `der Fuchs bleibt auch im Wald, kleinster Bestand ab Jahr 40: ${fuchsMin.toFixed(2)}`);
pruef(bussard / n > 0.5, `der Mäusebussard bleibt, mittlerer Bestand ab Jahr 40: ${(bussard / n).toFixed(2)}`);
const K = geo('kalk'), A = geo('aue'), Sd = geo('sand');
pruef(m(K, t => t.lime) > 0.6, `auf Kalk liefert der Fels nach: Kalkvorrat ${m(K, t => t.lime).toFixed(2)}`);
pruef(m(K, t => t.ph) > 7.2, `Kalkboden bleibt neutral bis basisch: pH ${m(K, t => t.ph).toFixed(2)}`);
pruef(m(A, t => t.ph) < 8.0 && m(A, t => t.ph) > 7.0, `die Aue bleibt unter der Kalksättigung: pH ${m(A, t => t.ph).toFixed(2)}`);
pruef(m(Sd, t => t.ph) < 5, `Sand versauert unter Wald: pH ${m(Sd, t => t.ph).toFixed(2)}`);
console.log(fehler ? fehler + ' Fehler' : 'alles gut');
