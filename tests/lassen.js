// Lassen ist leichter als Tun (v0.74): „Nicht mehr mähen“ zählt wie „Acker aufgeben“ und „Nicht mehr düngen“
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.75.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const neu = () => { const w = JSON.parse(JSON.stringify(basis)); w.season = 1; w.kraft = 7; w.lassen = null; return w; };
const kann = (w, i, id) => { const st = S.actionState(w, i, S.ACTIONS.find(a => a.id === id)); return st && st.ok !== false && !st.hidden; };
const flaechen = (w, id) => w.tiles.map((t, i) => i).filter(i => kann(w, i, id));
pruef(S.ACTIONS.find(a => a.id === 'mow_stop').lassen === true, '„Nicht mehr mähen“ ist ein Lassen');
// 1. sechs Wiesen nicht mehr mähen: das erste kostet eine Kraft, fünf sind frei, das siebte kostet wieder
{ const w = neu(), W = flaechen(w, 'mow_stop'); if (W.length < 7) { pruef(false, 'genug Wiesen zum Probieren'); } else {
  const kosten = []; for (const i of W.slice(0, 7)) { const k0 = w.kraft; S.applyAction(w, i, 'mow_stop'); kosten.push(k0 - w.kraft); }
  pruef(kosten.join(',') === '1,0,0,0,0,0,1', `sieben Wiesen nicht mehr mähen kostet ${kosten.join(', ')} Kraft`); } }
// 2. gemischtes Lassen teilt sich die freien Flächen
{ const w = neu(), A = flaechen(w, 'acker_aufgeben'), D = flaechen(w, 'extensiv'), M = flaechen(w, 'mow_stop').filter(i => !D.includes(i));
  if (!A.length || !M.length) pruef(false, 'Acker und Wiese zum Probieren'); else {
    const k0 = w.kraft; S.applyAction(w, A[0], 'acker_aufgeben'); const k1 = w.kraft; S.applyAction(w, M[0], 'mow_stop'); const k2 = w.kraft;
    pruef(k0 - k1 === 1 && k1 - k2 === 0 && w.lassen.frei === 4, `Acker aufgeben kostet ${k0 - k1}, danach Wiese nicht mehr mähen ${k1 - k2}, noch frei: ${w.lassen.frei}`); } }
// 3. in der nächsten Jahreszeit kostet das erste Lassen wieder
{ const w = neu(), W = flaechen(w, 'mow_stop'); S.applyAction(w, W[0], 'mow_stop'); w.season = 2; w.kraft = 7; const W2 = flaechen(w, 'mow_stop');
  const k0 = w.kraft; if (W2.length) S.applyAction(w, W2[0], 'mow_stop'); pruef(W2.length && k0 - w.kraft === 1, 'in der nächsten Jahreszeit kostet das erste Lassen wieder eine Kraft'); }
// 4. Tun bleibt Tun: Mähen kostet weiter
{ const w = neu(), id = S.ACTIONS.find(a => /^mow$|maehen|^mahd$/.test(a.id)) ? S.ACTIONS.find(a => /^mow$|maehen|^mahd$/.test(a.id)).id : null;
  pruef(!id || !S.ACTIONS.find(a => a.id === id).lassen, 'Mähen selbst ist kein Lassen'); }
console.log(fehler ? fehler + ' Fehler' : 'alles gut');
