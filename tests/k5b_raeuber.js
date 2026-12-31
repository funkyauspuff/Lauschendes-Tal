// K5b: weitere Räuber
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.88.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const tal = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal, f1 = x => (+x).toFixed(1);
const NEU = ['baummarder', 'wildkatze', 'dachs', 'habicht', 'sperber', 'rotmilan', 'waldkauz'];
const lauf = (jahre, vorher) => { const w = JSON.parse(JSON.stringify(tal)); const log = []; for (let y = 0; y < jahre; y++) { for (let q = 0; q < 4; q++) { if (vorher) vorher(w, y, q); S.stepSeason(w); } log.push({ ...w.pops }); } return { w, log }; };
const mittel = (L, id, a, b) => L.log.slice(a, b).reduce((s, p) => s + (p[id] || 0), 0) / (b - a);

// 1. Die neuen Arten leben sich ein
const A = lauf(60);
{
  pruef(NEU.concat('luchs').every(id => S.SP[id] && S.TIER[id]), 'alle acht haben Lebensraum und Platz im Nahrungsnetz');
  const da = NEU.filter(id => (A.w.pops[id] || 0) >= 0.5);
  console.log('nach 60 Jahren:', NEU.map(id => id + ' ' + f1(A.w.pops[id] || 0)).join(', '), '| Luchs', f1(A.w.pops.luchs || 0));
  pruef(da.length >= 6, `${da.length} von 7 leben nach 60 Jahren im Tal`);
  pruef(NEU.every(id => !(A.w.pops[id] >= 0.5) || (A.w.alter || {})[id]), 'sie haben Altersklassen');
  pruef(S.TIER.luchs.lvl > S.TIER.fuchs.lvl && S.TIER.habicht.lvl > S.TIER.rabenkraehe.lvl, 'Luchs über dem Fuchs, Habicht über der Krähe');
}
// 2. Wo der Luchs jagt
{
  // drei Läufe mit verschiedenem Zufall, damit ein einzelner Wetterverlauf nicht entscheidet; ohne Wölfe, damit nur der Luchs wirkt (mit Wölfen läuft ein Umweg: weniger Rehe, weniger Wölfe, mehr Füchse)
  let rB = 0, rC = 0, fB = 0, fC = 0, B, C;
  for (const z of [0, 1, 2]) { const b = lauf(40, (w, y, q) => { if (!y && !q) w.seed += z * 7919; w.pops.luchs = 1; w.pops.wolf = 0; }), c = lauf(40, (w, y, q) => { if (!y && !q) w.seed += z * 7919; w.pops.luchs = 0; w.pops.wolf = 0; });
    if (!z) { B = b; C = c; } rB += mittel(b, 'reh', 15, 40) / 3; rC += mittel(c, 'reh', 15, 40) / 3; fB += mittel(b, 'fuchs', 15, 40) / 3; fC += mittel(c, 'fuchs', 15, 40) / 3; }
  pruef(rB < rC, `mit Luchs weniger Rehe (${f1(rB)} gegen ${f1(rC)})`);
  pruef(fB < fC, `mit Luchs weniger Füchse (${f1(fB)} gegen ${f1(fC)})`);
  const aB = (B.w.alter || {}).reh, aC = (C.w.alter || {}).reh;
  if (aB && aC) console.log('Rehe jung/erwachsen/alt mit Luchs', aB.map(f1).join('/'), 'ohne', aC.map(f1).join('/'));
}
// 3. Lebensräume
{
  const sp = id => S.SP[id].suit, ctx = { woodNb: 0.6, open: 1, wet: false, hecke: false }, frei = { woodNb: 0, open: 4, wet: false, hecke: false };
  const alt = { t: 'wald', ko: [{ al: 120, g: 'm' }], age: 150, dead: 0.3 }, jung = { t: 'wald', ko: [{ al: 20, g: 'p' }], age: 20, dead: 0.05 };
  pruef(sp('baummarder')(alt, ctx) > sp('baummarder')(jung, ctx) && sp('waldkauz')(alt, ctx) > sp('waldkauz')(jung, ctx) && sp('habicht')(alt, ctx) > sp('habicht')(jung, ctx), 'Baummarder, Waldkauz und Habicht brauchen alte Bäume');
  const wiese = { t: 'wiese', water: 0.4 };
  pruef(sp('rotmilan')(wiese, ctx) > sp('rotmilan')(wiese, frei) && sp('wildkatze')(wiese, ctx) > sp('wildkatze')(wiese, frei), 'Rotmilan und Wildkatze jagen auf Wiesen nahe am Wald');
  pruef(sp('dachs')({ t: 'hecke', water: 0.4 }, ctx) > sp('dachs')({ t: 'hecke', water: 0.95 }, ctx), 'der Dachs gräbt lieber im trockenen Boden');
}
// 4. Folgen im Netz: Engerlinge und Mäuse werden geteilt
{
  // fünf Täler über 50 Jahre: Maikäfer schwanken stark mit den Flugjahren, ein einzelnes Tal sagt wenig
  const mehr = (ohne) => { const r = { m: 0, b: 0, d: 0, dm: 0 }; for (const seed of [3, 7, 11, 17, 23]) { let dr = 0, dm = 0, n = 0; const L = lauf(50, (w, y, q) => { if (w.seed !== seed) w.seed = seed; if (ohne) for (const id of NEU.concat('luchs')) w.pops[id] = 0; if (y >= 10 && q === 0 && w.druck) { dr += w.druck.maikaefer || 0; dm += w.druck.feldmaus || 0; n++; } }); r.m += mittel(L, 'maikaefer', 10, 50) / 5; r.b += mittel(L, 'maeusebussard', 10, 50) / 5; r.d += dr / Math.max(1, n) / 5; r.dm += dm / Math.max(1, n) / 5; } return r; };
  const RA = mehr(false), RD = mehr(true), D = lauf(40, w => { for (const id of NEU.concat('luchs')) w.pops[id] = 0; });
  const mA = RA.m, mD = RD.m, bA = RA.b, bD = RD.b;
  pruef(RA.d > RD.d, `Dachs, Kauz und Milan fressen Maikäfer: ${(100 * RA.d).toFixed(0)} % der gestorbenen Engerlinge und Käfer werden gefressen, ohne sie ${(100 * RD.d).toFixed(0)} % (die Zahl der Maikäfer selbst schwankt chaotisch mit den Flugjahren: ${f1(mA)} gegen ${f1(mD)})`);
  pruef(RA.dm > RD.dm, `Die Mäuse werden geteilt: ${(100 * RA.dm).toFixed(0)} % der gestorbenen Mäuse werden gefressen, ohne die Neuen ${(100 * RD.dm).toFixed(0)} % (Bussarde ${f1(bA)} gegen ${f1(bD)}: weniger Mäuse für sie, aber weniger Füchse durch den Luchs)`);
  pruef(['reh', 'feldmaus', 'amsel', 'buchfink', 'eichhoernchen', 'ringeltaube'].every(id => mittel(A, id, 20, 40) > 0.6 * mittel(D, id, 20, 40)), 'Beutearten bleiben erhalten (mehr als 60 % des Bestands ohne die neuen Räuber)');
}
// 5. Habicht am Hühnerauslauf
{
  const src = fs.readFileSync(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.88.js'), 'utf8');
  pruef(/pops\.habicht \|\| 0\) \* 0\.05/.test(src) && /Ein Habicht hat am hellen Tag ein Huhn/.test(src), 'der Habicht kann am Tag ein Huhn schlagen');
}
console.log(fehler ? `${fehler} Fehler` : 'alles gut');
