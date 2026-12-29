// Hochrechnung (v0.79): „Was wäre, wenn alle so handelten wie du?“ fragt für alle Tiere gleich, ob ihnen ein Tal wie deins passt, nicht ob sie gerade da sind.
// Wer durch die ganze Gegend zieht, Wolf und Wisent, ist immer nur in einem Tal; das sagt nichts darüber, ob dein Tal ihnen passt.
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.82.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));
// eine kleine Gegend: dein Tal und sechs Nachbarn; Wolf und Wisent leben nur im ersten Nachbartal
const gegend = (player) => { const F = { P: 0.01, nh3: 0.01, C: 0 }; player.fracht = F; player.frachtN = 5;
  const nachbarn = [0, 1, 2, 3, 4, 5].map(() => { const v = kopie(basis); v.fracht = F; v.pops.wolf = 0; v.pops.wisent = 0; return v; });
  nachbarn[0].pops.wolf = 2; nachbarn[0].pops.wisent = 6;
  player.pops.wolf = 0; player.pops.wisent = 0;
  return { nachbarn, see: { ref: 1 }, wisent: { n: 6, wo: 1, seit: 28, hist: [] } }; };
// mehr Gehölz neben offenem Land, damit es Wisenten gut passt
const gehoelz = (w, n) => { let k = 0; for (const t of w.tiles) if (k < n && t.t === 'acker') { t.t = 'brache'; t.wood = 0.6; t.age = 30; k++; } return w; };
const leer = w => { for (const t of w.tiles) if (t.t !== 'bach' && t.t !== 'hof') { t.t = 'acker'; t.wood = 0; } return w; };
// 1. Ein Tal, das Wolf und Wisent passt, in dem sie gerade aber nicht leben
{ const w = gehoelz(kopie(basis), 20), R = gegend(w), K = S.capacities(w), HR = S.hochrechnung(R, w);
  pruef(K.wolf >= 0.8 && S.wisentRaum(w) > 0.3, `das Tal passt beiden: Tragfähigkeit Wolf ${K.wolf.toFixed(2)}, Wald und offenes Land für Wisente ${S.wisentRaum(w).toFixed(2)}`);
  pruef(!!HR && !HR.wenig && !HR.fehlen.includes('Wolf') && !HR.fehlen.includes('Wisent'), `Wolf und Wisent stehen nicht unter „keinen Platz mehr“ (${HR && HR.fehlen ? HR.fehlen.join(', ') || 'leer' : '-'})`);
  pruef(!!HR && HR.ueberall.includes('Wolf') && HR.ueberall.includes('Wisent'), `sie stehen unter „überall Platz“, weil sie heute nur in einem Tal leben (${HR && HR.ueberall ? HR.ueberall.join(', ') : '-'})`); }
// 2. Ein Tal nur aus Äckern passt ihnen nicht: dann fehlen sie
{ const w = leer(kopie(basis)), R = gegend(w), K = S.capacities(w), HR = S.hochrechnung(R, w);
  pruef(K.wolf < 0.8 && S.wisentRaum(w) <= 0.3, `ein Tal nur aus Äckern: Wolf ${K.wolf.toFixed(2)}, Wisente ${S.wisentRaum(w).toFixed(2)}`);
  pruef(!!HR && HR.fehlen.includes('Wolf') && HR.fehlen.includes('Wisent'), 'dann fänden Wolf und Wisent keinen Platz mehr'); }
// 3. Dieselbe Regel für alle: Wer im Tal lebt, dem passt es; wer nur nebenan lebt und hier keine Tragfähigkeit hat, fehlt
{ const w = kopie(basis), R = gegend(w), HR = S.hochrechnung(R, w), K = S.capacities(w);
  const lebt = S.SPECIES.filter(s => !['Pflanze', 'Pilz'].includes(s.group) && (w.pops[s.id] || 0) >= 1).map(s => s.name);
  pruef(!!HR && lebt.every(n => !HR.fehlen.includes(n)), `keine der ${lebt.length} Arten, die im Tal leben, steht unter „keinen Platz mehr“`);
  const falsch = HR.fehlen.filter(n => { const s = S.SPECIES.find(x => x.name === n); return s.id !== 'wisent' && (K[s.id] || 0) >= (s.selten ? 0.8 : 1.5); });
  pruef(falsch.length === 0, `wer unter „keinen Platz mehr“ steht, hat hier zu wenig Tragfähigkeit (${falsch.join(', ') || 'stimmt für alle'})`); }
console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exitCode = fehler ? 1 : 0;
