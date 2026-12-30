// Die Pilze des Kerns im Tal.
// Im Kern wachsen sie im Herbst in einzelnen Zellen einer Fläche (S.zoomCells, cell.pilz). Hier stehen sie dort,
// wo die Zelle in der Fläche liegt: Mykorrhizapilze am Fuß eines passenden Baums, der Hallimasch büschelweise am Holz,
// der Zunderschwamm am Stamm. Wer sie genau ansieht, kann sie bestimmen und sammeln (über die Nahansicht des Kerns).
import * as THREE from 'three';
import { werkzeug, farbwort } from './kraeuter.js';
const { Bau, C, rng, hash } = werkzeug, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Hut als Kuppel über Ringen, mit Unterseite (Lamellen oder Röhren)
function hut(b, y, r, h, col, unten, o = {}) {
  const n = 12, R = 4, P = [];
  for (let i = 0; i <= R; i++) {
    const t = i / R, rr = o.trichter ? r * (1 - t * 0.75) : r * Math.cos(t * Math.PI / 2) * (o.walze ? 0.85 + 0.15 * (1 - t) : 1);
    const yy = o.trichter ? y + h * (1 - t * 0.45) : y + h * Math.sin(t * Math.PI / 2) * (o.flach ? 0.55 + 0.45 * t * t : 1);
    P.push([]); for (let j = 0; j < n; j++) { const a = j / n * 6.283 + (o.wellig ? Math.sin(j * 2.1) * 0.05 : 0); P[i].push([Math.cos(a) * rr, yy, Math.sin(a) * rr]); }
  }
  for (let i = 0; i < R; i++) for (let j = 0; j < n; j++) { const a = P[i][j], bb = P[i + 1][j], c = P[i + 1][(j + 1) % n], d = P[i][(j + 1) % n], aus = [a[0], 0.6, a[2]];
    b.tri(a, bb, c, col, aus); b.tri(a, c, d, col, aus); }
  // Unterseite: vom Rand zum Stiel
  const rs = o.stiel || r * 0.25, yu = o.trichter ? y : y + 0.002;
  for (let j = 0; j < n; j++) { const a = P[0][j], d = P[0][(j + 1) % n], a0 = j / n * 6.283, a1 = (j + 1) / n * 6.283;
    b.tri(a, [Math.cos(a1) * rs, yu - 0.004, Math.sin(a1) * rs], d, unten, [0, -1, 0]); b.tri(a, [Math.cos(a0) * rs, yu - 0.004, Math.sin(a0) * rs], [Math.cos(a1) * rs, yu - 0.004, Math.sin(a1) * rs], unten, [0, -1, 0]); }
  return P;
}
function punkte(b, P, n, col, r, gr) { for (let k = 0; k < n; k++) { const i = 1 + Math.floor(r() * 3), j = Math.floor(r() * 12), p = P[i][j]; b.ball([p[0] * 1.02, p[1] + 0.002, p[2] * 1.02], gr * (0.7 + r() * 0.6), col, 0.6, 2, 4); } }
function stiel(b, h, r0, r1, col, krumm = 0) { const pts = []; for (let k = 0; k <= 4; k++) { const t = k / 4; pts.push([Math.sin(t * 2) * krumm, t * h, 0]); } b.roehre(pts, r0, r1, col, 6); }

function baue(art, P) {
  const b = new Bau(), r = rng(hash(art.length * 13, art.charCodeAt(0), 7)), H = C(P.hut), Sti = C(P.stiel), weiss = C('#f2eee4');
  switch (art) {
    case 'steinpilz': stiel(b, 0.07, 0.027, 0.018, Sti); hut(b, 0.07, 0.062, 0.034, H, C('#d8cc78'), { stiel: 0.018 }); break;
    case 'birkenpilz': stiel(b, 0.1, 0.012, 0.009, Sti); hut(b, 0.1, 0.044, 0.026, H, C('#ddd6c6'), { stiel: 0.009 }); break;
    case 'satansroehrling': stiel(b, 0.06, 0.03, 0.02, Sti); hut(b, 0.06, 0.062, 0.034, H, C('#c03a2a'), { stiel: 0.02 }); break;
    case 'fliegenpilz': { stiel(b, 0.12, 0.016, 0.011, Sti); b.ball([0, 0.012, 0], 0.02, Sti, 0.7, 3, 6); const Q = hut(b, 0.12, 0.066, 0.028, H, weiss, { stiel: 0.011, flach: 1 }); punkte(b, Q, 14, weiss, r, 0.006); break; }
    case 'knollenblaetterpilz': b.ball([0, 0.012, 0], 0.017, Sti, 0.8, 3, 6); stiel(b, 0.09, 0.011, 0.009, Sti); b.scheibe([0, 0.07, 0], 0.016, Sti, 8, -0.004); hut(b, 0.09, 0.046, 0.024, H, weiss, { stiel: 0.009 }); break;
    case 'pfifferling': stiel(b, 0.035, 0.008, 0.012, Sti); hut(b, 0.035, 0.034, 0.02, H, C('#e2a024'), { trichter: 1, wellig: 1, stiel: 0.012 }); break;
    case 'parasol': { stiel(b, 0.22, 0.01, 0.007, Sti); b.scheibe([0, 0.16, 0], 0.016, C('#ece4d4'), 8, -0.004); const Q = hut(b, 0.22, 0.1, 0.024, H, C('#efe6d4'), { stiel: 0.008, flach: 1 }); punkte(b, Q, 18, C('#7a5c3a'), r, 0.007); b.ball([0, 0.243, 0], 0.012, C('#6a4c2e'), 0.6, 2, 6); break; }
    case 'wiesenchampignon': stiel(b, 0.035, 0.013, 0.012, Sti); hut(b, 0.035, 0.042, 0.03, H, C('#b47a70'), { stiel: 0.012 }); break;
    case 'schopftintling': stiel(b, 0.04, 0.009, 0.008, Sti); { const Q = hut(b, 0.035, 0.024, 0.1, H, C('#3a3430'), { walze: 1, stiel: 0.008 }); punkte(b, Q, 10, C('#d8cfbe'), r, 0.005); } break;
    case 'hallimasch': for (let k = 0; k < 6; k++) { const a = k * 2.4, d = 0.02 + (k % 3) * 0.025, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.05 + r() * 0.04, c0 = b.p.length;
        stiel(b, h, 0.006, 0.005, Sti, 0.01); hut(b, h, 0.022 + r() * 0.01, 0.012, H, C('#ead8a8'), { stiel: 0.005 });
        for (let q = c0; q < b.p.length; q += 3) { b.p[q] += x; b.p[q + 2] += z; } } break;
    case 'zunderschwamm': { // ein harter Huf am Stamm, nach außen (+x) gewandt
      for (let k = 0; k < 3; k++) { const c = C(P.hut).offsetHSL(0, 0, (k - 1) * 0.05); b.ball([0.035 - k * 0.006, -k * 0.018, 0], 0.075 - k * 0.012, c, 0.38, 3, 10); }
      b.ball([0.03, -0.045, 0], 0.05, C('#b8ae98'), 0.15, 2, 8); break; }
    case 'austernseitling': for (let k = 0; k < 3; k++) { const z = (k - 1) * 0.03, y = -k * 0.034;   // Muscheln in Etagen, nach außen (+x)
        b.ball([0.06 + k * 0.004, y, z], 0.075 - k * 0.006, H.clone().offsetHSL(0, 0, (k - 1) * 0.04), 0.3, 3, 10); b.ball([0.058, y - 0.014, z], 0.066 - k * 0.006, C('#ece6da'), 0.12, 2, 8); } break;
    case 'schmetterlingstramete': { const Z = ['#5a4e48', '#8a8278', '#4e5a6a', '#a89c8c', '#6a5a50']; for (let k = 0; k < 5; k++) { const z = (r() - 0.5) * 0.06, y = -k * 0.016;
        b.ball([0.034, y, z], 0.045 - (k % 2) * 0.006, C(Z[k]), 0.12, 2, 10); b.ball([0.03, y - 0.006, z], 0.038, C('#f0ece2'), 0.06, 2, 8); } break; }
    case 'stachelbart': for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.5, y = -0.02 * (k % 3); b.ball([0.05 + 0.02 * (k % 2), y, a * 0.04], 0.03, C('#f4f0e6'), 0.7, 2, 8); }   // v0.86: weiße Koralle, darunter hängende Stacheln
      for (let k = 0; k < 18; k++) b.ball([0.035 + r() * 0.05, -0.04 - r() * 0.03, (r() - 0.5) * 0.24], 0.007, C('#ece6d6'), 2.6, 2, 5); break;
    case 'birkenporling': b.ball([0.05, 0, 0], 0.07, H, 0.5, 3, 10); b.ball([0.05, -0.022, 0], 0.062, C('#f0ece2'), 0.16, 2, 8); break;
    case 'lackporling': b.ball([0.07, 0, 0], 0.11, H, 0.22, 3, 12); b.ball([0.068, -0.014, 0], 0.1, C('#f2eee4'), 0.08, 2, 10); break;
    case 'spaltblaettling': for (let k = 0; k < 6; k++) b.ball([0.02, ((k % 3) - 1) * 0.03, (Math.floor(k / 3) - 0.5) * 0.04], 0.016 + r() * 0.006, H.clone().offsetHSL(0, 0, (r() - 0.5) * 0.08), 0.35, 2, 8); break;
    case 'judasohr': b.roehre([[-0.02, -0.06, -0.12], [0.0, 0.0, 0.0], [0.01, 0.05, 0.12]], 0.012, 0.009, C('#4a3a30'), 5);   // ein Stück Holunderast, daran Ohren
      for (let k = 0; k < 4; k++) b.ball([0.032, -0.04 + k * 0.03, -0.09 + k * 0.06], 0.034 + r() * 0.012, H.clone().offsetHSL(0, 0, (r() - 0.5) * 0.08), 0.6, 3, 10); break;
    case 'samtfussruebling': for (let k = 0; k < 5; k++) { const a = k * 2.5, d = 0.015 + (k % 3) * 0.02, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.035 + r() * 0.03, c0 = b.p.length;
        stiel(b, h, 0.004, 0.0035, Sti, 0.012); hut(b, h, 0.018 + r() * 0.008, 0.008, H, C('#f0e2c0'), { stiel: 0.0035, flach: 1 });
        for (let q = c0; q < b.p.length; q += 3) { b.p[q] += x; b.p[q + 2] += z; } } break;
    case 'zitterzahn': for (let k = 0; k < 3; k++) { const a = k * 2.1; b.ball([Math.cos(a) * 0.03, 0.022 + k * 0.006, Math.sin(a) * 0.03], 0.026 - k * 0.003, H.clone().offsetHSL(0, 0, -k * 0.03), 0.45, 3, 8); } break;
    case 'riesenporling': for (let k = 0; k < 7; k++) { const a = k * 0.9, c = H.clone().offsetHSL(0, 0, ((k % 3) - 1) * 0.04);
        b.ball([Math.cos(a) * 0.11, 0.03 + (k % 2) * 0.025, Math.sin(a) * 0.11], 0.085, c, 0.25, 3, 10); }
        b.ball([0, 0.04, 0], 0.06, H.clone().offsetHSL(0, 0, -0.06), 0.5, 3, 8); break;
    case 'druesling': for (let k = 0; k < 6; k++) b.ball([(r() - 0.5) * 0.12, 0.008, (r() - 0.5) * 0.12], 0.01 + r() * 0.01, H, 0.5, 2, 6); break;
    default: stiel(b, 0.06, 0.012, 0.01, Sti); hut(b, 0.06, 0.045, 0.025, H, weiss);
  }
  const g = b.geometrie(); g.computeBoundingBox(); return g;
}

export function pilzAussehen(art, P) {
  if (!P) return 'ein Pilz';
  const W = { austernseitling: 'graubraune Muscheln in Etagen am Stamm', schmetterlingstramete: 'dünne, gestreifte Fächer am Holz, braun, grau und bläulich', birkenporling: 'eine weißliche, dicke Niere am Birkenstamm',
    lackporling: 'eine flache braune Konsole am Stamm, unten weiß', spaltblaettling: 'kleine graue, filzige Fächer am Holz', judasohr: 'braune, gummiartige Ohren an einem Holunderast',
    samtfussruebling: 'ein Büschel kleiner orangefarbener Pilze mit dunklen Stielen am Holz', zitterzahn: 'durchscheinend weiße, gallertige Zungen', riesenporling: 'eine riesige braune Rosette aus Fächern am Fuß des Baums',
    druesling: 'schwarze, glänzende Polster auf einem toten Ast', stachelbart: 'eine schneeweiße Koralle am liegenden Stamm, mit feinen hängenden Stacheln' };
  if (W[art]) return W[art];
  if (P.konsole) return 'ein harter, grauer Pilz, der wie ein Huf am Stamm sitzt';
  if (art === 'hallimasch') return 'Pilze in einem Büschel am Holz, mit honiggelben Hüten';
  if (art === 'pfifferling') return 'ein dottergelber Pilz, wie ein kleiner Trichter';
  if (art === 'parasol') return 'ein großer Schirm auf einem hohen Stiel, braun geschuppt';
  if (art === 'schopftintling') return 'ein weißer Pilz wie eine schuppige Walze';
  const f = farbwort(P.hut), fm = f.endsWith('en') ? f.slice(0, -2) + 'em' : f; // mit rotem Hut
  return `ein Pilz mit ${fm} Hut${P.punkte === 1 ? ' voller weißer Flocken' : ''}`;
}

const SICHT = 1.5;
// Wie eine Kolonie am Holz aussieht: wie viele Fruchtkörper, über welchen Teil des Stamms, in wie vielen Reihen übereinander.
// Die Schmetterlingstramete wächst in Reihen und Etagen, oft über weite Teile eines Stamms; Zunderschwamm und Lackporling sitzen als wenige große Konsolen.
const WUCHS = {
  schmetterlingstramete: { n: [14, 34], teil: [0.4, 0.85], reihen: 3, gr: [0.55, 0.95], beide: 0.7 },
  spaltblaettling: { n: [10, 24], teil: [0.3, 0.7], reihen: 2, gr: [0.7, 1.05], beide: 0.5 },
  birkenporling: { n: [1, 4], teil: [0.2, 0.6], reihen: 1, gr: [0.9, 1.25], beide: 0.3 },
  zunderschwamm: { n: [2, 6], teil: [0.2, 0.6], reihen: 2, gr: [0.8, 1.25], beide: 0.3 },
  lackporling: { n: [1, 4], teil: [0.2, 0.5], reihen: 1, gr: [0.9, 1.3], beide: 0.3 },
  austernseitling: { n: [2, 5], teil: [0.15, 0.35], reihen: 2, gr: [0.8, 1.15], beide: 0.4 },
  samtfussruebling: { n: [2, 5], teil: [0.1, 0.3], reihen: 1, gr: [0.8, 1.1], beide: 0.2 },
  hallimasch: { n: [3, 7], teil: [0.2, 0.5], reihen: 1, gr: [0.8, 1.15], beide: 0.4 },
  druesling: { n: [6, 14], teil: [0.3, 0.7], reihen: 1, gr: [0.8, 1.2], beide: 0.3 },
  zitterzahn: { n: [2, 6], teil: [0.2, 0.4], reihen: 1, gr: [0.8, 1.1], beide: 0.3 },
  stachelbart: { n: [1, 2], teil: [0.1, 0.3], reihen: 1, gr: [1.1, 1.5], beide: 0.2 },
};
const NETZ_MAX = 600;
export function machPilze(env) {
  const gruppe = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const geos = new Map(), netze = new Map(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
  let liste = [], mitte = null, schl = '';
  const geo = art => { let g = geos.get(art); if (!g) { g = baue(art, env.S.PILZE[art]); geos.set(art, g); } return g; };
  function netz(art) { let m = netze.get(art); if (!m) { m = new THREE.InstancedMesh(geo(art), mat, NETZ_MAX); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; gruppe.add(m); netze.set(art, m); } return m; }
  function setzen(hier) {
    const w = env.w(), S = env.S, T = env.T, W = env.W, L = [];
    for (const m of netze.values()) m.count = 0;
    for (let i = 0; i < w.tiles.length; i++) {   // der Kern sagt, welche Pilze in dieser Jahreszeit stehen
      const tx = (i % W) * T, tz = Math.floor(i / W) * T; if (Math.hypot(tx + T / 2 - hier.x, tz + T / 2 - hier.z) > 40) continue;
      let cells; try { cells = S.zoomCells(w, i); } catch (e) { continue; }
      const seite = Math.round(Math.sqrt(cells.length)) || 4, cs = T / seite, imFeld = b => b.x > tx - 4 && b.x < tx + T + 4 && b.z > tz - 4 && b.z < tz + T + 4;
      const baeume = env.baeume().filter(imFeld), straeucher = env.straeucher ? env.straeucher().filter(imFeld) : [];
      const holzAlle = (env.totholz ? env.totholz() : []).filter(o => o.i === i && o.typ === 'stamm');
      cells.forEach((c0, k) => [[c0.pilz, c0.pilzH], ...(c0.pilzMehr || []).map(p => [p, (c0.pilzMehrH || []).includes(p)])].forEach(([art, weg], m) => {   // am selben Stamm können mehrere Arten wachsen (Kern 0.83)
        if (!art || weg || !S.PILZE[art]) return; const c = { pilz: art };
        // Der Pilz steht in seiner Zelle, dort, wo ihn auch die Nahansicht zeigt. Ein Wirt zählt, wenn er in dieser Zelle steht.
        const P = S.PILZE[c.pilz], r = rng(hash(i * 31 + k, w.year * 7, 913 + m * 101)), rb = rng(hash(i * 31 + k, w.year * 7, 917)), seiteB = rb() < 0.5 ? 1 : -1, mitteB = rb() - 0.5, x0 = tx + (k % seite) * cs, z0 = tz + Math.floor(k / seite) * cs, cx = x0 + cs * (0.5 + (r() - 0.5) * 0.6), cz = z0 + cs * (0.5 + (r() - 0.5) * 0.6);
        const inZelle = (x, z, m = 1) => x > x0 - m && x < x0 + cs + m && z > z0 - m && z < z0 + cs + m;
        const quelle = P.strauch ? straeucher : baeume, passend = P.wirte ? quelle.filter(b => P.wirte.includes(b.id)) : quelle, nah = (L, x, z) => L.slice().sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
        const wirt = nah(passend.filter(b => inZelle(b.x, b.z)), cx, cz), hier = holzAlle.find(o => o.k === k), stamm = hier || nah(holzAlle.filter(o => inZelle(o.x, o.z, 0.5)), cx, cz);   // liegt in dieser Zelle ein Stamm, wächst ein Holzpilz an ihm
        const WB = WUCHS[c.pilz], zahl = (f = 1) => WB ? Math.max(1, Math.round((WB.n[0] + r() * (WB.n[1] - WB.n[0])) * f)) : 0, groesse = () => WB ? WB.gr[0] + r() * (WB.gr[1] - WB.gr[0]) : 0.9 + r() * 0.4;
        const amStamm = (b, n0) => { const n = WB ? zahl(0.4) : n0, a0 = r() * 6.283, dick = P.strauch ? 0.05 : 0.07 + b.hoch * 0.012, breit = WB && WB.n[1] > 10 ? 1.6 : 0.9;   // eine Gruppe Konsolen übereinander am Stamm
          for (let j = 0; j < n; j++) { const a = a0 + (r() - 0.5) * breit, y = b.y + (P.strauch ? 0.3 + r() * 0.6 : 0.3 + (n > 6 ? (j / n) * 1.4 : j * 0.16) + r() * 0.3);
            const St = !P.strauch && env.stammBei ? env.stammBei(b, y) : null, d = St ? St.r * 0.92 : dick;   // am echten Stamm, mit seiner Neigung und Dicke in dieser Höhe; an dünnen Stämmen kleiner
            L.push({ art: c.pilz, i, k, x: (St ? St.x : b.x) + Math.cos(a) * d, y, z: (St ? St.z : b.z) + Math.sin(a) * d, yaw: -a, gr: groesse() * (j && !WB ? 0.8 : 1) * (St ? clamp(St.r / 0.16, 0.55, 1) : 1), h: 0.1, hell: 0.85 + r() * 0.3, kipp: (r() - 0.5) * 0.25 }); } };
        const amHolz = (o, n0, seitlich) => {   // eine Kolonie am liegenden Stamm: über einen Abschnitt, in Reihen übereinander, an einer oder beiden Seiten; eine zweite Art am anderen Ende und auf der anderen Seite
          const n = WB ? zahl() : n0, teil = WB ? WB.teil[0] + r() * (WB.teil[1] - WB.teil[0]) : 0.4, mitte = (m === 1 ? -mitteB : m ? r() - 0.5 : mitteB) * o.len * (1 - teil) * 0.9, reihen = WB ? WB.reihen : 1, seite0 = m % 2 ? -seiteB : seiteB, beide = WB ? r() < WB.beide : false;
          for (let j = 0; j < n; j++) { const u = clamp(mitte + (j / Math.max(1, n - 1) - 0.5) * o.len * teil + (r() - 0.5) * 0.12, -o.len * 0.46, o.len * 0.46), sx = o.x + Math.cos(o.rot) * u, sz = o.z - Math.sin(o.rot) * u, sd = beide && j % 2 ? -seite0 : seite0, a = -o.rot + sd * Math.PI / 2;
            const reihe = j % reihen, hoch = reihen > 1 ? (reihe / (reihen - 1) - 0.5) * o.dick * 1.1 : (r() - 0.3) * o.dick * 0.6;   // Etagen übereinander
            if (seitlich) L.push({ art: c.pilz, i, k, x: sx + Math.cos(a) * o.dick * (0.95 - Math.abs(hoch) * 0.6), y: o.y + hoch, z: sz + Math.sin(a) * o.dick * (0.95 - Math.abs(hoch) * 0.6), yaw: -a, gr: groesse() * (WB ? 1 : j ? 0.85 : 1), h: 0.1, hell: 0.85 + r() * 0.3, kipp: (r() - 0.5) * 0.3 });
            else L.push({ art: c.pilz, i, k, x: sx + Math.cos(a) * o.dick * 0.5, y: o.y + o.dick * 0.6, z: sz + Math.sin(a) * o.dick * 0.5, yaw: r() * 6.283, gr: (0.75 + r() * 0.4) * (j ? 0.85 : 1), h: geo(c.pilz).boundingBox.max.y }); } };
        if (P.konsole) {   // an einem Stamm: zuerst der liegende Stamm dieser Zelle, dann ein Wirt in der Zelle, dann ein liegender Stamm in der Nähe, dann ein Wirt in der Nähe
          if (hier && !P.strauch) return amHolz(hier, 3 + Math.floor(r() * 5), true);
          if (wirt) return amStamm(wirt, 2 + Math.floor(r() * 3));
          if (stamm && !P.strauch) return amHolz(stamm, 3 + Math.floor(r() * 5), true);
          const fern = nah(passend, cx, cz); if (fern && Math.hypot(fern.x - cx, fern.z - cz) < 6) return amStamm(fern, 2 + Math.floor(r() * 3));
          if (env.frei && !env.frei(cx, cz)) return;   // sonst auf einem toten Ast am Boden
          L.push({ art: c.pilz, i, k, x: cx, y: env.hoehe(cx, cz) + 0.05, z: cz, yaw: r() * 6.283, gr: 0.8 + r() * 0.3, h: 0.1 }); return;
        }
        if (['hallimasch', 'samtfussruebling', 'zitterzahn', 'druesling'].includes(c.pilz) && (hier || (!wirt && stamm))) return amHolz(hier || stamm, 3 + Math.floor(r() * 4), false);   // Holzbewohner ohne Konsole: oben auf dem liegenden Stamm   // Holzbewohner ohne Wirt in der Zelle: auf dem liegenden Stamm
        let bx = cx, bz = cz;
        if (wirt && (P.rolle === 'Mykorrhiza' || P.rolle === 'Parasit' || P.amFuss)) { const a = r() * 6.283, d = P.rolle === 'Parasit' || P.amFuss ? 0.35 + r() * 0.2 : 0.8 + r() * 1.4; bx = clamp(wirt.x + Math.cos(a) * d, x0 + 0.3, x0 + cs - 0.3); bz = clamp(wirt.z + Math.sin(a) * d, z0 + 0.3, z0 + cs - 0.3); }
        const n = P.rolle === 'Parasit' ? 2 + Math.floor(r() * 3) : 1 + Math.floor(r() * 4);
        for (let j = 0; j < n; j++) { const x = bx + (r() - 0.5) * 0.8 * (j > 0), z = bz + (r() - 0.5) * 0.8 * (j > 0); if (env.frei && !env.frei(x, z)) continue;
          L.push({ art: c.pilz, i, k, x, y: env.hoehe(x, z) - 0.005, z, yaw: r() * 6.283, gr: (0.75 + r() * 0.5) * (j ? 0.8 : 1), h: geo(c.pilz).boundingBox.max.y }); }
      }));
    }
    for (const p of L) p.gr *= SICHT;   // etwas größer gezeichnet als draußen, damit man sie zwischen dem Laub findet
    for (const p of L) { const m = netz(p.art); if (m.count >= NETZ_MAX) continue; _e.set(p.kipp || 0, p.yaw, 0); _q.setFromEuler(_e); _v.set(p.x, p.y, p.z); _s.setScalar(p.gr); _m.compose(_v, _q, _s); _c.setScalar(p.hell || 1); m.setColorAt(m.count, _c); m.setMatrixAt(m.count++, _m); }
    for (const m of netze.values()) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    liste = L;
  }
  function update(z) {
    const w = env.w(), k = w.year + ':' + w.season + ':' + (w.seed || 1);
    if (k !== schl) { schl = k; mitte = null; }
    if (!mitte || Math.hypot(z.hier.x - mitte.x, z.hier.z - mitte.z) > 8) { mitte = { x: z.hier.x, z: z.hier.z }; setzen(mitte); }
  }
  return { gruppe, update, neu: () => { mitte = null; }, liste: () => liste };
}
