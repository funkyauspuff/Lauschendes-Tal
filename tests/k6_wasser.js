// K6a: Wasserkreislauf mit Bilanz
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.87.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const tal = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal, f0 = x => (+x).toFixed(0), f2 = x => (+x).toFixed(2), pz = x => (100 * x).toFixed(0) + ' %';
const w = JSON.parse(JSON.stringify(tal));
const ti = w.tiles.findIndex(t => t.t === 'wiese' && !w.tiles.some((u, j) => u.t === 'bach' && Math.abs(j % S.W - w.tiles.indexOf(t) % S.W) <= 1 && Math.abs(Math.floor(j / S.W) - Math.floor(w.tiles.indexOf(t) / S.W)) <= 1));
Object.assign(w.tiles[ti], { t: 'feucht', pond: true, age: 0, water: 1, w0: 1, wood: 0, teich: null });   // ein Teich ohne Bach daneben
const J = [];
for (let y = 0; y < 60; y++) { for (let q = 0; q < 4; q++) S.stepSeason(w); const r = S.wasser(w), ts = w.tiles.filter(t => t.ts != null);
  J.push({ ...r, regenF: w.wasser.regen, ts: ts.reduce((a, t) => a + t.ts, 0) / ts.length, teich: w.tiles[ti].teich.fuell }); }
// 1. Die Bilanz geht jedes Jahr auf
const maxF = Math.max(...J.map(j => Math.abs(j.fehler))), regenSumme = J[0].regen * w.tiles.length;
pruef(maxF < 1e-6 * regenSumme, `Wasserbilanz in 60 Jahren: größter Fehler ${maxF.toExponential(1)} mm bei ${f0(regenSumme)} mm Regen im Jahr`);
// 2. Wohin der Regen geht
const m = k => J.slice(5).reduce((a, j) => a + j[k], 0) / (J.length - 5);
console.log(`im Mittel: Regen ${f0(m('regen'))} mm, Blätter ${pz(m('blaetter'))}, Pflanzen ${pz(m('verdunstung'))}, Bach ${pz(m('bach'))}, Grundwasser ${f0(m('grundwasser'))} mm`);
pruef(m('blaetter') + m('verdunstung') > 0.45 && m('blaetter') + m('verdunstung') < 0.8, 'mehr als die Hälfte verdunstet über Blätter und Pflanzen');
pruef(m('bach') > 0.15 && m('bach') < 0.5, 'ein Viertel bis die Hälfte fließt im Bach ab');
// 3. Wald und Acker
const typ = k => { const L = w.tiles.filter(t => t.t === k && t.wFluss); const s = q => L.reduce((a, t) => a + t.wFluss[q], 0) / L.length; return { blaetter: s('blaetter'), ab: s('ab'), sicker: s('sicker'), leben: L.reduce((a, t) => a + (t.lw || 0), 0) / L.length }; };
const wa = typ('wald'), ac = typ('acker'), wi = typ('wiese');
console.log('Wald', JSON.stringify(Object.fromEntries(Object.entries(wa).map(([k, v]) => [k, +v.toFixed(1)]))), 'Acker', JSON.stringify(Object.fromEntries(Object.entries(ac).map(([k, v]) => [k, +v.toFixed(1)]))));
pruef(wa.blaetter > 2 * ac.blaetter, 'im Wald bleibt mehr Regen an den Blättern hängen');
pruef(ac.ab > 3 * wa.ab, 'vom Acker fließt mehr oberflächlich ab');
pruef(wa.leben > 5 * wi.leben, `im Wald steckt viel mehr Wasser im Lebendigen (${f2(wa.leben)} gegen ${f2(wi.leben)} mm)`);
const K = S.wasserIntern.bodenKap, t0 = w.tiles.find(t => t.t === 'wiese'), i0 = w.tiles.indexOf(t0), k0 = K(t0, i0); t0.st.hum.C += 30; const k1 = K(t0, i0); t0.st.hum.C -= 30;
pruef(k1 > k0, `mehr Humus hält mehr Wasser (${f0(k0)} → ${f0(k1)} mm)`);
// 4. Dürre und Gedächtnis
const trocken = J.reduce((b, j, i) => i <= J.length - 9 && j.regenF < J[b].regenF ? i : b, 5), nass = J.reduce((b, j, i) => j.regenF > J[b].regenF ? i : b, 5), T = J[trocken];
console.log(`trockenstes Jahr: Regen ${f2(T.regenF)}, Boden ${pz(T.bodenFuelle)}, Spaltöffnungen ${f2(T.ts)}, Bach ${f2(T.bachPegel)}, Teich ${f2(T.teich)}`);
pruef(T.ts < J[nass].ts && T.bodenFuelle < J[nass].bodenFuelle, 'im trockenen Jahr ist der Boden leerer und die Pflanzen schließen die Spaltöffnungen');
pruef(Math.min(T.bachPegel, (J[trocken + 1] || T).bachPegel) < 0.85, 'der Bach führt weniger Wasser');
pruef(T.teich < 0.95, 'der Teich sinkt');
pruef(J.slice(trocken + 1, trocken + 9).some(j => j.teich >= 0.95), 'und füllt sich in den folgenden Jahren wieder');   // auch wenn ein zweites trockenes Jahr folgt
pruef(T.grundwasser < J[Math.max(0, trocken - 1)].grundwasser, 'das Grundwasser sinkt');
// 5. Tiere: Wasser fließt durch sie hindurch
pruef(m('trinken') > 10 * m('tiere'), `die Tiere trinken im Jahr ${f0(m('trinken') / m('tiere'))}-mal so viel, wie in ihnen steckt`);
console.log(fehler ? `${fehler} Fehler` : 'alles gut');
