// Gefährdete Arten des offenen Landes (v0.85): Braunkehlchen, Rebhuhn, Wendehals, Feldhamster, Arnika; dazu Fenchel im Garten.
// Jede Art hängt an dem, was sie draußen braucht: Mahdtermine und Sitzwarten, alte Brachen und wenige Füchse, Ameisen und Spechthöhlen,
// tiefgründiger trockener Boden und eigenes Getreide, magere saure Wiesen ohne Dünger.
require(process.argv[2] || require('path').join(__dirname,'..','sim-0.86.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname,'fixtures','tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));
const ARTEN = ['braunkehlchen', 'rebhuhn', 'wendehals', 'feldhamster'];
if (!ARTEN.every(a => S.SP[a]) || !S.PLANTS.arnika || !S.GARTEN.fenchel) { pruef(false, 'Braunkehlchen, Rebhuhn, Wendehals, Feldhamster, Arnika und Fenchel gibt es im Kern'); console.log('1 Fehler'); process.exit(1); }
const eig = (id, t, c) => S.SP[id].suit(t, Object.assign({ woodNb: 0.2, open: 6, wet: false, hecke: true, geo: 'aue' }, c || {}), null);
const wiese = m => Object.assign({ t: 'wiese', sun: 1, wood: 0, n: 0.4, water: 0.5, pl: { gras: 0.7, rotklee: 0.2 }, schnitt: 1, mahd: 'juli' }, m || {});

// 1. Braunkehlchen: Mahd erst ab Mitte Juli, Sitzwarten, kein Wald
{ const juli = eig('braunkehlchen', wiese()), juni = eig('braunkehlchen', wiese({ mahd: 'juni' })), mai = eig('braunkehlchen', wiese({ mahd: 'mai', schnitt: 3 })), zaun = eig('braunkehlchen', wiese({ fence: true })),
    brache = eig('braunkehlchen', { t: 'brache', age: 3, wood: 0.05, sun: 1 }), wald = eig('braunkehlchen', wiese(), { woodNb: 1 });
  pruef(juli > juni && juni > mai && zaun > juli && brache > 0.3 && wald < juli * 0.5, `Wiese gemäht im Juli ${juli.toFixed(2)}, im Juni ${juni.toFixed(2)}, dreimal ab Mai ${mai.toFixed(2)}; mit Zaunpfählen ${zaun.toFixed(2)}; alte Brache ${brache.toFixed(2)}; Wald ringsum ${wald.toFixed(2)}`); }

// 2. Rebhuhn: alte Brachen und Hecken, offenes Land; Füchse und Marder drücken, Insekten helfen
{ const alt = eig('rebhuhn', { t: 'brache', age: 3, wood: 0.1 }), neu = eig('rebhuhn', { t: 'brache', age: 0, wood: 0 }), gift = eig('rebhuhn', { t: 'acker', wood: 0, spray: 1 }), wald = eig('rebhuhn', { t: 'brache', age: 3, wood: 0.1 }, { woodNb: 1 });
  const w = kopie(basis), K = () => S.capacities(w).rebhuhn; w.pops.fuchs = 0; w.pops.steinmarder = 0; const ohne = K(); w.pops.fuchs = 9; w.pops.steinmarder = 6; const mit = K();
  pruef(alt > neu && neu > gift && wald < alt && mit < ohne * 0.4, `alte Brache ${alt.toFixed(2)}, frische ${neu.toFixed(2)}, gespritzter Acker ${gift.toFixed(2)}, im Wald ${wald.toFixed(2)}; ohne Füchse Platz für ${ohne.toFixed(2)}, mit vielen ${mit.toFixed(2)}`); }

// 3. Wendehals: Ameisen und Spechthöhlen; kurzer Rasen bei alten Bäumen
{ const weide = eig('wendehals', wiese({ weide: true }), { woodNb: 0.5 }), fett = eig('wendehals', wiese({ n: 0.9, dung: true }), { woodNb: 0.5 }), offen = eig('wendehals', wiese({ weide: true }), { woodNb: 0 }),
    altwald = eig('wendehals', { t: 'wald', age: 150, wood: 0.9, sun: 0.6 }, { open: 5 }), jungwald = eig('wendehals', { t: 'wald', age: 40, wood: 0.9, sun: 0.6 }, { open: 5 });
  const w = kopie(basis), K = () => S.capacities(w).wendehals; w.pops.ameise = 0; const ohne = K(); w.pops.ameise = 400; w.pops.buntspecht = 4; const mit = K();
  pruef(weide > fett && offen === 0 && altwald > jungwald && ohne === 0 && mit > 0, `Weide bei Bäumen ${weide.toFixed(2)}, fette Wiese ${fett.toFixed(2)}, Weide ohne Bäume ${offen}; alter Wald am Offenland ${altwald.toFixed(2)}, junger ${jungwald.toFixed(2)}; ohne Ameisen Platz für ${ohne}, mit Ameisen und Spechten ${mit.toFixed(2)}`); }

// 4. Feldhamster: tiefgründiger, trockener Boden und eigenes Getreide
{ const g = { t: 'hof', wood: 0, water: 0.4, garten: { beete: ['roggen', 'kartoffel'] } }, aue = eig('feldhamster', g, { geo: 'aue' }), kalk = eig('feldhamster', g, { geo: 'kalk' }), sand = eig('feldhamster', g, { geo: 'sand' }),
    nass = eig('feldhamster', Object.assign({}, g, { water: 0.8 }), { geo: 'aue' }), acker = eig('feldhamster', { t: 'acker', wood: 0, water: 0.4 }, { geo: 'aue' }), ohneKorn = eig('feldhamster', { t: 'hof', wood: 0, water: 0.4, garten: { beete: ['kohl'] } }, { geo: 'aue' });
  pruef(aue > kalk && kalk > sand && nass === 0 && acker < aue * 0.2 && ohneKorn < aue * 0.3, `eigenes Getreide auf trockenem Auelehm ${aue.toFixed(2)}, über Kalk ${kalk.toFixed(2)}, auf Sand ${sand.toFixed(2)}, auf nassem Grund ${nass}; Acker von außen ${acker.toFixed(2)}; Garten ohne Körner ${ohneKorn.toFixed(2)}`); }

// 5. Arnika: wächst auf mageren, sauren Wiesen und verschwindet mit Dünger
{ const lauf = dung => { const w = kopie(basis); delete w.umland; const i = w.tiles.findIndex((t, k) => t.t === 'wiese' && !t.dung && !t.weide && (t.ph || 7) < 6); if (i < 0) return null;
    const t = w.tiles[i]; t.pseed = Object.assign({}, t.pseed, { arnika: 0.6 }); t.mahd = 'juli'; t.schnitt = 1; if (dung) { t.dung = true; t.n = 0.9; t.P = 0.9; }
    for (let q = 0; q < 40; q++) S.stepSeason(w); return { i, a: (w.tiles[i].pl || {}).arnika || 0 }; };
  const mager = lauf(false), fett = lauf(true);
  pruef(mager && mager.a > 0.01 && fett.a < mager.a * 0.5, mager ? `Arnika auf einer mageren, sauren Wiese nach zehn Jahren ${mager.a.toFixed(3)}, gedüngt ${fett.a.toFixed(3)}` : 'keine magere, saure Wiese im Testtal'); }

// 6. Fenchel: mehrjährig im Garten, Futter für den Schwalbenschwanz
{ const F = S.GARTEN.fenchel, sw = S.SP.schwalbenschwanz.suit({ t: 'hof', sun: 1, pl: { gras: 0.3 }, garten: { beete: ['kartoffel', 'fenchel'] } });
  pruef(F.dauer && F.kost === 'kraut' && sw > 0.3, `Fenchel: mehrjährig, Würzkraut; ein Garten mit Fenchel gibt dem Schwalbenschwanz ${sw.toFixed(2)}`); }

// 7. Seltene Arten kommen dorthin, wo Platz für sie ist
{ const w = kopie(basis); delete w.umland; for (const a of ARTEN) delete w.pops[a]; const da = {};
  for (let y = 0; y < 25; y++) { for (let q = 0; q < 4; q++) S.stepSeason(w); for (const a of ARTEN) if ((w.pops[a] || 0) >= 0.3 && da[a] == null) da[a] = y + 1; }
  const K = S.capacities(w), angekommen = ARTEN.filter(a => da[a] != null), passt = ARTEN.filter(a => K[a] >= 0.8 && !da[a]);
  pruef(angekommen.length >= 1 && passt.length === 0 && ARTEN.every(a => Number.isFinite(w.pops[a] || 0)), `ohne Nachbartäler angekommen: ${angekommen.map(a => a + ' im Jahr ' + da[a]).join(', ') || 'keiner'}; Platz ohne Ankunft: ${passt.join(', ') || 'keiner'}`); }

// 8. Ein Tal mit allen läuft ohne Fehler, und wer kein Getreide hat, hat keinen Hamster
{ const w = kopie(basis); let ok = true; try { for (let q = 0; q < 20; q++) S.stepSeason(w); } catch (e) { ok = false; console.log(e); }
  const v = kopie(basis); v.tiles.forEach(t => { if (t.garten) t.garten.beete = t.garten.beete.filter(k => !S.GARTEN[k].getreide); if (t.t === 'acker') { t.t = 'wiese'; t.pl = { gras: 0.8, rotklee: 0.2 }; } });
  const Kv = S.capacities(v).feldhamster;
  pruef(ok && Kv < 0.3, `fünf Jahre ohne Fehler; ohne Getreide und Äcker Platz für ${Kv.toFixed(2)} Feldhamster`); }

console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exitCode = fehler ? 1 : 0;
