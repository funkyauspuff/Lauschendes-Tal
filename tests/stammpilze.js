// Pilze an liegenden Stämmen (v0.80): Jeder Stamm hat ein Alter und eine Baumart, trägt eigene Holzpilze nach Zersetzungsstadium, Baumart und Feuchte,
// und mehrjährige Konsolen bleiben Jahr für Jahr am selben Stamm.
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.86.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));
// ein Tal mit viel liegendem Totholz in den Wäldern, die Wälder aus Buche und Birke; normales Wetter
const bau = () => { const w = kopie(basis);
  w.tiles.forEach(t => { if (t.t === 'wald') { t.dead = 1; if (t.st && t.st.tot) t.st.tot.N = 0.8; t.sh = { buche: 0.5, birke: 0.3, eiche: 0.2 }; } });
  return w; };
const stammZellen = (w, i) => { const B = S.bewuchs(w, i); return B ? B.zellen.map((z, k) => z.bo === 'stamm' ? k : -1).filter(k => k >= 0) : []; };
const HOLZ = ['zunderschwamm', 'lackporling', 'spaltblaettling', 'birkenporling', 'schmetterlingstramete', 'austernseitling', 'samtfussruebling', 'druesling', 'hallimasch', 'zitterzahn'];
const waelder = w => w.tiles.map((t, i) => t.t === 'wald' ? i : -1).filter(i => i >= 0);
const bisJahreszeit = (w, s) => { while (w.season !== s) S.stepSeason(w); };
const wetterNormal = w => { if (w.wetter) { w.wetter.regen = 1; w.wetter.art = null; } };

// 1. Nach einem Jahr hat jeder liegende Stamm ein Alter und eine Baumart
{ const w = bau(); for (let q = 0; q < 4; q++) S.stepSeason(w);
  const W = waelder(w); let staemme = 0, mitDaten = 0, arten = new Set();
  for (const i of W) for (const k of stammZellen(w, i)) { staemme++; const s = w.tiles[i].staemme && w.tiles[i].staemme[k]; if (s && typeof s.j === 'number' && s.b) { mitDaten++; arten.add(s.b); } }
  pruef(staemme > 0 && mitDaten === staemme, `${mitDaten} von ${staemme} liegenden Stämmen haben Alter und Baumart (${[...arten].join(', ')})`); }

// 2. Mehrjährige Konsolen: einmal angesiedelt, in jeder Jahreszeit am selben Stamm
{ const w = bau(); bisJahreszeit(w, 0); const W = waelder(w), i = W.find(i => stammZellen(w, i).length), k = stammZellen(w, i)[0];
  S.zoomCells(w, i); const t = w.tiles[i]; t.staemme = t.staemme || {}; t.staemme[k] = { j: w.year - 10, b: 'buche' }; t.dauerPilz = { [k]: { p: 'zunderschwamm', j: w.year - 3 } }; t.pilzJ = -1; delete t.staemmeVorl;
  const gesehen = []; for (let q = 0; q < 8; q++) { const c = S.zoomCells(w, i); gesehen.push(c[k].pilz || '-'); S.stepSeason(w); }
  pruef(gesehen.every(p => p === 'zunderschwamm'), `Zunderschwamm am Stamm in acht Jahreszeiten hintereinander: ${gesehen.join(' ')}`); }

// 3. Liegende Stämme tragen in einem normalen Herbst oft Pilze
{ const w = bau(); let staemme = 0, mitPilz = 0;
  for (let y = 0; y < 4; y++) { bisJahreszeit(w, 2); wetterNormal(w); for (const i of waelder(w)) { const c = S.zoomCells(w, i); for (const k of stammZellen(w, i)) { staemme++; if (c[k].pilz) mitPilz++; } } S.stepSeason(w); }
  pruef(staemme > 20 && mitPilz / staemme >= 0.4, `im Herbst trägt ${Math.round(100 * mitPilz / Math.max(1, staemme))} % der liegenden Stämme Pilze (${mitPilz} von ${staemme})`); }

// 4. Zersetzungsstadium und Baumart: junge Stämme ohne Spätzersetzer, alte ohne Erstbesiedler, Birkenporling nur an Birke
{ const w = bau(); bisJahreszeit(w, 0); const spaet = ['hallimasch', 'lackporling', 'zitterzahn'], frueh = ['spaltblaettling', 'birkenporling'], funde = { jung: [], alt: [], birke: [], buche: [] };
  for (let q = 0; q < 24; q++) {
    for (const i of waelder(w)) { const c = S.zoomCells(w, i), t = w.tiles[i]; if (!t.staemme) continue;
      for (const k of stammZellen(w, i)) { const s = t.staemme[k]; if (!s) continue; const n = (i + k) % 2;
        s.j = w.year - (n ? 1 : 22); s.b = (i + k) % 3 ? 'buche' : 'birke'; delete s.m; delete s.mj; if (t.dauerPilz) delete t.dauerPilz[k];   // feste Alter und Baumarten für den Versuch
        t.pilzJ = -1; const c2 = S.zoomCells(w, i), p = c2[k].pilz; if (!p || !HOLZ.includes(p)) continue; funde[n ? 'jung' : 'alt'].push(p); funde[s.b].push(p); } }
    S.stepSeason(w); }
  pruef(funde.jung.length > 10 && !funde.jung.some(p => spaet.includes(p)), `junge Stämme (1 Jahr): ${funde.jung.length} Pilze, keine Spätzersetzer (${[...new Set(funde.jung)].join(', ')})`);
  pruef(funde.alt.length > 10 && !funde.alt.some(p => frueh.includes(p)), `alte Stämme (22 Jahre): ${funde.alt.length} Pilze, keine Erstbesiedler (${[...new Set(funde.alt)].join(', ')})`);
  pruef(!funde.buche.includes('birkenporling') && !funde.buche.includes('zitterzahn'), `an Buchenstämmen weder Birkenporling noch Zitterzahn (${[...new Set(funde.buche)].join(', ')})`); }

// 5. Mehrjährige Konsolen siedeln sich mit der Zeit an und kommen nicht mehr in zufälligen Zellen der Fläche vor
{ const w = bau(); let aussen = 0;
  for (let q = 0; q < 40; q++) { S.stepSeason(w); for (const i of waelder(w)) { const c = S.zoomCells(w, i), t = w.tiles[i]; c.forEach((x, k) => { if ((x.pilz === 'zunderschwamm' || x.pilz === 'lackporling') && !(t.dauerPilz && t.dauerPilz[k])) aussen++; }); } }
  const n = waelder(w).reduce((a, i) => a + Object.keys(w.tiles[i].dauerPilz || {}).length, 0), st = waelder(w).reduce((a, i) => a + stammZellen(w, i).length, 0);
  pruef(n >= st * 0.3 && aussen === 0, `nach zehn Jahren sitzen an ${n} von ${st} Stämmen oder Habitatbäumen mehrjährige Konsolen, ${aussen} irgendwo sonst`); }

// 6. Wer einen Stamm zu Brennholz sägt, nimmt den Stamm und seine Konsole mit
{ const w = bau(); bisJahreszeit(w, 2); w.kraft = 9; w.skills = w.skills || {}; w.skills.schneiden = Math.max(3, w.skills.schneiden || 0);
  const i = waelder(w).find(i => stammZellen(w, i).length), t = w.tiles[i]; const c = S.zoomCells(w, i), k = stammZellen(w, i).find(k => c[k].c === 'stamm') ?? stammZellen(w, i)[0];
  t.staemme = t.staemme || {}; t.staemme[k] = t.staemme[k] || { j: w.year - 8, b: 'buche' }; t.dauerPilz = { ...(t.dauerPilz || {}), [k]: { p: 'zunderschwamm', j: w.year - 2 } };
  const opt = S.cellOptions(w, i, k).map(o => o.id), id = opt.find(o => o.startsWith('stamm_holen'));
  const r = id ? S.cellAction(w, i, k, id) : { ok: false };
  pruef(!id || (r.ok && !(t.staemme && t.staemme[k]) && !(t.dauerPilz && t.dauerPilz[k])), id ? `gesägt: ${r.msg ? r.msg.slice(0, 50) : ''}; Stamm und Zunderschwamm sind weg` : 'Sägen hier nicht angeboten (übersprungen)'); }

// 7. Ob man hinschaut oder nicht: dieselben Stämme und Konsolen
{ const a = bau(), b = bau();
  for (let q = 0; q < 12; q++) { for (const i of waelder(a)) S.zoomCells(a, i); S.stepSeason(a); S.stepSeason(b); }
  const sig = w => JSON.stringify(waelder(w).map(i => [w.tiles[i].staemme || null, w.tiles[i].dauerPilz || null]));
  pruef(sig(a) === sig(b), 'ob man in die Nahansicht schaut oder nicht, die Stämme und ihre Konsolen sind dieselben'); }

console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exitCode = fehler ? 1 : 0;
