// Moose und Flechten (v0.81): Moose am Waldboden, Moose an Stämmen und Steinen, Bartflechten und Gelbflechten.
// Laubstreu deckt Bodenmoose zu, feuchte Luft am Bach lässt Stämme bemoosen, Ammoniak von gedüngten Flächen vertreibt Bartflechten und nährt Gelbflechten.
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.83.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));
const ARTEN = ['bodenmoos', 'baummoos', 'bartflechte', 'gelbflechte'];
const da = ARTEN.filter(id => S.SPECIES.some(s => s.id === id));
pruef(da.length === 4, `Moose und Flechten im Kern: ${da.join(', ') || 'keine'}`);
if (da.length < 4) { console.log(fehler + ' Fehler'); process.exit(1); }
const W = 10, nb = i => { const x = i % W, y = Math.floor(i / W), o = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < 14) o.push(ny * W + nx); } return o; };
const eign = (w, id, i) => S.suitMap(w).m[id][i];
// eine Waldfläche ohne Wasser in der Nähe
const w0 = kopie(basis), wald = w0.tiles.map((t, i) => t.t === 'wald' && !nb(i).some(j => ['bach', 'feucht'].includes(w0.tiles[j].t)) ? i : -1).filter(i => i >= 0);
const i0 = wald[0];

// 2. Laubstreu deckt Bodenmoose zu: im Fichtenwald viel mehr Moos am Boden als im Buchenwald
{ const a = kopie(basis), b = kopie(basis); a.tiles[i0].sh = { fichte: 0.9 }; b.tiles[i0].sh = { buche: 0.9 };
  const fi = eign(a, 'bodenmoos', i0), bu = eign(b, 'bodenmoos', i0);
  pruef(fi > 0.3 && fi >= 2.5 * bu, `Moos am Boden: Fichtenwald ${fi.toFixed(2)}, Buchenwald ${bu.toFixed(2)}`); }

// 3. Feuchte Luft am Bach: derselbe Wald mit einem Bach daneben trägt mehr Moos an Stämmen; im Bach mehr Moos, wo Erlen Schatten geben
{ const a = kopie(basis), b = kopie(basis), j = nb(i0).find(j => !['wald', 'hof'].includes(b.tiles[j].t)) ?? nb(i0)[0]; b.tiles[j].t = 'bach';
  const tr = eign(a, 'baummoos', i0), fe = eign(b, 'baummoos', i0);
  pruef(fe > tr * 1.3, `Moos an Stämmen: Wald ohne Bach ${tr.toFixed(2)}, mit Bach daneben ${fe.toFixed(2)}`);
  const c = kopie(basis), k = c.tiles.findIndex(t => t.t === 'bach');
  if (k >= 0) { c.tiles[k].wood = 0; const ohne = eign(c, 'baummoos', k); c.tiles[k].wood = 0.2; const mit = eign(c, 'baummoos', k);
    pruef(mit > ohne * 1.5, `bemooste Steine am Bach: ohne Ufergehölz ${ohne.toFixed(2)}, im Schatten der Erlen ${mit.toFixed(2)}`); } }

// 4. Ammoniak vertreibt Bartflechten und nährt Gelbflechten
{ const a = kopie(basis); a.tiles.forEach(t => t.amm = 0); a.depo = 0.004; const i = wald.find(i => eign(a, 'bartflechte', i) > 0.2) ?? i0;
  const rein = eign(a, 'bartflechte', i), gelbR = eign(a, 'gelbflechte', i); a.tiles[i].amm = 0.03; const last = eign(a, 'bartflechte', i), gelbL = eign(a, 'gelbflechte', i);
  pruef(rein > 0.2 && last <= rein * 0.3, `Bartflechten: reine Luft ${rein.toFixed(2)}, mit Ammoniak von gedüngten Feldern nebenan ${last.toFixed(2)}`);
  pruef(gelbL > gelbR * 2, `Gelbflechten: reine Luft ${gelbR.toFixed(2)}, mit Ammoniak ${gelbL.toFixed(2)}`); }

// 5. Wo gedüngt wird, weht Ammoniak auf die Nachbarflächen: der Kern hält es je Fläche fest
{ const w = kopie(basis); for (let q = 0; q < 4; q++) S.stepSeason(w);
  const acker = w.tiles.map((t, i) => t.t === 'acker' ? i : -1).filter(i => i >= 0);
  if (acker.length) { const a = acker[0], n = nb(a).filter(j => w.tiles[j].t !== 'acker'), fern = w.tiles.map((t, i) => i).filter(i => !acker.includes(i) && !acker.some(k => nb(k).includes(i)) && !(w.tiles[i].t === 'wiese' && w.tiles[i].dung) && !nb(i).some(j => w.tiles[j].t === 'wiese' && w.tiles[j].dung));
    pruef((w.tiles[a].amm || 0) > 0.03 && n.length && n.every(j => (w.tiles[j].amm || 0) > 0) && fern.length && fern.every(i => !(w.tiles[i].amm > 0)), `Ammoniak: auf dem Acker ${(w.tiles[a].amm || 0).toFixed(3)}, nebenan ${n.length ? (w.tiles[n[0]].amm || 0).toFixed(4) : '-'}, auf ${fern.length} Flächen fern von Dünger nichts`); }
  else pruef(true, 'kein Acker im Beispieltal (übersprungen)'); }

// 6. In einem alten Spielstand sind Moose und Flechten schon da, so weit es ihnen passt
{ const w = kopie(basis); for (const id of ARTEN) delete w.pops[id]; const K = S.capacities(w); S.stepSeason(w);
  pruef(ARTEN.every(id => K[id] < 1.5 ? (w.pops[id] || 0) === 0 : Math.abs((w.pops[id] || 0) - K[id]) < 0.05 * K[id] + 0.5), `nach der ersten Jahreszeit: ${ARTEN.map(id => id + ' ' + (w.pops[id] || 0).toFixed(1) + '/' + K[id].toFixed(1)).join(', ')}`); }

// 7. Hinschauen ändert nichts
{ const w = kopie(basis); for (const id of ARTEN) delete w.pops[id]; const vor = JSON.stringify(w); for (let i = 0; i < w.tiles.length; i++) S.moosFlechten(w, i);
  pruef(JSON.stringify(w) === vor, 'Moose und Flechten ansehen verändert das Tal nicht'); }

// 8. In einem Dürrejahr wachsen Moose weniger
{ const a = kopie(basis), b = kopie(basis); a.wetter = { ...(a.wetter || {}), regen: 1, art: null, year: a.year }; b.wetter = { ...(b.wetter || {}), regen: 0.6, art: 'duerre', year: b.year };
  const Ka = S.capacities(a).baummoos, Kb = S.capacities(b).baummoos;
  pruef(Kb < Ka * 0.8, `Moos an Stämmen: normales Jahr ${Ka.toFixed(1)}, Dürrejahr ${Kb.toFixed(1)}`); }

console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exitCode = fehler ? 1 : 0;
