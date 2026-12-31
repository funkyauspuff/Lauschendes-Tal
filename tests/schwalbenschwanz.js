// Schwalbenschwanz und Dill (v0.84): Der Schwalbenschwanz legt seine Eier an Doldenblütler, an Wilde Möhre draußen und an Dill und Möhren im Garten.
// Die Raupen fressen im Sommer an den Pflanzen, die Puppe überwintert an einem Stängel. Ein Schnitt im März oder im September nimmt die Puppen mit.
// Er ist weit verbreitet und kommt aus der Umgebung, wo sein Lebensraum ist. Dill ist ein Beet im Garten, das sich selbst aussät.
require(process.argv[2] || require('path').join(__dirname,'..','sim-0.88.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname,'fixtures','tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));
const SW = S.SP.schwalbenschwanz;
if (!SW || !S.GARTEN.dill) { pruef(false, 'Schwalbenschwanz und Dill gibt es im Kern'); console.log('1 Fehler'); process.exit(1); }
const wiese = (mehr = {}) => Object.assign({ t: 'wiese', sun: 1, pl: { gras: 0.6, rotklee: 0.15, moehre: 0.15 }, mahd: 'juni', schnitt: 1 }, mehr);
const eig = t => SW.suit(t, { woodNb: 0, open: 1, wet: 0 }, null);

// 1. Ohne Doldenblütler kein Schwalbenschwanz; je mehr Wilde Möhre, desto eher
{ const ohne = eig(wiese({ pl: { gras: 0.8, rotklee: 0.2 } })), wenig = eig(wiese({ pl: { gras: 0.7, rotklee: 0.2, moehre: 0.03 } })), viel = eig(wiese());
  pruef(ohne === 0 && wenig > 0 && viel > wenig, `Wiese ohne Möhre ${ohne}, mit etwas Möhre ${wenig.toFixed(2)}, mit viel Möhre ${viel.toFixed(2)}`); }

// 2. Dill im Garten genügt, auch ohne Wilde Möhre; Gartenmöhren helfen etwas
{ const g = beete => ({ t: 'hof', sun: 1, pl: { gras: 0.3 }, garten: { beete } }), ohne = eig(g(['kartoffel', 'bohne'])), moe = eig(g(['kartoffel', 'moehre'])), dill = eig(g(['kartoffel', 'dill']));
  pruef(ohne === 0 && moe > 0 && dill > moe, `Garten ohne Dolden ${ohne}, mit Möhren ${moe.toFixed(2)}, mit Dill ${dill.toFixed(2)}`); }

// 3. Die Puppe überwintert am Stängel: ein Schnitt im März oder im September kostet, ein Schnitt im Juni mit stehenden Stängeln über Winter nicht
{ const juni = eig(wiese({ mahd: 'juni', schnitt: 1 })), maerz = eig(wiese({ mahd: 'maerz' })), sept = eig(wiese({ mahd: 'september' })), dreimal = eig(wiese({ mahd: 'mai', schnitt: 3 })), weide = eig(wiese({ weide: true }));
  pruef(maerz < juni && sept < juni && dreimal < juni && weide < juni, `einmal im Juni ${juni.toFixed(2)}, März ${maerz.toFixed(2)}, September ${sept.toFixed(2)}, dreimal ${dreimal.toFixed(2)}, Weide ${weide.toFixed(2)}`); }

// 4. Sonne und Blüten zum Trinken
{ const hell = eig(wiese()), schatten = eig(wiese({ sun: 0.2 })), karg = eig(wiese({ pl: { gras: 0.85, moehre: 0.15 } }));
  pruef(schatten < hell && karg < hell, `in der Sonne ${hell.toFixed(2)}, im Schatten ${schatten.toFixed(2)}, ohne Blüten zum Trinken ${karg.toFixed(2)}`); }

// 5. Im Tal: Er ist weit verbreitet und kommt aus der Umgebung; wer Dill sät, gibt ihm mehr Platz
{ const w = kopie(basis); delete w.pops.schwalbenschwanz; S.stepSeason(w); const start = w.pops.schwalbenschwanz;
  for (let q = 0; q < 24; q++) S.stepSeason(w); const nach = w.pops.schwalbenschwanz, K = S.capacities(w).schwalbenschwanz;
  pruef(start > 1 && nach > 1 && Math.abs(nach - K) / K < 0.5, `ein Spielstand ohne ihn: gleich ${start.toFixed(1)} Falter, nach sechs Jahren ${nach.toFixed(1)} (Platz für ${K.toFixed(1)})`);
  const v = kopie(w), gt = v.tiles.map((t, i) => t.garten ? i : -1).filter(i => i >= 0); const K0 = S.capacities(v).schwalbenschwanz;
  for (const i of gt) S.gartenBeet ? S.gartenBeet(v, i, 'dill') : v.tiles[i].garten.beete.push('dill');
  const K1 = S.capacities(v).schwalbenschwanz;
  pruef(gt.length > 0 && K1 > K0, `Dill in ${gt.length} Garten: Platz für ${K0.toFixed(1)} → ${K1.toFixed(1)} Schwalbenschwänze`); }

// 6. Seine Raupen sind Futter für den Kuckuck
{ const w = kopie(basis), K = () => S.capacities(w).kuckuck; for (const r of ['blutbaer', 'aurorafalter', 'scheckenfalter', 'ameisenblaeuling', 'flechtenbaer']) w.pops[r] = 0; w.pops.schwalbenschwanz = 0; const a = K(); w.pops.schwalbenschwanz = 40; const b = K();
  pruef(b > a, `Kuckuck, wo sonst kaum Raupen sind: Platz für ${a.toFixed(2)} ohne, ${b.toFixed(2)} mit vielen Schwalbenschwanzraupen`); }

// 7. Dill im Garten: ein Beet, das sich selbst aussät, ein Würzkraut, blüht für Insekten
{ const D = S.GARTEN.dill; pruef(D.kost === 'kraut' && D.selbst > 0 && D.bluete && /Schwalbenschwanz/.test(D.info), `Dill: ${D.name}, Würzkraut, sät sich selbst aus, blüht; ${D.info.slice(0, 50)}…`); }

// 8. Ein ganzes Tal läuft fünf Jahre mit ihm, ohne Fehler und mit stimmender Bilanz
{ const w = kopie(basis); let ok = true; try { for (let q = 0; q < 20; q++) S.stepSeason(w); } catch (e) { ok = false; console.log(e); }
  const b = S.bilanz ? S.bilanz(w) : null, fehlerN = b && b.N ? Math.abs(b.N.fehler || 0) : 0;
  pruef(ok && Number.isFinite(w.pops.schwalbenschwanz) && fehlerN < 1e-6, `fünf Jahre ohne Fehler, ${w.pops.schwalbenschwanz.toFixed(1)} Schwalbenschwänze${b ? ', Stickstoffbilanz stimmt' : ''}`); }

console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exitCode = fehler ? 1 : 0;
