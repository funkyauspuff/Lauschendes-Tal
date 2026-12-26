// K5: Altersklassen, Maikäfer, Feldgrille, Grünes Heupferd
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.77.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const tal = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal, f2 = x => (+x).toFixed(2);
const RAEUBER = Object.keys(S.TIER).filter(id => S.TIER[id].lvl >= 3 && S.SP[id]);
const lauf = (jahre, vorher) => { const w = JSON.parse(JSON.stringify(tal)); const log = []; for (let y = 0; y < jahre; y++) { for (let q = 0; q < 4; q++) { if (vorher) vorher(w, y); S.stepSeason(w); } log.push({ y, mk: S.maikaefer(w), pops: { ...w.pops }, alter: JSON.parse(JSON.stringify(w.alter || {})) }); } return { w, log }; };

// 1. Altersklassen im normalen Tal
const A = lauf(60);
{
  const AL = A.w.alter || {}, ids = Object.keys(AL);
  pruef(ids.length > 20, `${ids.length} Arten haben Altersklassen`);
  pruef(ids.every(id => Math.abs(AL[id].reduce((a, b) => a + b, 0) - 1) < 1e-3 && AL[id].every(v => v >= 0 && v <= 1)), 'Anteile liegen zwischen 0 und 1 und ergeben zusammen 1');
  pruef(!ids.some(id => S.SP[id] && S.SP[id].group === 'Insekt') && !AL.wisent && !AL.rotfeder, 'Insekten, Fische und Wisente haben keine');
  const r = S.alter(A.w, 'reh'); console.log('Rehe: jung', f2(r.jung), 'erwachsen', f2(r.erwachsen), 'alt', f2(r.alt));
  pruef(r.jung > 0 && r.erwachsen > r.alt && r.alt > 0, 'Rehe: Kitze, Erwachsene und weniger Alte');
  const m = AL.feldmaus, u = AL.uhu || AL.maeusebussard;
  pruef(m && u && m[0] > u[0], `kurzlebige Mäuse haben mehr Junge als langlebige Greifvögel (${f2(m[0])} gegen ${f2(u[0])})`);
}
// 2. Ohne Räuber gibt es mehr Alte
const B = lauf(60, w => { for (const id of RAEUBER) w.pops[id] = 0; });
{
  const mittel = (L, id) => { const v = L.log.slice(30).map(x => x.alter[id]).filter(Boolean); return v.length ? v.reduce((a, x) => a + x[2], 0) / v.length : NaN; };
  for (const id of ['reh', 'wildschwein']) { const a = mittel(A, id), b = mittel(B, id); pruef(b > a, `${id}: ohne Räuber mehr Alte (${f2(b)} gegen ${f2(a)})`); }
}
// 3. Maikäfer: Flugjahre im Takt von vier Jahren, über Jahrzehnte
{
  const fl = A.log.map(x => x.mk ? x.mk.flug : 0), k = A.log.map(x => x.pops.maikaefer || 0);
  const kor = lag => { const n = fl.length - lag; let s = 0; for (let i = 10; i < n; i++) s += fl[i] * fl[i + lag]; return s; };
  console.log('Flug je Jahr:', fl.slice(0, 24).map(v => v.toFixed(0)).join(' '));
  pruef(kor(4) > 3 * Math.max(kor(1), kor(2)), `Flugjahre kommen alle vier Jahre (Takt 4: ${kor(4).toFixed(0)}, Takt 1: ${kor(1).toFixed(0)}, Takt 2: ${kor(2).toFixed(0)})`);
  pruef(k.slice(-8).every(v => v > 1), `nach 60 Jahren gibt es noch Maikäfer (${k.slice(-4).map(v => v.toFixed(0)).join(' ')})`);
  const flugJ = A.log.findIndex((x, i) => i > 5 && fl[i] > 0.4 * Math.max(...fl.slice(5)));
  const W = JSON.parse(JSON.stringify(tal)); for (let y = 0; y <= flugJ; y++) for (let q = 0; q < 4; q++) S.stepSeason(W);
  const frass = W.tiles.filter(t => (t.mkFrass || 0) > 0).length, enger = W.tiles.filter(t => (t.enger || 0) > 0).length;
  pruef(frass > 0 && enger > 0 && W.tiles.every(t => (t.enger || 0) <= 1 && (t.mkFrass || 0) <= 1), `im Flugjahr fressen Käfer an ${frass} Waldrändern und Hecken, Engerlinge in ${enger} Flächen`);
  // Äcker statt Wiesen: der Pflug trifft die Engerlinge
  const C = lauf(40, (w, y) => { if (y === 0) w.tiles.forEach(t => { if (t.t === 'wiese' && !t.weide) { t.t = 'acker'; } }); });
  const mA = A.log.slice(20, 40).reduce((a, x) => a + (x.pops.maikaefer || 0), 0) / 20, mC = C.log.slice(20).reduce((a, x) => a + (x.pops.maikaefer || 0), 0) / 20;
  pruef(mC < mA, `wo Wiesen zu Äckern werden, gibt es weniger Maikäfer (${mC.toFixed(0)} gegen ${mA.toFixed(0)})`);
}
// 4. Feldgrille und Heupferd: wo sie leben
{
  const g = S.SP.feldgrille.suit, h = S.SP.heupferd.suit;
  const mager = { t: 'wiese', n: 0.35, nIdx: 0.35, water: 0.4, sun: 0.85, age: 10 }, fett = { ...mager, n: 0.7, nIdx: 0.7 }, nass = { ...mager, water: 0.9 };
  pruef(g(mager) > 2 * g(fett) && g(mager) > 2 * g(nass), `Grille: warm und mager ${f2(g(mager))}, gedüngt ${f2(g(fett))}, nass ${f2(g(nass))}`);
  const spaet = { t: 'wiese', mahd: 'september', schnitt: 1 }, oft = { t: 'wiese', dung: 1, mahd: 'mai', schnitt: 3 };
  pruef(h(spaet) > 3 * h(oft) && h({ t: 'brache' }) >= h(spaet), `Heupferd: spät gemäht ${f2(h(spaet))}, früh und oft ${f2(h(oft))}, Brache ${f2(h({ t: 'brache' }))}`);
  const p = A.log[A.log.length - 1].pops; console.log('nach 60 Jahren: Grillen', p.feldgrille.toFixed(0), 'Heupferde', p.heupferd.toFixed(0), 'Laufkäfer', p.laufkaefer.toFixed(0));
  pruef(p.feldgrille > 10 && p.heupferd > 10, 'beide leben nach 60 Jahren im Tal');
  pruef(S.TIER.neuntoeter.food.includes('heupferd') && S.TIER.star.food.includes('maikaefer') && S.TIER.maulwurf.food.includes('maikaefer'), 'sie sind Futter für Neuntöter, Star und Maulwurf');
}
console.log(fehler ? `${fehler} Fehler` : 'alles gut');
