// Winterpilze (v0.73): Pilze in ihren Jahreszeiten, bestimmen, sammeln, Tee, Doppelgänger
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.75.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const beispiel = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const WINTER = ['austernseitling', 'judasohr', 'samtfussruebling', 'zitterzahn'];
const zaehlen = (w) => { const C = {}; for (let i = 0; i < w.tiles.length; i++) for (const c of S.zoomCells(w, i)) if (c.pilz) C[c.pilz] = (C[c.pilz] || 0) + 1; return C; };
const tal = (s, skill) => { const w = JSON.parse(JSON.stringify(beispiel)); w.season = s; w.kraft = 20; w.skills = Object.assign({}, w.skills, { pilze: skill }); return w; };
const finde = (w, art) => { for (let i = 0; i < w.tiles.length; i++) { const Z = S.zoomCells(w, i); for (let k = 0; k < Z.length; k++) if (Z[k].pilz === art) return { i, k }; } return null; };
// 1. jede Jahreszeit ihre Pilze
const C = [0, 1, 2, 3].map(s => zaehlen(tal(s, 0)));
const summe = (c, L) => L.reduce((a, k) => a + (c[k] || 0), 0);
pruef(summe(C[3], WINTER) >= 3, `im Winter stehen Winterpilze: ${WINTER.map(k => k + ' ' + (C[3][k] || 0)).join(', ')}`);
pruef(summe(C[1], WINTER) === 0, 'im Sommer kein Austernseitling, Judasohr, Samtfußrübling oder Zitterzahn');
pruef(summe(C[2], ['steinpilz', 'parasol', 'schopftintling', 'hallimasch', 'wiesenchampignon']) >= 20, `die Herbstpilze bleiben: Parasol ${C[2].parasol || 0}, Schopftintling ${C[2].schopftintling || 0}, Hallimasch ${C[2].hallimasch || 0}`);
pruef((C[0].schmetterlingstramete || 0) + (C[1].schmetterlingstramete || 0) > 0, 'Trameten sitzen auch im Frühling und Sommer am Holz');
pruef(!C[3].parasol && !C[3].steinpilz, 'im Winter kein Parasol und kein Steinpilz');
// 2. vom Herbst in den Winter: die Zellen wechseln
{ const w = tal(2, 0); const vor = zaehlen(w).parasol || 0; w.season = 3; const nach = zaehlen(w); pruef(vor > 0 && !nach.parasol, `aus dem Herbst in den Winter: Parasole ${vor} → ${nach.parasol || 0}`); }
// 3. Austernseitling bestimmen und sammeln
{ const w = tal(3, 1), f = finde(w, 'austernseitling') || (() => { w.season = 2; return finde(w, 'austernseitling'); })();
  if (!f) pruef(false, 'ein Austernseitling zum Bestimmen');
  else { const o1 = S.cellOptions(w, f.i, f.k).map(o => o.id); const r1 = S.cellAction(w, f.i, f.k, 'pilz_bestimmen');
    const o2 = S.cellOptions(w, f.i, f.k).find(o => o.id === 'pilz_sammeln'); const p0 = (w.kost && w.kost.pilz) || 0; const r2 = o2 && S.cellAction(w, f.i, f.k, 'pilz_sammeln');
    pruef(o1.includes('pilz_bestimmen') && (r1.msg || '').includes('Austernseitling') && o2 && o2.label === 'Austernseitling sammeln' && r2.ok && ((w.kost && w.kost.pilz) || 0) > p0,
      `Austernseitling: bestimmt („${(r1.msg || '').slice(0, 60)}…“), gesammelt`); } }
// 4. Samtfußrübling: erst mit Sporenabdruck sicher
{ for (const [sk, soll] of [[1, false], [2, true]]) { const w = tal(3, sk), f = finde(w, 'samtfussruebling'); if (!f) { pruef(false, 'ein Samtfußrübling im Winter'); continue; }
    const r = S.cellAction(w, f.i, f.k, 'pilz_bestimmen'); const sicher = !!(w.pilze || {}).samtfussruebling;
    pruef(sicher === soll, `Samtfußrübling mit Pilzkunde ${sk}: ${sicher ? 'sicher bestimmt' : 'nicht sicher'} („${(r.msg || '').slice(0, 70)}…“)`);
    if (sicher) { const r2 = S.cellAction(w, f.i, f.k, 'pilz_sammeln'); pruef(r2.ok && (r2.msg || '').includes('gegart'), 'Samtfußrübling: nur gut gegart essen'); } } }
// 5. Schmetterlingstramete für Tee
{ const w = tal(1, 1), f = finde(w, 'schmetterlingstramete'); if (!f) pruef(false, 'eine Schmetterlingstramete');
  else { S.cellAction(w, f.i, f.k, 'pilz_bestimmen'); const o = S.cellOptions(w, f.i, f.k).find(x => x.id === 'pilz_sammeln'); const k0 = (w.kost && w.kost.kraut) || 0, p0 = (w.kost && w.kost.pilz) || 0;
    const r = o && S.cellAction(w, f.i, f.k, 'pilz_sammeln');
    pruef(o && o.label === 'Schmetterlingstramete für Tee sammeln' && r.ok && (r.msg || '').includes('Tee') && ((w.kost && w.kost.kraut) || 0) > k0 && ((w.kost && w.kost.pilz) || 0) === p0, 'Schmetterlingstramete: für Tee gesammelt, nicht als Speisepilz'); } }
// 6. Porlinge zum Bestimmen, nicht zum Essen
{ const w = tal(1, 1), f = finde(w, 'lackporling') || finde(w, 'spaltblaettling');
  if (!f) pruef(false, 'ein Porling'); else { S.cellAction(w, f.i, f.k, 'pilz_bestimmen'); pruef(!S.cellOptions(w, f.i, f.k).some(x => x.id === 'pilz_sammeln'), 'Porlinge kann man bestimmen, aber nicht sammeln'); } }
// 7. jede neue Art hat Texte und Jahreszeiten
{ const neu = ['austernseitling', 'judasohr', 'samtfussruebling', 'zitterzahn', 'schmetterlingstramete', 'birkenporling', 'riesenporling', 'lackporling', 'spaltblaettling', 'druesling'];
  pruef(neu.every(k => S.PILZE[k] && S.PILZE[k].merkmale && S.PILZE[k].doppel && S.PILZE[k].info && (S.PILZE[k].zeit || []).length), `alle ${neu.length} neuen Arten mit Merkmalen, Doppelgänger, Text und Jahreszeiten`); }
console.log(fehler ? fehler + ' Fehler' : 'alles gut');
