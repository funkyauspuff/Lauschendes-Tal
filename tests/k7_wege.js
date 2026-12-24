// K7: Wege
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.76.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const tal = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal, { GX, zelleVon, wegKosten, wegSuchen, zellOrt } = S.wegIntern, f2 = x => (+x).toFixed(2);
const neu = () => JSON.parse(JSON.stringify(tal));
// 1. Ein Gang vom Hof zu einer fernen Fläche: der Weg weicht Dornen und Wasser aus und nimmt vorhandene Pfade
{
  const w = neu(); for (let q = 0; q < 4; q++) S.stepSeason(w);
  const C = wegKosten(w), hof = w.tiles.findIndex(t => t.t === 'hof'), ziel = w.tiles.length - 1 - w.tiles.slice().reverse().findIndex(t => t.t === 'wiese');
  const weg = wegSuchen(w, C, zelleVon(hof, 1), zelleVon(ziel, 5));
  pruef(weg.length > 10, `vom Hof zu einer fernen Wiese: ${weg.length} Zellen`);
  const nass = weg.filter(g => { const { i } = zellOrt(g); return w.tiles[i].t === 'bach'; }).length;
  pruef(nass <= 4, `der Weg quert den Bach nur kurz (${nass} Zellen am Bach)`);
  // Dornen: eine Zelle auf dem Weg wird teuer, der Weg weicht aus
  const mitte = weg[(weg.length / 2) | 0], C2 = Float32Array.from(C); C2[mitte] *= 40; const weg2 = wegSuchen(w, C2, zelleVon(hof, 1), zelleVon(ziel, 5));
  pruef(!weg2.includes(mitte), 'durch ein dichtes Dornengebüsch geht er außen herum');
  // ein vorhandener Pfad zieht an
  w.pfade = w.pfade || {}; const um = wegSuchen(w, C2, zelleVon(hof, 1), zelleVon(ziel, 5)); for (const g of um) w.pfade[g] = 1;
  const weg3 = wegSuchen(w, C, zelleVon(hof, 1), zelleVon(ziel, 5)); const gleich = weg3.filter(g => um.includes(g)).length;
  pruef(gleich > 0.8 * weg3.length, `auf einem vorhandenen Pfad geht man weiter, auch wenn die Dornen weg sind (${gleich} von ${weg3.length} Zellen)`);
}
// 2. Wer oft geht, macht einen Trampelpfad; wer aufhört, lässt ihn zuwachsen
const w = neu(), ziel = w.tiles.findIndex((t, i) => t.t === 'wiese' && i > 60);
const L = [];
for (let y = 0; y < 16; y++) { for (let q = 0; q < 4; q++) { if (y < 8) { w.gang = w.gang || {}; w.gang[ziel] = (w.gang[ziel] || 0) + 1; } S.stepSeason(w); } L.push({ du: S.pfade(w).filter(p => p.wer === 'du'), alle: S.pfade(w) }); }
{
  const am = L[7].du, spaeter = L[15].du;
  console.log('nach 8 Jahren Gehen:', am.length, 'Pfadzellen von dir, stärkste', f2(Math.max(0, ...am.map(p => p.s))), '| 8 Jahre später:', spaeter.length);
  pruef(am.length >= 8 && Math.max(...am.map(p => p.s)) > 0.5, 'wer immer wieder zur selben Wiese geht, tritt einen Pfad');
  pruef(spaeter.length < 0.2 * am.length, 'ohne Gehen wächst er in ein paar Jahren zu');
  const tz = w.tiles.map((t, i) => i); const wegMit = L[7].du.map(p => p.g);
  const T7 = JSON.parse(JSON.stringify(w)); // Boden und Trittpflanzen prüfen wir am Zustand nach 8 Jahren
}
// 3. Wirkungen am Pfad: verdichteter Boden, Trittpflanzen, scheue Tiere
{
  const v = neu(), z = v.tiles.findIndex((t, i) => t.t === 'wiese' && i > 60);
  for (let y = 0; y < 8; y++) for (let q = 0; q < 4; q++) { v.gang = v.gang || {}; v.gang[z] = (v.gang[z] || 0) + 2; S.stepSeason(v); }
  const pf = S.pfade(v).filter(p => p.wer === 'du'), ti = [...new Set(pf.map(p => zellOrt(p.g).i))].filter(i => S.NEUE_ZELLEN ? true : true);
  const mitPfad = ti.filter(i => v.tiles[i].t === 'wiese' || v.tiles[i].t === 'brache'), ohne = v.tiles.map((t, i) => i).filter(i => (v.tiles[i].t === 'wiese') && !ti.includes(i));
  const m = (A, f) => A.reduce((a, i) => a + f(v.tiles[i]), 0) / Math.max(1, A.length);
  pruef(m(mitPfad, t => t.weg || 0) > m(ohne, t => t.weg || 0) + 0.02, `Flächen mit deinem Pfad sind verdichteter (${f2(m(mitPfad, t => t.weg || 0))} gegen ${f2(m(ohne, t => t.weg || 0))})`);
  pruef(m(mitPfad, t => t.duWeg || 0) > 0.1, 'scheue Tiere spüren dort deinen Pfad');
  // Trittpflanzen in den Pfadzellen
  let tritt = 0, hoch = 0, n = 0;
  for (const p of pf) { const { i, k } = zellOrt(p.g); const B = S.bewuchs(v, i); if (!B || p.s < 0.4) continue; for (const [a, wt] of B.zellen[k].kr || []) { if (['breitwegerich', 'weissklee', 'gaensebluemchen', 'gras'].includes(a)) tritt += wt; if (['maedesuess', 'brennnessel', 'wiesenknopf_gross', 'rainfarn', 'margerite'].includes(a)) hoch += wt; } n++; }
  let tritt0 = 0, hoch0 = 0, n0 = 0;
  for (const i of ohne.slice(0, 6)) { const B = S.bewuchs(v, i); if (!B) continue; for (const z of B.zellen) { for (const [a, wt] of z.kr || []) { if (['breitwegerich', 'weissklee', 'gaensebluemchen', 'gras'].includes(a)) tritt0 += wt; if (['maedesuess', 'brennnessel', 'wiesenknopf_gross', 'rainfarn', 'margerite'].includes(a)) hoch0 += wt; } n0++; } }
  console.log(`Trittpflanzen auf dem Pfad ${f2(tritt / Math.max(1, n))}, abseits ${f2(tritt0 / Math.max(1, n0))}; hohe Kräuter auf dem Pfad ${f2(hoch / Math.max(1, n))}, abseits ${f2(hoch0 / Math.max(1, n0))}`);
  pruef(n > 0 && tritt / n > tritt0 / Math.max(1, n0), 'auf dem Pfad wachsen mehr Trittpflanzen');
  // Nahansicht: Pfadzellen zeigen, wohin sie führen
  const { i, k } = zellOrt(pf.sort((a, b) => b.s - a.s)[0].g), c = S.zoomCells(v, i)[k];
  pruef(c.pfad && c.pfad.n.some(Boolean) && c.pfad.wer === 'du', 'die Nahansicht zeigt den Pfad und wer ihn geht');
}
// 4. Tiere treten Wechsel
{
  const tiere = new Set(L[15].alle.map(p => p.wer).filter(x => ['reh', 'wildschwein', 'dachs', 'fuchs', 'feldhase', 'rothirsch', 'wisent'].includes(x)));
  pruef(tiere.size >= 2, `Wildwechsel: ${[...tiere].join(', ')}`);
}
// 5. Zu Fuß im 3D
{
  const v = neu(); for (let n = 0; n < 6; n++) for (let m = 0; m < 200; m++) S.schritt(v, 100 + m * 0.3, 200, 1); for (let q = 0; q < 4; q++) S.stepSeason(v);   // sechsmal dieselbe Strecke
  pruef(S.pfade(v).some(p => p.wer === 'du'), 'wer im 3D eine Strecke mehrmals geht, hinterlässt einen Pfad');
}
console.log(fehler ? `${fehler} Fehler` : 'alles gut');
