// Essbare Kräuter (v0.72): Rohrkolben, Schilf, Wiesenknopf, Sauerampfer, Wilde Möhre und andere
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.73.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const beispiel = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const frisch = (() => { const w = S.createWorld(7); for (let q = 0; q < 4; q++) S.stepSeason(w); return JSON.stringify(w); })();
// [Art, Jahreszeit, erwarteter Knopf, Nahrung, Textstück]
const FAELLE = [
  ['rohrkolben', 0, 'Junge Sprosse ernten', 'gemuese', 'Sprosse'], ['rohrkolben', 1, 'Junge Kolben ernten', 'gemuese', 'Blütenkolben'],
  ['rohrkolben', 2, 'Wurzelstock graben', 'knolle', 'Stärke'], ['rohrkolben', 3, 'Wurzelstock graben', 'knolle', 'Stärke'],
  ['schilf', 0, 'Junge Sprosse ernten', 'gemuese', 'Spargel'], ['schilf', 2, 'Wurzelstock graben', 'knolle', 'Stärke'],
  ['wiesenknopf', 0, 'Junge Blätter ernten', 'kraut', 'Gurke'], ['wiesenknopf_gross', 0, 'Junge Blätter ernten', 'kraut', 'Gurke'],
  ['sauerampfer', 0, 'Junge Blätter ernten', 'kraut', 'Oxalsäure'], ['wiesenschaumkraut', 0, 'Blüten ernten', 'kraut', 'Kresse'],
  ['schafgarbe', 0, 'Junge Blätter ernten', 'kraut', 'Petersilie'], ['wiesensalbei', 1, 'Junge Blätter ernten', 'kraut', 'Gartensalbei'],
  ['margerite', 0, 'Junge Blätter ernten', 'kraut', 'Rucola'], ['maedesuess', 1, 'Blüten ernten', 'kraut', 'Honig'],
  ['kamille', 1, 'Blüten ernten', 'kraut', 'Tee'], ['weissklee', 1, 'Blüten ernten', 'kraut', 'Rotklee'],
  ['moehre', 2, 'Wurzeln graben', 'gemuese', 'Möhre'],
];
const finde = (w, id) => { for (let i = 0; i < w.tiles.length; i++) for (let k = 0; k < 16; k++) { const o = S.cellOptions(w, i, k, id).find(x => x.id === 'ernten'); if (o) return { i, k, o }; } return null; };
for (const [id, s, knopf, kost, stueck] of FAELLE) {
  const w = JSON.parse(['rohrkolben', 'schilf'].includes(id) ? frisch : JSON.stringify(beispiel)); w.season = s; w.kraft = 20; w.skills = Object.assign({}, w.skills, { beobachten: 3 });
  const f = finde(w, id);
  if (!f) { pruef(false, `${id}: in Jahreszeit ${s} wird Ernte angeboten`); continue; }
  const t = w.tiles[f.i], vor = (t.pl[id] || 0), k0 = (w.kost && w.kost[kost]) || 0, N0 = S.lager(w).vorrat.N;
  const r = S.cellAction(w, f.i, f.k, 'ernten', null, null, { art: id });
  const k1 = (w.kost && w.kost[kost]) || 0;
  pruef(f.o.label === knopf && r.ok && k1 > k0 && S.lager(w).vorrat.N > N0 && (t.pl[id] || 0) < vor && (r.msg || '').includes(stueck),
    `${S.PLANTS[id].name} (${['Frühling', 'Sommer', 'Herbst', 'Winter'][s]}): „${f.o.label}“ → ${kost} +${(k1 - k0).toFixed(2)}, „${(r.msg || r.why || '').slice(0, 70)}…“`);
  pruef(!S.cellOptions(w, f.i, f.k, id).some(x => x.id === 'ernten'), `${S.PLANTS[id].name}: dieselbe Stelle ist danach abgeerntet`);
}
// außerhalb der Zeit keine Ernte
{ const w = JSON.parse(JSON.stringify(beispiel)); w.season = 3; pruef(!finde(w, 'wiesensalbei') && !finde(w, 'maedesuess'), 'im Winter keine Salbeiblätter und keine Mädesüß-Blüten'); }
// Wilde Möhre: ohne geübtes Auge manchmal Schierling, mit geübtem Auge nie
{ let gift0 = 0, gift2 = 0, n = 0, nachher = true;
  for (let r = 0; r < 60; r++) for (const bo of [0, 2]) {
    const w = JSON.parse(JSON.stringify(beispiel)); w.season = 2; w.kraft = 20; w.seed = (w.seed + r * 7919) % 2147483647; w.rngState = undefined; w.skills = Object.assign({}, w.skills, { beobachten: bo });
    const f = finde(w, 'moehre'); if (!f) continue; S.cellAction(w, f.i, f.k, 'ernten', null, null, { art: 'moehre' });
    const g = (w.vergiftet || []).includes('schierling'); if (bo === 0) { gift0 += g; n++; } else gift2 += g;
    if (g && nachher) { try { for (let q = 0; q < 4; q++) S.stepSeason(w); nachher = !w.vergiftet && JSON.stringify(w.chronicle || []).concat(JSON.stringify(w.krankJ || '')).includes('Schierling'); } catch (e) { nachher = false; console.log(e); } }
  }
  pruef(gift0 > 0 && gift0 < n * 0.3, `ohne geübtes Auge war ${gift0} von ${n} Mal ein Schierling dabei`);
  pruef(gift2 === 0, `mit geübtem Auge nie (${gift2})`);
  pruef(nachher, 'die Vergiftung wird am Jahresende als Krankheit verbucht');
}
// was es schon gab, bleibt
{ const w = JSON.parse(JSON.stringify(beispiel)); w.season = 0; const f = finde(w, 'loewenzahn'); pruef(f && f.o.label === 'Junge Blätter ernten', 'Löwenzahn: weiter „Junge Blätter ernten“'); }
console.log(fehler ? fehler + ' Fehler' : 'alles gut');
