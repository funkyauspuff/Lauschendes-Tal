// Risse im Tal (v0.79): Die Meldung nennt, wer die Tiere geholt hat, Fuchs oder Wolf. Wie viele gerissen werden, bleibt gleich.
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.84.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const HERDE_NAME = { ziege: 'Ziegen', schaf: 'Schafe', gans: 'Gänse' };
const bau = (art) => { const w = JSON.parse(JSON.stringify(basis)), hof = w.tiles.findIndex(t => t.t === 'hof');
  w.anfrage = { art, n: 30, jahr: w.year + 1 }; w.kraft = 9; S.applyAction(w, hof, 'aufnehmen');
  for (let s = 0; s < 4; s++) S.stepSeason(w);
  const H = w.herden[art]; H.frei = true; H.wild = 0; H.freiseit = w.year; return w; };
// Jahre laufen lassen, vor jedem Winterende Wolf und Fuchs festsetzen und die Herde auffüllen; alle Rissmeldungen sammeln
const lauf = (art, wolf, fuchs, jahre) => { const w = bau(art), H = w.herden[art], msgs = []; let gerissen = 0;
  for (let y = 0; y < jahre; y++) for (let q = 0; q < 4; q++) {
    if (w.season === 3) { w.pops.wolf = wolf; w.pops.fuchs = fuchs; H.n = 30; H.jung = 10; H.wild = 0; H.rissJ = null; }
    const wechsel = w.season === 3; S.stepSeason(w);
    const ch = wechsel && w.chronicle && w.chronicle[0];
    if (ch) for (const e of ch.events || []) if (new RegExp(HERDE_NAME[art] + ': Risse im Tal').test(e.title || '')) { msgs.push(e.cause); gerissen += +(/^(\d+) Tiere/.exec(e.cause) || [0, 1])[1]; } }
  return { msgs, gerissen, w }; };
// 1. Kein Wolf im Tal, viele Füchse: Es waren Füchse, nicht Wölfe
{ const { msgs } = lauf('ziege', 0, 8, 12);
  pruef(msgs.length >= 3, `ohne Wolf, mit Füchsen: ${msgs.length} Rissmeldungen bei Ziegen in 12 Jahren`);
  pruef(msgs.length > 0 && msgs.every(m => /Füchse holen Kitze/.test(m) && !/Wölfe/.test(m)), `die Meldungen nennen Füchse und Kitze, keine Wölfe: „${(msgs[0] || '').slice(0, 90)}“`); }
// 2. Wölfe im Tal, keine Füchse: Es waren Wölfe
{ const { msgs } = lauf('ziege', 3, 0, 12);
  pruef(msgs.length >= 3 && msgs.every(m => /Wölfe jagen/.test(m) && !/Füchse/.test(m)), `mit Wölfen, ohne Füchse: ${msgs.length} Meldungen, alle nennen Wölfe`); }
// 3. Bei Schafen heißen die Jungen Lämmer
{ const { msgs } = lauf('schaf', 0, 8, 12);
  pruef(msgs.length > 0 && msgs.every(m => /Füchse holen Lämmer/.test(m)), `Schafe ohne Wolf: ${msgs.length} Meldungen nennen Lämmer`); }
// 4. Beide da: beide genannt
{ const { msgs } = lauf('ziege', 2, 8, 16);
  pruef(msgs.some(m => /Wölfe und Füchse waren es/.test(m)), `Wölfe und Füchse zugleich: ${msgs.filter(m => /Wölfe und Füchse/.test(m)).length} von ${msgs.length} Meldungen nennen beide`); }
// 5. Gänse wie bisher
{ const { msgs } = lauf('gans', 0, 8, 8);
  pruef(msgs.length > 0 && msgs.every(m => /Füchse holen Gänse/.test(m)), `Gänse: ${msgs.length} Meldungen nennen Füchse`); }
// 6. Wie viele gerissen werden, ändert sich nicht: dieselbe Herde, derselbe Zufall, gleicher Bestand wie mit dem Kern vor 0.79
if (process.env.TAL_ALT && fs.existsSync(process.env.TAL_ALT)) {
  const neu = lauf('ziege', 2, 8, 10).w, H1 = neu.herden.ziege;
  delete globalThis.TalSim; delete require.cache[require.resolve(process.env.TAL_ALT)]; require(process.env.TAL_ALT);
  const S2 = globalThis.TalSim, w = JSON.parse(JSON.stringify(basis)), hof = w.tiles.findIndex(t => t.t === 'hof');
  w.anfrage = { art: 'ziege', n: 30, jahr: w.year + 1 }; w.kraft = 9; S2.applyAction(w, hof, 'aufnehmen'); for (let s = 0; s < 4; s++) S2.stepSeason(w);
  const H = w.herden.ziege; H.frei = true; H.wild = 0; H.freiseit = w.year;
  for (let y = 0; y < 10; y++) for (let q = 0; q < 4; q++) { if (w.season === 3) { w.pops.wolf = 2; w.pops.fuchs = 8; H.n = 30; H.jung = 10; H.wild = 0; H.rissJ = null; } S2.stepSeason(w); }
  pruef(H.n === H1.n && H.jung === H1.jung, `gleicher Bestand wie mit dem alten Kern: ${H1.n}+${H1.jung} Ziegen und ${H.n}+${H.jung}`); }
console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exitCode = fehler ? 1 : 0;
