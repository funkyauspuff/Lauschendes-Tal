// Wer mit Moosen und Flechten lebt (v0.82): Springschwänze und Hornmilben, Flechtenbären, Zaunkönig; bemoostes Holz als Keimbett; Moospolster halten Wasser.
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.89.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));
const NEU = ['springschwanz', 'flechtenbaer', 'zaunkoenig'];
const da = NEU.filter(id => S.SPECIES.some(s => s.id === id));
pruef(da.length === 3, `neue Arten im Kern: ${da.join(', ') || 'keine'}`);
if (da.length < 3 || !S.keimbett) { console.log((fehler || 1) + ' Fehler'); process.exit(1); }
const eign = (w, id, i) => S.suitMap(w).m[id][i];
const W = 10, nb = i => { const x = i % W, y = Math.floor(i / W), o = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < 14) o.push(ny * W + nx); } return o; };
const mitMoos = w => { w.pops.bodenmoos = 50; w.pops.baummoos = 80; w.pops.bartflechte = 30; w.pops.gelbflechte = 20; return w; };
const ohneMoos = w => { for (const id of ['bodenmoos', 'baummoos', 'bartflechte', 'gelbflechte']) w.pops[id] = 0; return w; };
const w0 = kopie(basis), wald = w0.tiles.map((t, i) => t.t === 'wald' ? i : -1).filter(i => i >= 0), i0 = wald[0];

// 2. Springschwänze und Hornmilben: im Moos viel mehr als ohne
{ const a = mitMoos(kopie(basis)), b = ohneMoos(kopie(basis)); a.tiles[i0].sh = b.tiles[i0].sh = { fichte: 0.9 };
  const m = eign(a, 'springschwanz', i0), o = eign(b, 'springschwanz', i0);
  pruef(m > o * 1.4, `Springschwänze im Fichtenwald: mit Moospolstern ${m.toFixed(2)}, ohne Moos ${o.toFixed(2)}`); }

// 3. Der Zaunkönig braucht Moos für seine Nester
{ const a = mitMoos(kopie(basis)), b = ohneMoos(kopie(basis)); const i = wald.find(i => eign(a, 'zaunkoenig', i) > 0.4) ?? i0;
  const m = eign(a, 'zaunkoenig', i), o = eign(b, 'zaunkoenig', i);
  pruef(m > o * 1.3 && o > 0, `Zaunkönig im Wald: mit Moos ${m.toFixed(2)}, ohne Moos ${o.toFixed(2)}`); }

// 4. Flechtenbären leben von Flechten
{ const a = mitMoos(kopie(basis)), b = ohneMoos(kopie(basis)); const Ka = S.capacities(a).flechtenbaer, Kb = S.capacities(b).flechtenbaer;
  pruef(Ka > 5 && Kb < 0.5, `Flechtenbären: mit Flechten ${Ka.toFixed(1)}, ohne ${Kb.toFixed(1)}`); }

// 5. Laufkäfer jagen Springschwänze, der Zaunkönig liest sie auf (im Nahrungsnetz des Kerns)
{ const T = S.TIER || {}; pruef(T.laufkaefer && T.laufkaefer.food.includes('springschwanz') && T.zaunkoenig && T.zaunkoenig.food.includes('springschwanz') && T.springschwanz && T.springschwanz.food.includes('streu'),
  'Nahrungsnetz: Springschwänze fressen Streu, Laufkäfer und Zaunkönig fressen Springschwänze'); }

// 6. Der Kuckuck: der Zaunkönig als Wirt, die behaarten Raupen der Flechtenbären als Futter
{ const K = id => S.SPECIES.find(s => s.id === id); const a = kopie(basis), b = kopie(basis);
  for (const w of [a, b]) { w.pops.rotkehlchen = 4; w.pops.hausrotschwanz = 2; w.pops.moenchsgrasmuecke = 2; for (const id of ['blutbaer', 'aurorafalter', 'scheckenfalter', 'ameisenblaeuling']) w.pops[id] = 2; }   // wenige andere Wirte und Raupen
  a.pops.zaunkoenig = 0; a.pops.flechtenbaer = 0; b.pops.zaunkoenig = 30; b.pops.flechtenbaer = 60;
  const ka = K('kuckuck').kmod(a), kb = K('kuckuck').kmod(b);
  pruef(kb > ka, `Kuckuck: ohne Zaunkönig und Flechtenbären ${ka.toFixed(3)}, mit ${kb.toFixed(3)}`); }

// 7. Keimbett: bemooste liegende Stämme bringen mehr junge Bäume, am meisten im Nadelwald; ohne Stämme oder ohne Moos nichts
{ const a = mitMoos(kopie(basis)); const i = wald[0]; const t = a.tiles[i]; t.dead = 1; if (t.st && t.st.tot) t.st.tot.N = 0.8;
  const j = nb(i).find(j => a.tiles[j].t !== 'wald') ?? nb(i)[0]; a.tiles[j].t = 'bach';   // feuchte Luft vom Bach
  t.sh = { fichte: 0.9 }; const fi = S.keimbett(a, i); t.sh = { buche: 0.9 }; const bu = S.keimbett(a, i);
  const b = ohneMoos(kopie(a)); const ohne = S.keimbett(b, i); const c = kopie(a); c.tiles[i].dead = 0; if (c.tiles[i].st && c.tiles[i].st.tot) c.tiles[i].st.tot.N = 0; const keinStamm = S.keimbett(c, i);
  pruef(fi > 1.08 && fi > bu && bu > 1 && ohne === 1 && keinStamm === 1, `junge Bäume auf bemoostem Holz: Fichtenwald ×${fi.toFixed(2)}, Buchenwald ×${bu.toFixed(2)}, ohne Moos ×${ohne}, ohne Stämme ×${keinStamm}`);
  // und es wirkt: in einem Jahr kommen im Fichtenwald mit bemoosten Stämmen mehr Sämlinge dazu als ohne Moos
  const zaehle = w => { w.tiles[i].sh = { fichte: 0.9 }; for (let q = 0; q < 4; q++) S.stepSeason(w); return (w.tiles[i].ko || []).filter(k => k.al < 2).reduce((x, k) => x + k.n, 0); };
  const nA = zaehle(kopie(a)), nB = zaehle(ohneMoos(kopie(a)));
  pruef(nA > nB, `Sämlinge nach einem Jahr im Fichtenwald: mit bemoosten Stämmen ${nA.toFixed(1)}, ohne Moos ${nB.toFixed(1)}`); }

// 8. Moospolster halten Wasser
{ const w = mitMoos(kopie(basis)); const t = w.tiles[i0]; t.sh = { fichte: 0.9 }; const BK = S.wasserIntern.bodenKap;
  const ohne = BK({ ...t, moos: 0 }, i0), mit = BK({ ...t, moos: 1 }, i0);
  for (let q = 0; q < 4; q++) S.stepSeason(w);
  pruef(mit > ohne + 5 && (w.tiles[i0].moos || 0) > 0.2, `Wasser im Boden: ohne Moos ${ohne.toFixed(0)} mm, dicht bemoost ${mit.toFixed(0)} mm; nach einem Jahr ist der Fichtenwald zu ${Math.round(100 * (w.tiles[i0].moos || 0))} % bemoost`); }

// 9. In einem alten Spielstand sind die neuen Arten schon da, so weit es ihnen passt
{ const w = kopie(basis); for (const id of ['bodenmoos', 'baummoos', 'bartflechte', 'gelbflechte', ...NEU]) delete w.pops[id]; S.stepSeason(w); const K = S.capacities(w);
  pruef(NEU.every(id => K[id] < 1.5 ? true : (w.pops[id] || 0) > 0.6 * K[id]), `nach der ersten Jahreszeit: ${NEU.map(id => id + ' ' + (w.pops[id] || 0).toFixed(1) + '/' + K[id].toFixed(1)).join(', ')}`); }

console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exitCode = fehler ? 1 : 0;
