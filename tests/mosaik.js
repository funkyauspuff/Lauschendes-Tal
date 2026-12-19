// Mosaik über Jahrhunderte: bildet sich ein Mosaik, oder wird alles gleich?
// node tests/mosaik.js <szenario: verwildert|geerbt|halb|wild> <seed> <jahre> <out.json>   (wild = verwildert mit einer Wisentherde)
require(require('path').join(__dirname, '..', 'sim-0.71.js')); const S = globalThis.TalSim;
const [, , SZ = 'verwildert', SEED = '7', JAHRE = '400', OUT = 'mosaik.json'] = process.argv;
const w = S.createWorld(+SEED), T = w.tiles, W = S.W, H = S.H;
const hash = i => (Math.imul(i + 1, 2654435761) >>> 0) / 4294967296;
if (SZ === 'wild') { w.wisent = 12; w.pops.wisent = 12; }   // wie verwildert, aber mit einer Wisentherde
if (SZ === 'verwildert' || SZ === 'wild') T.forEach(t => { if (['acker', 'wiese', 'hecke'].includes(t.t)) { t.t = 'brache'; t.age = 0; t.dung = false; t.spray = 0; } });
if (SZ === 'halb') T.forEach((t, i) => { if (t.t === 'acker' && hash(i * 7 + +SEED) < 0.5) { t.t = 'brache'; t.age = 0; t.dung = false; t.spray = 0; } });

const hoch = t => { let h = 0; for (const k of t.ko || []) if (k.b > 0.04) h = Math.max(h, k.h || 0); return h; };
function klasse(t) {
  if (t.t === 'bach' || t.t === 'hof') return null;
  if (t.t === 'feucht' || t.t === 'teich') return 'feucht';
  if (t.t === 'acker') return 'acker';
  if (t.t === 'wiese') return 'wiese';
  if (t.t === 'wald') { const a = t.age || 0; return a < 40 ? 'jungwald' : a < 120 ? 'wald' : 'altwald'; }
  const h = hoch(t);   // Brache und Hecke: wie weit ist das Gehölz?
  if (h >= 8) return 'vorwald'; if ((t.wood || 0) >= 0.15 || h >= 1.5 || t.t === 'hecke') return 'gebuesch'; return 'offen';
}
function mosaik() {
  const K = T.map(klasse), C = {}; K.forEach(k => { if (k) C[k] = (C[k] || 0) + 1; });
  const n = K.filter(Boolean).length; let Hs = 0; for (const k in C) { const p = C[k] / n; Hs -= p * Math.log(p); }
  let paare = 0, rand = 0; for (let i = 0; i < T.length; i++) { if (!K[i]) continue; const x = i % W;
    for (const j of [x < W - 1 ? i + 1 : -1, i + W < T.length ? i + W : -1]) if (j >= 0 && K[j]) { paare++; if (K[j] !== K[i]) rand++; } }
  const seen = new Array(T.length).fill(false); let flecken = 0, groesst = 0;
  for (let i = 0; i < T.length; i++) { if (!K[i] || seen[i]) continue; flecken++; let g = 0; const st = [i]; seen[i] = true;
    while (st.length) { const a = st.pop(); g++; const x = a % W; for (const b of [x > 0 ? a - 1 : -1, x < W - 1 ? a + 1 : -1, a - W, a + W]) if (b >= 0 && b < T.length && !seen[b] && K[b] === K[i]) { seen[b] = true; st.push(b); } }
    groesst = Math.max(groesst, g); }
  return { klassen: C, shannon: +Hs.toFixed(3), rand: +(rand / paare).toFixed(3), flecken, groesst: +(groesst / n).toFixed(3) };
}
const LAND = () => T.filter(t => t.t !== 'bach');
const mittel = (A, f) => A.reduce((a, t) => a + (f(t) || 0), 0) / Math.max(1, A.length);
const GESTALTER = ['wisent', 'biber', 'reh', 'rothirsch', 'wildschwein', 'wolf', 'luchs', 'fuchs', 'dachs', 'eichelhaeher', 'buntspecht', 'feldhase', 'kiebitz', 'feldlerche', 'hirschkaefer', 'maikaefer'];
const da = id => (w.pops[id] || 0) > 0.05;
const start = Object.keys(w.pops).filter(da), minPop = {}, verlorenJahr = {}, wiederJahr = {};
let maxErr = 0, neg = 0, nan = 0, stuerme = 0, lichtNeu = 0; const proben = [], pegel = [];
const t0 = Date.now();
const probe = y => {
  const L = LAND(), wald = T.filter(t => t.t === 'wald'), alt = [0, 0, 0, 0, 0];
  wald.forEach(t => { const a = t.age || 0; alt[a < 40 ? 0 : a < 80 ? 1 : a < 120 ? 2 : a < 200 ? 3 : 4]++; });
  const P = S.pfade ? S.pfade(w) : [], wer = {}; P.forEach(p => { const k = ['du', 'herde', 'erbe'].includes(p.wer) ? p.wer : 'tiere'; wer[k] = (wer[k] || 0) + 1; });
  const arten = Object.keys(w.pops).filter(da);
  const gw = w.wasser && (w.wasser.gw != null ? w.wasser.gw : w.wasser.WS && w.wasser.WS.gw);
  proben.push({ y, ...mosaik(), typen: T.reduce((C, t) => (C[t.t] = (C[t.t] || 0) + 1, C), {}), waldAlter: alt,
    lichtungen: T.filter(t => t.lichtung && t.t !== 'wald').length, luecke: +mittel(wald, t => t.luecke).toFixed(3),
    arten: arten.length, fehlen: start.filter(k => !da(k)), neu: arten.filter(k => !start.includes(k)),
    gestalter: Object.fromEntries(GESTALTER.map(k => [k, +(w.pops[k] || 0).toFixed(2)])),
    humusC: +mittel(L, t => t.Corg).toFixed(2), ph: +mittel(L, t => t.ph).toFixed(2), P: +mittel(L, t => t.P).toFixed(3), totholz: +mittel(T.filter(t => t.st), t => t.st.tot && t.st.tot.C).toFixed(2),
    pfade: wer, gw: gw != null ? +(+gw).toFixed(0) : null, msJahr: y ? +((Date.now() - t0) / y).toFixed(0) : 0 });
};
probe(0);
for (let y = 1; y <= +JAHRE; y++) {
  for (let q = 0; q < 4; q++) {
    const res = S.stepSeason(w);
    if (res && res.rec && res.rec.nb) { const e = res.rec.nb.err; for (const k of ['N', 'P', 'K', 'C']) if (isFinite(e[k])) maxErr = Math.max(maxErr, Math.abs(e[k])); else nan++; }
  }
  if (w.wetter && w.wetter.art === 'sturm') stuerme++;
  lichtNeu += T.filter(t => t.lichtung && t.lichtung.jahr === w.year).length;
  pegel.push(w.bachPegel);
  for (const id in w.pops) { const v = w.pops[id] || 0; if (minPop[id] == null || v < minPop[id]) minPop[id] = v;
    if (start.includes(id) && !da(id) && verlorenJahr[id] == null) verlorenJahr[id] = y; if (verlorenJahr[id] != null && da(id) && wiederJahr[id] == null) wiederJahr[id] = y; }
  for (const t of T) { for (const k of ['n', 'org', 'P', 'K', 'Corg', 'bw', 'wood']) { const v = t[k]; if (v == null) continue; if (!isFinite(v)) nan++; else if (v < -1e-9) neg++; } }
  if (y % 25 === 0) probe(y);
}
const pg = pegel.filter(isFinite);
require('fs').writeFileSync(OUT, JSON.stringify({ SZ, SEED: +SEED, JAHRE: +JAHRE, maxErr, neg, nan, stuerme, lichtNeu,
  pegel: { min: +Math.min(...pg).toFixed(2), max: +Math.max(...pg).toFixed(2), mittel: +(pg.reduce((a, b) => a + b, 0) / pg.length).toFixed(2) },
  verlorenJahr, wiederJahr, knapp: Object.fromEntries(Object.entries(minPop).filter(([k, v]) => start.includes(k) && v < 0.3).map(([k, v]) => [k, +v.toFixed(3)])),
  sek: +((Date.now() - t0) / 1000).toFixed(0), proben }));
console.log(SZ, SEED, 'fertig', ((Date.now() - t0) / 1000).toFixed(0) + ' s', 'maxErr', maxErr.toExponential(1), 'neg', neg, 'nan', nan);
