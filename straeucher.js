// Lauschendes Tal zu Fuß – Sträucher in der Nähe (Stufe 6)
// Jeder Strauch wächst aus Trieben, die sich verzweigen. Wie viele Triebe, wie steil, wie stark sie sich biegen und verzweigen,
// ist je Art verschieden. An den jungen Zweigen sitzen Blätter, Blüten und Früchte nach der Jahreszeit. Im Winter bleiben die Zweige kahl.
// Nur in der Nähe stehen die genauen Sträucher; weiter weg bleiben die einfachen Kronen.
import * as THREE from 'three';
import { werkzeug } from './kraeuter.js';
import { farbwort, BLATTWORT } from './kraeuter.js';
import { BORKE_GLSL, LAUB_AN, machNahlaub, NAHLAUB_GLSL_V, NAHLAUB_GLSL_B } from './baeume.js';
const { Bau, rahmen, add, mul, norm, cross, dirA, C, rng, hash, lerp, clamp, OBEN, kleeblatt, handblatt } = werkzeug;

// H: Bezugshöhe in m. stamm: Triebe aus dem Grund [von, bis]. neig: Neigung der Triebe [von, bis] (0 senkrecht).
// bogen: wie stark Triebe überhängen. verz: Seitenzweige je Zweig. tief: Verzweigungsstufen. lf: Länge der Seitenzweige.
// winkel: Abzweigwinkel. start: ab welchem Teil eines Zweigs Seitenzweige abgehen. zickzack: knickige Zweige.
// blatt: [Form, Länge, Breite]. dicht: Blätter je Zweigspitze. laub: Blattfarbe im Sommer.
const GEH = {
  hasel: { H: 4, rinde: '#8a7a64', stamm: [7, 11], neig: [0.08, 0.38], bogen: 0.1, verz: 2, tief: 3, lf: 0.6, winkel: 0.55, start: 0.4, blatt: ['herz', 0.11, 0.09], dicht: 2, laub: '#4f7a34' , klumpen: 0.364 },
  schlehe: { H: 2.6, rinde: '#2e2622', stamm: [8, 13], neig: [0.3, 0.85], bogen: 0.15, verz: 3, tief: 3, lf: 0.55, winkel: 0.9, start: 0.15, zickzack: 0.45, blatt: ['oval', 0.045, 0.02], dicht: 4, laub: '#3f5a36', dorn: 1 , klumpen: 0.238 },
  weissdorn: { H: 4, rinde: '#6a6258', stamm: [3, 6], neig: [0.12, 0.5], bogen: 0.08, verz: 3, tief: 3, lf: 0.6, winkel: 0.75, start: 0.3, zickzack: 0.3, blatt: ['eiche', 0.05, 0.04], dicht: 4, laub: '#4d7238' , klumpen: 0.294 },
  hundsrose: { H: 2.2, rinde: '#5a7040', stamm: [5, 9], neig: [0.3, 0.75], bogen: 0.9, verz: 2, tief: 2, lf: 0.5, winkel: 0.7, start: 0.45, blatt: ['fiederrund', 0.09, 0.03], dicht: 2, laub: '#567a3e', dorn: 1 , klumpen: 0.196 },
  holunder: { H: 4.5, rinde: '#8a8070', stamm: [3, 6], neig: [0.2, 0.55], bogen: 0.4, verz: 2, tief: 3, lf: 0.6, winkel: 0.65, start: 0.4, blatt: ['fieder', 0.22, 0.09], dicht: 2, laub: '#4f7536' , klumpen: 0.392 },
  brombeere: { H: 1.1, rinde: '#6a3040', stamm: [5, 9], neig: [0.65, 1.15], bogen: 1.4, verz: 2, tief: 2, lf: 0.55, winkel: 0.7, start: 0.3, blatt: ['brom', 0.08, 0.05], dicht: 2, laub: '#36552c', dorn: 1 , klumpen: 0.238 },
  himbeere: { H: 1.4, rinde: '#9a7a5a', stamm: [6, 10], neig: [0.04, 0.22], bogen: 0.55, verz: 1, tief: 2, lf: 0.4, winkel: 0.6, start: 0.55, blatt: ['fiederrund', 0.13, 0.05], dicht: 2, laub: '#5a8a40' , klumpen: 0.182 },
  stachelbeere: { H: 1.0, rinde: '#7a6a50', stamm: [5, 8], neig: [0.4, 0.9], bogen: 0.6, verz: 2, tief: 3, lf: 0.55, winkel: 0.7, start: 0.25, blatt: ['hand', 0.035, 0.035], dicht: 3, laub: '#5a8a40', dorn: 1 , klumpen: 0.168 },
  johannisbeere: { H: 1.3, rinde: '#6a5a48', stamm: [6, 10], neig: [0.12, 0.5], bogen: 0.25, verz: 2, tief: 3, lf: 0.55, winkel: 0.55, start: 0.35, blatt: ['hand', 0.05, 0.05], dicht: 3, laub: '#4f8038' , klumpen: 0.196 },
  heidelbeere: { H: 0.35, rinde: '#4f7a3a', stamm: [6, 10], neig: [0.2, 0.6], bogen: 0.1, verz: 3, tief: 3, lf: 0.6, winkel: 0.7, start: 0.2, blatt: ['oval', 0.025, 0.013], dicht: 3, laub: '#3f6a34' , klumpen: 0.077 },
  ginster: { H: 1.6, rinde: '#3f6a2a', stamm: [8, 12], neig: [0.05, 0.45], bogen: 0.15, verz: 3, tief: 3, lf: 0.6, winkel: 0.35, start: 0.3, blatt: ['oval', 0.012, 0.006], dicht: 1, laub: '#3e6a2a', immergruen: 1 , klumpen: 0.000 },
  magnolie: { H: 5, rinde: '#8a8478', stamm: [2, 4], neig: [0.2, 0.5], bogen: 0.1, verz: 2, tief: 3, lf: 0.65, winkel: 0.6, start: 0.35, blatt: ['oval', 0.16, 0.07], dicht: 2, laub: '#4f7a34' , klumpen: 0.420 }
};
// Blüte: [Jahreszeit, Art, Farbe, vor dem Laub]
const BLUE = {
  schlehe: [0, 'stern', '#fbfaf4', 1], weissdorn: [0, 'dolde', '#f6f3e6'], hundsrose: [1, 'rose', '#f4bccb'], holunder: [1, 'schirm', '#f2edd2'],
  brombeere: [1, 'rose', '#f4e4ea'], himbeere: [1, 'klein', '#f4f2ea'], ginster: [0, 'erbse', '#f1d23a'], magnolie: [0, 'tulpe', '#f4dce4', 1],
  johannisbeere: [0, 'traube', '#c8c890'], stachelbeere: [0, 'klein', '#c8a8a0'], heidelbeere: [0, 'glocke', '#e8c8c8'], hasel: [3, 'kaetzchen', '#d8c860', 1]
};
// Frucht: [Jahreszeiten, Art, Farben, Größe]
const FRUCHT = {
  schlehe: [[2, 3], 'beere', ['#2c3a6e', '#41507e'], 0.008], weissdorn: [[2, 3], 'buendel', ['#c0261e', '#a81e18'], 0.0055], hasel: [[2], 'nuss', ['#8a7a4a'], 0.009],
  hundsrose: [[2, 3], 'hagebutte', ['#e0461e', '#c8381a'], 0.009], holunder: [[2], 'dolde', ['#2a1a2e'], 0.0035], brombeere: [[1, 2], 'brom', ['#1a1224', '#a8243a'], 0.008],
  himbeere: [[1], 'brom', ['#d02a44'], 0.008], stachelbeere: [[1], 'beere', ['#a8c058', '#b8a050'], 0.009], johannisbeere: [[1], 'traube', ['#d81a2a'], 0.0045], heidelbeere: [[1], 'beere', ['#2a2a5a'], 0.0045]
};
// Blattmuster auf den Laubklumpen: [Form, Blattlänge in m] (Formen wie bei den Bäumen)
const SFORM = { hasel: 'herz', schlehe: 'oval', weissdorn: 'eiche', hundsrose: 'fieder', holunder: 'fieder', brombeere: 'finger', himbeere: 'fieder', stachelbeere: 'ahorn', johannisbeere: 'ahorn', heidelbeere: 'oval', magnolie: 'oval' };
const SMUSTER = { hasel: [2, 0.12], schlehe: [1, 0.05], weissdorn: [3, 0.055], hundsrose: [6, 0.1], holunder: [6, 0.24], brombeere: [5, 0.09], himbeere: [6, 0.14], stachelbeere: [4, 0.045], johannisbeere: [4, 0.065], heidelbeere: [1, 0.028], magnolie: [1, 0.17] };
const HERBSTLAUB = { hasel: '#c9a84a', weissdorn: '#a8502e', schlehe: '#7a4a3a', hundsrose: '#b0602e', holunder: '#8a6a3a', brombeere: '#7a3a3a', heidelbeere: '#b0302a', himbeere: '#b09a3a', johannisbeere: '#b0702a', stachelbeere: '#a08a3a', magnolie: '#a8883a' };

// Laubklumpen: ein unregelmäßiges Zwanzigflach in Laubfarbe, wie die Kronen in der Ferne, nur klein und viele
const IKO = (() => { const t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]; return { v, f }; })();
function klumpen(b, m, R, col, r, flach = 0.8) {
  if (b.rindeTyp > 19.5) { b.kern = m; b.kerne.push([m[0], m[1], m[2], R]); } // in der Nähe weicht der Klumpen einem echten Zweig
  const P = IKO.v.map(q => { const k = R * (0.8 + r() * 0.4); return [m[0] + q[0] * k, m[1] + q[1] * k * flach, m[2] + q[2] * k]; });
  for (const [a, c, d] of IKO.f) { const z = mul(add(add(P[a], P[c]), P[d]), 1 / 3); b.tri(P[a], P[c], P[d], col.clone().offsetHSL(0, 0, (r() - 0.5) * 0.06), [z[0] - m[0], z[1] - m[1], z[2] - m[2]], 0.3); }
  b.kern = null;
}
// ---------- Einen Strauch bauen ----------
// s: Jahreszeit, v: Spielart, q: Feinheit (1 nah, 0.5 weiter weg)
function baueStrauch(id, s, v, q, geerntet) {
  const A = GEH[id] || GEH.hasel, b = new Bau(), r = rng(hash(id.charCodeAt(0) * 17 + id.length, v * 31 + 7, s * 5 + (q < 1 ? 1 : 0)));
  b.zufall = r; b.unruhe = 1;
  const rinde = C(A.rinde), bl = BLUE[id], fr = FRUCHT[id];
  const kahl = s === 3 && !A.immergruen, bluehtKahl = bl && bl[0] === s && bl[3];
  const laubDa = !kahl && !(bluehtKahl && id !== 'hasel');
  let laubF = C(A.laub);
  if (s === 0) laubF.lerp(C('#9ccc5c'), 0.35);
  if (s === 2 && HERBSTLAUB[id]) laubF.lerp(C(HERBSTLAUB[id]), 0.35 + (v % 3) * 0.2);
  const stellen = [], H = A.H, tiefMax = q < 1 ? Math.max(1, A.tief - 1) : A.tief;
  // Wie viele Zweigspitzen höchstens: daran hängen Blätter, Blüten und Früchte
  const fiedrig = A.blatt[0].startsWith('fieder') || A.blatt[0] === 'brom', SPITZEN = (q < 1 ? 28 : fiedrig ? 45 : 70) * clamp(A.H / 2.2, 0.4, 1);
  const nSt = Math.max(2, Math.round(lerp(A.stamm[0], A.stamm[1], r()) * (q < 1 ? 0.6 : 1)));
  let erwartet = nSt; for (let t = 0; t < tiefMax; t++) erwartet *= A.verz + (t === 0 ? 1 : 0);
  const behalte = Math.min(1, Math.pow(SPITZEN / erwartet, 1 / tiefMax));
  // Zweig mit Krümmung; Seitenzweige gehen ab, an den Spitzen sitzen Blätter
  function zweig(p0, d0, len, rad, t) {
    const n = t === 0 ? (q < 1 ? 3 : 5) : q < 1 ? 2 : 3, pts = [p0]; let d = d0, p = p0;
    for (let i = 1; i <= n; i++) {
      const zz = A.zickzack || 0.08;
      d = norm(add(d, [(r() - 0.5) * zz, -A.bogen * (t === 0 ? 0.55 : 0.35) / n, (r() - 0.5) * zz]));
      p = add(p, mul(d, len / n)); pts.push(p);
    }
    b.roehre(pts, rad, rad * 0.55, A.gruenZweig || id === 'ginster' ? C(A.laub) : t >= 2 ? rinde.clone().lerp(C('#7a6a4a'), 0.3) : rinde, t === 0 && q === 1 ? 4 : 3);
    if (A.dorn && q === 1 && t >= 1) for (let i = 1; i < pts.length; i++) if (r() < 0.5) { const a = r() * 6.283; b.roehre([pts[i], add(pts[i], [Math.cos(a) * 0.012, 0.004, Math.sin(a) * 0.012])], rad * 0.4, 0.0003, rinde, 3); }
    // Blätter sitzen entlang der jungen Zweige, an den Hauptttrieben nur oben
    for (let i = t === 0 ? Math.ceil(n * 0.6) : Math.max(1, n - 1); i < n; i++) stellen.push([pts[i], d, t, true]);
    if (t >= tiefMax) { stellen.push([p, d, t]); return; }
    const nk = Math.max(1, Math.round(A.verz * (0.7 + r() * 0.6)) + (t === 0 ? 1 : 0));
    for (let k = 0; k < nk; k++) {
      if (k > 0 && r() > behalte) continue;
      const u = A.start + (1 - A.start) * (k + 0.5) / nk, i = Math.min(n, Math.max(1, Math.round(u * n))), a = r() * 6.283;
      const Rk = rahmen(d), cd = norm(add(mul(d, Math.cos(A.winkel)), mul(Rk.D(a, 0), Math.sin(A.winkel))));
      zweig(pts[i], norm(add(cd, [0, 0.15, 0])), len * A.lf * (1.05 - u * 0.35) * (0.8 + r() * 0.4), Math.max(0.0012, rad * 0.62), t + 1);
    }
    stellen.push([p, d, t]);
  }
  for (let k = 0; k < nSt; k++) {
    const a = k / nSt * 6.283 + r() * 0.6, ne = lerp(A.neig[0], A.neig[1], r()), d = norm([Math.sin(a) * Math.sin(ne), Math.cos(ne), Math.cos(a) * Math.sin(ne)]);
    const len = H * (0.6 + r() * 0.45) / Math.max(0.5, Math.cos(ne * 0.7)), o = [Math.sin(a) * 0.04 * r(), 0, Math.cos(a) * 0.04 * r()];
    zweig(o, d, len, Math.max(0.004, H * 0.007) * (0.7 + r() * 0.5), 0);
  }
  // Blätter, Blüten, Früchte an den Zweigspitzen
  const blueht = bl && bl[0] === s, frucht = !geerntet && fr && fr[0].includes(s) && !(s === 1 && id === 'brombeere' && v === 0);
  for (const [p, d, t, seite] of stellen) {
    let kz = null, kr = 0; // Mitte und Größe des Laubklumpens an dieser Stelle
    if (bluehtKahl && bl[1] !== 'kaetzchen' && A.klumpen && r() < 0.8) klumpen(b, p, A.klumpen * 0.55 * (0.8 + r() * 0.4), C(bl[2]).offsetHSL(0, 0, (r() - 0.5) * 0.04), r); // Blüte vor dem Laub: weiße Wolken
    if (id === 'ginster' && blueht && r() < 0.85) klumpen(b, add(p, mul(d, -0.05)), 0.055 + r() * 0.03, C(bl[2]), r, 1.4); // Ginster: gelbe Blütenbüschel an den Ruten
    if (laubDa && A.klumpen && !(s === 2 && r() < 0.2)) {
      let kc = laubF.clone().offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.08);
      if (blueht && !bl[3] && (bl[1] === 'dolde' || bl[1] === 'stern') && r() < 0.55) kc.lerp(C(bl[2]), 0.75); // blühender Weißdorn wirkt weiß
      const KR = A.klumpen * (s === 0 ? 0.75 : s === 2 ? 0.9 : 1) * (seite ? 0.8 : 1) * (0.8 + r() * 0.4);
      kz = add(p, [0, KR * 0.2, 0]); kr = KR;
      b.rindeTyp = SMUSTER[id] ? 20 + SMUSTER[id][0] + Math.min(0.95, SMUSTER[id][1] * 1.5) : 0; klumpen(b, kz, KR, kc, r); b.rindeTyp = 0;
    }
    if (laubDa && (q === 1 || !A.klumpen) && !seite) {
      const nb = A.klumpen ? 0 : Math.max(1, Math.round(A.dicht * (q < 1 ? 0.6 : 1))); // Sträucher mit Klumpen bekommen ihre Blätter in der Nähe als echte Zweige
      for (let k = 0; k < nb; k++) {
        const a = r() * 6.283, Rk = rahmen(d), ld = norm(add(mul(Rk.D(a, 0), 0.8), add(mul(d, 0.4), [0, 0.15 + r() * 0.2, 0]))), sd = norm(cross(OBEN, ld));
        const L = A.blatt[1] * (0.8 + r() * 0.4) * (s === 0 ? 0.85 : 1), B = A.blatt[2] * (0.8 + r() * 0.4), col = laubF.clone().offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.06);
        const fp = add(p, mul(Rk.D(a, (r() - 0.3) * 1.2), A.klumpen ? A.klumpen * (0.6 + r() * 0.45) : 0.01));
        if (q < 1 || A.blatt[1] < 0.055) { b.raute(fp, ld, sd, L, B * 0.9, col); continue; }
        const f = A.blatt[0];
        if (f === 'fieder' || f === 'fiederrund') { b.roehre([fp, add(fp, mul(ld, L))], 0.0012, 0.0008, col, 3); for (let j = 1; j <= 2; j++) for (const sg of [1, -1]) { const q2 = add(fp, mul(ld, L * j / 3)), dd = norm(add(mul(sd, sg), mul(ld, 0.4))); b.raute(q2, dd, norm(cross(OBEN, dd)), B * 1.2, B * (f === 'fiederrund' ? 0.8 : 0.5), col); } b.raute(add(fp, mul(ld, L)), ld, sd, B * 1.2, B * 0.6, col); }
        else if (f === 'hand') b.blatt(fp, ld, sd, L * 1.1, B * 1.1, 'eiche', col, 0.1, 2);
        else if (f === 'brom') kleeblatt(b, fp, ld, L * 0.5, L * 0.8, col, 'kleezahn', 0.5);
        else b.blatt(fp, ld, sd, L, B, f, col, 0.1, 2);
      }
    }
    const aussen = A.klumpen && laubDa ? add(p, mul(norm(add(d, [0, 0.5, 0])), A.klumpen * 0.8)) : p;
    if (blueht && (t >= tiefMax || (seite && t >= tiefMax - 1 && bl[3])) && r() < (bl[1] === 'schirm' || bl[1] === 'dolde' ? 0.55 : bl[1] === 'kaetzchen' ? 0.6 : 0.85)) bluete(b, bl, aussen, d, r, q);
    if (frucht && t >= tiefMax - (seite ? 0 : 1) && r() < (seite ? 0.6 : 0.9)) {
      if (!kz) fruechte(b, fr, s === 3 ? p : aussen, d, r, q, s);
      else for (let k = 0; k < (q < 1 ? 1 : 2); k++) { // außen auf dem Laub, eher seitlich und unten, wo man sie sieht
        const hz = Math.hypot(d[0], d[2]) || 1, a = (r() - 0.5) * 1.6, ca = Math.cos(a), sa = Math.sin(a), ox = (d[0] * ca - d[2] * sa) / hz, oz = (d[0] * sa + d[2] * ca) / hz;
        fruechte(b, fr, add(kz, mul(norm([ox, -0.25 - r() * 0.45, oz]), kr * 0.98)), d, r, q, s);
      }
    }
  }
  return b.geometrie();
}
function bluete(b, bl, p, d, r, q) {
  const [, art, farbe] = bl, c = C(farbe), Rk = rahmen(norm(add(d, [0, 0.6, 0])));
  if (art === 'stern') { for (let k = 0; k < (q < 1 ? 3 : 6); k++) { const m = add(p, [(r() - 0.5) * 0.07, (r() - 0.5) * 0.06, (r() - 0.5) * 0.07]); b.scheibe(m, 0.008, c, 5, 0.003); } return; }
  if (art === 'dolde') { for (let k = 0; k < (q < 1 ? 4 : 9); k++) { const a = k * 2.4, rr = 0.012 + (k / 9) * 0.02; b.ball(add(p, [Math.cos(a) * rr, 0.01 - rr * 0.3, Math.sin(a) * rr]), 0.0055, c, 0.7, 2, 4); } return; }
  if (art === 'schirm') { for (let k = 0; k < (q < 1 ? 7 : 16); k++) { const rr = 0.09 * Math.sqrt((k + 0.5) / 16), a = k * 2.4; b.scheibe(add(p, [Math.cos(a) * rr, 0.03 - rr * rr * 2, Math.sin(a) * rr]), 0.011, c, 5, 0.002); } return; }
  if (art === 'rose') { const m = add(p, [0, 0.01, 0]); for (let j = 0; j < 5; j++) { const a = j * 1.257; b.blatt(m, Rk.D(a, 0.35), Rk.S(a), 0.028, 0.026, 'rund', c, 0, 2, Rk.n); } b.ball(add(m, mul(Rk.n, 0.003)), 0.004, C('#e8c020'), 0.6, 2, 4); return; }
  if (art === 'klein') { b.ball(add(p, [0, -0.008, 0]), 0.005, c, 0.8, 2, 4); return; }
  if (art === 'erbse') { for (let k = 0; k < 4; k++) b.ball(add(p, mul(d, -0.03 * k)), 0.006, c, 1.3, 2, 4); return; }
  if (art === 'tulpe') { const m = add(p, mul(Rk.n, 0.01)); for (let j = 0; j < 6; j++) { const a = j * 1.047; b.blatt(m, Rk.D(a, 1.05), Rk.S(a), 0.07, 0.035, 'oval', j % 2 ? c : c.clone().lerp(C('#c04a7a'), 0.4), 0, 2, Rk.D(a, -0.5)); } return; }
  if (art === 'traube' || art === 'glocke') { for (let k = 0; k < 5; k++) b.ball(add(p, [0.005, -0.008 - k * 0.008, 0]), 0.003, c, 1.2, 2, 3); return; }
  if (art === 'kaetzchen') { for (let k = 0; k < 2; k++) { const a = r() * 6.283, p0 = add(p, [Math.cos(a) * 0.01, 0, Math.sin(a) * 0.01]); b.roehre([p0, add(p0, [Math.cos(a) * 0.01, -0.03, Math.sin(a) * 0.01]), add(p0, [Math.cos(a) * 0.015, -0.07, Math.sin(a) * 0.015])], 0.0045, 0.0035, c, 4); } }
}
function fruechte(b, fr, p, d, r, q, s) {
  const [, art, farben, g0] = fr, g = g0 * 1.9, c = k => C(farben[k % farben.length]); // etwas größer als echt, wie die Blätter, damit man sie sieht
  if (art === 'beere') { for (let k = 0; k < (q < 1 ? 1 : 3); k++) { if (s === 3 && r() < 0.6) continue; b.ball(add(p, [(r() - 0.5) * 0.05, -0.01 - r() * 0.03, (r() - 0.5) * 0.05]), g, c(k), 1, 2, q < 1 ? 4 : 6); } return; }
  if (art === 'buendel') { for (let k = 0; k < (q < 1 ? 3 : 6); k++) { if (s === 3 && r() < 0.5) continue; const a = k * 2.4; b.ball(add(p, [Math.cos(a) * 0.012, -0.012 - (k % 2) * 0.008, Math.sin(a) * 0.012]), g, c(k), 1.1, 2, 4); } return; }
  if (art === 'hagebutte') { for (let k = 0; k < (q < 1 ? 1 : 2); k++) { const h = add(p, [(r() - 0.5) * 0.03, -0.015, (r() - 0.5) * 0.03]); b.ball(h, g, c(k), 1.5, 2, q < 1 ? 4 : 6); } return; }
  if (art === 'nuss') { if (r() < 0.4) return; for (let k = 0; k < 2; k++) { const h = add(p, [k * 0.014 - 0.007, -0.01, 0]); b.ball(h, g, C('#a8904e'), 1.1, 2, 5); if (q === 1) b.ball(add(h, [0, 0.008, 0]), g * 0.95, C('#7a9a44'), 0.6, 2, 5); } return; }
  if (art === 'dolde') { for (let k = 0; k < (q < 1 ? 6 : 14); k++) { const rr = 0.06 * Math.sqrt((k + 0.5) / 14), a = k * 2.4; b.ball(add(p, [Math.cos(a) * rr, -0.04 + rr * rr * 3, Math.sin(a) * rr]), g, c(k), 1, 2, 4); } return; }
  if (art === 'brom') { for (let k = 0; k < (q < 1 ? 1 : 2); k++) b.ball(add(p, [(r() - 0.5) * 0.04, -0.012, (r() - 0.5) * 0.04]), g, c(s === 1 ? (k + 1) : k), 1.2, 2, 5); return; }
  if (art === 'traube') { const p0 = add(p, [0.006, -0.005, 0]); b.roehre([p0, add(p0, [0.004, -0.06, 0])], 0.0006, 0.0005, C('#5a7a3a'), 3); for (let k = 0; k < (q < 1 ? 4 : 8); k++) b.ball(add(p0, [0.002 + (k % 2) * 0.006 - 0.003, -0.008 - k * 0.0065, 0]), g, c(0), 1, 2, 4); }
}

// ---------- In die Welt setzen ----------
export function machStraeucher(env) {
  const gruppe = new THREE.Group(), U = env.windZeit, uW = { value: 0.5 };
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uT = U; sh.uniforms.uW = uW; sh.uniforms.uLaubAn = LAUB_AN;
    sh.vertexShader = 'uniform float uT; uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      float sw = sin(uT * 1.2 + ip.x * 0.21 + ip.z * 0.17 + position.y * 0.8) * 0.6 + sin(uT * 2.7 + ip.z * 0.5 + position.x * 3.0) * 0.25;
      float hh = max(position.y, 0.0); transformed.x += sw * uW * hh * 0.018; transformed.z += sw * uW * hh * 0.01;`);
    sh.uniforms.uNahLaubPos = nahlaub.uniforms.pos; sh.uniforms.uNahLaubR = nahlaub.uniforms.r; sh.uniforms.uNahLaubF = nahlaub.uniforms.f;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRinde; varying float vRinde; varying vec3 vObj; varying vec3 vObjN;\n' + NAHLAUB_GLSL_V).replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRinde = aRinde; vObj = position; vObjN = normal;\n  ' + NAHLAUB_GLSL_B);
    sh.fragmentShader = BORKE_GLSL + sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);')
      .replace('#include <color_fragment>', '#include <color_fragment>\n  if (vRinde > 19.5) diffuseColor.rgb *= laub(vRinde, vObj, vObjN);');
  };
  const cache = new Map(), netze = new Map();
  const _mn = new THREE.Matrix4(), _qn = new THREE.Quaternion(), _sn = new THREE.Vector3(), _vn = new THREE.Vector3(), _en = new THREE.Euler();
  const nahlaub = machNahlaub({ gruppe, mat, RN: 4.5, budget: 70000,
    matrixVon: ([x, y, z, rot, k, kb]) => { _en.set(0, rot, 0, 'XYZ'); _qn.setFromEuler(_en); _vn.set(x, y, z); _sn.set(k * kb, k, k * kb); return _mn.compose(_vn, _qn, _sn); },
    zweigParam: (id, s) => { const A = GEH[id], sm = SMUSTER[id]; if (!A || !sm || !A.klumpen) return null; const bl = BLUE[id] && BLUE[id][0] === s && !BLUE[id][3] ? { art: BLUE[id][1], farbe: BLUE[id][2] } : null;
      return { seed: id.charCodeAt(0) * 11 + id.length * 5 + id.charCodeAt(2), R: A.klumpen, L: sm[1] * 1.1, B: A.blatt[2] * 1.1, form: SFORM[id], laub: A.laub, herbst: HERBSTLAUB[id], holz: A.rinde, bluete: bl }; } });
  let aktiv = null, aktivStand = 0; const _augeS = new THREE.Vector3(), _blickS = new THREE.Vector3();
  let mitte = null, angewandt = null, warte = null, schl = '', R = 15, festgehalten = false;
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
  function geo(k) { let g = cache.get(k); if (!g) { const [id, s, v, q, e] = k.split(':'); g = baueStrauch(id, +s, +v, q === 'f' ? 0.5 : 1, e === 'e'); cache.set(k, g); } return g; }
  function setzen(liste) {
    aktiv = liste; aktivStand++;
    for (const [key, m] of netze) if (!liste.has(key)) m.count = 0;
    for (const [key, L] of liste) {
      let m = netze.get(key);
      if (!m || m.instanceMatrix.count < L.length) { if (m) { gruppe.remove(m); m.dispose(); } m = new THREE.InstancedMesh(geo(key), mat, Math.max(4, Math.ceil(L.length * 1.5))); m.frustumCulled = false; m.receiveShadow = true; netze.set(key, m); gruppe.add(m); }
      L.forEach(([x, y, z, rot, k, kb], i) => { _e.set(0, rot, 0); _q.setFromEuler(_e); _v.set(x, y, z); _s.set(k * kb, k, k * kb); _m.compose(_v, _q, _s); m.setMatrixAt(i, _m); });
      m.count = L.length; m.instanceMatrix.needsUpdate = true;
    }
  }
  function neuSetzen(hier) {
    const w = env.w(), s = w.season, liste = new Map(), fein = R * 0.42;
    for (const st of env.liste()) {
      const d = Math.hypot(st.x - hier.x, st.z - hier.z); if (d > R || !GEH[st.id]) continue;
      const A = GEH[st.id], k = clamp(st.hoch / A.H, 0.35, 1.6), kb = clamp(st.breite / 0.68, 0.8, 1.25);
      const key = `${st.id}:${s}:${st.v % 3}:${d < fein ? 'n' : 'f'}${env.spur && env.spur(st.x, st.z) === 'geerntet' ? ':e' : ''}`; // abgeerntet: ohne Früchte
      if (!liste.has(key)) liste.set(key, []); liste.get(key).push([st.x, st.y - 0.05, st.z, st.rot, k, kb]);
    }
    // Fehlende Formen werden über mehrere Bilder verteilt gebaut; bis dahin bleiben die einfachen Kronen stehen
    const fehlend = [...liste.keys()].filter(k => !cache.has(k));
    if (fehlend.length) { warte = { mitte: hier, liste, fehlend }; return; }
    setzen(liste); angewandt = hier;
  }
  function update(z) {
    const w = env.w(), key = w.year + ':' + w.season + ':' + (w.seed || 1) + ':' + env.liste().length;
    uW.value = 0.35 + Math.min(1.2, z.wind || 0) * 0.9;
    if (env.radius) { const nr = 15 * env.radius() / 11; if (Math.abs(nr - R) > 0.5) { R = nr; mitte = null; } }
    if (key !== schl) { schl = key; mitte = null; angewandt = null; warte = null; }
    if (festgehalten) return;
    if (!mitte || Math.hypot(z.hier.x - mitte.x, z.hier.z - mitte.z) > 2) { mitte = { x: z.hier.x, z: z.hier.z }; neuSetzen(mitte); }
    if (warte) {
      const t0 = performance.now(), frist = window.__test3d ? 1e9 : 6;
      while (warte.fehlend.length && performance.now() - t0 < frist) geo(warte.fehlend.pop());
      if (!warte.fehlend.length) { setzen(warte.liste); angewandt = warte.mitte; warte = null; }
    }
    if (!warte) { _augeS.set(z.hier.x, z.hier.y, z.hier.z); _blickS.set(z.hier.bx, z.hier.by, z.hier.bz); nahlaub.update(_augeS, _blickS, aktiv, geo, w.season, aktivStand); }
  }
  function schaustueck(ids, s, x0, z0, abstand, q = 'n') { // nur zum Prüfen
    const liste = new Map(); ids.forEach((id, k) => { const key = `${id}:${s}:1:${q}`, x = x0 + k * abstand; if (!liste.has(key)) liste.set(key, []); liste.get(key).push([x, env.hoehe(x, z0), z0, 0.4, 1, 1]); });
    setzen(liste); festgehalten = true; mitte = angewandt = { x: 1e9, z: 1e9 }; warte = null;
  }
  function dreiecke() { let n = 0; for (const [k, m] of netze) n += m.count * geo(k).attributes.position.count / 3; return n; }
  // Laubklumpen der Sträucher in der Welt (Mitte und Radius): Halt für Spinnennetze
  const _kw = new THREE.Vector3(), _kM = new THREE.Matrix4();
  const lageVon = ([x, y, z, rot, k, kb]) => { _en.set(0, rot, 0, 'XYZ'); _qn.setFromEuler(_en); _vn.set(x, y, z); _sn.set(k * kb, k, k * kb); return _kM.compose(_vn, _qn, _sn); };
  function kerne(x, z, r) {
    const out = []; if (!aktiv) return out;
    for (const [key, L] of aktiv) { const g = geo(key), K = g.userData.kerne; if (!K || !K.length) continue;
      for (const e of L) { if (Math.hypot(e[0] - x, e[2] - z) > r + 3) continue; const M = lageVon(e);
        for (const [kx, ky, kz, kr] of K) { _kw.set(kx, ky, kz).applyMatrix4(M); if (Math.hypot(_kw.x - x, _kw.z - z) > r) continue; out.push({ x: _kw.x, y: _kw.y, z: _kw.z, r: kr * e[4], id: key.split(':')[0] }); } } }
    return out;
  }
  function neu() { schl = ''; mitte = null; angewandt = null; warte = null; }
  return { gruppe, update, neu, schaustueck, kerne, stand: () => aktivStand, nahlaub: () => nahlaub.info(), mitte: () => angewandt, radius: () => R, info: () => ({ dreiecke: dreiecke(), arten: [...netze.entries()].filter(([, m]) => m.count).map(([k, m]) => k + '×' + m.count) }) };
}
export function strauchAussehen(id, s, P) {
  const p = P || {}, dorn = p.thorn ? 'ein dorniger Strauch' : 'ein Strauch', b = BLUE[id], f = FRUCHT[id], g = GEH[id] || {};
  if (b && b[0] === s) return b[1] === 'kaetzchen' ? `${dorn} mit gelben Kätzchen` : `${dorn} mit ${farbwort(b[2])} Blüten`;
  if (f && f[0].includes(s) && s < 3) return f[1] === 'nuss' ? `${dorn} mit Nüssen` : `${dorn} mit ${farbwort(f[2][0])} Früchten`;
  if (s === 3) return f && f[0].includes(3) ? `${dorn} ohne Laub, mit ${farbwort(f[2][0])} Früchten` : `${dorn} ohne Laub`;
  const bw = BLATTWORT[SFORM[id] || (g.blatt && g.blatt[0])]; return bw ? `${dorn} mit ${bw} Blättern` : dorn;
}
export { baueStrauch as _baueStrauch, GEH as _GEH };
