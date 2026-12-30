// Lauschendes Tal zu Fuß – Bäume in der Nähe (Stufe 7)
// Zwei Bauweisen wie in der Natur: Bäume mit durchgehendem Leittrieb und seitlichen Ästen (Fichte, Birke, Pappel, Kiefer)
// und Bäume, deren Stamm sich in wenige Hauptäste teilt (Eiche, Buche, Linde, Apfel). Laub sitzt in Klumpen an den Zweigen,
// Nadelbäume tragen flache Nadelpolster entlang der Äste. Im Winter stehen die Laubbäume kahl, mit allen Zweigen.
// Nur in der Nähe stehen die genauen Bäume; weiter weg bleiben die einfachen Kronen.
import * as THREE from 'three';
import { werkzeug, farbwort, BLATTWORT } from './kraeuter.js';
const { Bau, rahmen, add, mul, norm, cross, C, rng, hash, lerp, clamp, OBEN, FORM } = werkzeug;

// Href: Bezugshöhe. typ: 'leit' (Leittrieb mit Seitenästen) oder 'krone' (Hauptäste). st: Kronenansatz (Anteil der Höhe).
// dick: Stammradius je Höhe. aeste: Seitenäste (leit) oder Hauptäste (krone). winkel: Astwinkel zur Senkrechten.
// profil: Umriss bei 'leit'. breit: Kronenradius je Höhe. bogen: Überhängen. verz/tief/lf: Verzweigung. zick: knorrige Äste.
// kl: Laubklumpen je Höhe. flach: Klumpen flacher (Nadelpolster). haengen: hängende Zweige. spaet: treibt spät aus.
const ARTEN = {
  eiche: { Href: 22, typ: 'krone', st: 0.28, dick: 0.03, rinde: '#57483a', aeste: 5, winkel: 1.0, breit: 0.42, bogen: 0.05, verz: 3, tief: 3, lf: 0.62, zick: 0.5, kl: 0.05, laub: '#4a6a30', spaet: 0.5, borke: 10, blatt: ['eiche', 0.11, 0.07] },
  buche: { Href: 25, typ: 'krone', st: 0.33, dick: 0.022, rinde: '#8d8c84', aeste: 5, winkel: 0.6, breit: 0.36, bogen: 0.18, verz: 3, tief: 3, lf: 0.62, zick: 0.12, kl: 0.05, laub: '#4f7a30', borke: 1, blatt: ['oval', 0.08, 0.05] },
  birke: { Href: 20, typ: 'leit', st: 0.3, dick: 0.015, rinde: '#e6e2d8', birke: 1, aeste: 20, winkel: 0.75, profil: 'oval', breit: 0.2, bogen: 0.5, verz: 2, tief: 2, lf: 0.6, zick: 0.15, kl: 0.034, laub: '#6a9a3a', haengen: 1, borke: 3, blatt: ['rhombus', 0.055, 0.045] },
  linde: { Href: 24, typ: 'krone', st: 0.28, dick: 0.024, rinde: '#5a5048', aeste: 6, winkel: 0.7, breit: 0.38, bogen: 0.15, verz: 3, tief: 3, lf: 0.6, zick: 0.15, kl: 0.055, laub: '#4f7a30', bluete: [1, '#e8e2a0', 'tint'], borke: 2, blatt: ['herz', 0.08, 0.075] },
  bergahorn: { Href: 22, typ: 'krone', st: 0.32, dick: 0.023, rinde: '#7a7468', aeste: 5, winkel: 0.65, breit: 0.38, bogen: 0.1, verz: 3, tief: 3, lf: 0.6, zick: 0.15, kl: 0.055, laub: '#4a7a2e', borke: 5, blatt: ['ahorn', 0.12, 0.12] },
  spitzahorn: { Href: 20, typ: 'krone', st: 0.3, dick: 0.022, rinde: '#5a5048', aeste: 5, winkel: 0.7, breit: 0.4, bogen: 0.1, verz: 3, tief: 3, lf: 0.6, zick: 0.15, kl: 0.055, laub: '#4f7a2e', bluete: [0, '#c8d860', 'tint'], borke: 2, blatt: ['ahorn', 0.12, 0.13] },
  esche: { Href: 25, typ: 'krone', st: 0.38, dick: 0.02, rinde: '#7d7a70', aeste: 4, winkel: 0.5, breit: 0.32, bogen: 0.15, verz: 2, tief: 3, lf: 0.62, zick: 0.2, kl: 0.045, laub: '#5a8a3a', spaet: 1, borke: 9, blatt: ['fieder', 0.25, 0.03] },
  ulme: { Href: 25, typ: 'krone', st: 0.3, dick: 0.022, rinde: '#5a5048', aeste: 4, winkel: 0.42, breit: 0.4, bogen: 0.45, verz: 3, tief: 3, lf: 0.6, zick: 0.2, kl: 0.05, laub: '#4f7a30', borke: 2, blatt: ['gesaegt', 0.1, 0.055] },
  erle: { Href: 18, typ: 'leit', st: 0.2, dick: 0.016, rinde: '#4c4438', aeste: 22, winkel: 0.95, profil: 'oval', breit: 0.24, bogen: 0.1, verz: 2, tief: 2, lf: 0.55, zick: 0.2, kl: 0.042, laub: '#3f6a2e', zapfen: ['#3a2e26', 0.012], borke: 5, blatt: ['rund', 0.08, 0.075] },
  pappel: { Href: 26, typ: 'leit', st: 0.15, dick: 0.017, rinde: '#6a6458', aeste: 34, winkel: 0.32, profil: 'saeule', breit: 0.11, bogen: 0, verz: 2, tief: 2, lf: 0.5, zick: 0.1, kl: 0.046, laub: '#5a8a3a', borke: 2, blatt: ['rhombus', 0.08, 0.07] },
  kirsche: { Href: 15, typ: 'krone', st: 0.38, dick: 0.022, rinde: '#6a4a40', ringe: '#8a6a58', aeste: 4, winkel: 0.62, breit: 0.36, bogen: 0.12, verz: 3, tief: 3, lf: 0.6, zick: 0.15, kl: 0.06, laub: '#4f7a30', bluete: [0, '#fbf6f2', 'wolke'], frucht: [[1], ['#a81a24'], 0.012], borke: 4, blatt: ['gesaegt', 0.1, 0.05] },
  wildapfel: { Href: 8, typ: 'krone', st: 0.3, dick: 0.03, rinde: '#5e4b3a', aeste: 4, winkel: 0.95, breit: 0.5, bogen: 0.25, verz: 3, tief: 3, lf: 0.6, zick: 0.45, kl: 0.085, laub: '#4f7a34', bluete: [0, '#f6e3e8', 'wolke'], frucht: [[2], ['#a8b040', '#c8a040'], 0.022], borke: 5, blatt: ['oval', 0.07, 0.045] },
  apfelbaum: { Href: 7, typ: 'krone', st: 0.3, dick: 0.035, rinde: '#5e4b3a', aeste: 4, winkel: 1.0, breit: 0.55, bogen: 0.3, verz: 3, tief: 3, lf: 0.6, zick: 0.4, kl: 0.09, laub: '#4f7a34', bluete: [0, '#f4dfe4', 'wolke'], frucht: [[2], ['#c8302a', '#d8b040', '#b8402a'], 0.04], borke: 5, blatt: ['oval', 0.08, 0.05] },
  eberesche: { Href: 10, typ: 'krone', st: 0.35, dick: 0.02, rinde: '#7a7468', aeste: 4, winkel: 0.55, breit: 0.32, bogen: 0.1, verz: 3, tief: 3, lf: 0.6, zick: 0.15, kl: 0.065, laub: '#4f7a34', bluete: [1, '#f2efdc', 'dolde'], frucht: [[2], ['#e0501e'], 0.009, 'dolde'], borke: 1, blatt: ['fieder', 0.18, 0.018] },
  salweide: { Href: 8, typ: 'krone', st: 0.2, dick: 0.025, rinde: '#6a6458', aeste: 5, winkel: 0.6, breit: 0.45, bogen: 0.1, verz: 3, tief: 3, lf: 0.6, zick: 0.2, kl: 0.075, laub: '#6a8a5a', bluete: [0, '#e2d466', 'kahl'], borke: 9, blatt: ['oval', 0.09, 0.05] },
  weide: { Href: 16, typ: 'krone', st: 0.3, dick: 0.03, rinde: '#6a6050', aeste: 5, winkel: 0.55, breit: 0.42, bogen: 0.4, verz: 3, tief: 3, lf: 0.6, zick: 0.2, kl: 0.06, laub: '#8aa274', haengen: 0.5, borke: 10, blatt: ['lanzett', 0.1, 0.018] },
  walnuss: { Href: 18, typ: 'krone', st: 0.3, dick: 0.03, rinde: '#9a948a', aeste: 5, winkel: 0.9, breit: 0.5, bogen: 0.1, verz: 3, tief: 3, lf: 0.6, zick: 0.25, kl: 0.07, laub: '#4f7a34', spaet: 1, frucht: [[1, 2], ['#a8c858', '#9cbe4c'], 0.034, null, { 2: { p: 0.3, farben: ['#4e4a2c', '#6a6a34'] } }], borke: 9, blatt: ['fieder', 0.3, 0.05] },
  rosskastanie: { Href: 22, typ: 'krone', st: 0.28, dick: 0.026, rinde: '#5a5048', aeste: 6, winkel: 0.7, breit: 0.42, bogen: 0.3, verz: 3, tief: 3, lf: 0.6, zick: 0.15, kl: 0.065, laub: '#3f6a2a', bluete: [0, '#f6f2e6', 'kerze'], frucht: [[2], ['#7a8a3a'], 0.03], borke: 5, blatt: ['finger', 0.18, 0.06] },
  esskastanie: { Href: 20, typ: 'krone', st: 0.3, dick: 0.03, rinde: '#5a4a3a', aeste: 5, winkel: 0.85, breit: 0.48, bogen: 0.1, verz: 3, tief: 3, lf: 0.6, zick: 0.3, kl: 0.06, laub: '#4a7a2e', frucht: [[2], ['#a8b040'], 0.03], borke: 8, blatt: ['gesaegt', 0.18, 0.05] },
  robinie: { Href: 20, typ: 'krone', st: 0.35, dick: 0.022, rinde: '#6a5a4a', aeste: 4, winkel: 0.6, breit: 0.36, bogen: 0.15, verz: 3, tief: 3, lf: 0.6, zick: 0.4, kl: 0.04, laub: '#6a9a40', spaet: 1, bluete: [1, '#f4f2e8', 'tint'], borke: 10, blatt: ['fieder', 0.2, 0.025] },
  ginkgo: { Href: 18, typ: 'leit', st: 0.25, dick: 0.018, rinde: '#7a7064', aeste: 14, winkel: 0.85, profil: 'oval', breit: 0.24, bogen: 0, verz: 2, tief: 2, lf: 0.55, zick: 0.25, kl: 0.05, laub: '#6a9a3a', borke: 2, blatt: ['facher', 0.06, 0.07] },
  fichte: { Href: 28, typ: 'leit', st: 0.08, dick: 0.018, rinde: '#5b4636', nadel: 1, quirl: 5, aeste: 60, winkel: 1.72, profil: 'kegel', breit: 0.14, bogen: 0.25, verz: 2, tief: 2, lf: 0.42, zick: 0.1, kl: 0.033, flach: 0.42, fuell: 1, laub: '#2f4a2a', zapfen: ['#6a4a30', 0.03, 'haengt'], borke: 6 },
  tanne: { Href: 30, typ: 'leit', st: 0.1, dick: 0.019, rinde: '#9a9a92', nadel: 1, quirl: 5, aeste: 55, winkel: 1.6, profil: 'kegel', breit: 0.14, bogen: 0.05, verz: 2, tief: 2, lf: 0.42, zick: 0.08, kl: 0.033, flach: 0.38, fuell: 1, laub: '#2e4e30', zapfen: ['#5a5a40', 0.03, 'steht'], borke: 7 },
  douglasie: { Href: 32, typ: 'leit', st: 0.12, dick: 0.019, rinde: '#5a4636', nadel: 1, quirl: 5, aeste: 55, winkel: 1.65, profil: 'kegel', breit: 0.15, bogen: 0.2, verz: 2, tief: 2, lf: 0.42, zick: 0.1, kl: 0.033, flach: 0.42, fuell: 1, laub: '#355a34', zapfen: ['#7a5a3a', 0.025, 'haengt'], borke: 10 },
  eibe: { Href: 10, typ: 'krone', st: 0.12, dick: 0.04, rinde: '#7a4a3a', nadel: 1, aeste: 7, winkel: 0.8, breit: 0.35, bogen: 0.1, verz: 3, tief: 3, lf: 0.6, zick: 0.2, kl: 0.07, laub: '#24402a', frucht: [[2], ['#d82a3a'], 0.006], borke: 5 },
  kiefer: { Href: 25, typ: 'leit', st: 0.6, dick: 0.016, rinde: '#5a4636', rinde2: '#c87a48', nadel: 1, aeste: 18, winkel: 1.35, profil: 'schirm', breit: 0.22, bogen: -0.1, verz: 2, tief: 2, lf: 0.55, zick: 0.45, kl: 0.07, flach: 0.5, laub: '#3f5a30', zapfen: ['#7a5a3a', 0.02, 'haengt'], borke: 5 }
};
const LAUBMUSTER = { eiche: 3, buche: 1, birke: 7, linde: 2, bergahorn: 4, spitzahorn: 4, esche: 6, ulme: 9, erle: 10, pappel: 7, kirsche: 9, wildapfel: 1, apfelbaum: 1, eberesche: 6, salweide: 1, weide: 8, walnuss: 6, rosskastanie: 5, esskastanie: 9, robinie: 6, ginkgo: 11 };
export function stammRadius(id, h) {   // so dick ist der Stamm am Fuß, genau wie ihn machBaeume baut und skaliert
  const A = ARTEN[id]; if (!A) return 0.06 + h * 0.016; const jung = h < A.Href * 0.45, Hb = jung ? A.Href * 0.4 : A.Href;
  return Hb * A.dick * (jung ? 0.8 : 1) * Math.min(1.6, Math.max(0.3, h / Hb));
}
export function laubTyp(id, L) { const f = LAUBMUSTER[id]; return f ? 20 + f + Math.min(0.95, L) : 0; }
const HERBST = { buche: '#b86a2a', eiche: '#9c7a32', birke: '#e1b93a', bergahorn: '#d6982c', spitzahorn: '#e07a26', linde: '#d2b04a', esche: '#a6a35a', erle: '#6d7a3a', eberesche: '#d0502a', kirsche: '#c8462a', wildapfel: '#c99a3a', apfelbaum: '#b9963a', pappel: '#d9c049', weide: '#b9b052', salweide: '#b0a94e', walnuss: '#a8903a', rosskastanie: '#b8702a', esskastanie: '#c8962a', robinie: '#c8b84a', ulme: '#c8a83a', ginkgo: '#e8c830' };

// Blattformen der Bäume: einfache Formen aus dem Baukasten, dazu Ahorn (gelappt), Rosskastanie (gefingert), Fiederblätter und Ginkgo
FORM.rhombus = t => (t < 0.4 ? t / 0.4 : (1 - t) / 0.6) * 0.5 * (1 + 0.08 * Math.sign(Math.sin(t * 40)));
FORM.facher = t => Math.pow(t, 0.7) * 0.6 * (t > 0.9 ? 0.55 : 1);
function blattForm(b, form, m, richt, seite, L, B, col, oben = OBEN, grob = false) {
  if (grob) { if (form === 'fieder' || form === 'finger' || form === 'ahorn') { b.blatt(m, richt, seite, form === 'fieder' ? L * 0.6 : L * 0.9, form === 'fieder' ? B * 3 : L * 0.7, form === 'ahorn' ? 'eiche' : 'oval', col, 0.03, 2, oben); return; } b.blatt(m, richt, seite, L, B, form, col, 0.03, 2, oben); return; }
  const nrm = norm(cross(seite, richt)), inEbene = a => norm(add(mul(richt, Math.cos(a)), mul(seite, Math.sin(a))));
  if (form === 'ahorn') { const c0 = add(m, mul(richt, L * 0.3)); b.roehre([m, c0], 0.0012, 0.0009, col, 3); for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.62, d = inEbene(a); b.blatt(c0, d, norm(cross(nrm, d)), L * 0.75 * (1 - Math.abs(k - 2) * 0.2), B * 0.36, 'lanzett', col, 0.02, 2, oben); } return; }
  if (form === 'finger') { const c0 = add(m, mul(richt, L * 0.6)); b.roehre([m, c0], 0.0016, 0.0011, col, 3); for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.55, d = inEbene(a); b.blatt(c0, d, norm(cross(nrm, d)), L * (1 - Math.abs(k - 2) * 0.18), B, 'spatel', col, 0.03, 2, oben); } return; }
  if (form === 'fieder') { const e = add(m, mul(richt, L)); b.roehre([m, e], 0.0012, 0.0008, col, 3); for (let j = 1; j <= 2; j++) for (const sg of [1, -1]) { const q2 = add(m, mul(richt, L * j / 3)), d = norm(add(mul(seite, sg), mul(richt, 0.35))); b.blatt(q2, d, norm(cross(nrm, d)), B * 2.2, B * 0.9, 'oval', col, 0.02, 2, oben); } b.blatt(e, richt, seite, B * 2.2, B * 0.9, 'oval', col, 0.02, 2, oben); return; }
  b.blatt(m, richt, seite, L, B, form, col, 0.03, form === 'eiche' ? 7 : 3, oben);
}
// Laubklumpen wie bei den Sträuchern
const IKO = (() => { const t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]; return { v, f }; })();
export function klumpen(b, m, R, col, r, flach = 0.8, dreh = 0) {
  const ca = Math.cos(dreh), sa = Math.sin(dreh), laub = b.rindeTyp > 19.5 && b.rindeTyp < 31.5;
  if (laub) { b.kern = m; b.kerne.push([m[0], m[1], m[2], R]); } // in der Nähe weicht der Klumpen einem echten Zweig
  const P = IKO.v.map(q => { const k = R * (0.8 + r() * 0.4), x = q[0] * k, z = q[2] * k; return [m[0] + x * ca - z * sa, m[1] + q[1] * k * flach, m[2] + x * sa + z * ca]; });
  for (const [a, c, d] of IKO.f) { const z = mul(add(add(P[a], P[c]), P[d]), 1 / 3); b.tri(P[a], P[c], P[d], col.clone().offsetHSL(0, 0, (r() - 0.5) * 0.06), [z[0] - m[0], z[1] - m[1], z[2] - m[2]], 0.3); }
  b.kern = null;
}
// ---------- Ein echter Zweig mit Blättern (für die Nähe) ----------
// Er ersetzt einen Laubklumpen, wenn man ihm nah kommt: einige Zweige von innen nach außen, wechselständig belaubt,
// dazu kurze Seitentriebe, Blüten zur Blütezeit. Jedes Blatt wird ein wenig anders.
export function baueLaubzweig(o) {
  const b = new Bau(), r = rng(hash(o.seed, o.v * 13 + 5, o.s * 7 + 3)); b.zufall = r; b.unruhe = 1;
  const R = o.R, L = o.L * (o.s === 0 ? 0.82 : 1), B = o.B * (o.s === 0 ? 0.82 : 1), holz = C(o.holz || '#5a4a3a'), bl = o.bluete, gruen = C(o.laub);
  const blattFarbe = () => {
    let c = gruen.clone();
    if (o.s === 0) c.lerp(C('#a8d060'), 0.3 + r() * 0.15);
    if (o.s === 2 && o.herbst) { const h = r(); c = h < 0.55 ? C(o.herbst) : h < 0.8 ? C(o.herbst).lerp(C('#7a5a3a'), 0.4) : gruen.clone().lerp(C(o.herbst), 0.4); }
    return c.offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.08, (r() - 0.5) * 0.12);
  };
  const blatt = (p, td, k) => { // Blatt mit Stiel an einem Zweigpunkt
    const sw = norm(cross(OBEN, td)), seite = k % 2 ? sw : mul(sw, -1), a = (r() - 0.5) * 0.8;
    const ri = norm(add(add(mul(td, 0.45), mul(seite, 0.85)), [Math.sin(a) * 0.3, 0.2 - r() * 0.45, Math.cos(a) * 0.3]));
    const st = add(p, mul(ri, L * 0.15)), sc = gruen.clone().lerp(holz, 0.3), sb = mul(norm(cross(ri, OBEN)), Math.max(0.001, L * 0.012)); b.tri(add(p, sb), st, add(p, mul(sb, -1)), sc, OBEN, 0.5); // Blattstiel
    const gr = 0.8 + r() * 0.4; blattForm(b, o.form, st, ri, norm(cross(OBEN, ri)), L * gr, B * gr, blattFarbe(), OBEN, o.einfach && !['eiche', 'ahorn', 'finger', 'fieder'].includes(o.form));
  };
  const bluete = p => {
    if (!bl) return; const c = C(bl.farbe);
    if (bl.art === 'wolke' || bl.art === 'rose' || bl.art === 'stern' || bl.art === 'klein') { const n = bl.art === 'wolke' ? 3 + Math.floor(r() * 3) : 1, g = bl.art === 'rose' ? 0.028 : bl.art === 'wolke' ? 0.016 : 0.008;
      for (let i = 0; i < n; i++) { const m = add(p, [(r() - 0.5) * 0.06, r() * 0.03, (r() - 0.5) * 0.06]), R2 = rahmen(norm([r() - 0.5, 1, r() - 0.5])); for (let j = 0; j < 5; j++) { const a = j * 1.257 + r() * 0.2; b.blatt(m, R2.D(a, 0.3), R2.S(a), g * (0.85 + r() * 0.3), g * 0.9, 'rund', c.clone().offsetHSL(0, 0, (r() - 0.5) * 0.06), 0, 2, R2.n); } b.ball(add(m, mul(R2.n, 0.003)), g * 0.18, C('#e8c840'), 0.6, 2, 4); } }
    else if (bl.art === 'dolde' || bl.art === 'schirm') { const n = bl.art === 'schirm' ? 22 : 10, rr = bl.art === 'schirm' ? 0.08 : 0.03; for (let i = 0; i < n; i++) { const a = i * 2.4, q = rr * Math.sqrt((i + 0.5) / n); b.scheibe(add(p, [Math.cos(a) * q, 0.02 - q * q * 3, Math.sin(a) * q]), 0.007, c, 5, 0.002); } }
    else if (bl.art === 'kerze') { b.roehre([p, add(p, [0, 0.22, 0])], 0.045, 0.004, c, 6); }
    else if (bl.art === 'tint' || bl.art === 'traube' || bl.art === 'glocke' || bl.art === 'erbse') { for (let i = 0; i < 6; i++) b.ball(add(p, [(r() - 0.5) * 0.04, -0.01 - i * 0.012, (r() - 0.5) * 0.04]), 0.005, c, 1.1, 2, 4); }
  };
  const nTw = 5 + Math.floor(r() * 3), blaetterMal = bl && bl.art === 'wolke' ? 0.55 : 1;
  for (let t = 0; t < nTw; t++) {
    const a = t / nTw * 6.283 + r() * 0.8, el = -0.3 + r() * 0.95, d = norm([Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)]);
    const len = R * (1.0 + r() * 0.3), pts = [mul(d, -R * 0.35)]; let dd = d;
    for (let i = 1; i <= 4; i++) { dd = norm(add(dd, [(r() - 0.5) * 0.4, 0.04 - 0.14 * i / 4, (r() - 0.5) * 0.4])); pts.push(add(pts[i - 1], mul(dd, len / 4))); }
    b.roehre(pts, Math.max(0.004, R * 0.011), Math.max(0.0015, R * 0.0035), holz, 3);
    let k = 0;
    for (let x = len * 0.3; x < len; x += L * 0.72 * (0.8 + r() * 0.4) / blaetterMal) {
      const u = x / len, i = Math.min(3, Math.floor(u * 4)), f = u * 4 - i, p = add(mul(pts[i], 1 - f), mul(pts[i + 1], f)), td = norm(add(pts[i + 1], mul(pts[i], -1)));
      blatt(p, td, k++);
      if (r() < 0.16) { // kurzer Seitentrieb
        const sd = norm(add(add(td, mul(norm(cross(OBEN, td)), k % 2 ? 1 : -1)), [0, 0.3, 0])), e = add(p, mul(sd, L * 1.6)); b.roehre([p, e], Math.max(0.002, R * 0.004), 0.001, holz, 3);
        for (let j = 0; j < 3; j++) blatt(add(p, mul(sd, L * 1.6 * (0.4 + j * 0.25))), sd, j + k);
        if (bl && r() < 0.6) bluete(e);
      }
    }
    if (bl) bluete(pts[4]);
  }
  return b.geometrie();
}

// ---------- Ein junger Baum aus der Nähe: Haupttrieb, Seitentriebe, einzelne Blätter oder Nadelquirle ----------
const JUNG_H = [0.3, 0.6, 1.0, 1.5, 2.1];
export const jungHoehe = h => JUNG_H.reduce((a, b) => Math.abs(b - h) < Math.abs(a - h) ? b : a);
const TROCKEN_LAUB = new Set(['buche', 'eiche', 'hainbuche']);   // junge Buchen und Eichen behalten ihr trockenes Laub über den Winter
function baueJungbaum(id, s, v, H) {
  const A = ARTEN[id], b = new Bau(), r = rng(hash(id.charCodeAt(0) * 31 + id.length * 7, v * 17 + 3, Math.round(H * 100) + s * 7)); b.zufall = r; b.unruhe = 1;
  const holz = C(A.birke ? '#8a6a58' : A.rinde).lerp(C('#6a7a4a'), H < 0.7 ? 0.35 : 0.15);   // junge Rinde ist glatt und oft noch grünlich
  const n = 6, pts = [[0, 0, 0]]; let dx = 0, dz = 0;
  for (let i = 1; i <= n; i++) { dx += (r() - 0.5) * 0.05 * H; dz += (r() - 0.5) * 0.05 * H; pts.push([dx, H * i / n, dz]); }
  const r0 = 0.003 + H * 0.007; b.roehre(pts, r0, 0.0012, holz, 4);
  const an = u => { const f = Math.min(0.999, u) * n, i = Math.floor(f), t = f - i; return add(mul(pts[i], 1 - t), mul(pts[i + 1], t)); };
  if (A.nadel) {                                                                            // Quirle mit Nadelpolstern, oben ein Leittrieb
    const nadel = C(A.laub).lerp(C(s === 0 ? '#6a9a40' : '#2e4a2a'), s === 0 ? 0.25 : 0), nq = Math.max(2, Math.round(H * 3.2)), q = A.quirl || 5;
    const NL = id === 'kiefer' ? 0.06 : id === 'douglasie' ? 0.03 : 0.024, nw = id === 'kiefer' ? 0.0022 : 0.0028;   // Nadellänge und -breite
    const nadeln = (p0, p1, dicht, spitzeNur) => {                                          // einzelne Nadeln rund um einen Trieb, schräg nach vorn: wie eine Flaschenbürste
      const ax = norm(add(p1, mul(p0, -1))), lang = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), q1 = norm(cross(ax, Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : OBEN)), q2 = cross(ax, q1);
      const anz = Math.max(4, Math.round(lang / NL * dicht * (id === 'kiefer' ? 3 : 6.5)));
      for (let i = 0; i < anz; i++) { const t = spitzeNur ? 0.55 + 0.45 * r() : 0.12 + 0.88 * (i + r()) / anz, m = add(mul(p0, 1 - t), mul(p1, t)), a = r() * 6.283, vor = id === 'kiefer' ? 0.7 : 0.45;
        const d = norm(add(mul(ax, vor), add(mul(q1, Math.cos(a)), mul(q2, Math.sin(a))))), e = add(m, mul(d, NL * (0.8 + r() * 0.4))), sb = mul(norm(cross(d, ax)), nw);
        b.tri(add(m, sb), e, add(m, mul(sb, -1)), nadel.clone().offsetHSL(0, 0, (r() - 0.5) * 0.1), norm(add(d, [0, 0.6, 0])), 0.5); } };
    for (let k = 0; k < nq; k++) { const u = 0.18 + 0.72 * k / nq, p = an(u), len = H * (0.06 + 0.26 * (1 - u)) * (0.85 + r() * 0.3);
      for (let j = 0; j < q; j++) { const a = j / q * 6.283 + k * 0.7 + r() * 0.4, d = norm([Math.cos(a), id === 'kiefer' ? 0.25 : -0.05, Math.sin(a)]), e = add(p, mul(d, len));
        b.roehre([p, e], r0 * 0.35, 0.0008, holz, 3); nadeln(p, e, 1, id === 'kiefer'); } }
    nadeln(an(0.15), an(1), 0.8, false);                                                       // auch am Haupttrieb
    return b.geometrie();
  }
  if (!A.blatt) return b.geometrie();
  const [form, L0, B0] = A.blatt, gross = H < 0.5 ? 0.85 : 1.05, L = L0 * gross, B = B0 * gross, gruen = C(A.laub);
  const kahl = s === 3, trocken = kahl && TROCKEN_LAUB.has(id);
  if (kahl && !trocken) {                                                                   // im Winter: Knospen an kahlen Trieben
    for (let k = 0; k < 6; k++) b.ball(an(0.4 + k * 0.1), r0 * 0.9, C('#7a5a3a'), 1.4, 2, 4);
  }
  const farbe = () => { let c = gruen.clone();
    if (trocken) c = C('#a8784a').lerp(C('#7a5a3a'), r() * 0.5);
    else if (s === 0) c.lerp(C('#a8d060'), 0.3 + r() * 0.15);
    else if (s === 2 && HERBST[id] && r() < 0.6) c = C(HERBST[id]).lerp(gruen, r() * 0.4);
    return c.offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.08, (r() - 0.5) * 0.12); };
  const blatt = (p, a, steil) => {                                                          // ein Blatt mit kurzem Stiel, nach außen und etwas nach oben
    const ri = norm([Math.cos(a), steil + (r() - 0.5) * 0.3, Math.sin(a)]), st = add(p, mul(ri, L * 0.15)), gr = 0.8 + r() * 0.4;
    b.roehre([p, st], 0.0012, 0.0008, gruen.clone().lerp(holz, 0.4), 3);
    blattForm(b, form, st, ri, norm(cross(OBEN, ri)), L * gr, B * gr, farbe());
  };
  const laub = !kahl || trocken, dichte = trocken ? 0.6 : 1;
  if (laub) for (let u = H < 0.5 ? 0.45 : 0.3, k = 0; u < 0.98; u += (L * 0.62) / H * (0.8 + r() * 0.4), k++) if (r() < dichte) blatt(an(u), k * 2.4 + r() * 0.5, 0.35);   // am Haupttrieb, wechselständig
  const nT = H < 0.5 ? 0 : Math.round((2 + H * 3) * (A.typ === 'leit' ? 1.4 : 1));
  for (let t = 0; t < nT; t++) {                                                            // Seitentriebe, unten länger
    const u = 0.28 + 0.62 * (t + r() * 0.6) / nT, p = an(u), a = t * 2.4 + r() * 0.5, len = H * (0.1 + 0.24 * (1 - u)) * (0.8 + r() * 0.4) * clamp(A.breit * 2.4, 0.5, 1.3);
    const d = norm([Math.cos(a), 0.45 + (A.winkel < 0.6 ? 0.3 : 0), Math.sin(a)]), m = add(p, mul(d, len * 0.5)), e = add(add(p, mul(d, len)), [0, -len * 0.1, 0]);
    b.roehre([p, m, e], r0 * 0.45, 0.0008, holz, 3);
    if (laub) for (let x = 0.25; x < 1; x += (L * 0.6) / len * (0.8 + r() * 0.4)) if (r() < dichte) { const q = x < 0.5 ? add(mul(p, 1 - x * 2), mul(m, x * 2)) : add(mul(m, 2 - x * 2), mul(e, x * 2 - 1)); blatt(q, a + (r() - 0.5) * 1.6, 0.25); }
    else if (kahl) b.ball(e, r0 * 0.7, C('#7a5a3a'), 1.4, 2, 4);
  }
  return b.geometrie();
}

// ---------- Einen Baum bauen ----------
// s: Jahreszeit, v: Spielart, q: Feinheit (1 nah, 0.5 weiter weg), jung: schlanker junger Baum
function baueBaum(id, s, v, q, jung, geerntet, schnitt = 0, dicht = false) {
  const A = ARTEN[id] || ARTEN.buche, b = new Bau(), r = rng(hash(id.charCodeAt(0) * 13 + id.length * 7, v * 37 + 11, s * 3 + (q < 1 ? 1 : 0) + (jung ? 9 : 0)));
  b.zufall = r; b.unruhe = 1;
  const H = jung ? A.Href * 0.4 : A.Href, breit = A.breit * (jung ? 0.8 : 1) * (dicht ? 0.8 : 1), rinde = C(A.rinde);
  const kahl = s === 3 && !A.nadel, bl = A.bluete, blueht = bl && bl[0] === s && !jung, fr = A.frucht, frucht = fr && fr[0].includes(s) && !geerntet; // auch junge Bäume tragen schon, nur weniger
  const spaet = s === 0 && A.spaet ? A.spaet : 0;
  let laubF = C(A.laub);
  if (s === 0 && !A.nadel) laubF.lerp(C('#a8d060'), 0.35);
  if (s === 2 && HERBST[id]) laubF.lerp(C(HERBST[id]), 0.4 + (v % 3) * 0.2);
  if (s === 3 && A.nadel) laubF.multiplyScalar(0.9);
  const tiefMax = q < 1 ? Math.max(1, A.tief - 1) : A.tief, stellen = [];
  // Wie viele Zweigspitzen höchstens
  const SPITZEN = q < 1 ? 50 : A.fuell ? 170 : 150;
  let erwartet = A.typ === 'leit' ? A.aeste : A.aeste; for (let t = 1; t <= tiefMax; t++) erwartet *= A.verz;
  const behalte = Math.min(1, Math.pow(SPITZEN / Math.max(1, erwartet), 1 / Math.max(1, tiefMax)));
  const rindeAuf = h => A.rinde2 ? rinde.clone().lerp(C(A.rinde2), clamp((h / H - 0.35) / 0.4)) : rinde;
  function zweig(p0, d0, len, rad, t) {
    const n = t <= 1 ? (q < 1 ? 2 : 4) : q < 1 ? 2 : 3, pts = [p0]; let d = d0, p = p0;
    for (let i = 1; i <= n; i++) {
      const zz = (A.zick || 0.1) * (1.15 + r() * 0.5), h = A.haengen && t >= 2 ? A.haengen * 0.9 : 0;
      d = norm(add(d, [(r() - 0.5) * zz, -(A.bogen * (t === 0 ? 0.3 : 0.45) + h) / n, (r() - 0.5) * zz]));
      p = add(p, mul(d, len / n)); pts.push(p);
    }
    b.rindeTyp = A.birke && t >= 2 ? 0 : A.borke || 0;
    b.roehre(pts, rad, rad * 0.6, A.birke && t >= 2 ? C('#5a4038') : t >= 2 ? rindeAuf(p0[1]).clone().lerp(C('#6a5a48'), 0.3) : rindeAuf(p0[1]), t === 0 && q === 1 ? 5 : t <= 1 && q === 1 ? 4 : 3);
    b.rindeTyp = 0;
    if (A.nadel && A.typ === 'leit') for (let i = 1; i <= n; i++) stellen.push([pts[i], d, t, i < n]); // Nadelpolster entlang des Asts
    else for (let i = Math.max(1, n - 1); i < n; i++) if (t >= 1) stellen.push([pts[i], d, t, true]);
    if (t >= tiefMax) { stellen.push([p, d, t]); return; }
    const nk = Math.max(1, Math.round(A.verz * (0.7 + r() * 0.6)));
    for (let k = 0; k < nk; k++) {
      if (k > 0 && r() > behalte) continue;
      const u = 0.3 + 0.7 * (k + 0.5) / nk, i = Math.min(n, Math.max(1, Math.round(u * n))), a = r() * 6.283, w = A.nadel && A.typ === 'leit' ? 0.7 : 0.7 + (r() - 0.5) * 0.3;
      const Rk = rahmen(d), cd = norm(add(mul(d, Math.cos(w)), mul(Rk.D(a, 0), Math.sin(w))));
      zweig(pts[i], norm(add(cd, [0, A.nadel ? 0 : 0.12, 0])), len * A.lf * (1.05 - u * 0.35) * (0.8 + r() * 0.4), Math.max(0.006 * H / 20, rad * 0.6), t + 1);
    }
    stellen.push([p, d, t]);
  }
  // Stamm
  const hs = Math.min(H * 0.62, Math.max(dicht && A.typ === 'leit' && !jung ? H * 0.42 : 0, H * A.st * (0.9 + r() * 0.2) * (dicht ? 1.6 : 1))), r0 = H * A.dick * (jung ? 0.8 : 1), lean = [(r() - 0.5) * 0.04, 1, (r() - 0.5) * 0.04]; // im dichten Bestand reinigt sich der Stamm, die Krone sitzt höher
  const kurz = schnitt === 1 ? 0.62 : schnitt === 2 ? 0.82 : 1; // zurückgeschnitten: kürzere Äste, gekappte Spitze; von dort wächst es weiter
  const stammTop = A.typ === 'leit' ? H * 0.98 * (kurz < 1 ? 0.75 + 0.25 * kurz : 1) : hs, nS = q < 1 ? 4 : A.birke ? 12 : 8, spts = [];
  for (let i = 0; i <= nS; i++) { const u = i / nS, y = stammTop * u; spts.push([lean[0] * y + Math.sin(u * 5 + v) * 0.02 * H * (A.zick || 0.1), y, lean[2] * y + Math.cos(u * 4 + v) * 0.02 * H * (A.zick || 0.1)]); }
  const rad = u => r0 * (A.typ === 'leit' ? 1 - u * 0.92 : 1 - u * 0.35) * (u < 0.05 ? 1.35 : 1);
  b.rindeTyp = A.borke || 0; // das Muster der Borke zeichnet der Shader
  for (let i = 0; i < nS; i++) { // Stück für Stück, damit die Kiefer oben orange wird
    const y = spts[i][1], col = A.ringe && i % 2 ? rinde.clone().lerp(C(A.ringe), 0.25) : rindeAuf(y);
    b.roehre([spts[i], spts[i + 1]], rad(i / nS), rad((i + 1) / nS), col, q < 1 ? 6 : 9);
  }
  b.rindeTyp = 0;
  const stamm = u => { const f = u * nS, i = Math.min(nS - 1, Math.floor(f)), k = f - i; return add(mul(spts[i], 1 - k), mul(spts[i + 1], k)); };
  if (dicht && !jung) { // unter der lebenden Krone: dürre Aststummel, wie im Forst
    b.rindeTyp = 0; const tot = C('#6e655a');
    for (let k = 0, n = q < 1 ? 6 : 16; k < n; k++) { const h = H * 0.08 + (hs - H * 0.08) * (k + r()) / n, p = stamm(h / stammTop), a = k * 2.4 + r(), l = (0.35 + r() * 0.6) * (A.nadel ? 1 : 0.6) * H / 25;
      b.roehre([p, add(p, [Math.sin(a) * l, -l * 0.25, Math.cos(a) * l])], Math.max(0.008, r0 * 0.12), 0.004, tot, 3); }
  }
  if (A.typ === 'leit') {
    // Seitenäste entlang des Leittriebs, bei Nadelbäumen in Quirlen
    const n = Math.max(4, Math.round(A.aeste * (q < 1 ? 0.6 : 1) * (jung ? 0.7 : 1))), quirl = A.quirl || 1;
    for (let k = 0; k < n; k++) {
      const ring = Math.floor(k / quirl), nR = Math.ceil(n / quirl), u = (ring + 0.5) / nR, h = hs + (H * 0.97 - hs) * u, p = stamm(h / stammTop);
      const a = quirl > 1 ? (k % quirl) / quirl * 6.283 + ring * 0.7 + r() * 0.4 : k * 2.4 + r() * 0.3;
      let L = breit * H * 2 * (A.profil === 'kegel' ? Math.pow(1 - u, 0.95) + 0.04 : A.profil === 'saeule' ? 0.55 + 0.45 * Math.sin(Math.PI * u) : A.profil === 'schirm' ? (0.45 + 0.55 * u) * (u > 0.88 ? 0.6 : 1) : Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * u)), 0.8)) * (0.85 + r() * 0.3);
      const w = A.winkel * (A.nadel ? 1 : 1 - u * 0.35), d = norm([Math.sin(a) * Math.sin(w), Math.cos(w), Math.cos(a) * Math.sin(w)]);
      if (h > stammTop) continue; // über der Kappung wächst nichts
      zweig(p, d, L * kurz, Math.max(0.01 * H / 20, r0 * (1 - u * 0.8) * 0.45), 1);
    }
  } else {
    // Hauptäste aus dem Kronenansatz, einer führt nach oben weiter
    const n = Math.max(3, Math.round(A.aeste * (jung ? 0.8 : 1)));
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.283 + r() * 0.5, oben = k === 0, w = oben ? 0.15 : A.winkel * (0.8 + r() * 0.4), d = norm([Math.sin(a) * Math.sin(w), Math.cos(w), Math.cos(a) * Math.sin(w)]);
      const start = stamm(oben ? 1 : 0.82 + r() * 0.18), len = (H - hs) * (oben ? 0.85 : 0.62 + r() * 0.25) * (1 + breit - 0.4) * kurz;
      zweig(start, d, len, r0 * (oben ? 0.75 : 0.62), 0);
    }
  }
  // Nadelbäume: ein dunkler Kegel innen füllt die Lücken zwischen den Astetagen
  if (A.fuell) for (let i = 0; i < (q < 1 ? 7 : 12); i++) { const n = q < 1 ? 7 : 12, u = (i + 0.5) / n, h = hs + (H * 0.95 - hs) * u, Lr = breit * H * 2 * (Math.pow(1 - u, 0.95) + 0.04);
    b.rindeTyp = 32.05; klumpen(b, stamm(h / stammTop), Lr * 0.4, laubF.clone().multiplyScalar(0.6 + r() * 0.1), r, 0.42, r() * 6.283); b.rindeTyp = 0; }
  // Laub, Blüten, Früchte
  const kl = A.kl * H, flach = A.flach || 0.75; let blattKlumpen = 0;
  // Blattwolken gleichmäßig über die untere Krone verteilen
  const wolkeH = hs + (H - hs) * 0.6, wolkeMax = q === 1 ? 64 : 24, wolkeP = A.blatt ? Math.min(1, wolkeMax / Math.max(1, stellen.filter(([p]) => p[1] < wolkeH).length)) : 0;
  for (const [p, d, t, seite] of stellen) {
    let kz = null, kr = 0;
    const laubDa = !kahl && !(bl && bl[2] === 'kahl' && blueht) && !(spaet && r() < spaet * 0.7);
    if (laubDa) {
      if (s === 2 && !A.nadel && r() < 0.2) continue; // erste Blätter sind schon gefallen
      let kc = laubF.clone().offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.08);
      if (blueht && bl[2] === 'tint' && r() < 0.4) kc.lerp(C(bl[1]), 0.45);
      if (blueht && bl[2] === 'wolke' && r() < 0.65) kc = C(bl[1]).offsetHSL(0, 0, (r() - 0.5) * 0.04);
      const KR = kl * (s === 0 && !A.nadel ? 0.75 : 1) * (spaet ? 0.6 : 1) * (seite ? 0.8 : 1) * (0.8 + r() * 0.4);
      const km = A.nadel && A.typ === 'leit' ? add(p, [0, -KR * 0.1, 0]) : add(p, [0, KR * 0.15, 0]);
      b.rindeTyp = A.nadel ? 32.05 : laubTyp(id, (A.blatt ? A.blatt[1] : 0.08) * 1.7 * (jung ? 0.85 : 1));
      kz = km; kr = A.fuell ? KR * clamp(Math.hypot(p[0], p[2]) / (breit * H) + 0.5, 0.6, 1.3) : KR;
      klumpen(b, km, kr, kc, r, flach, Math.atan2(d[0], d[2]));
      b.rindeTyp = 0;
    } else if (blueht && bl[2] === 'kahl' && !seite) klumpen(b, p, kl * 0.35, C(bl[1]), r, 1.2); // Kätzchen der Salweide vor dem Laub
    const aussen = add(p, mul(norm(add(d, [0, 0.4, 0])), kl * 0.8));
    if (blueht && bl[2] === 'kerze' && !seite && r() < 0.7) { const f = add(aussen, [0, 0.05, 0]); b.roehre([f, add(f, [0, H * 0.012, 0])], H * 0.0035, H * 0.0006, C(bl[1]), 5); }
    if (blueht && bl[2] === 'dolde' && !seite && r() < 0.6) b.scheibe(aussen, H * 0.008, C(bl[1]), 7, H * 0.002);
    const fo = fr && fr[4] && fr[4][s]; // je Jahreszeit: im Herbst fallen die Walnüsse
    if (frucht && !seite && r() < 0.75 * (fo ? fo.p : 1) * (jung ? 0.5 : 1)) {
      const [, farben0, g0, art] = fr, farben = fo ? fo.farben : farben0, g = g0 * (g0 < 0.02 ? 2 : 1.4) * Math.max(0.75, H / A.Href);
      // außen am Laub, seitlich und unten, wo man sie von unten und von der Seite sieht
      const ort = () => { if (!kz) return add(aussen, [(r() - 0.5) * kl, -kl * 0.3 * r(), (r() - 0.5) * kl]); const hz = Math.hypot(d[0], d[2]) || 1, a = (r() - 0.5) * 2.2, ca = Math.cos(a), sa = Math.sin(a);
        return add(kz, mul(norm([(d[0] * ca - d[2] * sa) / hz, -0.2 - r() * 0.5, (d[0] * sa + d[2] * ca) / hz]), kr * 0.97)); };
      if (art === 'dolde') for (let n = 0; n < (q < 1 ? 1 : 2); n++) { const o = ort(); for (let k = 0; k < 7; k++) { const a = k * 2.4, rr = g * 2.5 * Math.sqrt((k + 0.5) / 7); b.ball(add(o, [Math.cos(a) * rr, -rr * 0.5, Math.sin(a) * rr]), g, C(farben[0]), 1, 2, 4); } }
      else for (let k = 0; k < (q < 1 ? 1 : 3); k++) b.ball(ort(), g, C(farben[k % farben.length]), 1, 2, q < 1 ? 4 : 6);
    }
    if (A.zapfen && !seite && t >= 1 && r() < (A.nadel ? 0.25 : 0.4) && (A.nadel || s >= 2) && p[1] > H * 0.5) {
      const [zf, zg, art] = A.zapfen, g = zg * (H / A.Href) * 1.2;
      b.ball(add(p, [0, art === 'steht' ? g * 1.5 : -g * 1.5, 0]), g * 0.45, C(zf), art ? 2.2 : 1.3, 2, 5);
    }
  }
  const g = b.geometrie(); g.userData.stamm = { pts: spts, r0, leit: A.typ === 'leit', top: stammTop, nS }; return g;   // die Achse des Stamms: daran wachsen Konsolen (pilze.js)
}

// Muster der Borke, im Shader aus der Lage auf dem Stamm berechnet (keine Bilder nötig).
// 1 glatt (Buche), 2 Längsrillen (Linde, Ahorn, Pappel), 3 Birke, 4 Kirsche mit Querbändern, 5 Platten und Schuppen (Kiefer, Bergahorn, Apfel),
// 6 feine Schuppen (Fichte), 7 glatt mit Harzbeulen (Tanne), 8 Drehwuchs (Esskastanie), 9 Rautennetz (Esche, Walnuss, Weide), 10 tiefe Borke (Eiche, Robinie, Douglasie)
// Das Blattmuster kostet Rechenzeit auf dem Bildschirm; kommt das Gerät nicht mit, wird es abgeschaltet
export const LAUB_AN = { value: 1 };
export const BORKE_GLSL = `varying float vRinde; varying vec3 vObj;
float hR(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vR(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hR(i), hR(i + vec3(1, 0, 0)), f.x), mix(hR(i + vec3(0, 1, 0)), hR(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hR(i + vec3(0, 0, 1)), hR(i + vec3(1, 0, 1)), f.x), mix(hR(i + vec3(0, 1, 1)), hR(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
// Laub: auf den Laubklumpen zeichnet der Shader einzelne Blätter in der Form der Art. Jede Zelle im Raum trägt ein Blatt mit
// eigener Drehung; wo sich Blätter überdecken, liegt eins oben. Zwischen den Blättern ist es dunkler. Weiter weg wird das Muster weich.
// Formen: 1 oval, 2 herzförmig, 3 Eiche, 4 Ahorn, 5 gefingert, 6 gefiedert, 7 rautenförmig, 8 lanzettlich, 9 gesägt, 10 rund, 11 Ginkgo, 12 Nadeln
varying vec3 vObjN; uniform float uLaubAn;
bool imBlatt(int f, vec2 q, out float rip) {
  float t = q.x + 0.5, y = abs(q.y); rip = 1.0;
  if (t < 0.0 || t > 1.0) { if (f != 4 && f != 5 && f != 11) return false; }
  if (f == 4 || f == 5 || f == 11) { // von einem Punkt aus: Ahorn, Kastanie, Ginkgo
    vec2 d = q - vec2(f == 4 ? -0.05 : -0.42, 0.0); float r = length(d), a = atan(d.y, d.x);
    if (f == 4) { if (abs(a) > 2.6) return false; rip = smoothstep(0.0, 0.03, abs(sin(a * 2.5)) * r); return r < 0.5 * (0.4 + 0.6 * pow(abs(cos(a * 2.5)), 1.6)); }
    if (f == 5) { if (abs(a) > 1.3) return false; float i = floor(a / 0.42 + 0.5), da = a - i * 0.42, L = 0.85 * (1.0 - abs(i) * 0.13); rip = smoothstep(0.0, 0.015, abs(r * sin(da))); return r < L && abs(r * sin(da)) < 0.13 * sin(3.1416 * clamp(r / L, 0.0, 1.0)); }
    if (abs(a) > 0.95) return false; return r < 0.62 - 0.12 * step(abs(a), 0.08);
  }
  float w;
  if (f == 1) w = 0.3 * sqrt(max(0.0, sin(3.1416 * t)));
  else if (f == 2) { w = 0.46 * pow(max(0.0, sin(3.1416 * pow(t, 0.65))), 0.8); if (t < 0.1 && y < 0.07) return false; }
  else if (f == 3) w = 0.3 * (0.4 + 0.6 * abs(sin(t * 3.1416 * 4.5))) * pow(max(0.0, sin(3.1416 * pow(t, 0.8))), 0.5);
  else if (f == 6) { float u = fract(t * 4.0) - 0.5; rip = smoothstep(0.012, 0.025, y); if (y < 0.012) return true; return y < 0.3 && abs(u - (y - 0.02) * 0.6) < 0.17 * sin(3.1416 * clamp((y - 0.01) / 0.3, 0.0, 1.0)) && t < 0.97; }
  else if (f == 7) w = 0.34 * (t < 0.4 ? t / 0.4 : (1.0 - t) / 0.6);
  else if (f == 8) w = 0.11 * sin(3.1416 * t);
  else if (f == 9) w = 0.27 * sin(3.1416 * t) * (1.0 + 0.14 * sign(sin(t * 55.0)));
  else if (f == 10) w = 0.44 * sqrt(max(0.0, sin(3.1416 * t)));
  else w = 0.035;
  rip = smoothstep(0.008, 0.02, y);
  return y < w;
}
vec3 laub(float v, vec3 p, vec3 n) {
  int f = int(floor(v + 0.001)) - 20; float L = fract(v + 0.001);
  if (uLaubAn < 0.5) return vec3(0.86);
  vec3 g = p / (L * 0.8); float fw = length(fwidth(g));
  if (fw > 1.3) return vec3(0.86);
  n = normalize(n); vec3 a1 = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0))), a2 = cross(n, a1);
  vec3 b0 = floor(g - 0.5); float oben = -1.0, hell = 0.42, rip = 1.0; vec2 qb = vec2(0.0);
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) for (int k = 0; k < 2; k++) {
    vec3 c = b0 + vec3(float(i), float(j), float(k)); vec3 z = vec3(hR(c), hR(c + 17.1), hR(c + 31.7));
    vec3 d = (g - c - z) * 0.8; float ang = z.x * 6.2832; vec3 u = cos(ang) * a1 + sin(ang) * a2, ww = -sin(ang) * a1 + cos(ang) * a2;
    vec2 q = vec2(dot(d, u), dot(d, ww)); float rp; if (z.y > oben && imBlatt(f, q, rp)) { oben = z.y; hell = 0.74 + 0.46 * z.z; rip = rp; qb = q; }
  }
  float rp2; if (oben > -0.5 && !imBlatt(f, qb * 1.13, rp2)) hell *= 0.68; // Blattrand
  float m = hell * mix(0.78, 1.0, rip);
  return vec3(mix(m, 0.86, smoothstep(0.55, 1.3, fw)));
}
vec3 borke(float t, vec3 p) {
  int k = int(t + 0.5);
  if (k == 1) { float m = vR(p * vec3(3.0, 1.2, 3.0)), f = vR(p * vec3(9.0, 4.0, 9.0)); return vec3(0.9 + 0.12 * m + 0.06 * f) * mix(vec3(1.0), vec3(0.86, 0.95, 0.88), smoothstep(0.6, 0.9, m) * 0.6); }
  if (k == 2) { float n = vR(p * vec3(16.0, 1.4, 16.0)) * 0.75 + vR(p * vec3(30.0, 4.0, 30.0)) * 0.25; return vec3(mix(0.6, 1.07, smoothstep(0.32, 0.6, n))); }
  if (k == 3) { float d = step(0.78, vR(p * vec3(6.0, 26.0, 6.0))), d2 = step(0.86, vR(p * vec3(3.0, 9.0, 3.0) + 4.0)); float unten = 1.0 - smoothstep(0.9 + 0.8 * vR(p * vec3(3.0, 0.5, 3.0)), 3.2, p.y);
    float riss = smoothstep(0.38, 0.6, vR(p * vec3(12.0, 1.4, 12.0)));
    return mix(vec3(1.0 - max(d * 0.85, d2 * 0.75)), vec3(0.1 + 0.6 * (1.0 - riss) * (1.0 - unten * 0.6)), smoothstep(0.15, 0.6, unten)); }
  if (k == 4) { float b = step(0.7, vR(p * vec3(2.5, 30.0, 2.5))); return vec3(1.0 - b * 0.38) * (0.94 + 0.12 * vR(p * 3.0)); }
  if (k == 5) { vec3 q = p * vec3(5.5, 3.0, 5.5); float n = vR(q), kante = smoothstep(0.0, 0.07, abs(n - 0.5)); return vec3((0.5 + 0.5 * kante) * (0.86 + 0.26 * vR(q + 7.0))); }
  if (k == 6) { float n = vR(p * vec3(22.0, 12.0, 22.0)), m = vR(p * vec3(4.0, 2.0, 4.0)); return vec3(0.76 + 0.26 * n + 0.08 * m); }
  if (k == 7) { float n = vR(p * vec3(4.0, 3.0, 4.0)), blase = step(0.86, vR(p * vec3(14.0, 10.0, 14.0))); return vec3(0.95 + 0.08 * n - blase * 0.22); }
  if (k == 8) { float n = vR(vec3(p.x * 11.0 + p.y * 3.5, p.y * 1.2, p.z * 11.0 + p.y * 3.5)); return vec3(mix(0.5, 1.08, smoothstep(0.3, 0.6, n))); }
  if (k == 9) { float a = vR(vec3(p.x * 9.0 + p.y * 2.2, p.y * 1.4, p.z * 9.0 + p.y * 2.2)), c = vR(vec3(p.x * 9.0 - p.y * 2.2, p.y * 1.4 + 5.0, p.z * 9.0 - p.y * 2.2)); return vec3(mix(0.5, 1.07, smoothstep(0.22, 0.48, min(a, c)))); }
  if (k == 10) { float n = vR(p * vec3(9.0, 1.0, 9.0)) * 0.65 + vR(p * vec3(22.0, 2.5, 22.0)) * 0.35, quer = vR(p * vec3(7.0, 5.0, 7.0)); return vec3(mix(0.38, 1.1, smoothstep(0.34, 0.58, n)) * (0.92 + 0.12 * quer)); }
  return vec3(1.0);
}
`;
// ---------- Laub und Früchte am Boden ----------
// Unter den Bäumen liegt ihr Laub: im Herbst bunt, im Winter und Frühling braun und verblichen. Dazu Zapfen und Früchte.
// So lässt sich auch im Winter erahnen, welche Bäume ringsum stehen.
const STREU = [6, 2, 26, 14]; // Blätter je m² unter der Krone, nach Jahreszeit (nah); weiter weg ein Drittel davon
const BODENFRUCHT = { fichte: ['zapfen', [0.3, 0.3, 0.35, 0.3], ['#7a5838', '#6a4a30'], 1], douglasie: ['zapfen', [0.2, 0.2, 0.25, 0.2], ['#8a6a48'], 0.8], kiefer: ['zapfen', [0.25, 0.25, 0.3, 0.25], ['#8a6a48', '#7a5a3a'], 0.5],
  eiche: ['eichel', [0, 0, 0.9, 0.3], ['#8a6a2a', '#7a7a3a']], rosskastanie: ['kastanie', [0, 0, 0.7, 0.15], ['#6a3418', '#7a4220', '#9aa040']], esskastanie: ['huelle', [0, 0, 0.5, 0.35], ['#a8a050', '#8a7a40', '#7a6038']],
  walnuss: ['nuss', [0, 0, 0.35, 0.1], ['#6a6040', '#7a8a40']], apfelbaum: ['apfel', [0, 0, 0.18, 0.04], ['#c8302a', '#d8b040', '#6a4a30']], wildapfel: ['apfel', [0, 0, 0.3, 0.06], ['#a8b040', '#c8a040', '#6a4a30'], 0.6], buche: ['eichel', [0, 0, 0.5, 0.2], ['#6a4a2a'], 0.7] };
function streuFarben(id, s) {
  const A = ARTEN[id], herbst = C(HERBST[id] || '#a8803a'), braun = C('#7a5a3a'), grau = C('#6a5a48');
  if (s === 2) return [herbst, herbst.clone().lerp(braun, 0.3), herbst.clone().offsetHSL(0.02, 0, 0.06), C(A.laub).lerp(herbst, 0.55), braun.clone().lerp(herbst, 0.5)];
  return [braun, braun.clone().lerp(herbst, 0.25), grau, braun.clone().multiplyScalar(0.8), C('#8a6a48')]; // altes, verblichenes Laub
}
function streuBlatt(id, nah) {
  const A = ARTEN[id], b = new Bau(), [f, L, B] = A.blatt, w = C('#ffffff');
  if (nah) blattForm(b, f, [-L * 0.5, 0.006, 0], [1, 0.06, 0], [0, 0, 1], L * 1.15, B * 1.15, w, OBEN);
  else { const l = f === 'fieder' ? B * 2.4 : f === 'finger' || f === 'ahorn' ? L * 0.9 : L * 1.15, br = f === 'fieder' ? B : f === 'finger' || f === 'ahorn' ? L * 0.8 : B * 1.15; b.tri([-l / 2, 0.006, 0], [0, 0.01, br / 2], [l / 2, 0.006, 0], w, OBEN, 0.6); b.tri([-l / 2, 0.006, 0], [l / 2, 0.006, 0], [0, 0.01, -br / 2], w, OBEN, 0.6); }
  return b.geometrie();
}
// Laub als Farbe auf dem Boden unter den Kronen; die einzelnen Blätter liegen obendrauf
export function laubBoden(id, s) {
  const A = ARTEN[id]; if (!A) return null;
  if (A.nadel) return { farbe: C(id === 'kiefer' ? '#7a5a3a' : '#5e4632'), staerke: 0.55, breit: A.breit * 0.9 };
  const farbe = s === 2 ? C(HERBST[id] || '#a8803a').lerp(C('#7a5a3a'), 0.25) : C('#6e5436');
  return { farbe, staerke: [0.6, 0.25, 0.9, 0.75][s], breit: A.breit * 1.1 };
}
function bodenFrucht(art) {
  const b = new Bau(), w = C('#ffffff');
  if (art === 'zapfen') b.ball([0, 0, 0], 0.017, w, 2.7, 3, 7);
  else if (art === 'eichel') { b.ball([0, 0, 0], 0.0075, w, 1.4, 2, 6); b.ball([0, 0.008, 0], 0.008, C('#a89a70'), 0.5, 2, 6); }
  else if (art === 'kastanie') { b.ball([0, 0, 0], 0.016, w, 0.85, 3, 7); b.ball([0, 0.008, 0.004], 0.008, C('#d8c8a0'), 0.4, 2, 5); }
  else if (art === 'huelle') { b.ball([0, 0, 0], 0.022, w, 0.8, 2, 6); for (let k = 0; k < 10; k++) { const a = k * 2.4, e = k * 0.37 - 1.2, d = [Math.cos(a) * Math.cos(e), Math.sin(e) * 0.8, Math.sin(a) * Math.cos(e)]; b.roehre([mul(d, 0.02), mul(d, 0.034)], 0.0012, 0.0003, w, 3); } }
  else if (art === 'nuss') b.ball([0, 0, 0], 0.017, w, 0.95, 3, 7);
  else b.ball([0, 0, 0], 0.033, w, 0.88, 3, 8); // Apfel
  return b.geometrie();
}
// ---------- Nahlaub: in Armlänge echte Zweige statt Klumpen ----------
// Jeder Laubklumpen kennt seine Mitte. Klumpen, deren Mitte näher als RN an dir ist, fallen im Shader zusammen,
// und an ihrer Stelle steht ein echter Zweig. Für beides gilt dieselbe Mitte, damit nichts doppelt oder gar nicht da ist.
export const NAHLAUB_GLSL_V = `attribute vec3 aKern; uniform vec3 uNahLaubPos; uniform float uNahLaubR; uniform vec3 uNahLaubF;`;
export const NAHLAUB_GLSL_B = `if (aRinde > 19.5 && aRinde < 31.5) { vec4 wk = modelMatrix * instanceMatrix * vec4(aKern, 1.0); vec3 dk = wk.xyz - uNahLaubPos; float dl = length(dk);
    if (dl * (1.0 + 0.9 * (1.0 - dot(dk, uNahLaubF) / max(dl, 0.001))) < uNahLaubR) transformed = aKern; }`;
export function machNahlaub({ gruppe, mat, matrixVon, zweigParam, RN = 5, budget = 70000 }) {
  const NL = { pos: { value: new THREE.Vector3(0, -1e5, 0) }, r: { value: 0 }, f: { value: new THREE.Vector3(0, 0, -1) } }; // f: Blickrichtung
  const geos = new Map(), netze = new Map(), blick = new THREE.Vector3(0, 0, -1); let mitte = null, warte = null, stand = -1;
  const _w = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _v = new THREE.Vector3();
  function schaetze(zp) { const proTrieb = Math.max(1, 1.15 * zp.R * 0.7 / (zp.L * 0.72)), f = zp.form, jeBlatt = f === 'fieder' || f === 'finger' || f === 'ahorn' ? 46 : f === 'eiche' ? 34 : 18; return 6 * proTrieb * 1.48 * jeBlatt + 150; }
  function zweigGeo(key) { let g = geos.get(key); if (!g) { const [id, s, v] = key.split(':'); g = baueLaubzweig(Object.assign({ v: +v, s: +s }, zweigParam(id, +s))); geos.set(key, g); } return g; }
  function berechnen(E, F, aktiv, geoFn, s) {
    const kand = [];
    for (const [key, L] of aktiv) {
      const g = geoFn(key), kerne = g.userData.kerne; if (!kerne || !kerne.length) continue;
      const id = key.split(':')[0], zp = zweigParam(id, s); if (!zp) continue;
      for (const e of L) {
        if (Math.hypot(e[0] - E.x, e[2] - E.z) > RN + 30) continue;
        const M = matrixVon(e), sk = M.getMaxScaleOnAxis();
        for (let i = 0; i < kerne.length; i++) { const [kx, ky, kz, kr] = kerne[i]; _w.set(kx, ky, kz).applyMatrix4(M); const dl = _w.distanceTo(E), d = dl * (1 + 0.9 * (1 - ((_w.x - E.x) * F.x + (_w.y - E.y) * F.y + (_w.z - E.z) * F.z) / Math.max(dl, 0.001))); if (d > RN) continue; // was vor dir liegt, zählt näher
          kand.push([d, id, _w.x, _w.y, _w.z, kr * sk / zp.R, Math.abs(Math.floor(kx * 31.7 + ky * 17.3 + kz * 13.1)) % 3, Math.abs(kx * 7.1 + kz * 3.3) % 6.283, zp]); }
      }
    }
    kand.sort((a, b) => a[0] - b[0]);
    // so viele Zweige, wie das Dreiecksbudget erlaubt; der Radius endet zwischen dem letzten und dem nächsten Klumpen
    let radius = RN, summe = 0;
    for (let i = 0; i < kand.length; i++) {
      const [, id, , , , , v, , zp] = kand[i], key = `${id}:${s}:${v}`, g = geos.get(key);
      summe += g ? g.attributes.position.count / 3 : schaetze(zp);
      if (summe > budget) { radius = i ? (kand[i - 1][0] + kand[i][0]) / 2 : 0; kand.length = i; break; }
    }
    const liste = new Map(); for (const [, id, x, y, z, sk, v, yaw] of kand) { const key = `${id}:${s}:${v}`; if (!liste.has(key)) liste.set(key, []); liste.get(key).push([x, y, z, yaw, sk]); }
    return { liste, radius, pos: E.clone(), f: F.clone() };
  }
  function setzen(ziel) {
    for (const [key, m] of netze) if (!ziel.liste.has(key)) m.count = 0;
    for (const [key, L] of ziel.liste) {
      let m = netze.get(key);
      if (!m || m.instanceMatrix.count < L.length) { if (m) { gruppe.remove(m); m.dispose(); } m = new THREE.InstancedMesh(zweigGeo(key), mat, Math.max(8, L.length * 2)); m.frustumCulled = false; m.receiveShadow = true; netze.set(key, m); gruppe.add(m); }
      L.forEach(([x, y, z, yaw, sk], i) => { _e.set(0, yaw, 0, 'XYZ'); _q.setFromEuler(_e); _v.set(x, y, z); _s.set(sk, sk, sk); _m.compose(_v, _q, _s); m.setMatrixAt(i, _m); });
      m.count = L.length; m.instanceMatrix.needsUpdate = true;
    }
    NL.pos.value.copy(ziel.pos); NL.r.value = ziel.radius; NL.f.value.copy(ziel.f);
  }
  return {
    uniforms: NL,
    // E: Augenpunkt; aktiv: Map Schlüssel → Instanzen der Pflanzen; version ändert sich, wenn die Pflanzen neu gesetzt wurden
    update(E, F, aktiv, geoFn, s, version) {
      if (!aktiv) return;
      if (!mitte || mitte.distanceTo(E) > 0.6 || version !== stand || F.dot(blick) < 0.94) { stand = version; mitte = E.clone(); blick.copy(F); const z = berechnen(E, F, aktiv, geoFn, s); z.fehlend = [...z.liste.keys()].filter(k => !geos.has(k)); warte = z; }
      if (warte) { const t0 = performance.now(), frist = window.__test3d ? 1e9 : 6; while (warte.fehlend.length && performance.now() - t0 < frist) zweigGeo(warte.fehlend.pop()); if (!warte.fehlend.length) { setzen(warte); warte = null; } }
    },
    aus() { for (const [, m] of netze) m.count = 0; NL.r.value = 0; mitte = null; },
    info: () => ({ zweige: [...netze.values()].reduce((a, m) => a + m.count, 0), radius: NL.r.value })
  };
}
// ---------- In die Welt setzen ----------
export function machBaeume(env) {
  const gruppe = new THREE.Group(), U = env.windZeit, uW = { value: 0.5 };
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uT = U; sh.uniforms.uW = uW; sh.uniforms.uLaubAn = LAUB_AN; sh.uniforms.uNahLaubPos = nahlaub.uniforms.pos; sh.uniforms.uNahLaubR = nahlaub.uniforms.r; sh.uniforms.uNahLaubF = nahlaub.uniforms.f;
    sh.vertexShader = 'uniform float uT; uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      float sw = sin(uT * 0.9 + ip.x * 0.11 + ip.z * 0.07 + position.y * 0.15) * 0.6 + sin(uT * 2.1 + ip.z * 0.3 + position.x * 0.8) * 0.2;
      float hh = max(position.y - 2.0, 0.0); transformed.x += sw * uW * hh * hh * 0.0012; transformed.z += sw * uW * hh * hh * 0.0007;`);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRinde; varying float vRinde; varying vec3 vObj; varying vec3 vObjN;\n' + NAHLAUB_GLSL_V).replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRinde = aRinde; vObj = position; vObjN = normal;\n  ' + NAHLAUB_GLSL_B);
    sh.fragmentShader = BORKE_GLSL + sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);')
      .replace('#include <color_fragment>', '#include <color_fragment>\n  if (vRinde > 19.5) diffuseColor.rgb *= laub(vRinde, vObj, vObjN); else if (vRinde > 0.5) diffuseColor.rgb *= borke(vRinde, vObj);');
  };
  const cache = new Map(), netze = new Map();
  const _mn = new THREE.Matrix4(), _qn = new THREE.Quaternion(), _sn = new THREE.Vector3(), _vn = new THREE.Vector3(), _en = new THREE.Euler();
  const nahlaub = machNahlaub({ gruppe, mat,
    matrixVon: ([x, y, z, rot, k]) => { _en.set(0, rot, 0, 'XYZ'); _qn.setFromEuler(_en); _vn.set(x, y, z); _sn.set(k, k, k); return _mn.compose(_vn, _qn, _sn); },
    zweigParam: (id, s) => { const A = ARTEN[id]; if (!A || A.nadel || !A.blatt || s === 3) return null; const bl = A.bluete && A.bluete[0] === s && A.bluete[2] !== 'kahl' ? { art: A.bluete[2], farbe: A.bluete[1] } : null;
      return { seed: id.charCodeAt(0) * 7 + id.length * 13 + id.charCodeAt(1), R: A.kl * A.Href, L: A.blatt[1] * 1.15, B: A.blatt[2] * 1.15, form: A.blatt[0], laub: A.laub, herbst: HERBST[id], holz: A.birke ? '#5a4038' : A.rinde, bluete: bl }; } });
  let aktiv = null, aktivStand = 0, jungR = 0;
  let mitte = null, angewandt = null, warte = null, schl = '', R = 24, festgehalten = false;
  const streuMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), streuNetze = new Map(), streuGeo = new Map();
  streuMat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);'); };
  const _c = new THREE.Color();
  function streuSetzen(hier) {
    const w = env.w(), s = w.season, liste = new Map(), RL = Math.min(R, 16), kand = [];
    let gesamt = 0;
    for (const bm of env.liste()) { const A = ARTEN[bm.id]; if (!A) continue; const cr = Math.max(1.5, A.breit * bm.hoch * 1.15); if (Math.hypot(bm.x - hier.x, bm.z - hier.z) > RL + cr) continue; kand.push([bm, A, cr]); if (A.blatt) gesamt += Math.min(Math.PI * cr * cr, Math.PI * RL * RL / 2) * STREU[s]; }
    const kappe = Math.min(1, 9000 / Math.max(1, gesamt / 3)), NAHR = 5.5;
    const legen = (key, geoFn, bm, cr, n, farben, gr, liegt, keyFern, geoFernFn) => {
      if (n <= 0) return; const r = rng(hash(Math.floor(bm.x * 10), Math.floor(bm.z * 10), s * 7 + w.year * 3 + key.length));
      for (const [k2, fn] of [[key, geoFn], [keyFern, geoFernFn]]) if (k2) { if (!streuGeo.has(k2)) streuGeo.set(k2, fn()); if (!liste.has(k2)) liste.set(k2, []); }
      for (let k = 0; k < n; k++) {
        const a = r() * 6.283, rr = cr * Math.sqrt(r()) * 1.15, x = bm.x + Math.cos(a) * rr, z = bm.z + Math.sin(a) * rr, j1 = r(), j2 = r(), j3 = r(), j4 = r();
        const dh = Math.hypot(x - hier.x, z - hier.z); if (dh > RL) continue;
        if (keyFern && dh > NAHR && (j2 * 7.7) % 1 > 0.33) continue; // weiter weg nur ein Drittel, dafür als einfache Raute
        if (env.frei && !env.frei(x, z)) continue;
        if (s === 3 && env.schnee && env.schnee(x, z) > 0.4 && j4 < 0.85) continue;
        liste.get(keyFern && dh > NAHR ? keyFern : key).push([x, env.hoehe(x, z) + (liegt ? 0.012 : 0.004), z, liegt ? Math.PI / 2 + (j1 - 0.5) * 0.3 : (j1 - 0.5) * 0.35, j2 * 6.283, liegt ? 0 : (j3 - 0.5) * 0.35, gr * (0.8 + j3 * 0.45), farben[Math.floor(j4 * farben.length) % farben.length]]);
      }
    };
    for (const [bm, A, cr] of kand) {
      if (A.blatt) legen(`b:${bm.id}:${s}`, () => streuBlatt(bm.id, true), bm, cr, Math.min(2500, Math.round(Math.PI * cr * cr * STREU[s] * kappe)), streuFarben(bm.id, s), 1, false, `r:${bm.id}`, () => streuBlatt(bm.id, false));
      const bf = BODENFRUCHT[bm.id]; if (bf && bf[1][s] > 0) legen(`f:${bf[0]}`, () => bodenFrucht(bf[0]), bm, cr * 0.9, Math.min(120, Math.round(Math.PI * cr * cr * bf[1][s] * 0.3)), bf[2].map(c => C(c)), bf[3] || 1, bf[0] === 'zapfen');
    }
    for (const [key, m] of streuNetze) if (!liste.has(key)) m.count = 0;
    for (const [key, L] of liste) {
      let m = streuNetze.get(key);
      if (!m || m.instanceMatrix.count < L.length) { if (m) { gruppe.remove(m); m.dispose(); } m = new THREE.InstancedMesh(streuGeo.get(key), streuMat, Math.max(16, Math.ceil(L.length * 1.4))); m.frustumCulled = false; m.receiveShadow = true; streuNetze.set(key, m); gruppe.add(m); }
      L.forEach(([x, y, z, rx, ry, rz, gr, col], i) => { _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); _v.set(x, y, z); _s.set(gr, gr, gr); _m.compose(_v, _q, _s); m.setMatrixAt(i, _m); m.setColorAt(i, _c.copy(col).offsetHSL(0, 0, (((x * 13.7 + z * 7.3) % 1) - 0.5) * 0.08)); });
      m.count = L.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
  function geo(k) { let g = cache.get(k); if (!g) { const [id, s, v, q, j, f = ''] = k.split(':'); g = j && j[0] === 's' ? baueJungbaum(id, +s, +v, +j.slice(1)) : baueBaum(id, +s, +v, q === 'f' ? 0.5 : 1, j === 'j', f.includes('e'), +(f.match(/\d/) || [0])[0], f.includes('d')); cache.set(k, g); } return g; }
  function setzen(liste) {
    aktiv = liste; aktivStand++;
    for (const [key, m] of netze) if (!liste.has(key)) m.count = 0;
    for (const [key, L] of liste) {
      let m = netze.get(key);
      if (!m || m.instanceMatrix.count < L.length) { if (m) { gruppe.remove(m); m.dispose(); } m = new THREE.InstancedMesh(geo(key), mat, Math.max(4, Math.ceil(L.length * 1.5))); m.frustumCulled = false; m.receiveShadow = true; netze.set(key, m); gruppe.add(m); }
      L.forEach(([x, y, z, rot, k], i) => { _e.set(0, rot, 0, 'XYZ'); _q.setFromEuler(_e); _v.set(x, y, z); _s.set(k, k, k); _m.compose(_v, _q, _s); m.setMatrixAt(i, _m); });
      m.count = L.length; m.instanceMatrix.needsUpdate = true;
    }
  }
  function neuSetzen(hier) {
    streuSetzen(hier);
    const w = env.w(), s = w.season, liste = new Map(), k0 = hier.kegel, fein = R * 0.4;
    for (const bm of env.liste()) {
      const A = ARTEN[bm.id]; if (!A) continue;
      const dx = bm.x - hier.x, dz = bm.z - hier.z, d = Math.hypot(dx, dz);
      const imKegel = k0 && d < k0.max && (dx * k0.dx + dz * k0.dz) / Math.max(0.001, d) > k0.cos;
      if (d > R && !imKegel) continue;
      const jung = bm.hoch < A.Href * 0.45, Hb = jung ? A.Href * 0.4 : A.Href, k = clamp(bm.hoch / Hb, 0.3, 1.6);
      const fl = (env.spur && env.spur(bm.x, bm.z) === 'geerntet' ? 'e' : '') + (env.schnitt ? env.schnitt(bm.x, bm.z) || '' : '') + (bm.dicht ? 'd' : ''); // abgeerntet, zurückgeschnitten, im dichten Bestand
      const key = `${bm.id}:${s}:${bm.v % 3}:${d < fein || imKegel ? 'n' : 'f'}:${jung ? 'j' : 'a'}${fl ? ':' + fl : ''}`;
      if (!liste.has(key)) liste.set(key, []); liste.get(key).push([bm.x, bm.y - 0.1, bm.z, bm.rot, k]);
    }
    // junge Bäume in der Nähe: Haupttrieb, Seitentriebe und einzelne Blätter (höchstens 60, die nächsten zuerst)
    const RJ = Math.min(R, 9), JL = (env.jung ? env.jung() : []).map(j => [j, Math.hypot(j.x - hier.x, j.z - hier.z)]).filter(([j, d]) => d < RJ && ARTEN[j.id]).sort((a, c) => a[1] - c[1]);
    jungR = JL.length > 60 ? JL[59][1] + 0.01 : RJ;
    for (const [j, d] of JL) { if (d > jungR) break;
      const hb = jungHoehe(j.hoch), v = Math.abs(Math.floor(j.x * 3.7 + j.z * 1.9)) % 2, key = `${j.id}:${s}:${v}:n:s${hb}`;
      if (!liste.has(key)) liste.set(key, []); liste.get(key).push([j.x, j.y - 0.02, j.z, (j.x * 7.3 + j.z * 3.1) % 6.283, j.hoch / hb]); }
    // Fehlende Formen werden über mehrere Bilder verteilt gebaut; bis dahin bleiben die einfachen Kronen stehen
    const fehlend = [...liste.keys()].filter(k => !cache.has(k));
    if (fehlend.length) { warte = { mitte: hier, liste, fehlend }; return; }
    setzen(liste); angewandt = hier;
  }
  let tAlt = 0, ft = 1 / 60, langsam = 0, flott = 0; const _augeB = new THREE.Vector3(), _blickB = new THREE.Vector3();
  function bildrate() {
    const jetzt = performance.now(), dt = tAlt ? (jetzt - tAlt) / 1000 : 0; tAlt = jetzt;
    if (!dt || dt > 0.5 || window.__test3d || document.hidden) return;
    ft = ft * 0.95 + dt * 0.05;
    if (ft > 1 / 24) { langsam += dt; flott = 0; } else if (ft < 1 / 45) { flott += dt; langsam = 0; } else { langsam = 0; flott = 0; }
    if (langsam > 3 && LAUB_AN.value) { LAUB_AN.value = 0; langsam = 0; }
    if (flott > 20 && !LAUB_AN.value) { LAUB_AN.value = 1; flott = 0; }
  }
  function update(z) {
    bildrate();
    const w = env.w(), key = w.year + ':' + w.season + ':' + (w.seed || 1) + ':' + env.liste().length;
    uW.value = 0.35 + Math.min(1.2, z.wind || 0) * 0.9;
    if (env.radius) { const nr = 24 * env.radius() / 11; if (Math.abs(nr - R) > 0.5) { R = nr; mitte = null; } }
    if (key !== schl) { schl = key; mitte = null; angewandt = null; warte = null; }
    if (festgehalten) return;
    const glas = !!z.glas, kegelAlt = mitte && mitte.kegel;
    const gedreht = glas && kegelAlt && (z.hier.fx * kegelAlt.dx + z.hier.fz * kegelAlt.dz) < 0.996;
    if (!mitte || Math.hypot(z.hier.x - mitte.x, z.hier.z - mitte.z) > 3 || glas !== !!kegelAlt || gedreht) {
      mitte = { x: z.hier.x, z: z.hier.z, kegel: glas ? { dx: z.hier.fx, dz: z.hier.fz, cos: 0.985, max: 70 } : null }; neuSetzen(mitte);
    }
    if (warte) {
      const t0 = performance.now(), frist = window.__test3d ? 1e9 : 6;
      while (warte.fehlend.length && performance.now() - t0 < frist) geo(warte.fehlend.pop());
      if (!warte.fehlend.length) { setzen(warte.liste); angewandt = warte.mitte; warte = null; }
    }
    if (!warte) { _augeB.set(z.hier.x, z.hier.y, z.hier.z); _blickB.set(z.hier.bx, z.hier.by, z.hier.bz); nahlaub.update(_augeB, _blickB, aktiv, geo, w.season, aktivStand); }
  }
  function schaustueck(ids, s, x0, z0, abstand, q = 'n', jung = false) { // nur zum Prüfen
    const liste = new Map(); ids.forEach((id, k) => { const key = `${id}:${s}:1:${q}:${jung ? 'j' : 'a'}`, x = x0 + k * abstand; if (!liste.has(key)) liste.set(key, []); liste.get(key).push([x, env.hoehe(x, z0), z0, 0.4, 1]); });
    setzen(liste); festgehalten = true; mitte = angewandt = { x: 1e9, z: 1e9 }; warte = null;
  }
  function dreiecke() { let n = 0; for (const [k, m] of netze) n += m.count * geo(k).attributes.position.count / 3; return n; }
  function neu() { schl = ''; mitte = null; angewandt = null; warte = null; }
  // Wo der Stamm eines Baums in der Höhe y steht und wie dick er dort ist: genau wie ihn baueBaum baut, mit Neigung und Krümmung
  function stammBei(bm, y) {
    const A = ARTEN[bm.id]; if (!A) return null;
    const s = env.w().season, jung = bm.hoch < A.Href * 0.45, Hb = jung ? A.Href * 0.4 : A.Href, k = clamp(bm.hoch / Hb, 0.3, 1.6);
    const fl = (env.spur && env.spur(bm.x, bm.z) === 'geerntet' ? 'e' : '') + (env.schnitt ? env.schnitt(bm.x, bm.z) || '' : '') + (bm.dicht ? 'd' : '');
    const St = geo(`${bm.id}:${s}:${bm.v % 3}:n:${jung ? 'j' : 'a'}${fl ? ':' + fl : ''}`).userData.stamm; if (!St) return null;
    const u = clamp(Math.max(0, (y - (bm.y - 0.1)) / k) / St.top, 0, 1), f = u * St.nS, i = Math.min(St.nS - 1, Math.floor(f)), t = f - i, P = St.pts;
    const px = (P[i][0] * (1 - t) + P[i + 1][0] * t) * k, pz = (P[i][2] * (1 - t) + P[i + 1][2] * t) * k, c = Math.cos(bm.rot || 0), sn = Math.sin(bm.rot || 0);
    return { x: bm.x + px * c + pz * sn, z: bm.z - px * sn + pz * c, r: St.r0 * (St.leit ? 1 - u * 0.92 : 1 - u * 0.35) * (u < 0.05 ? 1.35 : 1) * k };
  }
  return { gruppe, update, neu, schaustueck, stammBei, jungRadius: () => jungR, nahlaub: () => nahlaub.info(), mitte: () => angewandt, radius: () => R, ARTEN, info: () => ({ dreiecke: dreiecke(), arten: [...netze.entries()].filter(([, m]) => m.count).map(([k, m]) => k + '×' + m.count) }) };
}
const RINDENWORT = { 1: 'glatter, grauer Rinde', 2: 'fein längsrissiger Rinde', 3: 'weißer Rinde mit dunklen Rissen', 4: 'glänzender Rinde mit Querbändern', 5: 'Rinde, die in Platten abblättert',
  6: 'schuppiger, rötlicher Rinde', 7: 'glatter, silbergrauer Rinde', 8: 'gedreht gefurchter Rinde', 9: 'rautenförmig gefurchter Rinde', 10: 'tief gefurchter Rinde' };
export function baumAussehen(id, s) {
  const A = ARTEN[id]; if (!A) return 'ein Baum';
  const rw = RINDENWORT[A.borke] || 'rissiger Rinde';
  if (A.nadel) return id === 'kiefer' ? 'ein Nadelbaum, oben mit rötlicher Rinde' : `ein Nadelbaum mit ${rw}`;
  if (A.bluete && A.bluete[0] === s && A.bluete[2] !== 'tint') return `ein Baum mit ${farbwort(A.bluete[1])} Blüten`;
  if (s === 3) return `ein kahler Baum mit ${rw}`;
  const bw = A.blatt && BLATTWORT[A.blatt[0]]; return bw ? `ein Baum mit ${bw} Blättern und ${rw}` : `ein Baum mit ${rw}`;
}
export { baueBaum as _baueBaum, ARTEN as _ARTEN };
