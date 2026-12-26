// Kuckuck (v0.77): lebt von Raupen (die Falter stehen für ihre Raupen), Heuschrecken und Käfern, nicht mehr nur von Laufkäfern
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.77.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const K = S.SPECIES.find(s => s.id === 'kuckuck');
const welt = (p, flug) => { const w = JSON.parse(JSON.stringify(basis)); const insekten = ['blutbaer', 'aurorafalter', 'scheckenfalter', 'ameisenblaeuling', 'heupferd', 'feldgrille', 'sumpfschrecke', 'laufkaefer'];
  insekten.forEach(k => { w.pops[k] = 0; }); Object.assign(w.pops, { rotkehlchen: 15, hausrotschwanz: 10, moenchsgrasmuecke: 10 }, p); w.mk = { c: [0, 0, 0, 0], flug: flug || 0 }; return w; };
// 1. wenige Laufkäfer, aber viele Raupen und Heuschrecken: genug Futter
{ const f = K.kmod(welt({ laufkaefer: 20, blutbaer: 150, heupferd: 500, feldgrille: 300 })); pruef(f >= 0.6, `20 Laufkäfer, 150 Blutbären, 800 Heuschrecken: Futter ${f.toFixed(2)} (mindestens 0,6)`); }
// 2. nur Laufkäfer, keine Raupen und Heuschrecken: zu wenig
{ const f = K.kmod(welt({ laufkaefer: 1000 })); pruef(f > 0 && f <= 0.35, `nur 1000 Laufkäfer: Futter ${f.toFixed(2)} (höchstens 0,35)`); }
// 3. ein Maikäfer-Flugjahr bringt Futter
{ const a = K.kmod(welt({ blutbaer: 30 })), b = K.kmod(welt({ blutbaer: 30 }, 600)); pruef(b > a + 0.2, `Maikäfer-Flugjahr mit 600 Käfern: Futter ${a.toFixed(2)} → ${b.toFixed(2)}`); }
// 4. ohne Wirtsvögel kein Kuckuck, egal wie viel Futter
{ const f = K.kmod(welt({ rotkehlchen: 0, hausrotschwanz: 0, moenchsgrasmuecke: 0, blutbaer: 300, heupferd: 900, laufkaefer: 900 })); pruef(f === 0, `ohne Wirtsvögel: ${f.toFixed(2)}`); }
// 5. viel von allem: volles Futter
{ const f = K.kmod(welt({ blutbaer: 100, aurorafalter: 20, heupferd: 600, feldgrille: 300, laufkaefer: 800 })); pruef(f >= 0.99, `viel von allem: ${f.toFixed(2)}`); }
// 6. die Beschreibung nennt Raupen, Heuschrecken und Käfer
pruef(/[Rr]aupen/.test(K.info) && /Heuschrecken/.test(K.info) && /Käfer/.test(K.info), 'die Beschreibung nennt Raupen, Heuschrecken und Käfer');
console.log(fehler ? fehler + ' Fehler' : 'alles gut');
