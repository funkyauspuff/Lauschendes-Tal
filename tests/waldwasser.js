// Gefährdete Arten in Wald und Wasser (v0.86): Laubfrosch, Mopsfledermaus, Ästiger Stachelbart, Lungenflechte.
// Der Laubfrosch braucht sonnige, fischfreie Tümpel mit Gebüsch, die Mopsfledermaus totes Holz mit abstehender Rinde und Nachtfalter,
// der Stachelbart dicke Buchen- und Eichenstämme, die lange gelegen haben, die Lungenflechte alte Laubbäume in feuchter, reiner Luft.
require(process.argv[2] || require('path').join(__dirname,'..','sim-0.87.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname,'fixtures','tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));
const ARTEN = ['laubfrosch', 'mopsfledermaus', 'lungenflechte'];
if (!ARTEN.every(a => S.SP[a]) || !S.PILZE.stachelbart) { pruef(false, 'Laubfrosch, Mopsfledermaus, Lungenflechte und Stachelbart gibt es im Kern'); console.log('1 Fehler'); process.exit(1); }
const eig = (id, t, c, w) => S.SP[id].suit(t, Object.assign({ woodNb: 0.3, open: 4, wet: true, feucht: true, hecke: true, geo: 'aue' }, c || {}), w || { pops: {}, depo: 0 });

// 1. Laubfrosch: sonniger, fischfreier Tümpel mit Gebüsch; im Sommer in Hecken nahe am Wasser
{ const gut = eig('laubfrosch', { t: 'feucht', sun: 1, water: 0.9 }), schatten = eig('laubfrosch', { t: 'feucht', sun: 0.1, water: 0.9 }), kahl = eig('laubfrosch', { t: 'feucht', sun: 1, water: 0.9 }, { hecke: false, woodNb: 0 }),
    hecke = eig('laubfrosch', { t: 'hecke', wood: 0.6 }), trocken = eig('laubfrosch', { t: 'hecke', wood: 0.6 }, { wet: true, feucht: false }), wiese = eig('laubfrosch', { t: 'wiese' });
  pruef(gut > schatten && gut > kahl * 2 && hecke > 0 && trocken === 0 && wiese === 0, `sonniger Tümpel mit Gebüsch ${gut.toFixed(2)}, im Schatten ${schatten.toFixed(2)}, ohne Gebüsch ${kahl.toFixed(2)}; Hecke am Wasser ${hecke}, Hecke nur am Bach ${trocken}, Wiese ${wiese}`); }

// 2. Mopsfledermaus: totes Holz, alte Bäume, Ränder; ohne Nachtfalter kaum
{ const alt = eig('mopsfledermaus', { t: 'wald', age: 160, st: { tot: { N: 0.8 } } }), aufgeraeumt = eig('mopsfledermaus', { t: 'wald', age: 160, st: { tot: { N: 0 } } }), jung = eig('mopsfledermaus', { t: 'wald', age: 40, st: { tot: { N: 0.8 } } }), wiese = eig('mopsfledermaus', { t: 'wiese' });
  const w = kopie(basis), K = () => S.capacities(w).mopsfledermaus; w.pops.flechtenbaer = 0; w.pops.blutbaer = 0; w.pops.maikaefer = 0; const ohne = K(); w.pops.flechtenbaer = 150; w.pops.blutbaer = 100; const mit = K();
  pruef(alt > jung && aufgeraeumt === 0 && wiese === 0 && mit > ohne * 2, `alter Wald mit Totholz ${alt.toFixed(2)}, aufgeräumt ${aufgeraeumt}, junger Wald mit Totholz ${jung.toFixed(2)}, Wiese ${wiese}; Platz ohne Nachtfalter ${ohne.toFixed(2)}, mit vielen ${mit.toFixed(2)}`); }

// 3. Lungenflechte: alte Buchen in feuchter, reiner Luft; Stickstoff und Trockenheit vertreibt sie, und sie wächst sehr langsam
{ const wald = a => ({ t: 'wald', age: a, wood: 0.9, sh: { buche: 0.7, bergahorn: 0.2 }, water: 0.6 }), rein = { pops: {}, depo: 0 }, belastet = { pops: {}, depo: 0.012 };
  const alt = eig('lungenflechte', wald(220), { wet: true }, rein), jung = eig('lungenflechte', wald(80), { wet: true }, rein), dreck = eig('lungenflechte', wald(220), { wet: true }, belastet), fichte = eig('lungenflechte', Object.assign(wald(220), { sh: { fichte: 0.9 } }), { wet: true }, rein);
  const w = kopie(basis); delete w.umland; w.tiles.forEach(t => { if (t.t === 'wald') { t.age = 240; t.sh = { buche: 0.7, bergahorn: 0.3 }; } }); w.depo = 0; S.stepSeason(w);
  w.pops.lungenflechte = 1; for (let q = 0; q < 20; q++) S.stepSeason(w); const K = S.capacities(w).lungenflechte, P = w.pops.lungenflechte;
  pruef(alt > jung && alt > dreck && fichte === 0 && K > 1 && P > 1 && P < K * 0.8, `alter Buchenwald ${alt.toFixed(2)}, junger ${jung.toFixed(2)}, mit Stickstoff in der Luft ${dreck.toFixed(2)}, Fichtenforst ${fichte}; nach fünf Jahren ${P.toFixed(2)} von ${K.toFixed(2)} möglichen`); }

// 4. Ästiger Stachelbart: nur an dicken Buchen- und Eichenstämmen aus altem Wald, erst wenn sie lange gelegen haben
{ const w = kopie(basis); delete w.umland; w.tiles.forEach(t => { if (t.t === 'wald') { t.age = 160; t.dead = 1; if (t.st && t.st.tot) t.st.tot.N = 0.8; t.sh = { buche: 0.6, eiche: 0.3, birke: 0.1 }; } });
  let mit = 0, falsch = 0, dickN = 0, duenn = 0, herbst = 0, sonst = 0;
  for (let y = 0; y < 30; y++) { for (let q = 0; q < 4; q++) { S.stepSeason(w);
      if (y >= 20) w.tiles.forEach((t, i) => { if (t.t !== 'wald' || !t.staemme) return; const c = S.zoomCells(w, i); for (const k of Object.keys(t.staemme)) { const z = c[k]; if (!z) continue; const da = z.pilz === 'stachelbart' || (z.pilzMehr || []).includes('stachelbart'); if (da) { if (w.season === 2) herbst++; else sonst++; } } }); }
    w.tiles.forEach(t => Object.values(t.staemme || {}).forEach(st => { const a = w.year - st.j; if (st.d) dickN++; else duenn++;
      if ((st.m || {}).stachelbart) { mit++; if (!st.d || !['buche', 'eiche'].includes(st.b) || a < 8 || a > 41) falsch++; } })); }
  pruef(mit > 0 && falsch === 0 && herbst > 0 && sonst === 0, `${mit} Stammjahre mit Stachelbart im Holz, ${falsch} an dünnem, falschem oder zu frischem Holz; Fruchtkörper ${herbst}-mal im Herbst, ${sonst}-mal sonst (dicke Stammjahre ${dickN}, dünne ${duenn})`); }

// 5. Ein ganzes Tal läuft fünf Jahre mit allen, ohne Fehler; ohne Tümpel kein Laubfrosch
{ const w = kopie(basis); let ok = true; try { for (let q = 0; q < 20; q++) S.stepSeason(w); } catch (e) { ok = false; console.log(e); }
  const v = kopie(basis); v.tiles.forEach(t => { if (t.t === 'feucht') { t.t = 'wiese'; t.pl = { gras: 0.8, rotklee: 0.2 }; } });
  const Kv = S.capacities(v).laubfrosch;
  pruef(ok && ARTEN.every(a => Number.isFinite(w.pops[a] || 0)) && Kv < 0.5, `fünf Jahre ohne Fehler; ohne feuchte Senken und Tümpel Platz für ${Kv.toFixed(2)} Laubfrösche`); }

console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exitCode = fehler ? 1 : 0;
