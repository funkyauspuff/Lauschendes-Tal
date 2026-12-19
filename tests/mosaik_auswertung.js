// Auswertung der Mosaik-Läufe: Mittel über die Startwelten je Szenario
const fs = require('fs'), path = require('path'), DIR = process.argv[2] || path.join(__dirname, 'ergebnisse');   // dort liegen mosaik_<szenario>_<seed>.json
const SZ = ['verwildert', 'geerbt', 'halb', 'wild'], SEEDS = [7, 19, 42, 3], JAHRE = [0, 25, 50, 100, 150, 200, 300, 400];
const runs = {}; for (const sz of SZ) runs[sz] = SEEDS.map(s => { try { return JSON.parse(fs.readFileSync(path.join(DIR, `mosaik_${sz}_${s}.json`))); } catch (e) { return null; } }).filter(Boolean);
const m = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const out = { szenarien: {} };
for (const sz of SZ) {
  const R = runs[sz]; if (!R.length) continue; const S = { laeufe: R.length, zeit: [] };
  for (const y of JAHRE) {
    const P = R.map(r => r.proben.find(p => p.y === y)).filter(Boolean); if (!P.length) continue;
    const kl = {}; P.forEach(p => { for (const k in p.klassen) kl[k] = (kl[k] || 0) + p.klassen[k] / P.length; });
    const alt = [0, 1, 2, 3, 4].map(k => +m(P.map(p => p.waldAlter[k])).toFixed(1));
    const ges = {}; for (const k of Object.keys(P[0].gestalter)) ges[k] = +m(P.map(p => p.gestalter[k])).toFixed(1);
    S.zeit.push({ y, shannon: +m(P.map(p => p.shannon)).toFixed(2), rand: +m(P.map(p => p.rand)).toFixed(2), flecken: +m(P.map(p => p.flecken)).toFixed(1), groesst: +m(P.map(p => p.groesst)).toFixed(2),
      klassen: Object.fromEntries(Object.entries(kl).map(([k, v]) => [k, +v.toFixed(1)])), waldAlter: alt, lichtungen: +m(P.map(p => p.lichtungen)).toFixed(1), luecke: +m(P.map(p => p.luecke)).toFixed(3),
      arten: +m(P.map(p => p.arten)).toFixed(1), humusC: +m(P.map(p => p.humusC)).toFixed(1), ph: +m(P.map(p => p.ph)).toFixed(2), P: +m(P.map(p => p.P)).toFixed(3), totholz: +m(P.map(p => p.totholz)).toFixed(1),
      gw: +m(P.map(p => p.gw)).toFixed(0), tierpfade: +m(P.map(p => (p.pfade && p.pfade.tiere) || 0)).toFixed(0), ges });
  }
  const fehlen = {}; R.forEach(r => { const p = r.proben[r.proben.length - 1]; p.fehlen.forEach(k => fehlen[k] = (fehlen[k] || 0) + 1); });
  const verloren = {}; R.forEach(r => { for (const k in r.verlorenJahr) { (verloren[k] = verloren[k] || []).push(r.verlorenJahr[k] + (r.wiederJahr[k] ? '→' + r.wiederJahr[k] : '')); } });
  S.fehlenAmEnde = fehlen; S.verloren = verloren;
  S.technik = { maxErr: Math.max(...R.map(r => r.maxErr)).toExponential(1), neg: R.reduce((a, r) => a + r.neg, 0), nan: R.reduce((a, r) => a + r.nan, 0), stuerme: +m(R.map(r => r.stuerme)).toFixed(0), lichtNeu: +m(R.map(r => r.lichtNeu)).toFixed(0),
    pegelMin: Math.min(...R.map(r => r.pegel.min)), pegelMax: Math.max(...R.map(r => r.pegel.max)), sek: R.map(r => r.sek) };
  out.szenarien[sz] = S;
}
fs.writeFileSync(path.join(DIR, 'auswertung.json'), JSON.stringify(out, null, 1));
for (const sz in out.szenarien) { const S = out.szenarien[sz]; console.log('\n=== ' + sz + ' (' + S.laeufe + ' Läufe)', JSON.stringify(S.technik));
  for (const z of S.zeit) console.log(String(z.y).padStart(3), 'H', z.shannon, 'Rand', z.rand, 'Flecken', z.flecken, 'größter', z.groesst, '|', JSON.stringify(z.klassen), '| Alter', z.waldAlter.join('/'), 'Licht', z.lichtungen, 'Lücke', z.luecke, '| Arten', z.arten, 'Humus', z.humusC, 'pH', z.ph, 'P', z.P, 'Tot', z.totholz, 'gw', z.gw, 'Wechsel', z.tierpfade);
  const g0 = S.zeit[0].ges, gE = S.zeit[S.zeit.length - 1].ges; console.log('Gestalter J0→J' + S.zeit[S.zeit.length - 1].y, Object.keys(g0).map(k => k + ' ' + g0[k] + '→' + gE[k]).join(', '));
  console.log('fehlen am Ende (in wie vielen Läufen)', JSON.stringify(S.fehlenAmEnde)); console.log('verloren (Jahr→wieder)', JSON.stringify(S.verloren)); }
