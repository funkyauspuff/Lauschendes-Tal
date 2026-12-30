// Lauschendes Tal zu Fuß – Kräuter in der Nähe (Stufe 5)
// Jede Kräuterart aus dem Modell bekommt ihre Gestalt aus wenigen Bausteinen: Stängel, Blattform, Blattstellung, Blütenstand.
// Dazu die Stadien der Jahreszeit: Rosette, Blüte, Samenstand, trockenes Gerippe.
// Nur in der Nähe (rund 11 m) stehen die genauen Pflanzen; weiter weg bleiben die einfachen Formen.
import * as THREE from 'three';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(a, b, c) { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; }

// ---------- kleine Vektorhilfen ----------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dirA = (yaw, neig) => [Math.sin(yaw) * Math.cos(neig), Math.sin(neig), Math.cos(yaw) * Math.cos(neig)]; // neig: Winkel über der Waagrechten
const C = h => new THREE.Color(h);
const OBEN = [0, 1, 0];
const KEIN_KERN = [0, -10000, 0]; // weit unten: dieser Teil weicht nie

// ---------- Baukasten ----------
// Jedes Dreieck bekommt eine eigene Normale. Flache Teile (Blätter, Blütenblätter) zeigen zu einer Bezugsrichtung
// und sind etwas nach oben geneigt, damit sie von beiden Seiten gleichmäßig hell wirken.
class Bau {
  // rindeTyp: Muster der Rinde (oder des Laubs) für Bäume und Sträucher. kern: Mitte eines Laubklumpens, damit er in der Nähe echten Zweigen weichen kann.
  // zufall/unruhe: jedes Blatt und jedes Stängelstück wird ein wenig anders, so wie in der Natur keins dem anderen gleicht.
  constructor() { this.p = []; this.c = []; this.n = []; this.rt = []; this.rtAn = false; this.rindeTyp = 0; this.kern = null; this.ke = []; this.keAn = false; this.kerne = []; this.zufall = null; this.unruhe = 0; }
  tri(a, b, c, col, ref = null, hebung = 0.25) {
    let fn = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
    if (ref && fn[0] * ref[0] + fn[1] * ref[1] + fn[2] * ref[2] < 0) { const t = b; b = c; c = t; fn = mul(fn, -1); }
    const nn = norm(fn), k = norm([nn[0], nn[1] + hebung, nn[2]]);
    this.p.push(...a, ...b, ...c); const rt = this.rindeTyp, ke = this.kern || KEIN_KERN; if (rt) this.rtAn = true; if (this.kern) this.keAn = true;
    for (let i = 0; i < 3; i++) { this.c.push(col.r, col.g, col.b); this.n.push(k[0], k[1], k[2]); this.rt.push(rt); this.ke.push(ke[0], ke[1], ke[2]); }
  }
  // Stängel als dünne, sich verjüngende Röhre entlang von Punkten
  roehre(pts, r0, r1, col, n = 4) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], ax = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const u = norm(cross(ax, Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cross(ax, u);
      const z = this.zufall, u0 = this.unruhe, wa = z && u0 ? 1 + (z() - 0.5) * 0.22 * u0 : 1, wb = z && u0 ? 1 + (z() - 0.5) * 0.22 * u0 : 1;
      const ra = lerp(r0, r1, i / (pts.length - 1)) * wa, rb = lerp(r0, r1, (i + 1) / (pts.length - 1)) * wb;
      const o = (w, r) => add(mul(u, Math.cos(w) * r), mul(v, Math.sin(w) * r));
      for (let k = 0; k < n; k++) {
        const w0 = k / n * 6.283, w1 = (k + 1) / n * 6.283, aus = o((w0 + w1) / 2, 1);
        this.tri(add(a, o(w0, ra)), add(b, o(w0, rb)), add(b, o(w1, rb)), col, aus);
        this.tri(add(a, o(w0, ra)), add(b, o(w1, rb)), add(a, o(w1, ra)), col, aus);
      }
    }
  }
  // Blatt: flaches Band entlang einer Richtung, Breite nach Blattform, leicht hängend
  blatt(basis, richt, seite, len, br, form, col, haengt = 0.3, seg = 6, oben = OBEN) {
    const f = FORM[form] || FORM.lanzett, unten = [0, -1, 0], wo = norm(cross(seite, richt)), ref = wo[0] * oben[0] + wo[1] * oben[1] + wo[2] * oben[2] < 0 ? mul(wo, -1) : wo;
    let prevL = null, prevR = null, prevM = null;
    // jedes Blatt ein wenig anders: schief, seitlich gebogen, welliger Rand, mal eine Fraßstelle
    const z = this.zufall, u = this.unruhe; let asym = 0, bieg = 0, well = 0, ph = 0, kerbT = -1, kerbS = 1, hg = 1;
    if (z && u) { asym = (z() - 0.5) * 0.36 * u; bieg = (z() - 0.5) * 0.5 * u; well = z() * 0.14 * u; ph = z() * 6.28; hg = 1 + (z() - 0.5) * 0.8 * u; if (z() < 0.12 * u) { kerbT = 0.3 + z() * 0.5; kerbS = z() < 0.5 ? 1 : -1; } }
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, m = add(add(add(basis, mul(richt, len * t)), mul(unten, haengt * hg * t * t * len)), mul(seite, bieg * len * t * t)), fw = br * f(t);
      let hwL = fw * (1 + asym + well * Math.sin(t * 19 + ph)), hwR = fw * (1 - asym + well * Math.sin(t * 23 + ph * 1.3));
      if (kerbT >= 0 && Math.abs(t - kerbT) < 0.1) { if (kerbS > 0) hwL *= 0.35; else hwR *= 0.35; }
      const L = add(m, mul(seite, hwL)), Rr = add(m, mul(seite, -hwR)), mm = add(m, mul(ref, br * 0.12 * Math.sin(Math.PI * t)));
      if (prevL) { this.tri(prevL, mm, L, col, ref, 0.7); this.tri(prevL, prevM, mm, col, ref, 0.7); this.tri(prevM, Rr, mm, col, ref, 0.7); this.tri(prevM, prevR, Rr, col, ref, 0.7); }
      prevL = L; prevR = Rr; prevM = mm;
    }
  }
  // Fiederblatt: Mittelrippe mit Blättchen
  fieder(basis, richt, seite, len, br, paare, form, col, haengt = 0.25) {
    const unten = [0, -1, 0], pkt = t => add(add(basis, mul(richt, len * t)), mul(unten, haengt * t * t * len));
    this.roehre([basis, pkt(0.5), pkt(1)], Math.max(0.0006, br * 0.04), Math.max(0.0004, br * 0.02), col, 3);
    const fein = form === 'fein', rund = form === 'fiederrund';
    for (let k = 1; k <= paare; k++) {
      const t = k / (paare + 1), b = pkt(t), l = br * (fein ? 0.9 : rund ? 0.55 : 1.1) * (1 - t * 0.4);
      for (const s of [1, -1]) { const d = norm(add(mul(seite, s), mul(richt, 0.6))); this.blatt(b, d, norm(cross(OBEN, d)), l, fein ? br * 0.13 : rund ? l * 0.8 : br * 0.34, fein ? 'linear' : rund ? 'gesaegt' : 'oval', col, 0.08, 2); }
    }
    this.blatt(pkt(1), norm(add(richt, [0, -haengt, 0])), seite, br * (rund ? 0.6 : 0.9), br * (rund ? 0.5 : 0.3), rund ? 'gesaegt' : 'oval', col, 0.08, 2);
  }
  // Raute: ein Blatt aus zwei Dreiecken, für Laub in der Ferne
  raute(basis, richt, seite, len, br, col, oben = OBEN) {
    const wo = norm(cross(seite, richt)), ref = wo[0] * oben[0] + wo[1] * oben[1] + wo[2] * oben[2] < 0 ? mul(wo, -1) : wo;
    const sp = add(basis, mul(richt, len)), m = add(basis, mul(richt, len * 0.45));
    this.tri(basis, add(m, mul(seite, br * 0.5)), sp, col, ref, 0.7); this.tri(basis, sp, add(m, mul(seite, -br * 0.5)), col, ref, 0.7);
  }
  // Kugel aus Breiten- und Längenkreisen (Köpfchen, Knospen, Früchte)
  ball(m, r, col, ry = 1, nLat = 3, nLon = 6) {
    const P = (i, j) => { const th = i / nLat * Math.PI, ph = j / nLon * 6.283; return [m[0] + Math.sin(th) * Math.cos(ph) * r, m[1] + Math.cos(th) * r * ry, m[2] + Math.sin(th) * Math.sin(ph) * r]; };
    for (let i = 0; i < nLat; i++) for (let j = 0; j < nLon; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      const aus = q => [q[0] - m[0], q[1] - m[1], q[2] - m[2]];
      if (i < nLat - 1) this.tri(a, b, c, col, aus(add(mul(add(a, c), 0.5), [0, 0, 0])));
      if (i > 0) this.tri(a, c, d, col, aus(mul(add(a, c), 0.5)));
    }
  }
  scheibe(m, r, col, n = 8, hoch = 0) { for (let k = 0; k < n; k++) { const a0 = k / n * 6.283, a1 = (k + 1) / n * 6.283; this.tri(add(m, [0, hoch, 0]), add(m, [Math.cos(a1) * r, 0, Math.sin(a1) * r]), add(m, [Math.cos(a0) * r, 0, Math.sin(a0) * r]), col, OBEN, 0.5); } }
  geometrie() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); if (this.rtAn) g.setAttribute('aRinde', new THREE.Float32BufferAttribute(this.rt, 1));
    if (this.keAn) g.setAttribute('aKern', new THREE.Float32BufferAttribute(this.ke, 3)); g.userData.kerne = this.kerne; g.computeBoundingSphere(); return g;
  }
}
// Blattformen: halbe Breite entlang der Länge (t von 0 bis 1)
const FORM = {
  lanzett: t => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.9) * 0.5,
  linear: t => 0.5 * (1 - Math.pow(t, 3)),
  oval: t => Math.sin(Math.PI * t) * 0.5,
  rund: t => Math.sqrt(Math.max(0, 1 - Math.pow(2 * t - 1, 2))) * 0.5,
  herz: t => (t < 0.2 ? 0.35 + t * 1.5 : 0.65 * Math.pow(1 - (t - 0.2) / 0.8, 0.9)) * (1 + 0.12 * Math.sign(Math.sin(t * 40))),
  spatel: t => Math.pow(t, 0.8) * (1 - Math.pow(t, 5)) * 0.55,
  zahn: t => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.8) * 0.5 * (0.55 + 0.45 * Math.abs(Math.sin(t * Math.PI * 5))),
  gesaegt: t => Math.sin(Math.PI * t) * 0.5 * (1 + 0.15 * Math.sign(Math.sin(t * 30)))
};

// ---------- Gestalten der Arten ----------
// h: Höhe des blühenden Stängels in m. st: [Stängel von, bis, Neigung 0 aufrecht … 1 liegend].
// ros: Grundblätter [Anzahl, Form, Länge, Breite, Anstieg]. sb: Stängelblätter [Anzahl je Stängel, Stellung, Form, Länge, Breite].
// ast: Seitenäste oben [Anzahl, ab welcher Höhe 0–1, Wuchs: 'flach' Schirmrispe, 'locker' Rispe, 'gabel' Gabelung].
// bl: Blütenstand [Art, Farbe, zweite Farbe, Größe, Zusatz, Spielart]. frucht: Samenstand. win: was im Winter bleibt.
const ART = {
  gras: { h: [0.5, 1.0], gras: 1 },
  rotklee: { h: [0.15, 0.35], st: [3, 6, 0.55], ros: [3, 'klee', 0.07, 0.017, 0.5], sb: [3, 'wechsel', 'klee', 0.04, 0.016], bl: ['kopf', '#c4507a', '#e8a0b8', 0.012, 1.1], frucht: 'braun', win: 'rosette' },
  weissklee: { h: [0.08, 0.18], st: [2, 4, 0.12], ros: [9, 'kleerund', 0.09, 0.012, 1.0], bl: ['kopf', '#f4f0e8', '#d8d0b0', 0.01, 0.9], frucht: 'braun', win: 'rosette' },
  hornklee: { h: [0.1, 0.25], st: [3, 6, 0.75], sb: [5, 'wechsel', 'klee', 0.008, 0.011], bl: ['erbse', '#f0c020', '#d86a1a', 0.008, 5], frucht: 'schote' },
  vogelwicke: { h: [0.4, 0.85], st: [2, 3, 0.45], sb: [5, 'wechsel', 'fein', 0.08, 0.04, 1], ast: [2, 0.55, 'locker'], bl: ['traube', '#7a5ad0', '#5a3ab0', 0.006, 14, 'einseitig'], frucht: 'schote' },
  luzerne: { h: [0.3, 0.7], st: [3, 5, 0.3], sb: [7, 'wechsel', 'klee', 0.012, 0.016], ast: [3, 0.6, 'locker'], bl: ['traube', '#8a70d8', '#6a50b8', 0.006, 6, 'dicht'], frucht: 'braun' },
  margerite: { h: [0.3, 0.65], st: [1, 3, 0.15], ros: [6, 'spatel', 0.08, 0.025, 0.4], sb: [6, 'wechsel', 'gesaegt', 0.04, 0.01], bl: ['korb', '#f7f3e3', '#e8c020', 0.025, 18], frucht: 'braun', win: 'rosette' },
  kamille: { h: [0.15, 0.4], st: [1, 2, 0.25], sb: [5, 'wechsel', 'fein', 0.05, 0.03], ast: [6, 0.3, 'locker'], bl: ['korb', '#f6f2d8', '#e8c020', 0.009, 12, 'zurueck'], frucht: 'braun' },
  gaensebluemchen: { h: [0.05, 0.11], st: [1, 4, 0.2], ros: [9, 'spatel', 0.045, 0.02, 0.12], bl: ['korb', '#f6f2f0', '#e8c020', 0.009, 20, 'rosa'], win: 'rosette' },
  loewenzahn: { h: [0.12, 0.3], st: [1, 4, 0.25], ros: [10, 'zahn', 0.18, 0.04, 0.25], bl: ['korbvoll', '#f2c014', '#e8a010', 0.021], frucht: 'puste', win: 'rosette' },
  jakobskreuzkraut: { h: [0.45, 0.9], st: [1, 2, 0.08], ros: [6, 'fieder', 0.14, 0.05, 0.4], sb: [8, 'wechsel', 'fieder', 0.09, 0.04], ast: [14, 0.72, 'flach'], bl: ['korb', '#f0c020', '#e0a018', 0.011, 13], frucht: 'puste', win: 'stengel' },
  rainfarn: { h: [0.6, 1.2], st: [2, 3, 0.08], sb: [7, 'wechsel', 'fieder', 0.13, 0.06], ast: [20, 0.82, 'flach'], bl: ['knopf', '#e6c229', '#c8a018', 0.0045], frucht: 'braun', win: 'stengel', dunkel: 1 },
  schafgarbe: { h: [0.25, 0.55], st: [1, 2, 0.12], ros: [5, 'fein', 0.1, 0.025, 0.5], sb: [6, 'wechsel', 'fein', 0.06, 0.015], bl: ['schirm', '#f2eee4', '#e8e0d0', 0.04], frucht: 'braun', win: 'stengel' },
  moehre: { h: [0.4, 0.9], st: [1, 2, 0.08], ros: [4, 'fein', 0.14, 0.06, 0.5], sb: [4, 'wechsel', 'fein', 0.09, 0.05], ast: [2, 0.6, 'locker'], bl: ['dolde', '#ece7d4', '#4a1a2a', 0.045], frucht: 'nest', win: 'stengel' },
  // Ufer und Wasser (K4): Röhricht, Uferstauden und Schwimmpflanzen haben eigene Gestalten (wf), die übrigen kommen aus den Bausteinen
  schilf: { h: [2.0, 3.2], wf: 'schilf', win: 'stengel' },
  rohrkolben: { h: [1.4, 2.1], wf: 'rohrkolben', win: 'stengel' },
  schwertlilie: { h: [0.6, 1.0], wf: 'schwertlilie' },
  seerose: { h: [0.05, 0.1], wf: 'seerose', schwimm: 1 },
  laichkraut: { h: [0.05, 0.1], wf: 'laichkraut', schwimm: 1 },
  wasserlinse: { h: [0.01, 0.02], wf: 'wasserlinse', schwimm: 1 },
  hornblatt: { h: [0.05, 0.1], wf: 'hornblatt', schwimm: 1 },
  wasserminze: { h: [0.3, 0.7], st: [2, 4, 0.15], sb: [6, 'gegen', 'oval', 0.05, 0.026], ast: [2, 0.8, 'locker'], bl: ['kopf', '#b493c6', '#9a78b0', 0.02, 1.2], frucht: 'braun', win: 'stengel', dunkel: 1 },
  froschloeffel: { h: [0.4, 0.8], st: [1, 1, 0.05], ros: [6, 'oval', 0.13, 0.065, 1.15], ast: [9, 0.45, 'gabel'], bl: ['schale', '#f1e4ee', '#e0b8d0', 0.007, 3], frucht: 'braun', win: 'stengel' },
  bachbunge: { h: [0.2, 0.45], st: [3, 5, 0.6], sb: [6, 'gegen', 'oval', 0.035, 0.02], ast: [4, 0.4, 'locker'], bl: ['traube', '#3d6fd0', '#2a50b0', 0.004, 8], frucht: 'braun', glanz: 1 },
  brunnenkresse: { h: [0.2, 0.5], st: [3, 6, 0.6], sb: [5, 'wechsel', 'fieder', 0.07, 0.04], ast: [3, 0.6, 'locker'], bl: ['traube', '#f4f4ee', '#e8e8e0', 0.005, 8, 'dicht'], frucht: 'schote', glanz: 1 },
  maedesuess: { h: [0.8, 1.4], st: [1, 3, 0.05], sb: [6, 'wechsel', 'fieder', 0.16, 0.08], ast: [4, 0.85, 'flach'], bl: ['rispe', '#efe6c0', '#e8dca8', 0.05, 1], frucht: 'braun', win: 'stengel', dunkel: 1 },
  baerlauch: { h: [0.2, 0.35], st: [1, 1, 0], ros: [2, 'oval', 0.2, 0.045, 0.95], bl: ['sternkugel', '#f0f2ea', '#e8eae0', 0.03], frucht: 'weg' },
  brennnessel: { h: [0.6, 1.3], st: [2, 4, 0.04], sb: [9, 'gegen', 'herz', 0.1, 0.06], bl: ['kaetzchen', '#7a8a4a', '#6a7a3a', 0.04], win: 'stengel', dunkel: 1 },
  klatschmohn: { h: [0.3, 0.7], st: [1, 3, 0.2], ros: [4, 'fieder', 0.12, 0.04, 0.4], sb: [2, 'wechsel', 'fieder', 0.07, 0.03], ast: [1, 0.5, 'locker'], bl: ['schale', '#d8342a', '#1a1a1a', 0.034, 4], frucht: 'kapsel', nickKnospe: 1 },
  kornblume: { h: [0.3, 0.7], st: [1, 1, 0.1], sb: [6, 'wechsel', 'linear', 0.07, 0.006], ast: [4, 0.45, 'locker'], bl: ['korbfransen', '#3d6fe0', '#2a4ab0', 0.014, 8], frucht: 'braun' },
  kornrade: { h: [0.5, 0.9], st: [1, 2, 0.08], sb: [6, 'gegen', 'linear', 0.08, 0.007], ast: [3, 0.55, 'gabel'], bl: ['schale', '#b0408a', '#f0e0e8', 0.022, 5, 'kelch'], frucht: 'braun' },
  rittersporn: { h: [0.2, 0.45], st: [1, 1, 0.1], sb: [6, 'wechsel', 'fein', 0.04, 0.025], ast: [5, 0.35, 'locker'], bl: ['traube', '#4a2fc0', '#3a20a0', 0.0045, 4, 'sporn'], frucht: 'braun' },
  johanniskraut: { h: [0.3, 0.7], st: [1, 2, 0.06], sb: [8, 'gegen', 'oval', 0.025, 0.011], ast: [9, 0.68, 'flach'], bl: ['schale', '#f2cf2e', '#e8a818', 0.012, 5, 'stern'], frucht: 'braun', win: 'stengel' },
  sumpfdotterblume: { h: [0.15, 0.35], st: [3, 6, 0.5], ros: [6, 'niere', 0.09, 0.08, 0.35], sb: [2, 'wechsel', 'niere', 0.04, 0.04], ast: [2, 0.7, 'gabel'], bl: ['schale', '#f5c518', '#e8a810', 0.019, 5, 'rund'], frucht: 'braun', glanz: 1 },
  blutweiderich: { h: [0.6, 1.2], st: [2, 3, 0.06], sb: [9, 'gegen', 'lanzett', 0.07, 0.016], ast: [1, 0.6, 'locker'], bl: ['aehre', '#c0347e', '#a02868', 0.013, 0.22], frucht: 'braun', win: 'stengel' },
  buschwindroeschen: { h: [0.1, 0.2], st: [1, 1, 0.05], sb: [1, 'quirl', 'hand', 0.03, 0.04], bl: ['schale', '#f4f4ee', '#e8d040', 0.014, 6, 'nickt'], frucht: 'weg' },
  natternkopf: { h: [0.35, 0.8], st: [1, 3, 0.1], ros: [7, 'lanzett', 0.12, 0.02, 0.3], sb: [10, 'wechsel', 'lanzett', 0.05, 0.009], bl: ['wickel', '#4f6fd0', '#c060a0', 0.009, 0.45], frucht: 'braun', win: 'stengel' },
  wiesensalbei: { h: [0.3, 0.55], st: [2, 4, 0.12], ros: [7, 'runzel', 0.12, 0.05, 0.3], sb: [1, 'gegen', 'lanzett', 0.04, 0.015], ast: [1, 0.7, 'locker'], bl: ['quirlaehre', '#5560c8', '#3a40a0', 0.012, 0.3], frucht: 'braun', win: 'rosette' },
  wiesenknopf: { h: [0.2, 0.45], st: [2, 4, 0.2], ros: [6, 'fiederrund', 0.1, 0.035, 0.3], sb: [2, 'wechsel', 'fiederrund', 0.05, 0.02], ast: [2, 0.6, 'locker'], bl: ['kopf', '#6a8a4a', '#b03a4a', 0.008, 1.1, 'narben'], frucht: 'braun', win: 'rosette' },
  wiesenknopf_gross: { h: [0.4, 0.9], st: [1, 2, 0.08], ros: [5, 'fiederrund', 0.18, 0.05, 0.4], sb: [3, 'wechsel', 'fiederrund', 0.07, 0.03], ast: [4, 0.6, 'locker'], bl: ['kopf', '#7a1f2b', '#5a1a20', 0.008, 1.7], frucht: 'braun', win: 'stengel' },
  sauerampfer: { h: [0.15, 0.35], st: [2, 4, 0.15], ros: [6, 'spiess', 0.05, 0.015, 0.4], sb: [2, 'wechsel', 'linear', 0.03, 0.004], ast: [3, 0.55, 'locker'], bl: ['rispe', '#b04030', '#8a3020', 0.02, 3, 'locker'], frucht: 'braun' },
  heidekraut: { h: [0.2, 0.4], zwerg: 1, bl: ['glockenreihe', '#c060a8', '#a04888', 0.004] },
  schoellkraut: { h: [0.3, 0.6], st: [2, 4, 0.2], sb: [4, 'wechsel', 'eiche', 0.12, 0.06], ast: [4, 0.7, 'locker'], bl: ['schale', '#f2c418', '#e8b010', 0.01, 4], frucht: 'schote', blaugruen: 1 },
  walderdbeere: { h: [0.06, 0.15], st: [1, 3, 0.3], ros: [5, 'kleezahn', 0.08, 0.035, 0.7], ast: [3, 0.75, 'gabel'], bl: ['schale', '#f4f2ea', '#e8d040', 0.008, 5], frucht: 'beere', win: 'rosette' },
  schachtelhalm: { h: [0.15, 0.35], schachtel: 1 },
  breitwegerich: { h: [0.1, 0.25], st: [2, 6, 0.3], ros: [7, 'oval', 0.1, 0.06, 0.12], bl: ['wegaehre', '#6a7a3a', '#a8a070', 0.06], frucht: 'braun', win: 'rosette' },
  spitzwegerich: { h: [0.2, 0.4], st: [3, 6, 0.2], ros: [8, 'lanzett', 0.16, 0.022, 0.6], bl: ['wegkopf', '#5a4a30', '#efe8d0', 0.009], frucht: 'braun', win: 'rosette' },
  hahnenfuss: { h: [0.35, 0.7], st: [1, 3, 0.1], ros: [5, 'hand', 0.07, 0.06, 0.6], sb: [2, 'wechsel', 'hand', 0.03, 0.03], ast: [5, 0.5, 'gabel'], bl: ['schale', '#f6d812', '#e8b808', 0.012, 5, 'rund'], frucht: 'braun', win: 'rosette', glanz: 1 },
  herbstzeitlose: { h: [0.1, 0.2], krokus: 1, ros: [3, 'lanzett', 0.22, 0.045, 1.2], bl: ['krokus', '#c8a0d8', '#e8d8f0', 0.025] },
  milchstern: { h: [0.1, 0.2], st: [1, 1, 0], ros: [6, 'linear', 0.18, 0.006, 0.3], ast: [7, 0.7, 'flach'], bl: ['schale', '#f8f8f0', '#c8d8a0', 0.013, 6, 'stern'], frucht: 'weg' },
  fingerhut: { h: [0.8, 1.4], st: [1, 1, 0.03], ros: [8, 'lanzett', 0.25, 0.07, 0.35], sb: [8, 'wechsel', 'lanzett', 0.1, 0.03], bl: ['glocken', '#c0508a', '#f0d0e0', 0.02, 0.4], frucht: 'braun', win: 'rosette', graugruen: 1 },
  wiesenschaumkraut: { h: [0.2, 0.4], st: [1, 2, 0.1], ros: [5, 'fiederrund', 0.07, 0.03, 0.2], sb: [3, 'wechsel', 'fein', 0.04, 0.02], ast: [7, 0.85, 'flach'], bl: ['schale', '#e6d6ee', '#f2e8f4', 0.01, 4], frucht: 'weg' },
  kuckuckslichtnelke: { h: [0.3, 0.7], st: [1, 2, 0.08], ros: [4, 'spatel', 0.07, 0.012, 0.4], sb: [4, 'gegen', 'linear', 0.06, 0.006], ast: [6, 0.6, 'gabel'], bl: ['schale', '#e07aa0', '#f0a8c0', 0.016, 5, 'zerschlitzt'], frucht: 'braun' },
  arnika: { h: [0.2, 0.5], st: [1, 1, 0.05], ros: [4, 'oval', 0.1, 0.035, 0.3], sb: [2, 'gegen', 'lanzett', 0.05, 0.015], bl: ['korb', '#f2a81a', '#e08a10', 0.03, 14], frucht: 'braun' },
  teufelsabbiss: { h: [0.3, 0.7], st: [1, 2, 0.06], ros: [5, 'oval', 0.1, 0.03, 0.2], sb: [2, 'gegen', 'lanzett', 0.05, 0.01], ast: [3, 0.65, 'gabel'], bl: ['kopf', '#6a5acd', '#8a7ae0', 0.011, 0.85], frucht: 'braun' },
  kohldistel: { h: [0.6, 1.2], st: [1, 2, 0.05], sb: [6, 'wechsel', 'gesaegt', 0.16, 0.07], ast: [3, 0.93, 'flach'], bl: ['distel', '#e6e2a8', '#c8d490', 0.02], frucht: 'braun', win: 'stengel' },
  wiesenknoeterich: { h: [0.3, 0.8], st: [1, 3, 0.05], ros: [4, 'lanzett', 0.16, 0.045, 0.5], sb: [2, 'wechsel', 'lanzett', 0.05, 0.012], bl: ['walze', '#e8a0b8', '#d888a8', 0.012], frucht: 'braun' }
};
// Kulturpflanzen der Pflanzung (Garten). Schlüssel mit g_ davor, damit sie sich nicht mit Wildpflanzen gleichen Namens mischen.
Object.assign(ART, {
  g_kartoffel: { h: [0.4, 0.6], st: [2, 4, 0.35], sb: [4, 'wechsel', 'fieder', 0.15, 0.07], ast: [3, 0.85, 'flach'], bl: ['schale', '#f2eef8', '#e8c818', 0.012, 5, 'stern'], frucht: 'weg', dunkel: 1 },
  g_bohne: { h: [2.0, 2.3], stange: 1 },
  g_erbse: { h: [0.6, 0.9], st: [2, 3, 0.25], sb: [4, 'wechsel', 'fiederrund', 0.08, 0.035, 1], ast: [2, 0.6, 'locker'], bl: ['erbse', '#f6f6f2', '#e0e8f0', 0.009, 2], frucht: 'erbsschote' },
  g_kohl: { h: [0.3, 0.4], kohl: 1 },
  g_karotte: { h: [0.3, 0.4], ros: [4, 'fein', 0.22, 0.07, 1.1], ruebe: 1, win: null },
  g_mangold: { h: [0.3, 0.45], ros: [7, 'mangold', 0.3, 0.1, 0.95] },
  g_kuerbis: { h: [0.4, 0.5], kuerbis: 1 },
  g_lein: { h: [0.5, 0.7], st: [1, 2, 0.05], sb: [6, 'wechsel', 'linear', 0.022, 0.003], ast: [4, 0.8, 'locker'], bl: ['schale', '#7aa8ea', '#e8e0a0', 0.009, 5, 'rund'], frucht: 'braun' },
  g_leindotter: { h: [0.5, 0.8], st: [1, 2, 0.05], sb: [6, 'wechsel', 'lanzett', 0.05, 0.012], ast: [5, 0.55, 'locker'], bl: ['traube', '#e8e070', '#d8c850', 0.0035, 8], frucht: 'braun' },
  g_mohn: { h: [0.8, 1.2], st: [1, 2, 0.05], sb: [5, 'wechsel', 'eiche', 0.12, 0.05], bl: ['schale', '#dcc8e8', '#6a2a5a', 0.045, 4], frucht: 'kapselgross', blaugruen: 1 },
  g_roggen: { h: [1.3, 1.7], korn: 'roggen' },
  g_dinkel: { h: [1.0, 1.4], korn: 'dinkel' },
  g_hafer: { h: [0.8, 1.1], korn: 'hafer' },
  g_hirse: { h: [0.7, 1.0], korn: 'hirse' },
  g_hanf: { h: [1.5, 2.2], st: [1, 1, 0.02], sb: [7, 'gegen', 'hanf', 0.14, 0.02], bl: ['rispe', '#8a9a5a', '#7a8a4a', 0.07, 3], frucht: 'braun', win: 'stengel', dunkel: 1 },
  g_sonnenblume: { h: [1.5, 2.1], st: [1, 1, 0.03], sb: [10, 'wechsel', 'herz', 0.2, 0.15], bl: ['korb', '#f2c014', '#4a3018', 0.1, 24, 'sonne'], frucht: 'sonne', win: 'stengel' },
  g_erdbeere: { h: [0.12, 0.2], st: [2, 3, 0.5], ros: [8, 'kleezahn', 0.13, 0.06, 0.75], ast: [3, 0.75, 'gabel'], bl: ['schale', '#f6f4ee', '#e8d040', 0.012, 5, 'rund'], frucht: 'erdbeere', win: 'rosette' },
  g_rhabarber: { h: [0.5, 0.7], rhabarber: 1 },
  g_topinambur: { h: [1.5, 2.3], st: [2, 4, 0.05], sb: [6, 'gegen', 'lanzett', 0.14, 0.05], ast: [4, 0.8, 'locker'], bl: ['korb', '#f2c818', '#d8a818', 0.035, 12], frucht: 'braun', win: 'stengel' },
  g_kapuzinerkresse: { h: [0.2, 0.3], st: [4, 7, 0.9], sb: [6, 'wechsel', 'schild', 0.08, 0.035], bl: ['schale', '#f07018', '#e8a020', 0.022, 5, 'rund'], frucht: 'weg' },
  g_fenchel: { h: [1.0, 1.8], st: [1, 2, 0.04], sb: [4, 'wechsel', 'fein', 0.18, 0.08], ast: [4, 0.7, 'locker'], bl: ['dolde', '#e2cc30', '#b8a020', 0.07], frucht: 'braun', win: 'stengel' },
  g_dill: { h: [0.6, 1.1], st: [1, 2, 0.05], sb: [4, 'wechsel', 'fein', 0.12, 0.05], ast: [3, 0.6, 'locker'], bl: ['dolde', '#e2cc30', '#b8a020', 0.055], frucht: 'braun', win: 'stengel' },
  g_ringelblume: { h: [0.3, 0.5], st: [1, 2, 0.15], sb: [6, 'wechsel', 'spatel', 0.07, 0.02], ast: [3, 0.6, 'locker'], bl: ['korb', '#f08a18', '#c86010', 0.022, 12], frucht: 'braun' },
  g_beinwell: { h: [0.6, 1.0], st: [2, 3, 0.1], ros: [4, 'lanzett', 0.25, 0.08, 0.4], sb: [4, 'wechsel', 'lanzett', 0.15, 0.05], ast: [2, 0.7, 'locker'], bl: ['wickel', '#7a3a8a', '#b07ac0', 0.008, 0.2], frucht: 'braun', wenigAst: 1 }
});
// Wie eng die Kulturen stehen: [Reihenabstand, Abstand in der Reihe] in m
const GSTAND = { g_fenchel: [0.5, 0.5], g_dill: [0.3, 0.3], g_roggen: [0.24, 0.24], g_dinkel: [0.24, 0.24], g_hafer: [0.24, 0.24], g_hirse: [0.24, 0.24], g_kartoffel: [0.6, 0.45], g_bohne: [9, 0.6], g_erbse: [0.4, 0.3], g_kohl: [0.5, 0.5], g_karotte: [0.25, 0.18], g_mangold: [0.25, 0.35], g_kuerbis: [9, 1.4], g_lein: [0.25, 0.22], g_leindotter: [0.25, 0.25], g_mohn: [0.3, 0.3], g_hanf: [0.4, 0.4], g_sonnenblume: [0.5, 0.5], g_erdbeere: [0.4, 0.35], g_rhabarber: [9, 1.0], g_topinambur: [0.5, 0.5], g_kapuzinerkresse: [0.5, 0.5], g_ringelblume: [0.3, 0.3], g_beinwell: [0.6, 0.6], weissklee: [0.25, 0.25] };
FORM.spiess = t => (t < 0.25 ? 0.5 - t : Math.pow(1 - (t - 0.25) / 0.75, 1.2) * 0.4);
FORM.niere = t => Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.15)), 0.6) * 0.62;
FORM.runzel = t => Math.sin(Math.PI * t) * 0.5 * (1 + 0.1 * Math.sign(Math.sin(t * 26)));
FORM.eiche = t => Math.sin(Math.PI * t) * 0.5 * (0.5 + 0.5 * Math.abs(Math.sin(t * Math.PI * 3.5)));

// ---------- Eine Pflanze bauen ----------
const GRUEN = C('#4f7a34'), GRUEN_HELL = C('#7aa448'), GRUEN_DUNKEL = C('#34552a'), BRAUN = C('#7a5c3c'), STROH = C('#b8a070');
function rahmen(n) { // Bezugssystem eines Blütenkopfs: Achse n, Richtungen ringsum
  const u = norm(cross(n, Math.abs(n[1]) < 0.95 ? OBEN : [1, 0, 0])), w = cross(n, u);
  return {
    n,
    D: (a, e) => { const ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e); return [(u[0] * ca + w[0] * sa) * ce + n[0] * se, (u[1] * ca + w[1] * sa) * ce + n[1] * se, (u[2] * ca + w[2] * sa) * ce + n[2] * se]; },
    S: a => { const ca = Math.cos(a), sa = Math.sin(a); return [-u[0] * sa + w[0] * ca, -u[1] * sa + w[1] * ca, -u[2] * sa + w[2] * ca]; }
  };
}
let STIELFARBE = null; // für Mangold: farbige Blattstiele je Spielart
function blattZeichnen(b, m, d, s, form, L, B, col, q, haengt = 0.3) {
  if (form === 'schild') { const e = add(m, mul(norm(add(d, [0, 0.6, 0])), L)); b.roehre([m, e], 0.0012, 0.001, C('#7a9a4a'), 3); b.scheibe(e, B, col, q < 1 ? 6 : 9, 0.004); return; }
  if (form === 'hanf') { const yaw = Math.atan2(d[0], d[2]), e = add(m, mul(d, L * 0.3)); b.roehre([m, e], 0.0015, 0.001, col, 3); for (let k = 0; k < (q < 1 ? 5 : 7); k++) { const a = yaw + (k - 3) * 0.5, dd = dirA(a, 0.1 - Math.abs(k - 3) * 0.12); b.blatt(e, dd, [Math.cos(a), 0, -Math.sin(a)], L * (1 - Math.abs(k - 3) * 0.2), L * 0.18, 'gesaegt', col, 0.15, q < 1 ? 2 : 4); } return; }
  if (form === 'mangold') { const e = add(m, mul(d, L * 0.4)); b.roehre([m, e], 0.005, 0.0035, STIELFARBE || C('#e8e0c8'), 3); b.blatt(e, norm(add(d, [0, -0.15, 0])), s, L * 0.7, B, 'runzel', C('#2f6a2a'), 0.2, q < 1 ? 3 : 5); return; }
  if (form === 'klee' || form === 'kleerund' || form === 'kleezahn') kleeblatt(b, m, d, L, B, col, form, q);
  else if (form === 'hand') handblatt(b, add(m, mul(d, L * 0.6)), Math.atan2(d[0], d[2]), B, col, q);
  else if (form === 'fieder' || form === 'fein' || form === 'fiederrund') b.fieder(m, d, s, L, B, q < 1 ? 2 : form === 'fein' ? 4 : 3, form, col, haengt * 0.8);
  else b.blatt(m, d, s, L, B, form, col, haengt, q < 1 ? (L > 0.1 ? 4 : 2) : (L > 0.1 ? 6 : L > 0.05 ? 4 : L > 0.03 ? 3 : 2));
}
function kleeblatt(b, m, d, l, br, col, form, q) {
  const spitze = add(m, mul(d, l)), breit = form === 'kleerund' ? 0.85 : form === 'kleezahn' ? 0.6 : 0.5, f = form === 'kleezahn' ? 'gesaegt' : form === 'kleerund' ? 'rund' : 'oval';
  b.roehre([m, spitze], 0.0012, 0.0008, col, 3);
  for (let k = 0; k < 3; k++) { const yaw = Math.atan2(d[0], d[2]) + (k - 1) * 1.7, dd = dirA(yaw, 0.12); b.blatt(spitze, dd, [Math.cos(yaw), 0, -Math.sin(yaw)], br, br * breit, f, col, 0.04, q < 1 ? 2 : 3); }
}
function handblatt(b, m, yaw, br, col, q) { const n = q < 1 ? 3 : 5; for (let k = 0; k < n; k++) { const a = yaw + (k - (n - 1) / 2) * (2.6 / n), d = dirA(a, 0.08); b.blatt(m, d, [Math.cos(a), 0, -Math.sin(a)], br, br * 0.42, 'eiche', col, 0.05, q < 1 ? 2 : 3); } }

function baue(id, stadium, v, q = 1) {
  const A = ART[id] || ART.gras, b = new Bau(), r = rng(hash(id.length * 31 + id.charCodeAt(0) * 7 + id.charCodeAt(id.length - 1), v * 7 + 1, stadium.length * 3 + (q < 1 ? 1 : 0)));
  b.zufall = r; b.unruhe = 1;
  const trocken = stadium === 'gerippe', herbst = stadium === 'samen', winter = stadium === 'winter';
  const grund = A.dunkel ? GRUEN_DUNKEL : A.glanz ? C('#3f8030') : A.blaugruen ? C('#5f8a6c') : A.graugruen ? C('#6a8a58') : GRUEN;
  const blattF = trocken ? STROH : winter ? C('#4a6630') : herbst ? grund.clone().lerp(C('#8a8a40'), 0.4) : grund;
  const stielF = trocken ? BRAUN : herbst ? C('#7a7a42') : A.dunkel ? C('#3e5e2c') : C('#6a9a44');
  const H = lerp(A.h[0], A.h[1], 0.3 + r() * 0.7) * (stadium === 'jung' ? 0.4 : stadium === 'knospe' ? 0.8 : 1);
  if (A.gras) return gras(b, stadium, v, H, r, q);
  if (A.korn) return korn(b, A.korn, stadium, H, r, q);
  if (A.stange) return stangenbohne(b, stadium, H, r, q);
  if (A.kohl) return kohl(b, stadium, r, q);
  if (A.kuerbis) return kuerbis(b, stadium, r, q);
  if (A.rhabarber) return rhabarber(b, stadium, r, q);
  if (A.wf) return WF[A.wf](b, stadium, H, r, q);
  STIELFARBE = id === 'g_mangold' ? C(['#c8283a', '#e8b820', '#e8e0c8'][v % 3]) : null;
  if (A.ruebe && stadium !== 'jung') b.ball([0, 0.004, 0], 0.011, C('#e8782a'), 0.7, 2, 6); // die Schulter der Möhre schaut heraus
  if (A.schachtel) return schachtel(b, stadium, H, r, q);
  if (A.zwerg) return heide(b, A, stadium, H, r, q);
  // Grundblätter
  const mitRosette = A.ros && !(q < 1 && A.st && !['rosette', 'winter', 'jung'].includes(stadium)) && stadium !== 'gerippe' && !(winter && A.win !== 'rosette') && !(A.krokus && stadium === 'bluete');
  if (mitRosette) {
    const [n0, form, L, Br, anst] = A.ros, n = Math.max(2, Math.round(n0 * (q < 1 ? 0.6 : 1) * (0.8 + r() * 0.4))), gr = winter ? 0.7 : stadium === 'jung' && !A.krokus ? 0.75 : 1;
    for (let k = 0; k < n; k++) {
      const yaw = k / n * 6.283 + r() * 0.5, neig = anst * (0.7 + r() * 0.6), l = L * gr * (0.7 + r() * 0.5), d = dirA(yaw, neig), s = [Math.cos(yaw), 0, -Math.sin(yaw)];
      blattZeichnen(b, [0, 0.006, 0], d, s, form, l, Br * gr, blattF, q, form === 'lanzett' && anst > 0.9 ? 0.15 : form === 'zahn' || form === 'oval' || form === 'spatel' ? 0.08 : 0.3);
    }
  }
  if (A.krokus) { if (stadium === 'bluete') krokus(b, A, H, r, q); return b.geometrie(); }
  if (stadium === 'rosette' || winter) return b.geometrie();
  if (!A.st) return b.geometrie();
  // Stängel
  const nSt = Math.max(1, q < 1 ? Math.min(2, Math.round(lerp(A.st[0], A.st[1], r()) * 0.6)) : Math.round(lerp(A.st[0], A.st[1], r())));
  for (let si = 0; si < nSt; si++) {
    const yaw0 = si / nSt * 6.283 + r() * 1.2, Hs = H * (si === 0 ? 1 : 0.72 + r() * 0.28), le = A.st[2] * (0.6 + r() * 0.6) + 0.05 * r();
    const kr = (r() - 0.5) * 0.6, seg = q < 1 ? 3 : 5;
    const P = t => { const rr = le * Hs * 0.75 * (1 - (1 - t) * (1 - t)), a = yaw0 + kr * t; return [Math.sin(a) * rr, Hs * Math.pow(t, 1 + le * 0.9), Math.cos(a) * rr]; };
    const pts = []; for (let k = 0; k <= seg; k++) pts.push(P(k / seg));
    const stR = Math.max(0.0013, Hs * 0.0032);
    b.roehre(pts, stR, stR * 0.55, stielF, si === 0 && q === 1 ? 4 : 3);
    // Stängelblätter
    if (A.sb && !trocken) {
      const [n0, stellung, form, L, Br, ranke] = A.sb, n = Math.max(1, Math.round(n0 * (q < 1 ? 0.4 : 1)));
      for (let k = 0; k < n; k++) {
        const t = stellung === 'quirl' ? 0.62 : 0.1 + 0.72 * (k + 0.5) / n, m = P(t), paar = stellung === 'gegen' ? 2 : stellung === 'quirl' ? 3 : 1;
        for (let qq = 0; qq < paar; qq++) {
          const yaw = (stellung === 'wechsel' ? yaw0 + k * 2.4 : yaw0 + k * 1.571) + qq * 6.283 / paar, neig = (stellung === 'quirl' ? 0.1 : 0.35) + r() * 0.3, l = L * (1.15 - t * 0.6), d = dirA(yaw, neig), s = [Math.cos(yaw), 0, -Math.sin(yaw)];
          blattZeichnen(b, m, d, s, form, l, Br * (1.1 - t * 0.4), blattF, q, 0.35);
          if (ranke && q === 1) { const e = add(m, mul(d, l)); b.roehre([e, add(e, [d[0] * 0.03, 0.02, d[2] * 0.03]), add(e, [d[0] * 0.035 + 0.008, 0.035, d[2] * 0.035])], 0.0006, 0.0004, stielF, 3); }
        }
      }
    }
    if (!A.bl || stadium === 'jung') continue;
    // Seitenäste mit Blüten, dann der Gipfel
    const koepfe = [];
    const spitze = P(1), tang = norm(add(P(1), mul(P(0.85), -1)));
    if (A.ast) {
      const [n0, t0, wuchs] = A.ast, nA = Math.max(1, Math.round(n0 * (0.75 + r() * 0.5) * (q < 1 ? 0.4 : 1))), spread = 0.05 + Hs * 0.13;
      for (let k = 0; k < nA; k++) {
        const tb = t0 + (0.97 - t0) * Math.pow(k / nA, 0.85), s0 = P(tb), yaw = yaw0 + k * 2.4 + r() * 0.5;
        let e;
        if (wuchs === 'flach') { const reach = spread * (0.35 + 0.65 * (1 - (tb - t0) / (1 - t0))) * (0.7 + r() * 0.5); e = [s0[0] + Math.sin(yaw) * reach, spitze[1] - r() * 0.02 * Hs, s0[2] + Math.cos(yaw) * reach]; }
        else { const len = (1 - tb) * Hs * (wuchs === 'gabel' ? 0.75 : 0.6) + 0.02, el = wuchs === 'gabel' ? 0.75 + r() * 0.3 : 0.95 + r() * 0.3; e = add(s0, mul(dirA(yaw, el), len)); }
        const mid = add(mul(add(s0, e), 0.5), [0, Math.abs(e[1] - s0[1]) * 0.15 + 0.004, 0]);
        b.roehre(wuchs === 'flach' ? [s0, e] : [s0, mid, e], stR * 0.6, stR * 0.4, stielF, 3);
        if (q === 1 && A.sb && !trocken && wuchs !== 'flach') { const d = dirA(yaw + 0.4, 0.5); b.blatt(s0, d, [Math.cos(yaw + 0.4), 0, -Math.sin(yaw + 0.4)], A.sb[3] * 0.35, A.sb[4] * 0.5, A.sb[2] === 'fein' || A.sb[2] === 'fieder' ? 'lanzett' : A.sb[2] === 'herz' ? 'oval' : A.sb[2].startsWith('klee') ? 'oval' : A.sb[2] === 'hand' ? 'lanzett' : A.sb[2], blattF, 0.1, 3); }
        koepfe.push([e, norm(add(e, mul(mid, -1)))]);
      }
    }
    koepfe.push([spitze, tang]);
    for (const [m, achse] of koepfe) kopf(b, A, stadium, m, achse, Hs, stielF, r, q);
  }
  return b.geometrie();
}

// Blütenstand, Knospe oder Samenstand an einer Stelle. Ähren und Trauben sitzen am Ende des Stiels und reichen nach unten.
function kopf(b, A, stadium, m, achse, Hs, stielF, r, q) {
  const [typ, f1, f2, g0, x1, x2] = A.bl, c1 = C(f1), c2 = C(f2), g = g0 * 1.15;
  const trockenF = stadium === 'samen' ? C('#7a6a44') : BRAUN;
  const aehrig = ['aehre', 'quirlaehre', 'glocken', 'walze', 'wegaehre', 'traube', 'wickel', 'kaetzchen'].includes(typ);
  // Köpfe neigen sich zur Seite, so wie echte Blüten dem Licht folgen
  let n = achse;
  if (!aehrig && !['dolde', 'schirm', 'rispe', 'sternkugel'].includes(typ)) { const t = x2 === 'nickt' || (stadium === 'knospe' && A.nickKnospe) ? 1.9 : x2 === 'sonne' ? (stadium === 'samen' || stadium === 'gerippe' ? 3 : 1.4) : 0.25 + r() * 0.7, a = r() * 6.283; n = norm(add(achse, [Math.cos(a) * t, 0, Math.sin(a) * t])); }
  const R = rahmen(n), L = typ === 'aehre' || typ === 'quirlaehre' || typ === 'wickel' || typ === 'glocken' ? Hs * (x1 || 0.25) : typ === 'wegaehre' ? g : typ === 'traube' ? (x2 === 'dicht' ? 0.02 : x2 === 'sporn' ? 0.06 : 0.05) : 0;
  if (stadium === 'knospe') {
    if (aehrig) { for (let k = 0; k < 5; k++) b.ball(add(m, mul(achse, -L * k / 6)), 0.003, c1.clone().lerp(GRUEN, 0.55), 1.4, 2, 4); return; }
    if (A.nickKnospe) { const h = add(m, mul(n, 0.012)); b.roehre([m, h], 0.0012, 0.001, stielF, 3); b.ball(h, 0.009, C('#5a7a3a'), 1.3); return; }
    b.ball(m, Math.max(0.004, g * 0.35), c1.clone().lerp(GRUEN, 0.6), 1.2, 2, 5); return;
  }
  if (stadium === 'samen' || stadium === 'gerippe') {
    const fr = A.frucht || 'braun';
    if (fr === 'weg') return;
    if (fr === 'puste' && stadium === 'samen') { if (typ === 'korbvoll') { b.ball(add(m, mul(n, g * 0.9)), g * 0.95, C('#eeeee6'), 1, 4, 8); } else b.ball(add(m, mul(n, g * 0.5)), g * 0.8, C('#ecebe2'), 0.9, 3, 6); return; }
    if (fr === 'kapsel') { b.roehre([add(m, [0, -0.004, 0]), add(m, [0, 0.016, 0])], 0.007, 0.006, stadium === 'samen' ? C('#7a8a4a') : BRAUN, 6); b.scheibe(add(m, [0, 0.016, 0]), 0.008, C('#3a3a2a'), 8, 0.002); return; }
    if (fr === 'nest') { const nn = q < 1 ? 6 : 10; for (let k = 0; k < nn; k++) { const a = k / nn * 6.283; b.roehre([m, add(m, [Math.cos(a) * g * 0.6, g * 0.5, Math.sin(a) * g * 0.6]), add(m, [Math.cos(a) * g * 0.45, g * 0.9, Math.sin(a) * g * 0.45])], 0.0011, 0.0008, trockenF, 3); } return; }
    if (fr === 'erbsschote') { for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(), p0 = add(m, [Math.cos(a) * 0.01, -0.01, Math.sin(a) * 0.01]); b.roehre([p0, add(p0, [Math.cos(a) * 0.02, -0.055, Math.sin(a) * 0.02])], 0.005, 0.004, stadium === 'samen' ? C('#8aa850') : BRAUN, 4); } return; }
    if (fr === 'kapselgross') { b.roehre([add(m, [0, -0.01, 0]), add(m, [0, 0.035, 0])], 0.018, 0.016, stadium === 'samen' ? C('#8a9a6a') : C('#9a8a6a'), 8); b.scheibe(add(m, [0, 0.035, 0]), 0.02, C('#5a5a4a'), 10, 0.004); return; }
    if (fr === 'erdbeere') { if (stadium !== 'samen' || r() < 0.45) return; const h = [m[0] * 1.3, Math.max(0.015, m[1] * 0.35), m[2] * 1.3]; b.roehre([m, add(mul(add(m, h), 0.5), [0, 0.02, 0]), h], 0.0009, 0.0008, stielF, 3); b.ball(h, 0.009, r() < 0.3 ? C('#e8b0a0') : C('#d42a20'), 1.25, 3, 6); return; }
    if (fr === 'sonne') { b.ball(m, g * 0.55, C('#4a3a22'), 0.35, 3, 8); b.ball(add(m, mul(n, -g * 0.12)), g * 0.5, C('#5a7a3a'), 0.3, 2, 8); return; }
    if (fr === 'beere') { const h = add(m, [0.006, -0.01, 0]); b.roehre([m, h], 0.0008, 0.0008, stielF, 3); b.ball(h, 0.006, C('#d4201a'), 1.15, 3, 6); return; }
    if (fr === 'schote') { for (let k = 0; k < 4; k++) { const a = k * 1.57 + r(); b.roehre([m, add(m, [Math.cos(a) * 0.02, -0.005, Math.sin(a) * 0.02])], 0.0015, 0.0012, stadium === 'samen' ? C('#5a5030') : BRAUN, 3); } return; }
    if (typ === 'schirm') { for (let k = 0; k < (q < 1 ? 6 : 12); k++) { const rr = g * 0.7 * Math.sqrt((k + 0.5) / 12), a = k * 2.4; b.ball(add(m, [Math.cos(a) * rr, 0.012 - rr * rr * 3, Math.sin(a) * rr]), 0.0035, trockenF, 0.8, 2, 4); } return; }
    if (typ === 'dolde') { b.scheibe(add(m, [0, 0.005, 0]), g * 0.45, trockenF, 7, 0.006); return; }
    if (aehrig) { for (let k = 0; k < 6; k++) b.ball(add(m, mul(achse, -L * k / 6)), 0.0035, trockenF, 1.3, 2, 4); return; }
    b.ball(m, Math.max(0.004, g * 0.45), trockenF, typ === 'kopf' ? (x1 || 1) : 0.8, 2, 5); return;
  }
  // in Blüte
  switch (typ) {
    case 'korb': {
      const klein = g < 0.014, nn = Math.round(Math.min(x1 || 16, klein ? 9 : 99) * (q < 1 ? 0.6 : 1)), zurueck = x2 === 'zurueck';
      if (x2 === 'sonne') { b.ball(m, g * 0.55, c2, 0.3, 3, 10); b.ball(add(m, mul(n, -g * 0.12)), g * 0.5, C('#5a7a3a'), 0.3, 2, 8); for (let k = 0; k < nn; k++) { const a = k / nn * 6.283; b.blatt(add(m, mul(R.D(a, 0), g * 0.45)), R.D(a, 0.15), R.S(a), g * 0.65, g * 0.2, 'lanzett', c1, 0, 2, n); } break; }
      b.ball(add(m, mul(n, g * 0.08)), g * 0.3, c2, zurueck ? 1.4 : 0.55, 2, klein ? 4 : 6);
      for (let k = 0; k < nn; k++) { const a = k / nn * 6.283 + r() * 0.1, col = x2 === 'rosa' && k % 2 === 0 ? C('#f2c8d6') : c1; b.blatt(m, R.D(a, zurueck ? -0.6 : 0.05), R.S(a), g, g * 0.25, 'oval', col, 0, 2, n); }
      if (!klein) b.ball(add(m, mul(n, -g * 0.15)), g * 0.32, C('#5a7a3a'), 0.5, 2, 5); // Hüllblätter
      break;
    }
    case 'korbvoll': {
      for (const [nn, e, l] of [[14, 0.12, 1], [10, 0.55, 0.72], [6, 1.0, 0.42]]) for (let k = 0; k < (q < 1 ? Math.ceil(nn * 0.6) : nn); k++) { const a = k / nn * 6.283 + e; b.blatt(m, R.D(a, e), R.S(a), g * l, g * 0.22, 'linear', k % 3 ? c1 : c2, 0, 2, n); }
      for (let k = 0; k < 6; k++) { const a = k * 1.05; b.blatt(add(m, mul(n, -g * 0.1)), R.D(a, -1.1), R.S(a), g * 0.5, g * 0.12, 'linear', C('#4a6a30'), 0, 2, n); }
      break;
    }
    case 'korbfransen': {
      b.ball(add(m, mul(n, -g * 0.35)), g * 0.4, C('#5a6a3a'), 1.2, 2, 5);
      const nn = Math.round((x1 || 8) * (q < 1 ? 0.7 : 1));
      for (let k = 0; k < nn; k++) { const a = k / nn * 6.283; b.blatt(m, R.D(a, 0.35), R.S(a), g, g * 0.45, 'spatel', c1, 0, 2, n); }
      b.ball(add(m, mul(n, g * 0.1)), g * 0.3, c2, 0.7, 2, 5);
      break;
    }
    case 'knopf': b.ball(m, g, c1, 0.55, 2, 5); break;
    case 'kopf': {
      const ry = x1 || 1;
      b.ball(add(m, mul(n, g * ry * 0.8)), g, c1, ry, 3, 6);
      if (x2 === 'narben') for (let k = 0; k < 5; k++) { const a = k * 1.25; b.ball(add(m, add(mul(n, g * 1.5), mul(R.D(a, 0), g * 0.6))), 0.0022, c2, 1, 1, 3); }
      break;
    }
    case 'schale': {
      const nn = x1 || 5, stern = x2 === 'stern', schlitz = x2 === 'zerschlitzt';
      for (let k = 0; k < nn; k++) { const a = k / nn * 6.283; b.blatt(m, R.D(a, stern ? 0.12 : nn === 4 ? 0.35 : 0.5), R.S(a), g, g * (stern ? 0.32 : nn === 4 ? 0.95 : x2 === 'rund' ? 0.85 : 0.62), schlitz ? 'zahn' : nn === 4 || x2 === 'rund' ? 'rund' : 'oval', c1, 0, q < 1 || g < 0.016 ? 2 : 3, n); }
      if (x2 === 'kelch') for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + 0.63; b.blatt(m, R.D(a, 0.25), R.S(a), g * 1.4, g * 0.12, 'linear', C('#5a7a3a'), 0, 2, n); }
      b.ball(add(m, mul(n, g * 0.12)), g * (A === ART.klatschmohn ? 0.28 : 0.2), c2, 0.7, 2, 4);
      break;
    }
    case 'dolde': {
      const nn = q < 1 ? 8 : 14;
      for (let k = 0; k < nn; k++) { const a = k / nn * 6.283 + r() * 0.2, rr = g * (0.55 + 0.45 * ((k * 7) % nn) / nn), e = add(m, [Math.cos(a) * rr, g * 0.32 + rr * 0.15, Math.sin(a) * rr]); b.roehre([add(m, [0, -0.004, 0]), e], 0.0007, 0.0006, stielF, 3); b.scheibe(add(e, [0, 0.001, 0]), g * 0.2, c1, 6, 0.004); }
      b.ball(add(m, [0, g * 0.36, 0]), 0.003, c2, 1, 1, 4);
      break;
    }
    case 'schirm': {
      const nn = q < 1 ? 12 : 24;
      for (let k = 0; k < Math.min(6, nn / 4); k++) { const a = k * 1.05; b.roehre([add(m, [0, -0.01, 0]), add(m, [Math.cos(a) * g * 0.45, 0.012, Math.sin(a) * g * 0.45])], 0.0008, 0.0006, stielF, 3); }
      for (let k = 0; k < nn; k++) { const rr = g * Math.sqrt((k + 0.5) / nn), a = k * 2.4, p = add(m, [Math.cos(a) * rr, 0.016 - rr * rr * 3, Math.sin(a) * rr]); b.scheibe(p, 0.0042, c1, 5, 0.0015); }
      break;
    }
    case 'rispe': {
      const el = x1 || 1, nn = q < 1 ? 7 : 12, locker = x2 === 'locker';
      if (locker) b.roehre([m, add(m, mul(achse, g * el))], 0.0007, 0.0004, stielF, 3);
      for (let k = 0; k < nn; k++) { const h = locker ? (k / nn) * g * el : Math.pow(r(), 0.8) * g * el, rr = locker ? 0.002 + (1 - k / nn) * 0.006 : (1 - h / (g * el)) * g * 0.6 + 0.004, a = k * 2.4; b.ball(add(add(m, mul(achse, h)), [Math.cos(a) * rr, 0, Math.sin(a) * rr]), locker ? 0.0022 : 0.005 + r() * 0.004, k % 3 ? c1 : c2, locker ? 1.3 : 0.85, 2, 4); }
      break;
    }
    case 'aehre': {
      const nn = q < 1 ? 6 : 10;
      for (let k = 0; k < nn; k++) { const t = k / nn, pos = add(m, mul(achse, -L * t)); for (let qq = 0; qq < (q < 1 ? 2 : 3); qq++) { const a = k * 1.9 + qq * (q < 1 ? 3.14 : 2.09); const col = t < 0.15 ? c1.clone().lerp(GRUEN, 0.5) : c1; b.blatt(pos, R.D(a, 0.25), R.S(a), g * (0.9 + t * 0.4), g * 0.55, 'oval', col, 0, 2, n); } }
      break;
    }
    case 'quirlaehre': {
      const nn = q < 1 ? 3 : 5;
      for (let k = 0; k < nn; k++) { const t = k / nn, pos = add(m, mul(achse, -L * t)); for (let qq = 0; qq < (q < 1 ? 3 : 4); qq++) { const a = k * 0.6 + qq * 1.257, col = t < 0.1 ? c1.clone().lerp(GRUEN, 0.5) : c1; b.blatt(pos, R.D(a, 0.55), R.S(a), g * 1.7, g * 0.55, 'oval', col, -0.15, 2, n); } }
      break;
    }
    case 'wickel': {
      const nn = q < 1 ? 6 : 10;
      for (let k = 0; k < nn; k++) { const t = k / nn, pos = add(m, mul(achse, -L * t)), a = k * 2.4, d = R.D(a, 0.1), e = add(pos, mul(d, 0.02 + t * 0.01)); b.roehre([pos, e], 0.0009, 0.0007, stielF, 3); b.ball(e, g * 0.6, t < 0.2 ? c2 : c1, 1, 2, 4); if (t > 0.3) b.ball(add(pos, mul(d, 0.01)), g * 0.5, c1, 1, 2, 4); }
      break;
    }
    case 'traube': {
      const nn = Math.round((x1 || 8) * (q < 1 ? 0.6 : 1)), einseitig = x2 === 'einseitig', sporn = x2 === 'sporn';
      for (let k = 0; k < nn; k++) {
        const t = k / nn, pos = add(m, mul(achse, -L * t)), a = einseitig ? 0.4 + (k % 2) * 0.5 : k * 2.4, d = R.D(a, einseitig ? -0.5 : 0), p = add(pos, mul(d, g * 0.8));
        b.ball(p, g, t < 0.15 ? c1.clone().lerp(GRUEN, 0.4) : c1, sporn ? 1 : 1.5, 2, 4);
        if (sporn) { b.roehre([p, add(p, add(mul(d, -0.012), [0, 0.006, 0]))], 0.0018, 0.0006, c2, 3); for (let qq = 0; qq < 2; qq++) { const aa = a + qq * 3.14; b.blatt(p, R.D(aa, 0.1), R.S(aa), g * 1.2, g * 0.6, 'oval', c1, 0, 2, d); } }
      }
      break;
    }
    case 'erbse': {
      const nn = x1 || 5;
      for (let k = 0; k < nn; k++) { const a = k / nn * 6.283, d = R.D(a, 0.25), p = add(m, mul(d, 0.007)); b.ball(p, g, k % 2 ? c1 : c1.clone().lerp(c2, 0.35), 1.4, 2, 4); b.blatt(p, R.D(a, 0.9), R.S(a), g * 1.1, g * 0.9, 'rund', c1, 0, 2, n); }
      break;
    }
    case 'wegaehre': for (let k = 0; k < (q < 1 ? 6 : 12); k++) b.ball(add(m, mul(achse, -L * k / 12)), 0.0028, k % 2 ? c1 : c2, 1.6, 1, 4); break;
    case 'wegkopf': {
      b.ball(m, g, c1, 1.8, 2, 5);
      const nn = q < 1 ? 6 : 10; for (let k = 0; k < nn; k++) { const a = k / nn * 6.283, d = R.D(a, -0.2); b.roehre([add(m, mul(n, -g * 0.3)), add(add(m, mul(n, -g * 0.3)), mul(d, 0.011))], 0.0005, 0.0005, c2, 3); b.ball(add(add(m, mul(n, -g * 0.3)), mul(d, 0.011)), 0.0014, c2, 1, 1, 3); }
      break;
    }
    case 'sternkugel': {
      const nn = q < 1 ? 7 : 12;
      for (let k = 0; k < nn; k++) { const a = k * 2.4, el = 0.35 + (k % 4) * 0.3, p = add(m, mul(dirA(a, el), g * 0.7)); b.roehre([m, p], 0.0006, 0.0006, stielF, 3); for (let qq = 0; qq < 6; qq++) { const aa = qq * 1.047; const Rk = rahmen(norm(add(p, mul(m, -1)))); b.blatt(p, Rk.D(aa, 0.2), Rk.S(aa), 0.007, 0.0028, 'oval', c1, 0, 2, Rk.n); } }
      break;
    }
    case 'kaetzchen': for (let k = 0; k < (q < 1 ? 4 : 8); k++) { const y = -Hs * (0.12 + k * 0.07), a = k * 1.571; b.roehre([add(m, [0, y, 0]), add(m, [Math.cos(a) * 0.03, y - 0.015, Math.sin(a) * 0.03]), add(m, [Math.cos(a) * 0.045, y - 0.045, Math.sin(a) * 0.045])], 0.0016, 0.0012, c1, 3); } break;
    case 'distel': {
      b.ball(add(m, mul(n, g * 0.35)), g * 0.5, c1, 1, 2, 6);
      for (let k = 0; k < 8; k++) { const a = k * 0.785; b.blatt(m, R.D(a, 0.7), R.S(a), g * 0.8, g * 0.2, 'lanzett', c1.clone().lerp(GRUEN_HELL, 0.4), 0, 2, n); }
      for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.4; b.blatt(add(m, mul(n, -g * 0.4)), R.D(a, 0.1), R.S(a), g * 2.6, g * 0.7, 'lanzett', c2, 0.1, 3, OBEN); }
      break;
    }
    case 'glocken': {
      const nn = q < 1 ? 8 : 14, a0 = r() * 6.283;
      for (let k = 0; k < nn; k++) {
        const t = k / nn, pos = add(m, mul(achse, -L * t)), a = a0 + (k % 3 - 1) * 0.5;
        if (t < 0.2) { b.ball(add(pos, mul(dirA(a, 0), 0.006)), 0.004, c1.clone().lerp(GRUEN, 0.5), 1.4, 1, 4); continue; }
        const p0 = add(pos, mul(dirA(a, 0), 0.008)), p1 = add(p0, [Math.sin(a) * 0.014, -0.032, Math.cos(a) * 0.014]);
        b.roehre([p0, p1], 0.006, 0.012, c1, q < 1 ? 4 : 6); if (q === 1) b.scheibe(p1, 0.011, c2, 6, -0.002);
      }
      break;
    }
    case 'walze': { b.ball(add(m, mul(achse, -0.018)), 0.009, c1, 2.4, 3, 6); if (q === 1) for (let k = 0; k < 10; k++) { const a = k * 2.4; b.ball(add(m, [Math.cos(a) * 0.009, -0.034 + k * 0.004, Math.sin(a) * 0.009]), 0.0028, c2, 1, 1, 3); } break; }
  }
}

// ---------- Besondere Gestalten ----------
function korn(b, art, stadium, H, r, q) {
  const reif = stadium === 'samen', stoppel = stadium === 'gerippe', jung = stadium === 'jung';
  const gruen = C(art === 'roggen' ? '#6f9a7a' : '#7a9a4a'), gold = C(art === 'dinkel' ? '#c49a58' : art === 'hafer' ? '#d8c890' : art === 'hirse' ? '#c8a050' : '#d8b860');
  const halm = reif || stoppel ? gold : gruen, n = q < 1 ? 4 : 7;
  if (jung) { for (let k = 0; k < n; k++) { const yaw = r() * 6.283; b.blatt([0, 0, 0], dirA(yaw, 1.1 + r() * 0.3), [Math.cos(yaw), 0, -Math.sin(yaw)], 0.12 + r() * 0.1, 0.005, 'linear', gruen, 0.4, 3); } return b.geometrie(); }
  for (let k = 0; k < n; k++) {
    const a = r() * 6.283, l = 0.03 + r() * 0.04, hh = stoppel ? 0.12 + r() * 0.05 : H * (stadium === 'knospe' ? 0.65 : 1) * (0.85 + r() * 0.2), nick = reif ? (art === 'hirse' || art === 'hafer' ? 0.25 : 0.08) : 0;
    const top = [Math.sin(a) * l + Math.sin(a) * nick * hh * 0.3, hh, Math.cos(a) * l + Math.cos(a) * nick * hh * 0.3];
    b.roehre([[0, 0, 0], [top[0] * 0.4, hh * 0.6, top[2] * 0.4], top], 0.002, 0.0014, halm, 3);
    if (stoppel) continue;
    if (q === 1 && k % 2 === 0) { const yaw = a + 1.6; b.blatt([top[0] * 0.25, hh * 0.35, top[2] * 0.25], dirA(yaw, 0.5), [Math.cos(yaw), 0, -Math.sin(yaw)], 0.16, 0.006, 'linear', reif ? gold.clone().lerp(BRAUN, 0.2) : gruen, 0.5, 2); }
    if (stadium === 'knospe') continue;
    const ac = reif ? gold : gruen.clone().lerp(C('#a8b878'), 0.3), ab = norm([Math.sin(a) * nick * 3, 1 - nick * 2, Math.cos(a) * nick * 3]);
    if (art === 'roggen' || art === 'dinkel') {
      const L = art === 'roggen' ? 0.1 : 0.08;
      b.ball(add(top, mul(ab, -L * 0.5)), art === 'dinkel' ? 0.007 : 0.0055, ac, L * 0.5 / (art === 'dinkel' ? 0.007 : 0.0055), 2, 4);
      if (art === 'roggen' && q === 1) for (let j = 0; j < 2; j++) b.roehre([top, add(top, add(mul(ab, 0.06), [(j - 0.5) * 0.012, 0, 0]))], 0.0005, 0.0003, ac, 3);
    } else if (art === 'hafer') {
      for (let j = 0; j < (q < 1 ? 3 : 5); j++) { const aa = j * 2.4, y = top[1] - j * 0.025, e = [top[0] + Math.cos(aa) * 0.04, y - 0.02, top[2] + Math.sin(aa) * 0.04]; b.roehre([[top[0], y, top[2]], e], 0.0006, 0.0005, ac, 3); b.ball(add(e, [0, -0.008, 0]), 0.004, ac, 2, 2, 3); }
    } else { // Rispenhirse: nickende, dichte Rispe
      for (let j = 0; j < (q < 1 ? 4 : 7); j++) { const t = j / 7, p = add(top, [Math.sin(a) * t * 0.08, -t * 0.12, Math.cos(a) * t * 0.08]); b.ball(add(p, [(r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.02]), 0.006, ac, 1.2, 2, 3); }
    }
  }
  return b.geometrie();
}
function stangenbohne(b, stadium, H, r, q) {
  const holz = C('#6a5038'); b.roehre([[0, -0.1, 0], [0.02, H, 0.01]], 0.014, 0.011, holz, 5);
  if (stadium === 'winter' || stadium === 'gerippe') return b.geometrie();
  const hoch = stadium === 'jung' ? 0.45 : stadium === 'samen' ? H * 0.95 : H * 0.9, gelb = stadium === 'samen', laub = gelb ? C('#8a9a4a') : C('#3f7a30');
  const pts = []; for (let k = 0; k <= 24; k++) { const t = k / 24, a = t * 6.283 * 4; pts.push([Math.cos(a) * 0.028 + 0.02 * t, t * hoch, Math.sin(a) * 0.028]); }
  b.roehre(pts, 0.0025, 0.0015, C('#5a8a3a'), 3);
  for (let k = 0; k < (q < 1 ? 6 : 12); k++) {
    const t = (k + 0.5) / 12, p = pts[Math.round(t * 24)], yaw = k * 2.3 + r(), d = dirA(yaw, 0.15);
    kleeblatt(b, p, d, 0.06, 0.08, laub, 'klee', q);
    if (stadium === 'bluete' && k % 2 === 1) for (let j = 0; j < 3; j++) b.ball(add(p, [Math.sin(yaw + 1) * 0.06, 0.02 + j * 0.012, Math.cos(yaw + 1) * 0.06]), 0.007, C('#d8382a'), 1.1, 2, 4);
    if (gelb && k % 2 === 0) for (let j = 0; j < 2; j++) { const p0 = add(p, [Math.sin(yaw + j) * 0.05, 0, Math.cos(yaw + j) * 0.05]); b.roehre([p0, add(p0, [0.01, -0.16, 0.005])], 0.006, 0.005, C('#8aa04a'), 4); }
  }
  return b.geometrie();
}
function kohl(b, stadium, r, q) {
  const blatt = C('#7a9a88'), kopf = C('#b8cca0'), jung = stadium === 'jung', n = jung ? 5 : q < 1 ? 7 : 10;
  for (let k = 0; k < n; k++) { const yaw = k * 2.4 + r() * 0.3, d = dirA(yaw, jung ? 0.6 : 0.3 + (k / n) * 0.6), L = jung ? 0.09 : 0.22 - (k / n) * 0.06; b.blatt([0, 0.03, 0], d, [Math.cos(yaw), 0, -Math.sin(yaw)], L, L * 0.85, 'rund', k < n / 2 ? blatt : blatt.clone().lerp(kopf, 0.3), -0.25, q < 1 ? 3 : 5); }
  if (!jung) { const rr = stadium === 'samen' ? 0.11 : 0.07; b.ball([0, 0.05 + rr * 0.8, 0], rr, kopf, 0.88, 3, q < 1 ? 6 : 9); }
  return b.geometrie();
}
function kuerbis(b, stadium, r, q) {
  const laub = stadium === 'samen' ? C('#7a8a44') : C('#3f7030'), jung = stadium === 'jung', reben = jung ? 1 : q < 1 ? 2 : 3;
  for (let s = 0; s < reben; s++) {
    const yaw = s * 2.1 + r(), len = jung ? 0.3 : 1.1 + r() * 0.5, pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6, a = yaw + Math.sin(t * 3 + s) * 0.3; pts.push([Math.sin(a) * len * t, 0.02, Math.cos(a) * len * t]); }
    b.roehre(pts, 0.008, 0.005, C('#5a8a3a'), 4);
    // viele große Blätter dicht an der Ranke: ein Kürbisbeet ist ein grünes Dach über dem Boden
    const nb = jung ? 2 : q < 1 ? 4 : 9;
    for (let k = 0; k < nb; k++) { const p = pts[Math.min(6, 1 + Math.floor(k * 6 / nb))], ya = yaw + (k % 2 ? 1.1 : -1.1) + (r() - 0.5) * 0.6, top = add(p, [Math.sin(ya) * 0.08, jung ? 0.12 : 0.18 + r() * 0.16, Math.cos(ya) * 0.08]); b.roehre([p, top], 0.006, 0.004, C('#5a8a3a'), 3); handblatt(b, top, ya, jung ? 0.09 : 0.24 + r() * 0.06, laub, q); }
    if (stadium === 'bluete') { const p = pts[3]; const R = rahmen(norm([0.3, 1, 0.2])); for (let k = 0; k < 5; k++) { const a = k * 1.257; b.blatt(add(p, [0, 0.05, 0]), R.D(a, 0.7), R.S(a), 0.06, 0.04, 'oval', C('#f0b020'), 0, 2, R.n); } b.ball(pts[5], 0.035, C('#5a8a3a'), 0.8, 2, 6); }
    if (stadium === 'samen' && s < 2) { const p = pts[4 + s]; b.ball(add(p, [0, 0.1, 0]), 0.14 + r() * 0.05, C(s ? '#e0701a' : '#d8601a'), 0.72, 4, q < 1 ? 8 : 12); }
  }
  return b.geometrie();
}
function rhabarber(b, stadium, r, q) {
  if (stadium === 'winter' || stadium === 'gerippe') return b.geometrie();
  const n = stadium === 'jung' ? 4 : q < 1 ? 4 : 6, gr = stadium === 'jung' ? 0.6 : stadium === 'samen' ? 0.85 : 1;
  for (let k = 0; k < n; k++) { const yaw = k * 2.4 + r() * 0.4, d = dirA(yaw, 0.75), e = mul(d, 0.42 * gr); b.roehre([[0, 0, 0], mul(e, 0.5), e], 0.012, 0.009, C('#b0343a'), 4); b.blatt(e, dirA(yaw, 0.05), [Math.cos(yaw), 0, -Math.sin(yaw)], 0.4 * gr, 0.36 * gr, 'niere', C('#3a7030'), 0.25, q < 1 ? 4 : 6); }
  return b.geometrie();
}
function gras(b, stadium, v, H, r, q) {
  const tr = stadium === 'gerippe', bl = tr ? STROH : stadium === 'samen' ? C('#8a9a4a') : GRUEN_HELL, nn = q < 1 ? 5 : 9;
  for (let k = 0; k < nn; k++) { const yaw = r() * 6.283; b.blatt([Math.sin(yaw) * 0.01, 0, Math.cos(yaw) * 0.01], dirA(yaw, 1.0 + r() * 0.45), [Math.cos(yaw), 0, -Math.sin(yaw)], (0.18 + r() * 0.22) * (stadium === 'jung' ? 0.7 : 1), 0.006, 'linear', k % 3 ? bl : bl.clone().lerp(GRUEN_DUNKEL, 0.4), 0.5, 4, [0.3, 1, 0.2]); }
  if (stadium === 'bluete' || stadium === 'samen' || stadium === 'gerippe') {
    const art = v % 3, col = stadium === 'bluete' ? C(art === 0 ? '#8a9a5a' : art === 1 ? '#9a8a6a' : '#7a8a6a') : STROH, halm = stadium === 'bluete' ? C('#7a9a4a') : STROH;
    for (let k = 0; k < (q < 1 ? 2 : 3); k++) {
      const a = r() * 6.283, l = 0.04 + r() * 0.05, top = [Math.sin(a) * l, H * (0.8 + r() * 0.25), Math.cos(a) * l];
      b.roehre([[0, 0, 0], [top[0] * 0.4, top[1] * 0.6, top[2] * 0.4], top], 0.0018, 0.001, halm, 3);
      if (art === 0) for (let j = 0; j < 9; j++) b.ball(add(top, [0, -j * 0.011, 0]), 0.0035, col, 1.8, 1, 4); // Ähre
      else if (art === 1) for (let j = 0; j < 8; j++) { const aa = j * 2.4, ll = 0.02 + r() * 0.035, y = top[1] - j * 0.016, e = [top[0] + Math.cos(aa) * ll, y - ll * 0.6, top[2] + Math.sin(aa) * ll]; b.roehre([[top[0], y, top[2]], e], 0.0006, 0.0005, col, 3); b.ball(e, 0.0035, col, 1.6, 1, 4); } // Rispe
      else for (let j = 0; j < 4; j++) { const aa = j * 1.9, e = add(top, [Math.cos(aa) * 0.012, -0.012 - j * 0.012, Math.sin(aa) * 0.012]); b.ball(e, 0.006, col, 1.1, 2, 4); } // Knäuel
    }
  }
  return b.geometrie();
}
// ---------- Ufer und Wasser ----------
const quer = (d, yaw) => norm(cross(d, [Math.cos(yaw), 0, -Math.sin(yaw)])); // Blattbreite in der senkrechten Ebene (Schwertlilie, Rohrkolben)
const WF = {
  schilf(b, stadium, H, r, q) { // Halme mit überhängenden Blättern, im Herbst dunkle Rispen, im Winter silbrig und trocken
    const tr = stadium === 'gerippe', halmF = tr ? STROH : C('#7f9a58'), blF = tr ? C('#b8a878') : stadium === 'samen' ? C('#8a9a5a') : C('#6a8a5c'), wind = r() * 6.283;
    for (let k = 0; k < (q < 1 ? 3 : 6); k++) {
      const a = r() * 6.283, o = [Math.sin(a) * 0.06 * (0.4 + r()), 0, Math.cos(a) * 0.06 * (0.4 + r())], h = H * (0.75 + r() * 0.25), lean = (r() - 0.5) * 0.1;
      const top = add(o, [Math.sin(wind) * lean * h, h, Math.cos(wind) * lean * h]);
      b.roehre([o, add(mul(add(o, top), 0.5), [0, 0, 0]), top], 0.006, 0.0025, halmF, q < 1 ? 3 : 4);
      if (!(tr && r() < 0.5)) for (let j = 0, nb = q < 1 ? 3 : 6; j < nb; j++) { const t = 0.12 + 0.72 * j / nb, m = add(mul(o, 1 - t), mul(top, t)), yaw = a + j * 2.6, d = dirA(yaw, 0.5 + r() * 0.3);
        b.blatt(m, d, [Math.cos(yaw), 0, -Math.sin(yaw)], 0.26 + r() * 0.14, 0.014, 'linear', blF, 0.55, q < 1 ? 3 : 5); }
      if (stadium === 'bluete' || stadium === 'samen' || tr) {
        const pc = stadium === 'bluete' ? C('#6e4e5e') : stadium === 'samen' ? C('#b8ae98') : C('#d2c7ac');
        for (let j = 0, nr = q < 1 ? 5 : 12; j < nr; j++) { const aa = j * 2.4 + r(), y = -j * 0.016, l = 0.07 + r() * 0.1;
          b.roehre([add(top, [0, y, 0]), add(top, [Math.cos(wind) * l * 0.6 + Math.cos(aa) * l * 0.3, y - l * 0.75, Math.sin(wind) * l * 0.6 + Math.sin(aa) * l * 0.3])], 0.002, 0.005, pc, 3); }
      }
    }
    return b.geometrie();
  },
  rohrkolben(b, stadium, H, r, q) { // schmale, aufrechte Blätter, dazwischen der Kolben; im Winter zerfasert er zu Samenwolle
    const tr = stadium === 'gerippe', blF = tr ? C('#a89868') : C('#5f8050');
    for (let k = 0; k < (q < 1 ? 4 : 8); k++) { const yaw = r() * 6.283, d = dirA(yaw, 1.32 + r() * 0.18);
      b.blatt([Math.sin(yaw) * 0.015, 0, Math.cos(yaw) * 0.015], d, quer(d, yaw), H * (0.7 + r() * 0.35), 0.022, 'linear', blF, 0.1, q < 1 ? 3 : 6); }
    if (stadium === 'jung') return b.geometrie();
    const top = [0, H, 0], stF = tr ? STROH : C('#6a8a48');
    b.roehre([[0, 0, 0], [0, H * 0.5, 0], top], 0.006, 0.004, stF, 4);
    if (stadium === 'knospe') { b.roehre([add(top, [0, -0.22, 0]), add(top, [0, -0.04, 0])], 0.008, 0.008, C('#6a8048'), 5); return b.geometrie(); }
    const kc = stadium === 'bluete' ? C('#5a3a1e') : stadium === 'samen' ? C('#4a2e18') : C('#8a7464');
    b.roehre([add(top, [0, -0.25, 0]), add(top, [0, -0.235, 0]), add(top, [0, -0.045, 0]), add(top, [0, -0.03, 0])], 0.013, 0.013, kc, q < 1 ? 4 : 6);
    b.roehre([top, add(top, [0, stadium === 'bluete' ? 0.12 : 0.08, 0])], stadium === 'bluete' ? 0.004 : 0.0015, 0.0015, stadium === 'bluete' ? C('#b8a65a') : stF, 3);
    if (tr) for (let j = 0; j < (q < 1 ? 2 : 5); j++) b.ball(add(top, [(r() - 0.5) * 0.04, -0.06 - r() * 0.16, (r() - 0.5) * 0.04]), 0.012 + r() * 0.012, C('#ece6da'), 1, 2, 5);
    return b.geometrie();
  },
  schwertlilie(b, stadium, H, r, q) { // ein Fächer aus Schwertblättern, darüber gelbe Blüten mit drei hängenden Blättern
    const blF = stadium === 'samen' ? C('#7a8a4a') : C('#5f8a5c'), ebene = r() * 6.283;
    for (let k = 0, n = q < 1 ? 4 : 8; k < n; k++) { const yaw = ebene + (k % 2 ? 0 : Math.PI) + (r() - 0.5) * 0.4, d = dirA(yaw, 1.12 + (k / n) * 0.38);
      b.blatt([0, 0, 0], d, quer(d, yaw), H * (0.55 + r() * 0.4), 0.032, 'lanzett', blF, 0.08, q < 1 ? 3 : 6); }
    if (stadium === 'jung') return b.geometrie();
    const top = [Math.sin(ebene) * 0.04, H * 1.05, Math.cos(ebene) * 0.04];
    b.roehre([[0, 0, 0], top], 0.005, 0.0035, C('#5a8048'), 4);
    if (stadium === 'knospe') { b.ball(top, 0.014, C('#c8b840'), 2.2, 2, 5); return b.geometrie(); }
    if (stadium === 'samen') { b.ball(add(top, [0, -0.02, 0]), 0.016, C('#5a7a3a'), 2.2, 2, 6); return b.geometrie(); }
    const gelb = C('#f2cf1f'), dunkel = C('#c8a010');
    for (let j = 0; j < 3; j++) { const a = j * 2.094 + r() * 0.3, d = dirA(a, -0.35), d2 = dirA(a + 1.047, 1.15);
      b.blatt(top, d, [Math.cos(a), 0, -Math.sin(a)], 0.065, 0.045, 'oval', j ? gelb : gelb, 0.35, 5);
      b.blatt(top, d2, [Math.cos(a + 1.047), 0, -Math.sin(a + 1.047)], 0.035, 0.016, 'lanzett', dunkel, 0, 4); }
    return b.geometrie();
  },
  seerose(b, stadium, H, r, q) { // runde Schwimmblätter mit einem Schlitz, im Sommer eine weiße Blüte mit gelber Mitte
    const gr = stadium === 'jung' ? 0.55 : 1;
    for (let k = 0, n = q < 1 ? 3 : 5; k < n; k++) {
      const a = r() * 6.283, l = 0.1 + r() * 0.35, m = [Math.cos(a) * l, 0.004, Math.sin(a) * l], R = (0.12 + r() * 0.08) * gr, kerbe = r() * 6.283, nn = q < 1 ? 9 : 16;
      const col = (stadium === 'samen' ? C('#6a6a2a') : C('#3d6b2c')).offsetHSL(0, 0, (r() - 0.5) * 0.06);
      for (let j = 0; j < nn; j++) { const a0 = kerbe + 0.22 + j / nn * 5.843, a1 = kerbe + 0.22 + (j + 1) / nn * 5.843;
        b.tri(m, add(m, [Math.cos(a1) * R, 0, Math.sin(a1) * R]), add(m, [Math.cos(a0) * R, 0, Math.sin(a0) * R]), col, OBEN, 0.5); }
    }
    const m = [(r() - 0.5) * 0.1, 0.015, (r() - 0.5) * 0.1];
    if (stadium === 'bluete') { for (let j = 0, np = q < 1 ? 8 : 16; j < np; j++) { const a = j / np * 6.283, inn = j % 2, d = dirA(a, inn ? 0.75 : 0.28);
        b.blatt(m, d, [Math.cos(a), 0, -Math.sin(a)], inn ? 0.05 : 0.066, 0.026, 'oval', C(inn ? '#fbfbf6' : '#efefe6'), 0, 4); }
      b.ball(add(m, [0, 0.012, 0]), 0.014, C('#e8c030'), 0.6, 2, 6); }
    if (stadium === 'knospe') b.ball(add(m, [0, 0.015, 0]), 0.018, C('#6a7a3a'), 1.6, 2, 6);
    return b.geometrie();
  },
  laichkraut(b, stadium, H, r, q) { // ovale Schwimmblätter, im Sommer eine kleine grüne Ähre über dem Wasser
    for (let k = 0, n = q < 1 ? 5 : 9; k < n; k++) { const a = r() * 6.283, l = Math.sqrt(r()) * 0.24, m = [Math.cos(a) * l, 0.003, Math.sin(a) * l], yaw = r() * 6.283, d = [Math.sin(yaw), 0, Math.cos(yaw)];
      b.blatt(add(m, mul(d, -0.05)), d, [Math.cos(yaw), 0, -Math.sin(yaw)], 0.09 + r() * 0.04, 0.042, 'oval', C(stadium === 'samen' ? '#6a6a3a' : '#5f7a3a').offsetHSL(0, 0, (r() - 0.5) * 0.08), 0, 4); }
    if (stadium === 'bluete' || stadium === 'samen') b.roehre([[0, 0, 0], [0, 0.065, 0]], 0.004, 0.0035, C(stadium === 'bluete' ? '#6a7a3a' : '#5a5a30'), 4);
    return b.geometrie();
  },
  wasserlinse(b, stadium, H, r, q) { // viele winzige Blättchen als lockere Decke
    for (let k = 0, n = q < 1 ? 60 : 160; k < n; k++) { const a = r() * 6.283, l = Math.sqrt(r()) * 0.48;
      b.scheibe([Math.cos(a) * l, 0.002, Math.sin(a) * l], (q < 1 ? 0.014 : 0.007) + r() * 0.005, C('#86bf3c').offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.1), 5); }
    return b.geometrie();
  },
  hornblatt(b, stadium, H, r, q) { // dunkle, quirlige Triebe dicht unter der Oberfläche, die Spitzen erreichen sie
    const col = C('#2f4f24');
    for (let k = 0, n = q < 1 ? 2 : 5; k < n; k++) { const a = r() * 6.283, l = r() * 0.15, o = [Math.cos(a) * l, -0.08, Math.sin(a) * l], top = add(o, [(r() - 0.5) * 0.06, 0.085, (r() - 0.5) * 0.06]);
      b.roehre([o, top], 0.0015, 0.001, col, 3);
      for (let j = 0, nj = q < 1 ? 3 : 6; j < nj; j++) { const t = j / nj, m = add(mul(o, 1 - t), mul(top, t)), w = 0.018 * (1 - t * 0.5);
        for (let z = 0; z < 6; z++) { const aa = z * 1.05 + j; b.roehre([m, add(m, [Math.cos(aa) * w, 0.008, Math.sin(aa) * w])], 0.0006, 0.0004, col, 3); } }
    }
    return b.geometrie();
  }
};
function schachtel(b, stadium, H, r, q) {
  const col = stadium === 'gerippe' ? STROH : C('#5a8a4a'), ast = stadium === 'gerippe' ? STROH : C('#6a9a4a');
  for (let s = 0; s < (q < 1 ? 1 : 3); s++) {
    const o = s ? [Math.cos(s * 2.1) * 0.05, 0, Math.sin(s * 2.1) * 0.05] : [0, 0, 0], h = H * (s ? 0.75 : 1);
    b.roehre([o, add(o, [0, h, 0])], 0.0028, 0.0015, col, 4);
    for (let qq = 1; qq < 7; qq++) { const y = h * qq / 7; for (let k = 0; k < (q < 1 ? 5 : 8); k++) { const a = k / 8 * 6.283 + qq, l = 0.05 * (1 - qq / 9); b.roehre([add(o, [0, y, 0]), add(o, [Math.cos(a) * l, y + 0.022, Math.sin(a) * l])], 0.0007, 0.0004, ast, 3); } }
  }
  return b.geometrie();
}
function heide(b, A, stadium, H, r, q) {
  const holz = C('#4a3a2e'), laub = stadium === 'gerippe' || stadium === 'winter' ? C('#4a5230') : C('#466a36'), bl = C(A.bl[1]), blueht = stadium === 'bluete', samen = stadium === 'samen';
  for (let k = 0; k < (q < 1 ? 5 : 9); k++) {
    const yaw = k * 2.4 + r(), lean = 0.35 + r() * 0.4, top = [Math.sin(yaw) * H * lean, H * (0.7 + r() * 0.3), Math.cos(yaw) * H * lean], mid = [top[0] * 0.4, top[1] * 0.55, top[2] * 0.4];
    b.roehre([[0, 0, 0], mid, top], 0.003, 0.0012, holz, 3);
    for (let j = 0; j < (q < 1 ? 3 : 5); j++) { const t = 0.45 + j * 0.11, p = add(mul(top, t), [0, 0, 0]), a = yaw + j * 2.1, e = add(p, [Math.sin(a) * 0.035, 0.03, Math.cos(a) * 0.035]); b.roehre([p, e], 0.001, 0.0006, holz, 3);
      for (let i = 0; i < 5; i++) { const u = 0.15 + i * 0.2, pp = add(p, mul(add(e, mul(p, -1)), u)); b.ball(pp, 0.007, (blueht || samen) && j > 0 && i > 1 ? (samen ? bl.clone().lerp(BRAUN, 0.5) : bl) : laub, 1.6, 2, 3); } }
  }
  return b.geometrie();
}
function krokus(b, A, H, r, q) {
  for (let s = 0; s < (q < 1 ? 1 : 2 + Math.floor(r() * 2)); s++) {
    const o = s ? [Math.cos(s * 2.3) * 0.03, 0, Math.sin(s * 2.3) * 0.03] : [0, 0, 0], h = H * (s ? 0.85 : 1), top = add(o, [0, h * 0.62, 0]);
    b.roehre([o, top], 0.0028, 0.004, C('#ece4f2'), 4);
    const R = rahmen(OBEN); for (let k = 0; k < 6; k++) { const a = k * 1.047 + s; b.blatt(top, R.D(a, 1.15), R.S(a), 0.045, 0.016, 'oval', C(A.bl[1]), -0.08, 3, R.D(a, -0.4)); }
  }
}

// ---------- Wann ist welche Art in welchem Stadium ----------
function stadiumVon(id, s, r) {
  const A = ART[id]; if (!A) return null;
  const bs = (KRAUT_BS[id] || []), bluehtJetzt = bs.includes(s);
  if (A.gras) return s === 0 ? (r < 0.5 ? 'jung' : 'rosette') : s === 1 ? 'bluete' : s === 2 ? (r < 0.4 ? 'jung' : 'samen') : 'gerippe';
  if (s === 3) return A.win === 'stengel' ? 'gerippe' : A.win === 'rosette' ? 'winter' : null;
  if (bluehtJetzt) { if (id === 'loewenzahn' && r < 0.3) return 'samen'; if (A.nickKnospe && r < 0.25) return 'knospe'; return r < 0.1 ? 'knospe' : 'bluete'; }
  const spaeter = bs.length && Math.min(...bs) > s; // blüht erst später im Jahr
  if (spaeter) return s === 0 || Math.min(...bs) - s > 1 ? (A.ros ? 'rosette' : 'jung') : (r < 0.4 && A.ros ? 'rosette' : 'knospe');
  if (!bs.length) return s === 0 ? 'jung' : 'bluete'; // ohne auffällige Blüte (Brennnessel, Schachtelhalm)
  if (A.frucht === 'weg') return null; // zieht nach der Blüte ein
  return A.ros && r < 0.3 ? 'rosette' : 'samen';
}
// Gemähte und beweidete Flächen: ein Teil der Pflanzen treibt gerade wieder aus
function nachwuchs(t, s) {
  let a = 0;
  if (t.t === 'wiese' || (t.t === 'feucht' && t.mahd)) {
    const zeit = t.mahd || (t.dung ? 'mai' : 'juni');
    if (s === 1 && (zeit === 'mai' || zeit === 'juni')) a = 0.35;
    else if (s === 2) a = zeit === 'september' ? 0.4 : 0.25;
  }
  if (t.weide) a = Math.max(a, 0.4);
  return s === 0 || s === 3 ? 0 : a;
}
let KRAUT_BS = {};
// ---------- Pflanzung ----------
// Mehrjährige Kulturen haben ihr eigenes Jahr; Wintergetreide steht schon im Winter grün; alles andere nur, wenn in diesem Jahr gesät wurde
const DAUER = { g_erdbeere: ['bluete', 'samen', 'jung', 'winter'], g_rhabarber: ['jung', 'bluete', 'knospe', null], g_topinambur: ['jung', 'knospe', 'bluete', 'gerippe'], weissklee: ['rosette', 'bluete', 'bluete', 'winter'], g_beinwell: ['jung', 'bluete', 'knospe', null] };
function stadiumGarten(id, s, gesaet, winterKorn) {
  if (DAUER[id]) return DAUER[id][s];
  if (winterKorn) return ['knospe', 'samen', 'gerippe', 'jung'][s];
  if (!gesaet) return null;
  if (id === 'g_kohl') return ['jung', 'knospe', 'samen', null][s];
  if (id === 'g_sonnenblume' || id === 'g_hanf') return ['jung', 'bluete', 'samen', 'gerippe'][s];
  return ['jung', 'bluete', 'samen', null][s];
}
function gartenArten(k, G) { return k === 'moehre' ? ['g_karotte', 'g_mangold'] : G.teile ? Object.keys(G.teile).map(x => 'g_' + x) : [k === 'weissklee' ? 'weissklee' : 'g_' + k]; }
// Pflanzen eines Beets: Reihen entlang der langen Seite
function beetPflanzen(S, bt, i, s, year, ga, cb) {
  if (!bt.k) return; // ein freies Beet
  const G = S.GARTEN[bt.k] || {}, arten = gartenArten(bt.k, G), gesaet = ga.gepflanzt === year, r = rng(hash(i * 7 + 1, (bt.rn ?? bt.n) * 13 + 3, year));
  const st0 = GSTAND[arten[0]] || [0.4, 0.4], rs = Math.min(st0[0], bt.d), rows = Math.max(1, Math.round(bt.d / rs)), gew = G.teile ? arten.map(a => G.teile[a.slice(2)] || 0.5) : null, sum = gew ? gew.reduce((a, b) => a + b, 0) : 1;
  for (let ro = 0; ro < rows; ro++) {
    const z = bt.z0 + (ro + 0.5) * bt.d / rows, fest = bt.k === 'moehre' ? arten[ro % 2] : null, ps = (GSTAND[fest || arten[0]] || st0)[1];
    for (let x = bt.x0 + ps * 0.5; x < bt.x0 + bt.w; x += ps) {
      const j1 = r(), j2 = r(), j3 = r(), j4 = r(), j5 = r(), j6 = r();
      let id = fest || arten[0]; if (gew) { let u = j6 * sum; for (let a = 0; a < arten.length; a++) { u -= gew[a]; if (u <= 0) { id = arten[a]; break; } } }
      const st = stadiumGarten(id, s, gesaet, G.winter); if (!st) continue;
      cb(id, st, x + (j1 - 0.5) * ps * 0.35, z + (j2 - 0.5) * Math.min(rs, 0.3) * 0.35, j3, j4, j5);
    }
  }
  // Weißklee als Untersaat: ein lebender Mulch zwischen den Reihen jeder Kultur
  if (ga.beete.includes('weissklee') && bt.k !== 'weissklee') {
    const st = stadiumGarten('weissklee', s, gesaet, false);
    if (st) for (let ro = 0; ro <= rows; ro++) { const z = bt.z0 + ro * bt.d / rows; for (let x = bt.x0 + 0.12; x < bt.x0 + bt.w; x += 0.3) { const j1 = r(), j2 = r(); if (j1 < 0.3) continue; cb('weissklee', st, x + (j2 - 0.5) * 0.2, Math.min(bt.z0 + bt.d - 0.05, Math.max(bt.z0 + 0.05, z + (j1 - 0.5) * 0.18)), r(), r(), r()); } }
  }
}
// Für die Ferne: Büschel in Farbe und Höhe der Kultur
const FERNH = { g_roggen: 1.4, g_dinkel: 1.1, g_hafer: 0.9, g_hirse: 0.8, g_bohne: 2.1, g_sonnenblume: 1.8, g_topinambur: 1.8, g_hanf: 1.8, g_mohn: 0.9, g_erbse: 0.7, g_kartoffel: 0.5, g_lein: 0.6, g_leindotter: 0.6, g_beinwell: 0.8, g_rhabarber: 0.6 };
export function gartenFern(S, gtn, ga, s, year) {
  const aus = [];
  for (const bt of gtn.beete) {
    if (!bt.k) continue;
    const G = S.GARTEN[bt.k] || {}, arten = gartenArten(bt.k, G), id = arten[0], st = stadiumGarten(id, s, ga.gepflanzt === year, G.winter); if (!st) continue;
    const korn = ART[id] && ART[id].korn, h = (FERNH[id] || 0.35) * (st === 'jung' ? 0.3 : st === 'knospe' ? 0.75 : st === 'gerippe' ? (korn ? 0.12 : 0.8) : 1);
    const c = C(st === 'jung' ? '#7aac4a' : (st === 'samen' || st === 'gerippe') && korn ? '#d4b45c' : st === 'gerippe' ? '#8a7050' : st === 'samen' ? (id === 'g_kuerbis' ? '#c87a2a' : '#8a944a') : id === 'g_mohn' ? '#9aa89a' : '#4f8a34');
    const r = rng(hash(bt.rn ?? bt.n, gtn.i, 99)), ps = korn ? 0.45 : 0.7;
    for (let x = bt.x0 + 0.3; x < bt.x0 + bt.w; x += ps) for (let z = bt.z0 + 0.25; z < bt.z0 + bt.d; z += 0.5) aus.push({ x: x + (r() - 0.5) * 0.2, z: z + (r() - 0.5) * 0.15, h: h * (0.85 + r() * 0.3), c });
  }
  return aus;
}
// Feines Gras für die Nähe: viele schmale Halme, jeder ein einzelnes Dreieck
function rasenGeo() {
  const r = rng(4711), pos = [], col = [], nor = [];
  for (let k = 0; k < 26; k++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 0.14, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.45 + r() * 0.55, wd = 0.0025 + r() * 0.0025, an = r() * 6.283, lean = 0.08 + r() * 0.3;
    const cx = Math.cos(an) * wd, cz = Math.sin(an) * wd, la = a + (r() - 0.5);
    pos.push(x - cx, 0, z - cz, x + cx, 0, z + cz, x + Math.cos(la) * lean * h, h, z + Math.sin(la) * lean * h);
    const dunkel = 0.85 + r() * 0.3; col.push(0.48 * dunkel, 0.55 * dunkel, 0.4 * dunkel, 0.48 * dunkel, 0.55 * dunkel, 0.4 * dunkel, 1.15, 1.14, 0.95);
    for (let i = 0; i < 3; i++) nor.push(0, 1, 0);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}

// Zufallszahlen aus der Lage einer Pflanze: Schiefe und Streckung, überall gleich berechnet
function formFaktoren(x, z) { return [Math.abs(Math.sin(x * 12.99 + z * 78.23) * 43758.5) % 1, Math.abs(Math.sin(x * 39.35 + z * 11.13) * 24634.6) % 1, Math.abs(Math.sin(x * 7.17 + z * 53.71) * 17421.3) % 1]; }
const glatt = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// ---------- In die Welt setzen ----------
export function machKraeuter(env) {
  const gruppe = new THREE.Group();
  const U = env.windZeit, uW = { value: 0.5 }; // gemeinsame Zeit für den Wind, dazu die Windstärke
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uT = U; sh.uniforms.uW = uW;
    sh.vertexShader = 'uniform float uT; uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      float sw = sin(uT * 1.6 + ip.x * 0.31 + ip.z * 0.17) * 0.6 + sin(uT * 3.3 + ip.z * 0.7 + ip.x * 0.2) * 0.3;
      float hh = clamp(position.y, 0.0, 1.4); float sway = sw * uW * hh * hh * 0.12;
      transformed.x += sway; transformed.z += sway * 0.5;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);');
  };
  const cache = new Map(), netze = new Map(); // Geometrien je Art, Stadium, Spielart und Feinheit; InstancedMesh je Schlüssel
  let mitte = null, schl = '', festgehalten = false, aktiv = new Map(), stand = 0;
  // Pflanzen um einen Punkt, mit Höhe: für Beobachten, Spinnennetze und Insekten
  function pflanzen(x, z, r) {
    const out = [];
    for (const [key, L] of aktiv) {
      if (key === 'rasen') continue;
      const [id, st] = key.split(':'), g = geo(key); if (!g.boundingBox) g.computeBoundingBox(); const hmax = g.boundingBox.max.y;
      for (const e of L) { const px = e[0], pz = e[2]; if (Math.abs(px - x) > r || Math.abs(pz - z) > r) continue; const d = Math.hypot(px - x, pz - z); if (d > r) continue;
        const h2 = formFaktoren(px, pz)[1]; out.push({ id, st, key, e, x: px, y: e[1], z: pz, h: hmax * e[4] * (0.86 + h2 * 0.28), d }); }
    }
    return out;
  }
  let R_NAH = 11, R_FEIN = 5.5; // werden kleiner, wenn das Gerät nicht mitkommt
  let tAlt = 0, ft = 1 / 60, zuLangsam = 0, schnell = 0;
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler();
  // jede Pflanze steht ein wenig anders: leicht schief, mal breiter, mal schmaler
  function lage([x, y, zz, yaw, gr, hell, sy], M) {
    const [h1, h2, h3] = formFaktoren(x, zz);
    if (sy) _s.set(gr, sy, gr); else _s.set(gr * (0.86 + h1 * 0.28), gr * (0.86 + h2 * 0.28), gr * (0.86 + h3 * 0.28));
    _e.set((h1 - 0.5) * 0.16, yaw, (h2 - 0.5) * 0.16); _q.setFromEuler(_e); _v.set(x, y, zz); return M.compose(_v, _q, _s);
  }
  // ein Punkt auf der Pflanze selbst (eine Ecke von Blatt, Stängel oder Blüte) zwischen zwei Höhen: dort sitzen Käfer, Läuse, Zecken, dort hängen Netze
  const _pM = new THREE.Matrix4(), _pv = new THREE.Vector3();
  function punktAuf(p, u0, u1, r, nahe) {
    const g = geo(p.key.replace(/:f$/, ':n')), P = g.attributes.position, // immer die feine Form: aus der Nähe muss es stimmen
      hmax = g.boundingBox ? g.boundingBox.max.y : (g.computeBoundingBox(), g.boundingBox.max.y); lage(p.e, _pM);
    let best = null, bd = 1e9;
    for (let t = 0; t < 40; t++) {
      const i = Math.floor(r() * P.count), y = P.getY(i); if (y < u0 * hmax || y > u1 * hmax) continue;
      _pv.fromBufferAttribute(P, i).applyMatrix4(_pM);
      const d = nahe ? Math.hypot(_pv.x - nahe.x, _pv.y - nahe.y, _pv.z - nahe.z) : 0; if (d < bd) { bd = d; best = { x: _pv.x, y: _pv.y, z: _pv.z }; if (!nahe) break; }
    }
    return best;
  }
  KRAUT_BS = Object.fromEntries(Object.keys(ART).map(k => [k, (env.S.PLANTS[k] && env.S.PLANTS[k].bs) || []]));
  function geo(k) { let g = cache.get(k); if (!g && k === 'rasen') { g = rasenGeo(); cache.set(k, g); } if (!g) { const [id, st, v, q] = k.split(':'); g = baue(id, st, +v, q === 'f' ? 0.5 : 1); cache.set(k, g); } return g; }
  function setzen(liste) {
    aktiv = liste; stand++;
    for (const [key, m] of netze) if (!liste.has(key)) m.count = 0;
    for (const [key, L] of liste) {
      let m = netze.get(key);
      if (!m || m.instanceMatrix.count < L.length) { if (m) { gruppe.remove(m); m.dispose(); } m = new THREE.InstancedMesh(geo(key), mat, Math.max(8, Math.ceil(L.length * 1.5))); m.frustumCulled = false; m.receiveShadow = true; netze.set(key, m); gruppe.add(m); }
      L.forEach((e, k) => { const hell = e[5]; m.setMatrixAt(k, lage(e, _m)); if (typeof hell === 'number') _c.setScalar(0.9 + hell * 0.2); else _c.copy(hell); m.setColorAt(k, _c); });
      m.count = L.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
  // Wer am und im Wasser steht
  const TRITTFEST = { breitwegerich: 1, weissklee: 1, gaensebluemchen: 1, spitzwegerich: 1, loewenzahn: 1 };
  const PL = env.S.PLANTS || {}, IM_WASSER = { schilf: 1, rohrkolben: 1, froschloeffel: 1, schwertlilie: 1 };
  const nass = id => !!(PL[id] && (PL[id].ufer || PL[id].wet));
  function wasserWahl(plQ, randNah, x) { // Anteile an der Wasserfläche; was übrig bleibt, ist offenes Wasser
    const L = []; let sm = 0;
    for (const k in plQ) { if (!ART[k] || !PL[k]) continue; const m = PL[k].wasser ? plQ[k] / 0.25 : randNah && IM_WASSER[k] ? plQ[k] * 3 : 0; if (m > 0) { L.push([k, m]); sm += m; } }
    let y = x * Math.max(1, sm); for (const [k, m] of L) { y -= m; if (y <= 0) return k; } return null;
  }
  function uferWahl(plQ, x) { const L = Object.entries(plQ).filter(([k, v]) => v > 0.002 && ART[k] && nass(k) && !ART[k].schwimm), sm = L.reduce((a, [, v]) => a + v, 0); let y = x * sm; for (const [k, v] of L) { y -= v; if (y <= 0) return k; } return null; }
  function bachUfer(w, i) { // die Nasspflanzen der Nachbarflächen, gemittelt
    const o = {}, W = env.W, nb = [i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1, i - W, i + W].filter(j => j >= 0 && j < w.tiles.length);
    for (const j of nb) { const p = w.tiles[j].pl; if (p) for (const k in p) if (nass(k) && ART[k] && !ART[k].schwimm) o[k] = (o[k] || 0) + p[k] / nb.length; }
    return Object.keys(o).length ? o : null;
  }
  function neuSetzen(z) {
    const w = env.w(), s = w.season, hier = z.hier, liste = new Map();
    const gx0 = Math.floor(hier.x - R_NAH), gx1 = Math.ceil(hier.x + R_NAH), gz0 = Math.floor(hier.z - R_NAH), gz1 = Math.ceil(hier.z + R_NAH);
    for (let gx = gx0; gx <= gx1; gx++) for (let gz = gz0; gz <= gz1; gz++) {
      const ab = Math.hypot(gx + 0.5 - hier.x, gz + 0.5 - hier.z); if (ab > R_NAH) continue;
      const i = env.tileAt(gx + 0.5, gz + 0.5); if (i < 0) continue;
      const t = w.tiles[i], bach = t.t === 'bach', plQ = bach ? (t.pl && Object.keys(t.pl).length ? t.pl : bachUfer(w, i)) : t.pl;   // am Bach: was der Kern am Ufer wachsen lässt (ältere Spielstände: die Nasspflanzen der Nachbarflächen)
      if (!plQ || (t.t === 'hof' && !(env.S.bewuchs && env.S.bewuchs(w, i)))) continue;
      const r = rng(hash(gx, gz, (w.seed || 1) % 1e6 + w.year * 13 + s * 7)), pl = Object.entries(plQ).filter(([id, v]) => v > 0.002 && ART[id]);
      if (!pl.length) continue;
      const summe = pl.reduce((a, [, v]) => a + v, 0);
      // Kennt der Kern den Bewuchs, wächst jede Art in ihren Flecken (dieselben Zellen wie in der Nahansicht), am Rand weich verlaufend
      const B = env.S.bewuchs ? env.S.bewuchs(w, i) : null, tx = (i % env.W) * env.T, tz = Math.floor(i / env.W) * env.T, cs = env.T / 4;
      const zelle = (x, z) => Math.min(3, Math.max(0, Math.floor((x - tx) / cs))) + 4 * Math.min(3, Math.max(0, Math.floor((z - tz) / cs)));
      const deckF = B ? Math.min(1.6, Math.max(0.35, B.zellen[zelle(gx + 0.5, gz + 0.5)].deck / Math.max(0.05, Math.min(1, summe)))) : 1;
      const dichte = (bach ? 2.2 : t.t === 'wald' ? 1.1 : t.t === 'acker' ? 0.8 : t.t === 'hecke' ? 1.4 : t.t === 'hof' ? 1.2 : 3.0) * (t.weide ? 0.7 : 1) * deckF;
      const gh = env.grasHier && env.grasHier(t, s), grasH = gh ? gh.h : 0;
      const woZ = env.wasser ? env.wasser(gx + 0.5, gz + 0.5) : null;   // Röhricht und Uferstauden stehen gedrängt, dichter als die Wiese
      const amUfer = woZ && (woZ.teich ? woZ.d > woZ.wr - 1.8 && woZ.d < woZ.wr + 2.5 : woZ.d > 1.1 && woZ.d < 3.5);
      const nw = nachwuchs(t, s), n = Math.floor(dichte * (amUfer ? 2.2 : 1) + r());
      for (let k = 0; k < n; k++) {
        const px = gx + r(), pz = gz + r(); let id = pl[0][0];
        if (B) { const kr = B.zellen[zelle(px + (r() - 0.5) * 3, pz + (r() - 0.5) * 3)].kr; let sm = 0; for (const [a, m] of kr) if (ART[a]) sm += m; if (!sm) continue;
          let x = r() * sm; for (const [a, m] of kr) { if (!ART[a]) continue; x -= m; if (x <= 0) { id = a; break; } } }
        else { let x = r() * summe; for (const [pid, v] of pl) { x -= v; if (x <= 0) { id = pid; break; } } }
        const rs = r(), rv = r(), yaw = r() * 6.283, hell = r(), grr = r(), neu = r() < nw;
        if (id === 'gras' && rs < 0.6) continue; // Gras steht schon überall; hier kommen nur einzelne Horste mit Halmen dazu
        // Am Wasser: auf dem Teich nur Schwimmpflanzen (so dicht, wie der Kern sagt) und im flachen Rand Röhricht; am Ufer vor allem Nasspflanzen
        const wo = env.wasser ? env.wasser(px, pz) : null; let schwimmY = null;
        if (wo && wo.teich && wo.d < wo.wr - 0.15) { id = wasserWahl(plQ, wo.d > wo.wr - 1.8, r()); if (!id) continue; if (ART[id].schwimm) schwimmY = wo.y; }
        else if (wo && wo.bach) { if (wo.d < 1.1 || wo.d > 5) continue; if (!nass(id) && r() < 0.6) { const u = uferWahl(plQ, r()); if (u) id = u; } }
        else if (bach && !B) continue;
        else if (wo && wo.teich && !nass(id) && r() < 0.6) { const u = uferWahl(plQ, r()); if (u) id = u; }
        if (ART[id].schwimm && schwimmY == null) continue;
        if (env.frei && !env.frei(px, pz, !!wo)) continue;
        if (env.garten && env.garten(px, pz)) continue;
        { const ps = env.pfad ? env.pfad(px, pz) : 0; if (ps > 0 && !TRITTFEST[id] && r() < 0.4 + 0.6 * ps) continue; }   // auf dem Pfad bleiben nur Trittpflanzen
        let st = stadiumVon(id, s, rs); if (!st) continue;
        if (neu && st !== 'rosette') st = ART[id].ros && !ART[id].gras ? 'rosette' : 'jung';
        const sp = env.spur ? env.spur(px, pz) : null; if (sp === 'weg') continue; if (sp === 'gepflueckt' && st === 'bluete') st = 'jung'; if (sp === 'gesammelt' && st === 'samen') st = 'gerippe'; // was du ausgerissen oder gepflückt hast
        const q = Math.hypot(px - hier.x, pz - hier.z) < R_FEIN ? 'n' : 'f';
        if (q === 'f' && (st === 'rosette' || st === 'winter') && grasH > 0.3) continue; // im hohen Gras weiter weg nicht zu sehen
        if (st === 'winter' && env.schnee && env.schnee(px, pz) > 0.5) continue; // unter dem Schnee
        const key = `${id}:${st}:${Math.floor(rv * 3)}:${q}`, gr = (0.8 + grr * 0.4) * (neu ? 0.8 : 1);
        if (!liste.has(key)) liste.set(key, []); liste.get(key).push([px, schwimmY != null ? schwimmY + 0.02 : env.hoehe(px, pz) - 0.01, pz, yaw, gr, hell]);
      }
      // feines Gras; am Rand wird es kleiner, dort wachsen die groben Büschel wieder heraus
      if (gh && gh.d > 0.04) {
        const ng = Math.round(gh.d * 4.5 + r() * 0.8);
        for (let k = 0; k < ng; k++) {
          const px = gx + r(), pz = gz + r(), yaw = r() * 6.283, hr = 0.7 + r() * 0.6, hv = r(), d = Math.hypot(px - hier.x, pz - hier.z);
          if (env.frei && !env.frei(px, pz)) continue;
          { const ps = env.pfad ? env.pfad(px, pz) : 0; if (ps > 0 && r() < 0.3 + 0.65 * ps) continue; }   // auf dem Pfad ist das Gras niedergetreten
          const rand = 1 - glatt(R_NAH - 3, R_NAH + 0.5, d); if (rand < 0.05) continue;
          const ig = env.garten ? env.garten(px, pz) : 0; if (ig === 2) continue;
          const c = gh.c.clone(); c.offsetHSL((hv - 0.5) * 0.04, 0, (r() - 0.5) * 0.08);
          const sn = s === 3 && env.schnee ? env.schnee(px, pz) : 0; if (sn > 0.8 && r() < 0.6) continue;
          if (!liste.has('rasen')) liste.set('rasen', []); liste.get('rasen').push([px, env.hoehe(px, pz) - 0.02, pz, yaw, (0.8 + hv * 0.5) * rand, c, gh.h * hr * rand * (1 - sn * 0.5) * (ig ? 0.35 : 1)]);
        }
      }
    }
    // Pflanzungen
    for (const gtn of (env.gaerten ? env.gaerten() : [])) {
      const ga = w.tiles[gtn.i].garten; if (!ga) continue;
      for (const bt of gtn.beete) {
        const dx = Math.max(bt.x0 - hier.x, 0, hier.x - bt.x0 - bt.w), dz = Math.max(bt.z0 - hier.z, 0, hier.z - bt.z0 - bt.d); if (Math.hypot(dx, dz) > R_NAH) continue;
        beetPflanzen(env.S, bt, gtn.i, s, w.year, ga, (id, st, px, pz, j3, j4, j5) => {
          const d = Math.hypot(px - hier.x, pz - hier.z); if (d > R_NAH) return;
          if (st === 'winter' && env.schnee && env.schnee(px, pz) > 0.5) return;
          const key = `${id}:${st}:${j3 < 0.5 ? 0 : 1}:${d < R_FEIN ? 'n' : 'f'}`;
          if (!liste.has(key)) liste.set(key, []); liste.get(key).push([px, env.hoehe(px, pz) + 0.03, pz, j4 * 6.283, 0.9 + j5 * 0.2, j5]);
        });
        if (ga.pflege === 'wild' && s > 0 && s < 3) { // ein paar Wildkräuter zwischen den Kulturen
          const t = w.tiles[gtn.i], pl = Object.entries(t.pl || {}).filter(([id, v]) => v > 0.01 && ART[id] && id !== 'gras'); if (!pl.length) continue;
          const r = rng(hash(gtn.i, bt.rn ?? bt.n, w.year + 7)), n = Math.round(bt.w * bt.d * 0.5);
          for (let k = 0; k < n; k++) { const px = bt.x0 + r() * bt.w, pz = bt.z0 + r() * bt.d, id = pl[Math.floor(r() * pl.length)][0], rs = r(), hv = r(), st = stadiumVon(id, s, rs), d = Math.hypot(px - hier.x, pz - hier.z); if (!st || d > R_NAH) continue;
            const key = `${id}:${st}:${hv < 0.5 ? 0 : 1}:${d < R_FEIN ? 'n' : 'f'}`; if (!liste.has(key)) liste.set(key, []); liste.get(key).push([px, env.hoehe(px, pz) + 0.03, pz, hv * 6.283, 0.8, hv]); }
        }
      }
    }
    budget(liste);
    setzen(liste);
  }
  // Höchstens so viele Dreiecke; wird es mehr, fallen zuerst Pflanzen am Rand weg, dann auch nähere
  const BUDGET = 380000;
  function budget(liste) {
    let nah = 0, fern = 0, gras = 0;
    for (const [key, L] of liste) { const d = geo(key).attributes.position.count / 3 * L.length; if (key === 'rasen') gras += d; else if (key.endsWith(':n')) nah += d; else fern += d; }
    const frei = BUDGET * (R_NAH / 11) - gras; if (nah + fern <= frei) return;
    let kn = 1, kf = fern ? (frei - nah) / fern : 1; if (kf < 0.3) { kf = 0.3; kn = Math.max(0.25, (frei - fern * kf) / nah); }
    for (const [key, L] of liste) { if (key === 'rasen') continue; const k = key.endsWith(':n') ? kn : kf; if (k >= 1) continue; liste.set(key, L.filter(e => (e[5] * 7.13) % 1 < k)); }
  }
  // Bildrate beobachten: kommt das Gerät nicht mit, rückt der Rand der genauen Pflanzen näher heran
  function bildrate() {
    const jetzt = performance.now(), dt = tAlt ? (jetzt - tAlt) / 1000 : 0; tAlt = jetzt;
    if (!dt || dt > 0.5 || window.__test3d || document.hidden) return false;
    ft = ft * 0.95 + dt * 0.05;
    if (ft > 1 / 26) { zuLangsam += dt; schnell = 0; } else if (ft < 1 / 50) { schnell += dt; zuLangsam = 0; } else { zuLangsam = Math.max(0, zuLangsam - dt); schnell = 0; }
    if (zuLangsam > 4 && R_NAH > 6.5) { R_NAH -= 1.5; R_FEIN = Math.max(3.5, R_FEIN - 0.7); zuLangsam = 0; ft = 1 / 40; return true; }
    if (schnell > 12 && R_NAH < 11) { R_NAH = Math.min(11, R_NAH + 1.5); R_FEIN = Math.min(5.5, R_FEIN + 0.7); schnell = 0; return true; }
    return false;
  }
  function update(z) {
    const w = env.w(), k = w.year + ':' + w.season + ':' + (w.seed || 1);
    if (bildrate()) mitte = null;
    uW.value = 0.35 + Math.min(1.2, z.wind || 0) * 0.9;
    if (k !== schl) { schl = k; mitte = null; }
    if (festgehalten) return;
    if (!mitte || Math.hypot(z.hier.x - mitte.x, z.hier.z - mitte.z) > 2) { mitte = { x: z.hier.x, z: z.hier.z }; neuSetzen(z); }
  }
  function herbarium(ids, stadium, x0, z0, abstand = 0.35, q = 'n') { // nur zum Prüfen der Gestalten
    const liste = new Map();
    ids.forEach((id, k) => { const key = `${id}:${stadium}:1:${q}`, x = x0 + (k % 8) * abstand, zz = z0 - Math.floor(k / 8) * abstand * 1.4; if (!liste.has(key)) liste.set(key, []); liste.get(key).push([x, env.hoehe(x, zz), zz, 0.3, 1, 0.5]); });
    setzen(liste); festgehalten = true;
  }
  function dreiecke() { let n = 0; for (const [k, m] of netze) n += m.count * geo(k).attributes.position.count / 3; return n; }
  // nach einer Tat im Tal: alles neu setzen, die Formen bleiben im Speicher
  function neu() { schl = ''; mitte = null; }
  return { gruppe, update, neu, herbarium, dreiecke, pflanzen, punktAuf, stand: () => stand, radius: () => R_NAH, ART, info: () => ({ dreiecke: dreiecke(), netze: [...netze.values()].filter(m => m.count).length, arten: [...netze.entries()].filter(([, m]) => m.count).map(([k, m]) => k + '×' + m.count) }) };
}

export { baue as _baue, ART as _ART };
// Werkzeug für andere Pflanzenbauer (Sträucher, später Bäume)
// Beschreiben statt benennen: wie eine Pflanze aussieht, bevor man ihren Namen kennt
export function farbwort(hex) {
  const c = new THREE.Color(hex), h = {}; c.getHSL(h, THREE.SRGBColorSpace); const H = h.h * 360, S = h.s, L = h.l;
  if (L > 0.82 || (S < 0.18 && L > 0.6)) return 'weißen'; if (L < 0.16) return 'schwarzen'; if (S < 0.18) return 'grauen';
  if (H < 15 || H >= 345) return L > 0.68 ? 'rosa' : L < 0.3 ? 'dunkelroten' : 'roten'; if (H < 40) return L < 0.35 ? 'braunen' : L > 0.7 ? 'rosa' : 'orangen';
  if (H < 68) return L < 0.3 ? 'braunen' : 'gelben'; if (H < 170) return 'grünen'; if (H < 255) return L < 0.3 ? 'dunkelblauen' : 'blauen'; if (H < 300) return 'violetten'; return L > 0.62 ? 'rosa' : 'purpurnen';
}
export const BLATTWORT = { oval: 'ovalen', herz: 'herzförmigen', eiche: 'gelappten', ahorn: 'handförmig gelappten', finger: 'gefingerten', fieder: 'gefiederten', rhombus: 'rautenförmigen', lanzett: 'schmalen', gesaegt: 'gesägten', rund: 'runden', facher: 'fächerförmigen', ginkgo: 'fächerförmigen', klee: 'dreiteiligen', fein: 'fein zerteilten', spatel: 'spateligen', zahn: 'gezähnten', spiess: 'spießförmigen', niere: 'nierenförmigen', runzel: 'runzligen' };
const BLUETENWORT = { kopf: 'Blütenköpfchen', erbse: 'Schmetterlingsblüten', traube: 'Blütentrauben', korb: 'Korbblüten', korbvoll: 'Korbblüten', knopf: 'knopfartigen Blüten', schirm: 'Blütenschirmen', dolde: 'Dolden',
  rispe: 'Rispen', sternkugel: 'Sternblüten in Kugeln', kaetzchen: 'hängenden Blütenständen', schale: 'schalenförmigen Blüten', korbfransen: 'gefransten Blüten', aehre: 'Blütenähren', wickel: 'eingerollten Blütenständen',
  quirlaehre: 'Lippenblüten in Quirlen', glockenreihe: 'Glöckchen', wegaehre: 'schmalen Ähren', wegkopf: 'kurzen Ähren', krokus: 'Kelchblüten ohne Blätter', glocken: 'großen Glocken', distel: 'Distelköpfen', walze: 'Blütenwalzen' };
export function krautAussehen(id, st) {
  const A = ART[id]; if (!A) return 'eine Pflanze';
  if (A.gras) return st === 'bluete' ? 'Gräser mit Blütenrispen' : st === 'gerippe' ? 'trockene Halme' : 'Gräser';
  if (A.schachtel) return 'ein Kraut wie ein kleines Tannenbäumchen';
  if (A.wf) return ({ schilf: st === 'bluete' ? 'hohe Halme mit dunklen, fedrigen Rispen' : st === 'gerippe' || st === 'samen' ? 'hohe, trockene Halme mit silbrigen Rispen' : 'hohe Halme mit langen, überhängenden Blättern',
    rohrkolben: st === 'jung' ? 'hohe, schmale, aufrechte Blätter' : st === 'gerippe' ? 'ein zerfaserter Kolben voller Samenwolle' : 'schmale Blätter und ein brauner Kolben',
    schwertlilie: st === 'bluete' ? 'ein Fächer aus Schwertblättern mit gelben Blüten' : 'ein Fächer aus schwertförmigen Blättern',
    seerose: st === 'bluete' ? 'runde Schwimmblätter und eine weiße Blüte' : 'runde Blätter, die auf dem Wasser liegen',
    laichkraut: 'ovale Blätter, die auf dem Wasser schwimmen', wasserlinse: 'eine grüne Decke aus winzigen Blättchen',
    hornblatt: 'dunkle, quirlige Triebe dicht unter der Oberfläche' })[A.wf];
  if (st === 'gerippe') return 'ein vertrockneter Stängel';
  if (st === 'samen') return id === 'loewenzahn' ? 'eine Pusteblume' : A.frucht === 'kapsel' ? 'ein Kraut mit Samenkapseln' : 'ein Kraut mit Samenständen';
  const blatt = A.ros ? A.ros[1] : A.sb ? A.sb[2] : null, bw = BLATTWORT[blatt];
  if (st === 'rosette' || st === 'winter') return bw ? `eine Rosette aus ${bw} Blättern` : 'eine Blattrosette';
  if (st === 'knospe') return 'ein Kraut mit Knospen';
  if (st === 'bluete' && A.bl) { const f = farbwort(A.bl[1]), b = BLUETENWORT[A.bl[0]] || 'Blüten'; return A.bl[0] === 'kaetzchen' ? `ein Kraut mit ${b}` + (bw ? ` und ${bw} Blättern` : '') : `ein Kraut mit ${f} ${b}`; }
  return bw ? `ein Kraut mit ${bw} Blättern` : 'ein junges Kraut';
}
export const werkzeug = { Bau, rahmen, add, mul, norm, cross, dirA, C, rng, hash, lerp, clamp, OBEN, kleeblatt, handblatt, glatt, FORM };
