// Lauschendes Tal zu Fuß – Stufe 1
// Der Kern (sim-0.xx.js) bleibt unverändert. Diese Datei liest nur die Welt und zeigt sie begehbar.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { machKlang } from './klang.js';
import { machTierwelt } from './tiere.js';
import { machKraeuter, gartenFern, krautAussehen, werkzeug } from './kraeuter.js';
import { machStraeucher, strauchAussehen } from './straeucher.js';
import { machBaeume, laubBoden, baumAussehen, stammRadius } from './baeume.js';
import { machPilze, pilzAussehen } from './pilze.js';
import { machWeitung } from './weitung.js';

const S = window.TalSim;
const KEY2D = 'lauschendes-tal-v4', KEY3D = 'lauschendes-tal-3d-v1', ORTKEY = 'lauschendes-tal-3d-ort';
const $ = id => document.getElementById(id);
const T = 24, W = S.W, H = S.H, WM = W * T, HM = H * T, M = 90, STEP = 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const touch = matchMedia('(pointer: coarse)').matches;
const C = h => new THREE.Color(h);

// ---------- Zufall und Rauschen (fest pro Tal, damit nichts springt) ----------
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s, per = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const q = per ? (n => ((n % per) + per) % per) : (n => n);
  const a = hash2(q(xi), q(yi), s), b = hash2(q(xi + 1), q(yi), s), c = hash2(q(xi), q(yi + 1), s), d = hash2(q(xi + 1), q(yi + 1), s);
  return lerp(lerp(a, b, u), lerp(c, d, u), v) * 2 - 1;
}
function fbm(x, y, s, o = 4) { let f = 0, a = 0.5, fr = 1; for (let i = 0; i < o; i++) { f += a * vnoise(x * fr, y * fr, s + i * 17); fr *= 2.03; a *= 0.5; } return f; }

// ---------- Renderer und Szene ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__test3d });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.5 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 5000); camera.rotation.order = 'YXZ';
scene.fog = new THREE.Fog(0x9fb8c8, 90, 560);
const hemi = new THREE.HemisphereLight(0xcfe3f0, 0x4a5a30, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 2.6); sun.castShadow = true;
sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 500 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.5;
scene.add(sun, sun.target);

// Himmel: Verlauf, Sonne und Mond im Shader, Sterne als Punkte
const skyU = { top: { value: C('#4f86c6') }, hor: { value: C('#b9d3e3') }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: C('#fff0d0') }, sunVis: { value: 1 }, moonDir: { value: new THREE.Vector3(0, 1, 0) }, moonVis: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol, moonDir; uniform float sunVis, moonVis; varying vec3 vD;
  void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0., 1.);
    vec3 c = mix(hor, top, pow(h, 0.5)); if (d.y < 0.) c = hor * (1. + d.y * 0.3);
    float s = max(dot(d, sunDir), 0.); c += sunCol * (pow(s, 900.) * 3. + pow(s, 12.) * 0.28) * sunVis;
    float m = dot(d, moonDir); c += vec3(0.85, 0.88, 0.95) * smoothstep(0.99955, 0.9997, m) * moonVis + vec3(0.25,0.3,0.4) * pow(max(m,0.), 40.) * 0.25 * moonVis;
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }`
}));
sky.renderOrder = -2; scene.add(sky);
const stars = (() => {
  const r = rng(99), p = [];
  for (let i = 0; i < 1100; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, y = Math.abs(u) * 0.95 + 0.05, q = Math.sqrt(1 - y * y); p.push(Math.cos(a) * q * 2800, y * 2800, Math.sin(a) * q * 2800); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  m.renderOrder = -1; scene.add(m); return m;
})();
// Ferne Berge als Ring, ohne Nebel, im Farbton des Horizonts
const berge = (() => {
  const N = 160, R = 1500, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const a = i / N * Math.PI * 2, h = 70 + 120 * (0.5 + 0.5 * fbm(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, 41, 5)) + 60 * Math.max(0, vnoise(i * 0.09, 3, 7, Math.round(N * 0.09)));
    pos.push(Math.cos(a) * R, -60, Math.sin(a) * R, Math.cos(a) * R, h, Math.sin(a) * R);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x6f8596, fog: false, side: THREE.DoubleSide })); m.renderOrder = -1; scene.add(m); return m;
})();

// ---------- Welt laden ----------
let w = null, mode = null, besuchName = '';
function laden2D() { try { const d = JSON.parse(localStorage.getItem(KEY2D)); if (d && d.tiles && d.tiles.length === W * H) return d; } catch (e) {} return null; }
function laden3D() { try { const d = JSON.parse(localStorage.getItem(KEY3D)); if (d && d.tiles && d.tiles.length === W * H) return d; } catch (e) {} return null; }
function sichern() {
  if (mode === 'echt') { try { localStorage.setItem(KEY2D, JSON.stringify(w)); } catch (e) { toast('Speichern ging nicht: der Speicher im Browser ist voll.'); } }
  else if (mode === 'probe') { try { localStorage.setItem(KEY3D, JSON.stringify(w)); } catch (e) {} }
}
function ausDatei(d) {
  if (d && d.tiles) return { tal: d, name: d.name || 'ein gesichertes Tal' };
  if (d && d.tal && d.tal.tiles) return { tal: d.tal, name: d.tal.name || (/antwort/.test(d.art || '') ? 'das Tal aus der Antwort' : 'das Tal aus dem Brief') };
  return null;
}

// ---------- Gelände ----------
const NX = (WM + 2 * M) / STEP + 1, NZ = (HM + 2 * M) / STEP + 1;
let pfadMeter = 0, hg = new Float32Array(NX * NZ), brook = [], brookLen = [], ponds = [], teicheVoll = [], seedN = 1, senken = [], gumpen = [];
function tileAt(x, z) { const tx = Math.floor(x / T), tz = Math.floor(z / T); return (tx >= 0 && tx < W && tz >= 0 && tz < H) ? tz * W + tx : -1; }
function bauBach() {
  brook = [];
  for (let y = 0; y < H; y++) { const xs = []; for (let x = 0; x < W; x++) if (w.tiles[y * W + x].t === 'bach') xs.push(x); if (xs.length) brook.push({ x: (xs.reduce((a, b) => a + b, 0) / xs.length + 0.5) * T, z: (y + 0.5) * T }); }
  if (!brook.length) brook = [{ x: WM / 2, z: T / 2 }, { x: WM / 2, z: HM - T / 2 }];
  // sanft glätten, damit der Bach schwingt statt zu knicken
  const fein = [];
  for (let i = 0; i < brook.length; i++) {
    const a = brook[Math.max(0, i - 1)], b = brook[i], c = brook[Math.min(brook.length - 1, i + 1)], d = brook[Math.min(brook.length - 1, i + 2)];
    for (let k = 0; k < 4; k++) { if (i === brook.length - 1 && k > 0) break; const t = k / 4, t2 = t * t, t3 = t2 * t;
      const f = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
      fein.push({ x: f(a.x, b.x, c.x, d.x), z: f(a.z, b.z, c.z, d.z) }); }
  }
  const f0 = fein[0], f1 = fein[fein.length - 1];
  brook = [{ x: f0.x, z: -M - 20 }, ...fein, { x: f1.x, z: HM + M + 20 }];
  ponds = w.tiles.map((t, i) => t.pond ? { x: (i % W + 0.5) * T, z: (Math.floor(i / W) + 0.5) * T, fuell: Math.min(teichFuell(t), t.teich && t.teich.fuell != null ? Math.min(1, t.teich.fuell) : 1), i } : null).filter(Boolean);   // der Pegel kommt aus dem Wasserkreislauf des Kerns
}
// Ein frisch gegrabener Teich füllt sich im ersten Frühling mit Regen (so sagt es der Kern). Bis dahin steht nur wenig Wasser in der Mulde.
function teichFuell(t) {
  const g = (t.hist || []).filter(h => h.a === 'teich').pop(); if (!g) return 1; // Biberteiche und alte Teiche sind voll
  const jetzt = w.year * 4 + w.season, ab = g.y * 4 + g.s;
  if (jetzt === ab) return g.s === 0 ? 0.5 : 0.08;                       // im Frühling gegraben: es regnet gleich hinein
  for (let k = ab + 1; k <= jetzt; k++) if (k % 4 === 0) return 1;         // ein Frühling ist vergangen
  return Math.min(0.4, 0.08 + 0.12 * (jetzt - ab));
}
// Wasserstand und Radius der Wasserfläche in der Mulde
function teichWasser(p) {
  const tief = 2.2 * (1 - p.fuell) * 0.8; p.wy = p.lvl - tief;
  if (p.fuell >= 1) { p.wr = 8.2; return; }
  let a = 0, b = 9; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (hoehe(p.x + m, p.z) < p.wy) a = m; else b = m; } p.wr = Math.max(0.6, a);
}
function distBach(x, z) {
  let best = 1e9;
  for (let i = 0; i < brook.length - 1; i++) {
    const a = brook[i], b = brook[i + 1], dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz;
    const t = L ? clamp(((x - a.x) * dx + (z - a.z) * dz) / L) : 0, ex = a.x + dx * t - x, ez = a.z + dz * t - z, d = ex * ex + ez * ez;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}
function rohH(x, z, d) {
  const tal = 15 * Math.pow(Math.min(d, 220) / 120, 1.35), laengs = (HM - z) * 0.028;
  const n1 = fbm(x * 0.011, z * 0.011, seedN, 4) * 5 * smooth(6, 45, d), n2 = fbm(x * 0.05, z * 0.05, seedN + 7, 3) * 0.7 * smooth(4, 14, d);
  const ox = Math.max(0, -x, x - WM), oz = Math.max(0, -z, z - HM);
  const seite = ox > 0 ? 0.32 * ox + 0.0045 * ox * ox : 0, ende = oz > 0 ? (0.25 * oz + 0.003 * oz * oz) * smooth(10, 60, d) : 0;
  return tal + laengs + n1 + n2 + seite + ende;
}
function bauHoehen() {
  for (const p of ponds) p.lvl = rohH(p.x, p.z, distBach(p.x, p.z)) - 0.1;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = i * STEP - M, z = j * STEP - M, d = distBach(x, z);
    let h = rohH(x, z, d);
    if (d < 5.5) h -= 1.6 * (1 - d / 5.5) ** 2;
    for (const p of ponds) { const dp = Math.hypot(x - p.x, z - p.z); if (dp < 13) { h = lerp(h, p.lvl + 0.5, smooth(13, 7, dp)); if (dp < 9) h -= 2.2 * smooth(0, 1, 1 - dp / 9); } }
    hg[j * NX + i] = h;
  }
}
function hoehe(x, z) {
  const gx = clamp((x + M) / STEP, 0, NX - 1.001), gz = clamp((z + M) / STEP, 0, NZ - 1.001), i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
  const a = hg[j * NX + i], b = hg[j * NX + i + 1], c = hg[(j + 1) * NX + i], d = hg[(j + 1) * NX + i + 1];
  return lerp(lerp(a, b, fx), lerp(c, d, fx), fz);
}

// Bodenfarben je Art und Jahreszeit (Frühling, Sommer, Herbst, Winter)
const BODEN = {
  wiese: ['#6c9a3d', '#7d9c3c', '#8b8e47', '#8f8a65'], weide: ['#67a042', '#74a042', '#85994a', '#8a8a62'],
  brache: ['#78923f', '#88913f', '#957e49', '#93835f'], acker: ['#6e5c3e', '#b59a4c', '#8f7b52', '#5f4f3b'],
  wald: ['#4b5c2e', '#3e5129', '#6a5931', '#6b6556'], hecke: ['#6a963d', '#7a983c', '#888b46', '#8d8862'],
  bach: ['#5d8e3b', '#6a8b39', '#7b7f43', '#7f7d5c'], hof: ['#8a806e', '#8a806e', '#847a68', '#9f9c93'],
  feucht: ['#5a8a44', '#5f8740', '#77804a', '#7d7c5c'], aussen: ['#4e6934', '#45602e', '#6a6135', '#6f6c58']
};
const GRAU = C('#9c9585'), NASS = C('#41602e'), SCHNEE = C('#ffffff');
const SCHLAMM = new THREE.Color('#5b4a35');
function bodenFarbe(x, z, d, out) {
  const nx = fbm(x * 0.07, z * 0.07, seedN + 3, 2) * 7, nz = fbm(x * 0.07 + 40, z * 0.07, seedN + 5, 2) * 7;
  const i = tileAt(x + nx, z + nz), t = i >= 0 ? w.tiles[i] : null, s = w.season;
  let art = !t ? 'aussen' : t.weide ? 'weide' : (t.water > 0.75 && (t.t === 'wiese' || t.t === 'brache')) ? 'feucht' : (BODEN[t.t] ? t.t : 'wiese');
  out.set(BODEN[art][s]);
  if (t && t.t === 'acker' && s === 0) out.lerp(C('#6f8a44'), 0.25 + 0.15 * fbm(x * 0.5, z * 0.08, 9, 1));
  if (t && t.t === 'acker' && s === 1) out.lerp(C('#c9a94e'), 0.25 * (0.5 + 0.5 * Math.sin(x * 2.2)));
  if (d < 12) out.lerp(NASS, (s === 3 ? 0.15 : 0.35) * (1 - d / 12));
  for (const p of ponds) if (p.fuell < 1) { const dp = Math.hypot(x - p.x, z - p.z); if (dp < 10) out.lerp(SCHLAMM, (0.35 + 0.5 * (1 - p.fuell)) * smooth(10, 6, dp)); } // frisch gegraben: nackte Erde in der Mulde
  const v = 1 + fbm(x * 0.21, z * 0.21, seedN + 11, 3) * 0.16; out.multiplyScalar(v);
  if (s === 3) out.lerp(SCHNEE, schneeAt(x, z, art === 'wald'));
  if (art === 'aussen') { const o = Math.max(-x, x - WM, -z, z - HM); out.lerp(GRAU, smooth(40, 90, o) * 0.3); }
}
const detailTex = (() => { // feines Muster im Boden, damit er aus der Nähe nicht glatt wirkt
  const N = 256, P = 16, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = 0.5 * vnoise(x / N * P, y / N * P, 21, P) + 0.3 * vnoise(x / N * P * 4, y / N * P * 4, 22, P * 4) + 0.2 * vnoise(x / N * P * 8, y / N * P * 8, 23, P * 8);
    const c = Math.round(clamp(0.9 + v * 0.22, 0, 1) * 255), o = (y * N + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = c; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
})();
function schneeAt(x, z, wald) {
  if (!w || w.season !== 3) return 0;
  if (wald === undefined) { const i = tileAt(x, z); wald = i < 0 || w.tiles[i].t === 'wald'; }
  const f = fbm(x * 0.035, z * 0.035, 31, 4) + (hoehe(x, z) - 12) * 0.018; return smooth(0.06, 0.11, f) * (wald ? 0.55 : 0.95);
}
let talGruppe = null, kronen = [], bluehend = [], eignungCache = null, haeuser = [], straeucher = [], baeume = [], jungBaeume = [];
const U = { value: 0 }; // Zeit für Wind und Wasser
function bauGelaende(g) {
  const pos = new Float32Array(NX * NZ * 3), col = new Float32Array(NX * NZ * 3), c = new THREE.Color();
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = i * STEP - M, z = j * STEP - M;
    pos[k * 3] = x; pos[k * 3 + 1] = hg[k]; pos[k * 3 + 2] = z;
    bodenFarbe(x, z, distBach(x, z), c); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
  }
  const idx = new Uint32Array((NX - 1) * (NZ - 1) * 6); let n = 0;
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, cc = a + NX, d = cc + 1; idx[n++] = a; idx[n++] = cc; idx[n++] = b; idx[n++] = b; idx[n++] = cc; idx[n++] = d; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
  const uv = new Float32Array(NX * NZ * 2); for (let k = 0; k < NX * NZ; k++) { uv[k * 2] = pos[k * 3] / 5; uv[k * 2 + 1] = pos[k * 3 + 2] / 5; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, map: detailTex })); m.receiveShadow = true; g.add(m); bodenMesh = m;
}
// Unter den Kronen färbt das Laub den Boden: im Herbst bunt, sonst braun; unter Nadelbäumen die Nadelstreu
let bodenMesh = null;
function laubAufBoden() {
  if (!bodenMesh) return;
  const s = w.season, col = bodenMesh.geometry.attributes.color, pos = bodenMesh.geometry.attributes.position, zellen = new Map(), c = new THREE.Color(), acc = new THREE.Color();
  for (const b of baeume) { const lb = laubBoden(b.id, s); if (!lb) continue; const k = Math.floor(b.x / 12) + ',' + Math.floor(b.z / 12); if (!zellen.has(k)) zellen.set(k, []); zellen.get(k).push([b, lb, Math.max(1.5, lb.breit * b.hoch)]); }
  for (let v = 0; v < pos.count; v++) {
    const x = pos.getX(v), z = pos.getZ(v); if (x < 0 || z < 0 || x > WM || z > HM) continue;
    let ws = 0; acc.setRGB(0, 0, 0); const cx = Math.floor(x / 12), cz = Math.floor(z / 12);
    for (let a = -2; a <= 2; a++) for (let d = -2; d <= 2; d++) { const L = zellen.get((cx + a) + ',' + (cz + d)); if (!L) continue; for (const [b, lb, cr] of L) { const e = Math.hypot(x - b.x, z - b.z); if (e > cr) continue; const wt = (1 - e / cr) * lb.staerke; acc.r += lb.farbe.r * wt; acc.g += lb.farbe.g * wt; acc.b += lb.farbe.b * wt; ws += wt; } }
    if (ws <= 0) continue;
    const t = Math.min(0.8, ws) * (1 - Math.min(1, schneeAt(x, z) * 1.5)); if (t <= 0.01) continue;
    c.fromBufferAttribute(col, v); acc.multiplyScalar(1 / ws); c.lerp(acc, t); col.setXYZ(v, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
}

// Wasser: ein Band entlang des Bachs, Scheiben für Teiche, mit wanderndem Normalenmuster
const wasserTex = (() => {
  const N = 128, P = 8, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N);
  const h = (x, y) => vnoise(x / N * P, y / N * P, 5, P) + 0.5 * vnoise(x / N * P * 2, y / N * P * 2, 6, P * 2) + 0.25 * vnoise(x / N * P * 4, y / N * P * 4, 8, P * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = h(x + 1, y) - h(x - 1 + N, y), dy = h(x, y + 1) - h(x, y - 1 + N), k = 2.2, l = Math.hypot(dx * k, dy * k, 1), o = (y * N + x) * 4;
    im.data[o] = (-dx * k / l * 0.5 + 0.5) * 255; im.data[o + 1] = (-dy * k / l * 0.5 + 0.5) * 255; im.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();
const teichTex = wasserTex.clone(); teichTex.repeat.set(3, 3);
const wasserMat = new THREE.MeshPhongMaterial({ color: 0x35525c, specular: 0xffffff, shininess: 80, transparent: true, opacity: 0.9, normalMap: wasserTex, normalScale: new THREE.Vector2(0.7, 0.7) });
// Gumpen und Blänken haben weiche Ränder: ein radialer Verlauf, der nach außen durchsichtig wird
const weichRand = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#ddd'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();   // die Alpha-Karte liest den Grünkanal
const gumpeMat = new THREE.MeshPhongMaterial({ color: 0x24434a, specular: 0xffffff, shininess: 80, transparent: true, opacity: 0.7, alphaMap: weichRand, depthWrite: false });
const blaenkeMat = new THREE.MeshPhongMaterial({ color: 0x5f7f86, specular: 0xffffff, shininess: 70, transparent: true, opacity: 0.85, alphaMap: weichRand, depthWrite: false });
const schlammMat = new THREE.MeshLambertMaterial({ color: 0x5a4a38, transparent: true, opacity: 0.85, alphaMap: weichRand, depthWrite: false });
// Pfade aus dem Kern: ein weiches, erdfarbenes Band, das dem Gelände folgt; auf ihm wächst wenig Gras und kaum Hohes
const randQuer = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 4; const g = c.getContext('2d'), r = g.createLinearGradient(0, 0, 64, 0);
  r.addColorStop(0, '#000'); r.addColorStop(0.3, '#ccc'); r.addColorStop(0.5, '#fff'); r.addColorStop(0.7, '#ccc'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 4); return new THREE.CanvasTexture(c); })();
const pfadMat = new THREE.MeshLambertMaterial({ color: 0x8a7458, transparent: true, opacity: 0.85, alphaMap: randQuer, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
let pfadSeg = new Map();   // Zelle → Abschnitte, die sie berühren
function bauPfade(g) {
  pfadSeg = new Map(); if (!S.pfade) return;
  const L = S.pfade(w), Z = 24 / 4, an = new Map(L.map(p => [p.gz * 1000 + p.gx, p])), pos = [], uv = [], idx = [];
  const merk = (gx, gz, seg) => { const k = gz * 1000 + gx; if (!pfadSeg.has(k)) pfadSeg.set(k, []); pfadSeg.get(k).push(seg); };
  for (const p of L) for (const [dx, dz] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) {
    const q = an.get((p.gz + dz) * 1000 + p.gx + dx); if (!q) continue;
    const ax = (p.gx + 0.5) * Z, az = (p.gz + 0.5) * Z, bx = (q.gx + 0.5) * Z, bz = (q.gz + 0.5) * Z, s = Math.min(p.s, q.s), hw = 0.35 + 0.55 * s;
    const seg = { ax, az, bx, bz, hw, s }; merk(p.gx, p.gz, seg); merk(q.gx, q.gz, seg); if (dx && dz) { merk(p.gx + dx, p.gz, seg); merk(p.gx, p.gz + dz, seg); }
    const lx = bx - ax, lz = bz - az, ln = Math.hypot(lx, lz), nx = -lz / ln * hw, nz = lx / ln * hw, n = 6, b0 = pos.length / 3;
    for (let j = 0; j <= n; j++) { const t = j / n, x = ax + lx * t, z = az + lz * t; for (const sd of [-1, 1]) { const px = x + nx * sd, pz = z + nz * sd; pos.push(px, hoehe(px, pz) + 0.06, pz); uv.push(sd < 0 ? 0 : 1, t); } }
    for (let j = 0; j < n; j++) { const a = b0 + 2 * j; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  if (!pos.length) return;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  pfadMat.color.set(w.season === 3 ? 0xa89a86 : 0x8a7458);
  const m = new THREE.Mesh(geo, pfadMat); m.renderOrder = 1; g.add(m);
}
function aufPfad(x, z) {   // wie stark ein Pfad hier liegt (0, wenn keiner)
  const gx = Math.floor(x / 6), gz = Math.floor(z / 6), L = pfadSeg.get(gz * 1000 + gx); if (!L) return 0; let best = 0;
  for (const g of L) { const lx = g.bx - g.ax, lz = g.bz - g.az, t = clamp(((x - g.ax) * lx + (z - g.az) * lz) / (lx * lx + lz * lz)), d = Math.hypot(x - g.ax - lx * t, z - g.az - lz * t); if (d < g.hw) best = Math.max(best, g.s * (1 - d / g.hw * 0.5)); }
  return best;
}
function vomPfad(x, z) {   // ein Gehölz auf dem Pfad rückt an seinen Rand: Pfade laufen zwischen den Stämmen
  const L = pfadSeg.get(Math.floor(z / 6) * 1000 + Math.floor(x / 6)); if (!L) return [x, z];
  for (const g of L) { const lx = g.bx - g.ax, lz = g.bz - g.az, t = clamp(((x - g.ax) * lx + (z - g.az) * lz) / (lx * lx + lz * lz)), cx = g.ax + lx * t, cz = g.az + lz * t, d = Math.hypot(x - cx, z - cz), r = g.hw + 0.5;
    if (d < r) { let nx = (x - cx) / (d || 1), nz = (z - cz) / (d || 1); if (!d) { const ln = Math.hypot(lx, lz); nx = -lz / ln; nz = lx / ln; } x = cx + nx * r; z = cz + nz * r; } }
  return [x, z];
}
// eine unregelmäßige Fläche statt eines Kreises
function klecks(r, seed) { const geo = new THREE.CircleGeometry(r, 16), pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let k = 1; k < pos.count; k++) { const a = Math.atan2(pos.getY(k), pos.getX(k)), f = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(a * 3 + seed * 1.7)) + 0.12 * Math.sin(a * 5 + seed * 3.1); pos.setXY(k, pos.getX(k) * f, pos.getY(k) * f); }
  pos.needsUpdate = true; return geo; }
const teichMat = new THREE.MeshPhongMaterial({ color: 0x2f4a4e, specular: 0xffffff, shininess: 110, transparent: true, opacity: 0.92, normalMap: teichTex, normalScale: new THREE.Vector2(0.35, 0.35) });
function bauWasser(g) {
  const pegel = clamp(0.7 + 0.3 * (w.bachPegel == null ? 1 : w.bachPegel), 0.7, 1.12);
  const pts = []; // fein abtasten
  for (let i = 0; i < brook.length - 1; i++) { const a = brook[i], b = brook[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(L / 2)); for (let k = 0; k < n; k++) pts.push({ x: lerp(a.x, b.x, k / n), z: lerp(a.z, b.z, k / n) }); }
  pts.push(brook[brook.length - 1]);
  const pos = [], uv = [], idx = []; let v = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
    if (i) v += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z) / 8;
    const y = rohH(p.x, p.z, 0) - 0.42 - 0.12 * (1 - pegel), hw = 3.3 * pegel;   // nach trockenen Jahren führt der Bach weniger Wasser
    pos.push(p.x + nx * hw, y, p.z + nz * hw, p.x - nx * hw, y, p.z - nz * hw); uv.push(0, v, 1, v);
    if (i < pts.length - 1) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, wasserMat));
  bauPfade(g);
  for (const p of ponds) { teichWasser(p); const m = new THREE.Mesh(new THREE.CircleGeometry(p.wr, 40), teichMat); m.rotation.x = -Math.PI / 2; m.position.set(p.x, p.wy, p.z); g.add(m); }
  // Gumpen im Bach und Wasser in den nassen Senken, Zelle für Zelle aus dem Kern
  senken = [];
  if (S.bewuchs) w.tiles.forEach((t, i) => {
    if (t.t !== 'bach' && !(t.t === 'feucht' && !t.pond)) return;
    const B = S.bewuchs(w, i); if (!B) return; const tx = (i % W) * T, tz = Math.floor(i / W) * T, cs = T / B.seite;
    B.zellen.forEach((z, k) => {
      const cx = tx + (k % B.seite + 0.5) * cs, cz = tz + (Math.floor(k / B.seite) + 0.5) * cs;
      if (z.bo === 'gumpe') { const bp = brook.reduce((a, b) => Math.abs(b.z - cz) < Math.abs(a.z - cz) ? b : a, brook[0]); if (!bp) return; const gx = bp.x + (k % B.seite === 1 ? -0.6 : 0.6);   // tiefes, ruhiges Wasser, dunkler und ohne harten Rand
        const m = new THREE.Mesh(klecks(2.4 * pegel, i + k), gumpeMat); m.rotation.x = -Math.PI / 2; m.position.set(gx, rohH(gx, cz, 0) - 0.4 - 0.12 * (1 - pegel) + 0.015, cz); m.renderOrder = 2; g.add(m); gumpen.push({ x: gx, z: cz, i }); }
      if (z.bo === 'wasser' && t.t === 'feucht') {   // Blänken: flache Wasserstellen zwischen den Bulten, je nässer, desto mehr und größer; in trockenen Jahren Schlamm
        const nass = clamp(((t.water || 0) - 0.8) / 0.15), n = 1 + Math.round(2 * nass);
        for (let q = 0; q < n; q++) { const h = Math.sin((i * 16 + k) * 12.9898 + q * 78.233) * 43758.5453, fr = h - Math.floor(h), h2 = Math.sin((i * 16 + k) * 39.346 + q * 11.135) * 24634.6345, fr2 = h2 - Math.floor(h2);
          const bx = cx + (fr - 0.5) * cs * 0.7, bz = cz + (fr2 - 0.5) * cs * 0.7, r = (0.6 + 0.9 * fr * fr2 + 0.5 * nass) * (nass > 0.2 ? 1 : 0.7), y = hoehe(bx, bz) + 0.03;
          const m = new THREE.Mesh(klecks(r, i * 7 + k * 3 + q), nass > 0.2 ? blaenkeMat : schlammMat); m.rotation.x = -Math.PI / 2; m.position.set(bx, y, bz); m.renderOrder = 2; g.add(m);
          if (nass > 0.2) senken.push({ x: bx, z: bz, r: r * 0.8, y, i }); } }
    });
  });
  teicheVoll = ponds.filter(p => p.fuell > 0.45).map(p => ({ ...p, lvl: p.wy })); // für Tiere und Klang: nur wo genug Wasser steht
}

// ---------- Pflanzen ----------
function wind(mat, staerke = 0.12) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uT = U;
    // beidseitig, aber ohne dunkle Rückseite: die Normale zeigt immer nach oben
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);');
    sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      #else
        vec3 ip = vec3(0.);
      #endif
      float sw = sin(uT * 1.7 + ip.x * 0.21 + ip.z * 0.13) * 0.6 + sin(uT * 3.1 + ip.x * 0.7) * 0.25;
      transformed.x += sw * ${staerke.toFixed(3)} * position.y; transformed.z += sw * ${(staerke * 0.5).toFixed(3)} * position.y;`);
  };
  return mat;
}
const grasGeo = (() => {
  const r = rng(7), pos = [], col = [];
  for (let b = 0; b < 5; b++) {
    const a = r() * Math.PI * 2, d = r() * 0.32, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.6 + r() * 0.45, wd = 0.016 + r() * 0.016, an = a + Math.PI / 2, lean = 0.1 + r() * 0.25;
    const cx = Math.cos(an) * wd, cz = Math.sin(an) * wd;
    pos.push(x - cx, 0, z - cz, x + cx, 0, z + cz, x + Math.cos(a) * lean, h, z + Math.sin(a) * lean); col.push(0.5, 0.56, 0.42, 0.5, 0.56, 0.42, 1.22, 1.2, 0.98);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const nn = new Float32Array(pos.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); return g;
})();
const blueteGeo = (() => { const g = new THREE.ConeGeometry(1, 0.5, 4, 1, true); g.rotateX(Math.PI); g.translate(0, 0.25, 0); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); return g; })();
const stammGeo = (() => { const g = new THREE.CylinderGeometry(0.55, 1, 1, 6, 1); g.translate(0, 0.5, 0); return g; })();
const kroneGeo = (() => {
  const teile = [[0, 0, 0, 1], [0.5, 0.1, 0.2, 0.72], [-0.45, 0.05, -0.25, 0.74], [0.05, 0.42, -0.1, 0.66], [-0.12, -0.2, 0.42, 0.62], [0.2, -0.15, -0.45, 0.6]];
  return mergeGeometries(teile.map(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 0); g.translate(x, y, z); return g; }));
})();
const kegelGeo = (() => mergeGeometries([[0.25, 1, 0.5], [0.52, 0.76, 0.42], [0.76, 0.5, 0.34]].map(([y, r, h]) => { const g = new THREE.ConeGeometry(r, h, 7); g.translate(0, y, 0); return g; })))();
const fernKroneGeo = new THREE.IcosahedronGeometry(1, 0);
const fernKegelGeo = (() => { const g = new THREE.ConeGeometry(1, 1, 6, 1, true); g.translate(0, 0.5, 0); return g; })();
const grasMat = nahWeich(wind(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.13));
const feldMat = wind(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.13);
const NAH = { pos: { value: new THREE.Vector3(1e9, 0, 1e9) }, r: { value: 10.5 } };
const blueteMat = nahFrei(wind(new THREE.MeshLambertMaterial({ emissive: 0x111111, side: THREE.DoubleSide }), 0.1));
const fleckMat = wind(new THREE.MeshLambertMaterial({ emissive: 0x111111, side: THREE.DoubleSide }), 0.1);
const gartenFernMat = nahFrei(wind(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.1));
// Sträucher: die einfachen Kronen weichen in der Nähe den genauen; Mitte und Radius kommen vom Strauch-Modul
const NAHS = { pos: { value: new THREE.Vector3(1e9, 0, 1e9) }, r: { value: 0 } };
const sKroneMat = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true }), NAHS);
const sStammMat = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true }), NAHS);
const sKahlMat = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true, transparent: true, opacity: 0.3, depthWrite: false }), NAHS);
const sFleckMat = nahFrei(wind(new THREE.MeshLambertMaterial({ emissive: 0x111111, side: THREE.DoubleSide }), 0.1), NAHS);
const NAHB = { pos: { value: new THREE.Vector3(1e9, 0, 1e9) }, r: { value: 0 }, kegel: { dir: { value: new THREE.Vector2(1, 0) }, cos: { value: 2 }, max: { value: 0 } } }; // mit Fernglas: genaue Bäume auch weiter weg, wo man hinschaut
const bKroneMat = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true }), NAHB);
const bKroneMat2 = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true }), NAHB);
const bStammMat = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true }), NAHB);
const bKahlMat = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true, transparent: true, opacity: 0.3, depthWrite: false }), NAHB);
const bFleckMat = nahFrei(wind(new THREE.MeshLambertMaterial({ emissive: 0x111111, side: THREE.DoubleSide }), 0.1), NAHB);
const NAHJ = { pos: NAHB.pos, r: { value: 0 } };   // junge Bäume: in der Nähe stehen sie mit Trieben und einzelnen Blättern
const jKroneMat = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true }), NAHJ);
const jKroneMat2 = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true }), NAHJ);
const jStammMat = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true }), NAHJ);
const jKahlMat = nahFrei(new THREE.MeshLambertMaterial({ flatShading: true, transparent: true, opacity: 0.3, depthWrite: false }), NAHJ);
function nahWeich(mat) { // grobe Grasbüschel werden zur Mitte hin kleiner; dort steht feines Gras
  const vor = mat.onBeforeCompile;
  mat.onBeforeCompile = sh => { vor(sh); sh.uniforms.uNah = NAH.pos; sh.uniforms.uNahR = NAH.r;
    sh.vertexShader = 'uniform vec3 uNah; uniform float uNahR;\n' + sh.vertexShader.replace('#include <project_vertex>', `{ vec3 ipn = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]); transformed *= smoothstep(uNahR - 3.0, uNahR + 0.5, distance(ipn.xz, uNah.xz)); }
      #include <project_vertex>`); };
  return mat;
}
function nahFrei(mat, N = NAH) { // in der Nähe stehen die genauen Pflanzen; die einfachen Formen verschwinden dort
  const vor = mat.onBeforeCompile, key = 'nahFrei' + (nahFrei.n = (nahFrei.n || 0) + 1); mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = sh => { vor(sh); sh.uniforms.uNah = N.pos; sh.uniforms.uNahR = N.r;
    if (N.kegel) { sh.uniforms.uKDir = N.kegel.dir; sh.uniforms.uKCos = N.kegel.cos; sh.uniforms.uKMax = N.kegel.max; }
    const kegelTest = N.kegel ? ' || (dl < uKMax && dot(dd / max(dl, 0.001), uKDir) > uKCos)' : '';
    sh.vertexShader = 'uniform vec3 uNah; uniform float uNahR;' + (N.kegel ? ' uniform vec2 uKDir; uniform float uKCos; uniform float uKMax;' : '') + '\n' + sh.vertexShader.replace('#include <project_vertex>', `{ vec3 ipn = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]); vec2 dd = ipn.xz - uNah.xz; float dl = length(dd); if (dl < uNahR${kegelTest}) transformed *= 0.0; }
      #include <project_vertex>`); };
  return mat;
}
const kroneMat = new THREE.MeshLambertMaterial({ flatShading: true });
const stammMat = new THREE.MeshLambertMaterial({ flatShading: true });
const kahlMat = new THREE.MeshLambertMaterial({ flatShading: true, transparent: true, opacity: 0.3, depthWrite: false });
const holzMat = new THREE.MeshLambertMaterial({ color: 0x7a6248 });

const BAUM = id => S.PLANTS[id] && S.PLANTS[id].form === 'baum';
const STRAUCH = id => S.PLANTS[id] && (S.PLANTS[id].form === 'strauch' || S.PLANTS[id].form === 'zwerg');
const KEGEL = new Set(['fichte', 'tanne', 'douglasie', 'eibe']);
const IMMERGRUEN = new Set(['fichte', 'tanne', 'douglasie', 'eibe', 'kiefer', 'ginster', 'efeu']);
const MAXH = { eiche: 28, buche: 30, kiefer: 27, fichte: 32, tanne: 34, douglasie: 36, birke: 22, bergahorn: 28, spitzahorn: 24, esche: 30, linde: 28, erle: 20, eberesche: 12, kirsche: 18, wildapfel: 9, apfelbaum: 7, salweide: 9, weide: 15, pappel: 30, eibe: 12, ulme: 28, esskastanie: 24, walnuss: 20, robinie: 22, rosskastanie: 24, ginkgo: 20, hasel: 5, holunder: 5, weissdorn: 5, schlehe: 3, hundsrose: 2.4, ginster: 1.8, brombeere: 1.2, himbeere: 1.4, stachelbeere: 1.1, johannisbeere: 1.3, heidelbeere: 0.4, magnolie: 6 };
const HERBST = { buche: '#b86a2a', eiche: '#9c7a32', birke: '#e1b93a', bergahorn: '#d6982c', spitzahorn: '#e07a26', linde: '#d2b04a', esche: '#a6a35a', erle: '#6d7a3a', eberesche: '#d0502a', kirsche: '#c8462a', wildapfel: '#c99a3a', apfelbaum: '#b9963a', hasel: '#c9a84a', weissdorn: '#a8502e', schlehe: '#7a4a3a', hundsrose: '#b0602e', holunder: '#8a6a3a', pappel: '#d9c049', weide: '#b9b052', salweide: '#b0a94e', heidelbeere: '#b0302a', brombeere: '#8a3a3a' };
const BLUETE = { kirsche: ['#fbf6f2', 0], wildapfel: ['#f6e3e8', 0], apfelbaum: ['#f4dfe4', 0], schlehe: ['#fbfaf4', 0], weissdorn: ['#f6f3e6', 0], salweide: ['#e2d466', 0], holunder: ['#f2edd2', 1], eberesche: ['#f2efdc', 1], hundsrose: ['#f2bcc8', 1], linde: ['#e8e2a0', 1], ginster: ['#f1d23a', 0] };
const RINDE = { birke: '#e6e2d8', buche: '#8d8c84', kiefer: '#8a5838', eiche: '#57483a', fichte: '#5b4636', erle: '#4c4438', kirsche: '#6a4a40', esche: '#7d7a70' };

function wahl(r, gew) { let s = 0; for (const [, v] of gew) s += v; let x = r() * s; for (const [k, v] of gew) { x -= v; if (x <= 0) return k; } return gew.length ? gew[gew.length - 1][0] : null; }
// Auf der Karte zeigen manche Sträucher ihre Früchte als Farbe. Hier ist das Laub grün, Früchte und Blüten kommen als Flecken dazu.
const LAUB = { schlehe: '#3f5a36', weissdorn: '#4d7238', hundsrose: '#567a3e', holunder: '#4f7536', weide: '#8aa274', ginster: '#3e6a2a' };
const FRUCHTTRAEGER = new Set(['schlehe', 'weissdorn', 'hundsrose', 'holunder', 'eberesche', 'wildapfel', 'apfelbaum', 'kirsche', 'brombeere', 'himbeere', 'heidelbeere', 'johannisbeere', 'stachelbeere', 'hasel']);
function kroneFarbe(id, s, r) {
  const p = S.PLANTS[id] || {}, c = C(LAUB[id] || p.col || '#5e7d34');
  c.offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.06);
  if (s === 0) c.lerp(C('#a8cc5c'), IMMERGRUEN.has(id) ? 0.05 : id === 'schlehe' ? 0 : 0.35);
  if (s === 0 && id === 'schlehe') c.lerp(C('#4a4036'), 0.55); // blüht vor dem Austrieb
  if (s === 2 && !IMMERGRUEN.has(id)) c.lerp(C(HERBST[id] || '#b88f35'), 0.55 + r() * 0.35);
  if (s === 3 && IMMERGRUEN.has(id)) c.lerp(SCHNEE, 0.06 + r() * 0.12);
  return c;
}
// Ein Gehölz in Stämme und Kronen zerlegen
function gehoelz(L, id, x, z, hoch, r, s, kern) {
  [x, z] = vomPfad(x, z);
  const y = hoehe(x, z), rot = r() * Math.PI * 2, sp = spurAt(x, z);
  if (STRAUCH(id)) hoch *= schnittFaktor(x, z, false); // Sträucher werden insgesamt kleiner, Bäume nur in der Krone
  const kronSchnitt = STRAUCH(id) ? 1 : [1, 0.7, 0.86][schnittStufe(x, z)];
  if (sp === 'gefaellt') { L.stamm.push({ x, y, z, r: rot, sx: 0.06 + hoch * 0.016, sy: 0.4, sz: 0.06 + hoch * 0.016, c: C(RINDE[id] || '#5e4b3a') }); return; } // ein Stumpf bleibt
  const kahl = s === 3 && !IMMERGRUEN.has(id);
  const krone = { x, z, r: rot, c: kahl ? C('#6b5a4a').offsetHSL(0, 0, (r() - 0.5) * 0.08) : kroneFarbe(id, s, r) };
  const bl = BLUETE[id], blueht = bl && bl[1] === s, pp = S.PLANTS[id] || {}, frucht = s < 3 && FRUCHTTRAEGER.has(id) && pp.fcol && (pp.fruit || []).includes(s) && sp !== 'geerntet';
  const strauch = STRAUCH(id) || hoch < 2.2, FL = STRAUCH(id) ? L.sflecken : hoch < 2.2 ? L.flecken : L.bflecken;
  const flecken = k => { // Blüten oder Früchte als Flecken auf der Oberfläche der Krone
    if (!blueht && !frucht) return; const n = Math.round(clamp(k.sx * k.sz * 3, 14, 90) * (blueht ? 1 : 0.6)), bc = C(blueht ? bl[0] : pp.fcol);
    if (blueht) L.bluehend.push({ x: k.x, y: k.y, z: k.z, gr: k.sx });
    for (let j = 0; j < n; j++) { const u = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - u * u) * 1.02, yy = Math.abs(u) * (u > -0.4 ? 1 : -0.6);
      const gr = (blueht ? 0.09 : 0.06) + k.sx * 0.012; FL.push({ x: k.x + Math.cos(a) * q * k.sx * 0.95, y: k.y + yy * k.sy * 0.95, z: k.z + Math.sin(a) * q * k.sz * 0.95, r: r() * 6.3, sx: gr, sy: gr, sz: gr, c: bc }); }
  };
  if (STRAUCH(id) || hoch < 2.2) {
    const b = hoch * (0.55 + r() * 0.25);
    Object.assign(krone, { y: y + hoch * 0.45, sx: b, sy: hoch * 0.5, sz: b * (0.8 + r() * 0.4) });
    if (STRAUCH(id)) { // in der Nähe steht der genaue Strauch; die einfache Krone verschwindet dort
      (kahl ? L.skahl : L.skrone).push(krone); flecken(krone);
      if (kahl) L.sstamm.push({ x, y, z, r: rot, sx: 0.05, sy: hoch * 0.6, sz: 0.05, c: C('#5a4a3c') });
      straeucher.push({ id, x, y, z, hoch, rot, breite: b / hoch, v: Math.abs(Math.floor(x * 7.31 + z * 3.17)) % 3, kern });
      return;
    }
    // ein junger Baum: ein dünner Haupttrieb, oben eine schmale Krone; Nadelbäume als schlanker Kegel; Sämlinge klein zwischen den Kräutern
    const nadel = KEGEL.has(id), dk = 0.006 + hoch * 0.009, rj = C(RINDE[id] || '#6a5444');
    const J = baumwelt.ARTEN && baumwelt.ARTEN[id] ? { stamm: L.jstamm, krone: L.jkrone, kegel: L.jkegel, kahl: L.jkahl } : L;   // mit genauer Form: in der Nähe ersetzt
    if (hoch < 0.45) {
      J.stamm.push({ x, y, z, r: rot, sx: 0.005, sy: hoch * 0.75, sz: 0.005, c: rj });
      if (nadel) J.kegel.push(Object.assign(krone, { y: y + hoch * 0.2, sx: hoch * 0.28, sy: hoch * 0.82, sz: hoch * 0.28 }));
      else (kahl ? J.kahl : J.krone).push(Object.assign(krone, { y: y + hoch * 0.78, sx: hoch * 0.32, sy: hoch * 0.22, sz: hoch * 0.28 }));
    } else if (nadel) {
      J.stamm.push({ x, y, z, r: rot, sx: dk, sy: hoch * 0.3, sz: dk, c: rj });
      J.kegel.push(Object.assign(krone, { y: y + hoch * 0.08, sx: hoch * (id === 'eibe' ? 0.3 : 0.2), sy: hoch * 0.92, sz: hoch * (id === 'eibe' ? 0.3 : 0.2) }));
    } else {
      J.stamm.push({ x, y, z, r: rot, sx: dk, sy: hoch * 0.92, sz: dk, c: rj });
      (kahl ? J.kahl : J.krone).push(Object.assign(krone, { y: y + hoch * 0.6, sx: hoch * (0.12 + r() * 0.05), sy: hoch * 0.37, sz: hoch * (0.11 + r() * 0.05) }));   // belaubt am Trieb entlang, unten frei
      if (!kahl && hoch > 1) flecken(krone);
    }
    jungBaeume.push({ id, x, y, z, hoch, kern }); // man kann ihn ansehen wie einen Strauch
    return;
  }
  const rc = C(RINDE[id] || '#5e4b3a'); rc.multiplyScalar(0.9 + r() * 0.2);
  const dick = 0.06 + hoch * 0.016;
  const tt = w.tiles[tileAt(x, z)], dicht = !!tt && tt.t === 'wald' && !(kern && kern.rand); // im Wald stehen sie dicht: höhere Kronen; am Rand bekommen sie Licht von der Seite
  baeume.push({ id, x, y, z, hoch, rot, dicht, v: Math.abs(Math.floor(x * 5.71 + z * 2.13)) % 3, kern }); // in der Nähe steht der genaue Baum
  const BL = { stamm: L.bstamm, kegel: L.bkegel, krone: L.bkrone, kahl: L.bkahl };
  if (KEGEL.has(id)) {
    BL.stamm.push({ x, y, z, r: rot, sx: dick, sy: hoch * (dicht ? 0.6 : 0.35), sz: dick, c: rc });
    BL.kegel.push(Object.assign(krone, { y: y + hoch * (dicht ? 0.45 : 0.1), sx: hoch * (id === 'eibe' ? 0.3 : 0.19) * (dicht ? 0.85 : 1), sy: hoch * (dicht ? 0.56 : 0.92), sz: hoch * (id === 'eibe' ? 0.3 : 0.19) * (dicht ? 0.85 : 1) }));
    return;
  }
  let st = 0.5, kb = 0.27, kh = 0.3, kz = 0.66;
  if (id === 'kiefer') { st = 0.72; kb = 0.2; kh = 0.12; kz = 0.84; }
  else if (id === 'birke') { st = 0.55; kb = 0.17; kh = 0.3; kz = 0.68; }
  else if (id === 'pappel') { st = 0.4; kb = 0.11; kh = 0.42; kz = 0.6; }
  else if (id === 'buche' || id === 'eiche' || id === 'linde') { kb = 0.31; }
  else if (id === 'weide' || id === 'salweide' || id === 'apfelbaum' || id === 'wildapfel') { st = 0.35; kb = 0.36; kh = 0.26; kz = 0.6; }
  if (dicht) { st = Math.max(st, 0.6); kb *= 0.8; kh *= 0.85; kz = Math.max(kz, st + 0.18); }
  else if (kern && kern.rand) { st = Math.min(st, 0.3); kb *= 1.2; kh *= 1.1; kz = Math.min(kz, st + 0.3); }   // Randbaum: Äste bis weit hinunter, breite Krone
  kb *= kronSchnitt; kh *= kronSchnitt; if (kronSchnitt < 1) kz = st + (kz - st) * kronSchnitt;
  BL.stamm.push({ x, y, z, r: rot, sx: dick, sy: hoch * (kahl ? 0.92 : st + 0.05), sz: dick, c: rc });
  Object.assign(krone, { y: y + hoch * kz, sx: hoch * kb * (0.85 + r() * 0.3), sy: hoch * kh, sz: hoch * kb * (0.85 + r() * 0.3) });
  (kahl ? BL.kahl : BL.krone).push(krone); flecken(krone);
}
function artenVon(t) { return Object.entries(t.sh || {}).filter(([k, v]) => v > 0.004 && (BAUM(k) || STRAUCH(k))); }
function hoeheVon(id, alter, r) { const mx = MAXH[id] || (BAUM(id) ? 22 : 3); return Math.max(0.5, mx * (1 - Math.exp(-(alter * (0.45 + r() * 0.8)) / 35)) * (0.8 + r() * 0.3)); }

const GRAS = { feucht: [160, 230, 190, 100], wiese: [170, 240, 170, 80], weide: [150, 170, 140, 70], brache: [190, 250, 210, 130], bach: [110, 150, 110, 60], hecke: [120, 160, 120, 60], wald: [30, 34, 26, 10], hof: [16, 18, 16, 8], acker: [0, 0, 0, 0] };
const GRASH = { feucht: [0.45, 1.0, 0.8, 0.4], wiese: [0.38, 0.72, 0.34, 0.16], weide: [0.2, 0.24, 0.2, 0.12], brache: [0.5, 1.0, 0.9, 0.6], bach: [0.45, 0.85, 0.7, 0.35], hecke: [0.4, 0.8, 0.6, 0.3], wald: [0.25, 0.35, 0.3, 0.15], hof: [0.15, 0.2, 0.15, 0.1] };
const GRASC = [C('#86b84c'), C('#97b04e'), C('#a89a55'), C('#b3a57e')];
// ---------- Pflanzung ----------
// Eine Pflanzung liegt als Rechteck in ihrer Fläche, mit einem Beet je Kultur, Wegen dazwischen und einem niedrigen Zaun.
let gaerten = [];
function bauGaerten(gebaeude) {
  gaerten = [];
  w.tiles.forEach((t, i) => {
    const ga = t.garten; if (!ga || !ga.beete) return;
    const tx = (i % W) * T, tz = Math.floor(i / W) * T, hof = t.t === 'hof', n = BEETE, bw = 1.1, weg = 0.45; // immer fünf Beete, auch freie: dort säst du mit der Hand
    const gw = hof ? 8 : 10, gd = n * bw + (n - 1) * weg + 1.2;
    const r = rng((w.seed || 1) * 131 + i * 977 + 5);
    const ok = (x, z) => x > 0.5 && z > 0.5 && x < WM - 0.5 && z < HM - 0.5 && distBach(x, z) > 4.5 && !ponds.some(p => Math.hypot(x - p.x, z - p.z) < 10) && !gebaeude.some(b => Math.abs(x - b.x) < (b.haus ? 5.5 : 7) + 1.8 && Math.abs(z - b.z) < (b.haus ? 3.75 : 4.5) + 1.8);
    let platz = null;
    const BW = S.bewuchs && S.bewuchs(w, i), blk = BW && BW.block != null ? BW.block : null; // der Kern legt die Pflanzung auf vier Zellen
    for (const [bx, bz, bs] of blk != null ? [[tx + (blk % 4) * T / 4, tz + Math.floor(blk / 4) * T / 4, T / 2], [tx, tz, T]] : [[tx, tz, T]]) {
      for (let k = 0; k < 80 && !platz; k++) {
        const x0 = bx + 0.5 + r() * Math.max(0, bs - gw - 1), z0 = bz + 0.5 + r() * Math.max(0, bs - gd - 1);
        let gut = true; for (let a = 0; a <= 4 && gut; a++) for (let c = 0; c <= 4 && gut; c++) if (!ok(x0 + gw * a / 4, z0 + gd * c / 4)) gut = false;
        if (gut) platz = { x0, z0, bx, bz, bs };
      }
      if (platz) break;
    }
    if (!platz) return;
    const streifen = [0, 1, 2, 3, 4].map(nr => ({ n: nr, x0: platz.x0 + 0.6, w: gw - 1.2, z0: platz.z0 + 0.6 + nr * (bw + weg), d: bw }));
    const gt = { i, x0: platz.x0, z0: platz.z0, w: gw, d: gd, streifen, block: platz }; gt.beete = gartenBeete(gt); gaerten.push(gt);
  });
}
// Welches Beet wo liegt und ob in Reihen oder durchmischt, steht jetzt im Kern (t.garten.lage, t.garten.anordnung)
const BEETE = 5, UNTERSAAT = new Set(['weissklee']); // eine Untersaat hat kein eigenes Beet, sie wächst zwischen den anderen
// Die Beete einer Pflanzung: fünf Streifen. Im Gemenge ist jeder Streifen in Stücke geteilt, und jedes Stück trägt die Kultur, die der Kern dort hat.
function gartenBeete(gt) {
  const L = beetLage(gt.i), ga = w.tiles[gt.i].garten;
  if (ga.anordnung !== 'gemenge' || !S.gartenAn) return gt.streifen.map(st => ({ ...st, k: L[st.n] }));
  const out = [], B = gt.block;
  for (const st of gt.streifen) { const n = Math.max(1, Math.round(st.w / 1.3)), sw = st.w / n;
    for (let q = 0; q < n; q++) { const cx = st.x0 + (q + 0.5) * sw, cz = st.z0 + st.d / 2, k = S.gartenAn(w, gt.i, clamp((cx - B.bx) / B.bs, 0, 0.999), clamp((cz - B.bz) / B.bs, 0, 0.999));
      out.push({ ...st, k, n: k ? L.indexOf(k) : st.n, rn: st.n * 20 + q, x0: st.x0 + q * sw, w: sw }); } }
  return out;
}
function beetLage(i) {
  if (S.gartenLage) return S.gartenLage(w, i);
  const ga = w.tiles[i].garten; w.zuFuss = w.zuFuss || {}; const alle = w.zuFuss.beete || (w.zuFuss.beete = {});
  const L = (alle[i] || []).slice(0, BEETE).map(k => k && ga.beete.includes(k) && !UNTERSAAT.has(k) ? k : null); while (L.length < BEETE) L.push(null);
  for (const k of ga.beete) if (!L.includes(k) && !UNTERSAAT.has(k)) { const f = L.indexOf(null); if (f >= 0) L[f] = k; }
  alle[i] = L; return L;
}
function beetAt(x, z) { for (const g of gaerten) for (const b of g.beete) if (x > b.x0 && x < b.x0 + b.w && z > b.z0 - 0.2 && z < b.z0 + b.d + 0.2) return { g, b }; return null; }
function imGarten(x, z, rand = 0) {
  for (const g of gaerten) if (x > g.x0 - rand && x < g.x0 + g.w + rand && z > g.z0 - rand && z < g.z0 + g.d + rand) { for (const b of g.beete) if (x > b.x0 && x < b.x0 + b.w && z > b.z0 && z < b.z0 + b.d) return 2; return 1; }
  return 0;
}
const beetMat = new THREE.MeshLambertMaterial({ vertexColors: true });
function bauGartenTeile(g, L, s) {
  const pos = [], col = [], idx = [];
  for (const gt of gaerten) {
    const t = w.tiles[gt.i], ga = t.garten, mulch = ga.pflege === 'mulchen' || s === 3, wild = ga.pflege === 'wild';
    const erde0 = C(mulch ? '#8c7a52' : '#4e3a2a'), r = rng(gt.i * 31 + 7);
    for (const b of gt.beete) { const erde = b.k ? erde0 : erde0.clone().lerp(C('#6a5a3e'), 0.45); // ein freies Beet: lockere, helle Erde
      const nx = Math.max(2, Math.ceil(b.w / 0.5)), nz = 4, start = pos.length / 3;
      for (let a = 0; a <= nx; a++) for (let c = 0; c <= nz; c++) {
        const x = b.x0 + b.w * a / nx, z = b.z0 + b.d * c / nz, rand = c === 0 || c === nz || a === 0 || a === nx;
        pos.push(x, hoehe(x, z) + (rand ? 0.005 : 0.045 + Math.sin(Math.PI * c / nz) * 0.02), z);
        const k = erde.clone(); k.offsetHSL(0, 0, (r() - 0.5) * 0.08); if (wild && r() < 0.25) k.lerp(C('#5a7a3a'), 0.5); if (mulch && r() < 0.3) k.lerp(C('#4e3a2a'), 0.5);
        const sn = schneeAt(x, z); if (sn > 0) k.lerp(SCHNEE, Math.min(1, sn * 1.2));
        col.push(k.r, k.g, k.b);
      }
      for (let a = 0; a < nx; a++) for (let c = 0; c < nz; c++) { const v = start + a * (nz + 1) + c; idx.push(v, v + 1, v + nz + 1, v + 1, v + nz + 2, v + nz + 1); }
      // Beetkanten aus Brettern
      const nb = Math.max(1, Math.ceil(b.w / 0.6)), sb = b.w / nb; // in kurzen Stücken, die dem Hang folgen
      for (const z of [b.z0, b.z0 + b.d]) for (let k = 0; k < nb; k++) { const x = b.x0 + sb * (k + 0.5); L.latte.push({ x, y: Math.min(hoehe(x - sb / 2, z), hoehe(x + sb / 2, z)) + 0.04, z, r: 0, sx: sb * 1.04, sy: 1.6, sz: 0.8 }); }
    }
    // Zaun mit Tor an der vorderen Seite, nur wenn er gesetzt wurde
    const ecken = [[gt.x0, gt.z0], [gt.x0 + gt.w, gt.z0], [gt.x0 + gt.w, gt.z0 + gt.d], [gt.x0, gt.z0 + gt.d]];
    if (t.fence) for (let e = 0; e < 4; e++) {
      const [ax, az] = ecken[e], [bx, bz] = ecken[(e + 1) % 4], len = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(len / 1.3)), rot = Math.atan2(-(bz - az), bx - ax);
      for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n); L.pfosten.push({ x, y: hoehe(x, z), z, r: 0, sx: 0.5, sy: 0.68, sz: 0.5 }); }
      for (let k = 0; k < n; k++) {
        if (e === 0 && k === Math.floor(n / 2)) continue; // Tor
        const x = lerp(ax, bx, (k + 0.5) / n), z = lerp(az, bz, (k + 0.5) / n), y = hoehe(x, z);
        for (const hh of [0.28, 0.6]) L.latte.push({ x, y: y + hh, z, r: rot, sx: len / n, sy: 0.65, sz: 0.55 });
      }
    }
    for (const f of gartenFern(S, gt, ga, s, w.year)) L.gartenFern.push({ x: f.x, y: hoehe(f.x, f.z) + 0.03, z: f.z, r: rng(Math.floor(f.x * 97 + f.z * 31))() * 6.3, sx: 0.5, sy: f.h, sz: 0.5, c: f.c });
  }
  if (!idx.length) return;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, beetMat); m.receiveShadow = true; g.add(m);
}
// Ein Zaun entlang einer Linie: Pfosten im Abstand, dünne Latten in den angegebenen Höhen
function zaunLinie(L, x0, z0, x1, z1, abstand, hoehen) {
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / abstand)), rot = Math.atan2(-(z1 - z0), x1 - x0), hoch = Math.max(...hoehen) + 0.15;
  for (let k = 0; k <= n; k++) { const x = lerp(x0, x1, k / n), z = lerp(z0, z1, k / n); if (distBach(x, z) < 3.5 || imGarten(x, z, 0.3)) continue; L.pfosten.push({ x, y: hoehe(x, z), z, r: 0, sx: 0.6, sy: hoch / 1.25, sz: 0.6 }); }
  for (let k = 0; k < n; k++) { const x = lerp(x0, x1, (k + 0.5) / n), z = lerp(z0, z1, (k + 0.5) / n); if (distBach(x, z) < 3.5 || imGarten(x, z, 0.3)) continue; const y = hoehe(x, z); for (const hh of hoehen) L.latte.push({ x, y: y + hh, z, r: rot, sx: len / n, sy: 0.35, sz: 0.4 }); }
}
// Gras an einer Stelle: Dichte (0–1), Höhe und Farbe, so wie die Grasbüschel weiter weg
function grasHier(t, s) {
  const art = t.weide ? 'weide' : t.t, d = (GRAS[art] || GRAS.wiese)[s] / 240 * (t.t === 'brache' && t.wood > 0.5 ? 0.5 : 1);
  const c = GRASC[s].clone(); if (art === 'weide') c.lerp(C('#6fae46'), 0.4); if (art === 'brache' && s >= 2) c.lerp(C('#b9a874'), 0.45); if (t.water > 0.75) c.lerp(C('#4f8a3e'), 0.3);
  return { d, h: (GRASH[art] || GRASH.wiese)[s], c };
}
function bauPflanzen(g) {
  const s = w.season, L = { flecken: [], sflecken: [], skrone: [], skahl: [], sstamm: [], bflecken: [], bkrone: [], bkahl: [], bstamm: [], bkegel: [], jkrone: [], jkahl: [], jstamm: [], jkegel: [], feld: [], gartenFern: [], gras: [], bluete: [], stamm: [], krone: [], kahl: [], kegel: [], pfosten: [], latte: [], fernKrone: [], fernKegel: [], fernKahl: [], bluehend: [] };
  const gebaeude = [];
  const hofI = w.tiles.map((t, i) => t.t === 'hof' ? i : -1).filter(i => i >= 0);
  (S.hofGebaeude ? S.hofGebaeude(w) : hofI.slice(0, 2)).forEach((i, k) => gebaeude.push({ x: (i % W + 0.5) * T, z: (Math.floor(i / W) + 0.5) * T, r: 11, haus: k === 0 }));
  bauGaerten(gebaeude);
  const frei = (x, z, rand = 0) => { if (x < 0.5 || z < 0.5 || x > WM - 0.5 || z > HM - 0.5) return false; if (imGarten(x, z, 0.5)) return false; for (const b of gebaeude) if (Math.hypot(x - b.x, z - b.z) < b.r + rand) return false; for (const p of ponds) if (Math.hypot(x - p.x, z - p.z) < 9.5 + rand) return false; return true; };

  w.tiles.forEach((t, i) => {
    const tx = (i % W) * T, tz = Math.floor(i / W) * T, r = rng((w.seed || 1) * 7919 + i * 131 + 17), art = t.weide ? 'weide' : t.t;
    // Gras
    const ng = Math.round((GRAS[art] || GRAS.wiese)[s] * (t.t === 'brache' && t.wood > 0.5 ? 0.5 : 1));
    const gh = (GRASH[art] || GRASH.wiese)[s];
    for (let k = 0; k < ng; k++) {
      const x = tx + r() * T, z = tz + r() * T, d = distBach(x, z); if (d < 3.2 || !frei(x, z, -2)) continue;
      const c = GRASC[s].clone(); if (art === 'weide') c.lerp(C('#6fae46'), 0.4); if (art === 'brache' && s >= 2) c.lerp(C('#b9a874'), 0.45);
      if (t.water > 0.75) c.lerp(C('#4f8a3e'), 0.3); c.offsetHSL((r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.08);
      const hh = gh * (0.7 + r() * 0.6), b = 1.1 + r() * 0.8; L.gras.push({ x, y: hoehe(x, z) - 0.03, z, r: r() * 6.3, sx: b, sy: hh, sz: b, c });
    }
    // Acker: Reihen
    if (t.t === 'acker' && !t.weide) {
      const na = [420, 620, 260, 120][s], ah = [0.28, 0.95, 0.13, 0.12][s], ac = [C('#78a447'), C('#d3b55c'), C('#c2ad78'), C('#6f9446')][s];
      for (let k = 0; k < na; k++) { const reihe = Math.floor(r() * 24), x = tx + r() * T, z = tz + (reihe + 0.5) * (T / 24); if (!frei(x, z)) continue; const c = ac.clone(); c.offsetHSL(0, 0, (r() - 0.5) * 0.07); L.feld.push({ x, y: hoehe(x, z) - 0.02, z, r: r() * 6.3, sx: 1.5, sy: ah * (0.8 + r() * 0.4), sz: 0.7, c }); }
    }
    // Blüten aus dem, was auf der Fläche wächst
    if (t.pl && (s === 0 || s === 1 || s === 2) && t.t !== 'wald') {
      const gew = Object.entries(t.pl).filter(([k, v]) => { const p = S.PLANTS[k]; if (!p || k === 'gras' || !v || !p.col || p.kind !== 'herb') return false; return p.bs ? p.bs.includes(s) : s < 2; }).map(([k, v]) => [k, v * (S.PLANTS[k].flower ?? 0.5)]);
      const nb = Math.min(220, Math.round((t.fl || 0) * (s === 2 ? 120 : 320)));
      const BWb = S.bewuchs ? S.bewuchs(w, i) : null, bluehtJetzt = k => { const p = S.PLANTS[k]; return p && k !== 'gras' && p.col && p.kind === 'herb' && (p.bs ? p.bs.includes(s) : s < 2); };
      const zellGew = BWb ? BWb.zellen.map(zl => zl.kr.filter(([k]) => bluehtJetzt(k)).map(([k, m]) => [k, m * (S.PLANTS[k].flower ?? 0.5)])) : null; // Blüten dort, wo die Art im Kern ihre Flecken hat
      if (gew.length) for (let k = 0; k < nb; k++) {
        const x = tx + r() * T, z = tz + r() * T, zg = zellGew && zellGew[Math.min(3, Math.floor((x - tx) / T * 4)) + 4 * Math.min(3, Math.floor((z - tz) / T * 4))];
        const id = zg ? (zg.length ? wahl(r, zg) : null) : wahl(r, gew), d = distBach(x, z); if (!id || d < 3 || !frei(x, z, -2)) continue;
        const p = S.PLANTS[id], gr = 0.05 + r() * 0.035, hh = (s === 0 ? 0.22 : 0.42) + r() * 0.3;
        L.bluete.push({ x, y: hoehe(x, z) + hh, z, r: r() * 6.3, sx: gr, sy: gr, sz: gr, c: C(p.col) });
      }
    }
    // Gehölze: Wo der Kern den Bewuchs kennt, stehen sie Zelle für Zelle so, wie er sie verteilt (dieselben wie in der Nahansicht)
    const arten = artenVon(t), BW = S.bewuchs ? S.bewuchs(w, i) : null;
    if (BW) {
      const cs = T / BW.seite, alterT = t.age || 20;
      BW.zellen.forEach((zl, k) => { const cx = tx + (k % BW.seite) * cs, cz = tz + Math.floor(k / BW.seite) * cs;
        for (const g of zl.b.concat(zl.s)) { if (g.ranke || !(BAUM(g.a) || STRAUCH(g.a))) continue;
          let x = cx + g.u * cs, z = cz + g.v * cs, ok = false;
          for (let tr = 0; tr < 4 && !ok; tr++) { ok = distBach(x, z) >= 5 && frei(x, z, 1.5); if (!ok) { x += (cx + cs / 2 - x) * 0.45; z += (cz + cs / 2 - z) * 0.45; } } // Bach, Teich, Haus: ein Stück zur Zellmitte
          if (!ok) continue;
          const rt = rng(Math.floor(hash2(i, g.j, seedN + 202) * 4294967296));
          let alter = alterT; if (t.t === 'hecke') alter = Math.min(alter, 25); else if (t.t === 'brache') alter = Math.min(alter, 6 + (t.wood || 0) * 40); if (g.jung != null) alter = g.jung + 1;
          gehoelz(L, g.a, x, z, g.h != null ? g.h * (0.88 + rt() * 0.24) : hoeheVon(g.a, alter, rt), rt, s, { i, k, j: g.j, ...(g.rand ? { rand: 1 } : {}) }); // die Höhe kommt aus der Kohorte des Kerns, am Rand stehen sie breiter
        } });
    } else if (t.t === 'wald' || t.t === 'brache' || t.t === 'hecke' || (t.wood || 0) > 0.04) {
      let n = 0, alter = t.age || 20;
      const nadel = arten.filter(([k]) => ['fichte', 'tanne', 'douglasie', 'kiefer', 'laerche'].includes(k)).reduce((a, [, v]) => a + v, 0), forst = t.t === 'wald' && (t.forst || nadel > 0.5);
      if (t.t === 'wald') n = Math.round(((t.wood || 0.5) * 18 + 2) * (forst ? 1.7 : 1)); // ein Fichtenforst steht dicht
      else if (t.t === 'hecke') n = 18;
      else if (t.t === 'brache') { n = Math.round((t.wood || 0) * 16); alter = Math.min(alter, 6 + (t.wood || 0) * 40); }
      else if (t.t === 'bach') n = 2 + Math.round((t.wood || 0) * 6);
      else if (t.t !== 'hof' && t.t !== 'acker') n = Math.round((t.wood || 0) * 9);
      const gew = arten.length ? arten : t.t === 'bach' ? [['erle', 1], ['weide', 0.4]] : [['hasel', 1], ['weissdorn', 0.6], ['eiche', 0.3]];
      const pts = [];
      // Jeder Versuch hat seinen eigenen Zufall: Ändert sich der Bestand ein wenig (ein Baum gefällt, ein Strauch gesetzt),
      // bleiben die anderen Gehölze an ihrem Platz, statt dass die ganze Fläche neu gewürfelt wird.
      for (let k = 0, tries = 0; k < n && tries < n * 8; tries++) {
        const rp = rng(Math.floor(hash2(i, tries, seedN + 101) * 4294967296)), rt = rng(Math.floor(hash2(i, tries, seedN + 202) * 4294967296));
        let x, z;
        if (t.t === 'hecke') { x = tx + (tries * 0.6180339 % 1) * T; z = tz + T / 2 + Math.sin(x * 0.15 + i) * 2.5 + (rp() - 0.5) * 3; }
        else { x = tx + 1 + rp() * (T - 2); z = tz + 1 + rp() * (T - 2); }
        const d = distBach(x, z);
        if (t.t === 'bach' ? (d < 4.5 || d > 11) : d < 5) continue;
        if (!frei(x, z, 1.5)) continue;
        const id = t.t === 'bach' ? wahl(rp, [['erle', 1], ['weide', 0.35]]) : wahl(rp, gew);
        const sp = STRAUCH(id) ? 1.6 : (t.t === 'hecke' ? 1.2 : forst ? 2.5 : 3.4);
        if (pts.some(p => Math.hypot(p[0] - x, p[1] - z) < sp)) continue;
        pts.push([x, z]); k++;
        gehoelz(L, id, x, z, hoeheVon(id, t.t === 'hecke' ? Math.min(alter, 25) : alter, rt), rt, s);
      }
      // Unterwuchs im Wald: Sträucher aus dem Bestand
      if (t.t === 'wald') { const st = arten.filter(([k]) => STRAUCH(k)); if (st.length) for (let k = 0; k < 6; k++) { const x = tx + 1 + r() * (T - 2), z = tz + 1 + r() * (T - 2); if (distBach(x, z) < 5 || !frei(x, z)) continue; const id = wahl(r, st); gehoelz(L, id, x, z, hoeheVon(id, 30, r) * 0.8, r, s); } }
    }
    // Hof: ein paar Obstbäume
    if (t.t === 'hof' && !BW) for (let k = 0; k < 3; k++) { const x = tx + 2 + r() * (T - 4), z = tz + 2 + r() * (T - 4); if (frei(x, z, 2)) gehoelz(L, 'apfelbaum', x, z, 5 + r() * 2.5, r, s); }
    // Schutzzaun um eine eingezäunte Hecke: zwei lange Seiten, an den Enden zu, wenn dort keine eingezäunte Hecke anschließt
    if (t.t === 'hecke' && t.fence) {
      const gx = i % W, hzl = x => { const k = gz => w.tiles[gz * W + x]; return x >= 0 && x < W && k(Math.floor(i / W)).t === 'hecke' && k(Math.floor(i / W)).fence; };
      const zm = tz + T / 2, ab = 4.6, kanten = [[tx, zm - ab, tx + T, zm - ab], [tx, zm + ab, tx + T, zm + ab]];
      if (!hzl(gx - 1)) kanten.push([tx + 0.3, zm - ab, tx + 0.3, zm + ab]); if (!hzl(gx + 1)) kanten.push([tx + T - 0.3, zm - ab, tx + T - 0.3, zm + ab]);
      for (const [x0, z0, x1, z1] of kanten) zaunLinie(L, x0, z0, x1, z1, 1.7, [0.25, 0.75, 1.25]);
    }
    // Wildschutzzaun um eine eingezäunte Brache oder Waldfläche: Draht zwischen hohen Pfosten, dort, wo die Nachbarfläche nicht auch drinnen liegt
    if ((t.t === 'brache' || t.t === 'wald') && t.fence && !t.weide && !t.garten) {
      const gx = i % W, gz = Math.floor(i / W), drin = (dx, dz) => { const x = gx + dx, z = gz + dz; if (x < 0 || x >= W || z < 0 || z >= H) return false; const u = w.tiles[z * W + x]; return (u.t === 'brache' || u.t === 'wald') && u.fence && !u.weide && !u.garten; };
      const hz = [0.3, 0.8, 1.3, 1.75];
      if (!drin(0, -1)) zaunLinie(L, tx, tz + 0.5, tx + T, tz + 0.5, 2.4, hz); if (!drin(0, 1)) zaunLinie(L, tx, tz + T - 0.5, tx + T, tz + T - 0.5, 2.4, hz);
      if (!drin(-1, 0)) zaunLinie(L, tx + 0.5, tz, tx + 0.5, tz + T, 2.4, hz); if (!drin(1, 0)) zaunLinie(L, tx + T - 0.5, tz, tx + T - 0.5, tz + T, 2.4, hz);
    }
    if (t.auslauf) { // Hühnerauslauf: Maschendraht, angedeutet durch dünne Latten
      const gx = i % W, gz = Math.floor(i / W), nb = (dx, dz) => { const x = gx + dx, z = gz + dz; if (x < 0 || x >= W || z < 0 || z >= H) return false; const u = w.tiles[z * W + x]; return u.auslauf || u.t === 'hof'; };
      if (!nb(0, -1)) zaunLinie(L, tx, tz + 0.4, tx + T, tz + 0.4, 2, [0.2, 0.6, 1.0]); if (!nb(0, 1)) zaunLinie(L, tx, tz + T - 0.4, tx + T, tz + T - 0.4, 2, [0.2, 0.6, 1.0]);
      if (!nb(-1, 0)) zaunLinie(L, tx + 0.4, tz, tx + 0.4, tz + T, 2, [0.2, 0.6, 1.0]); if (!nb(1, 0)) zaunLinie(L, tx + T - 0.4, tz, tx + T - 0.4, tz + T, 2, [0.2, 0.6, 1.0]);
    }
    // Weidezaun dort, wo die Weide an Nicht-Weide grenzt
    if (t.weide) {
      const gx = i % W, gz = Math.floor(i / W), nb = (dx, dz) => { const x = gx + dx, z = gz + dz; return x >= 0 && x < W && z >= 0 && z < H && w.tiles[z * W + x].weide; };
      const kanten = [];
      if (!nb(0, -1)) kanten.push([tx, tz, tx + T, tz]); if (!nb(0, 1)) kanten.push([tx, tz + T, tx + T, tz + T]);
      if (!nb(-1, 0)) kanten.push([tx, tz, tx, tz + T]); if (!nb(1, 0)) kanten.push([tx + T, tz, tx + T, tz + T]);
      for (const [x0, z0, x1, z1] of kanten) {
        const n = 8, rot = x0 === x1 ? Math.PI / 2 : 0;
        for (let k = 0; k <= n; k++) { const x = lerp(x0, x1, k / n), z = lerp(z0, z1, k / n); if (distBach(x, z) < 3.5) continue; L.pfosten.push({ x, y: hoehe(x, z), z, r: r() * 0.3, sx: 1, sy: 1, sz: 1 }); }
        for (let k = 0; k < n; k++) { const x = lerp(x0, x1, (k + 0.5) / n), z = lerp(z0, z1, (k + 0.5) / n); if (distBach(x, z) < 3.5) continue; const y = hoehe(x, z); L.latte.push({ x, y: y + 0.55, z, r: rot, sx: T / n, sy: 1, sz: 1 }); L.latte.push({ x, y: y + 1.0, z, r: rot, sx: T / n, sy: 1, sz: 1 }); }
      }
    }
  });
  // Schilf an Teichen und stellenweise am Bach
  const schilfC = [C('#6f9a42'), C('#7a8f3c'), C('#a8995a'), C('#b0a27a')][s], rs = rng((w.seed || 1) + 5);
  for (const p of ponds) for (let k = 0; k < 70; k++) { const a = rs() * 6.3, d = 6.8 + rs() * 2.4, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; L.feld.push({ x, y: hoehe(x, z), z, r: rs() * 6.3, sx: 0.8, sy: 1.5 + rs() * 0.8, sz: 0.8, c: schilfC.clone() }); }
  for (let i = 1; i < brook.length - 1; i++) for (let k = 0; k < 10; k++) { const a = brook[i], b = brook[i + 1], t = rs(), sd = rs() < 0.5 ? -1 : 1, dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, o = 2.7 + rs() * 1.3, x = a.x + dx * t - dz / l * o * sd, z = a.z + dz * t + dx / l * o * sd; if (x < 0 || x > WM || z < 0 || z > HM || rs() < 0.5) continue; L.feld.push({ x, y: hoehe(x, z), z, r: rs() * 6.3, sx: 0.7, sy: 1.1 + rs() * 0.7, sz: 0.7, c: schilfC.clone() }); }

  // Wald an den Hängen rund ums Tal, aus den Arten der eigenen Wälder
  const rw = rng((w.seed || 1) % 100000 + 77), mix = {};
  for (const t of w.tiles) if (t.t === 'wald') for (const [k, v] of artenVon(t)) if (BAUM(k)) mix[k] = (mix[k] || 0) + v;
  const mixL = Object.keys(mix).length ? Object.entries(mix) : [['buche', 1], ['eiche', 0.6], ['fichte', 0.5], ['kiefer', 0.3]];
  for (let k = 0; k < 3400; k++) {
    const x = -M + rw() * (WM + 2 * M), z = -M + rw() * (HM + 2 * M), o = Math.max(-x, x - WM, -z, z - HM);
    if (o < 5 || distBach(x, z) < 22 || fbm(x * 0.018, z * 0.018, seedN + 19, 3) < -0.22) continue;
    const y = hoehe(x, z), id = y > 32 && rw() < 0.55 ? 'fichte' : wahl(rw, mixL), hh = (MAXH[id] || 22) * (0.55 + rw() * 0.45);
    if (KEGEL.has(id)) L.fernKegel.push({ x, y: y - 0.5, z, r: rw() * 6.3, sx: hh * 0.19, sy: hh, sz: hh * 0.19, c: kroneFarbe(id, s, rw) });
    else (s === 3 && !IMMERGRUEN.has(id) ? L.fernKahl : L.fernKrone).push({ x, y: y + hh * 0.42, z, r: rw() * 6.3, sx: hh * 0.28, sy: hh * 0.44, sz: hh * 0.28, c: s === 3 && !IMMERGRUEN.has(id) ? C('#6b5a4a') : kroneFarbe(id, s, rw) });
  }
  for (const o of spurDaten().orte) if (o.typ === 'stumpf') { const ti = tileAt(o.x, o.z); if (ti >= 0 && S.bewuchs && S.bewuchs(w, ti)) L.stamm.push({ x: o.x, y: hoehe(o.x, o.z), z: o.z, r: 0, sx: o.dick || 0.3, sy: 0.4, sz: o.dick || 0.3, c: C(RINDE[o.art] || '#5e4b3a') }); }
  for (const o of spurDaten().orte) if (o.typ === 'gesetzt') { const ti = tileAt(o.x, o.z), t = w.tiles[ti]; if (t && !['acker', 'bach'].includes(t.t) && !(S.bewuchs && S.bewuchs(w, ti))) gehoelz(L, o.art, o.x, o.z, o.hoch * (1 + 0.15 * (spurDaten().jz - o.jz)), rng(Math.floor(hash2(o.x * 100, o.z * 100, 77) * 4294967296)), s); } // was du gesetzt hast, wächst dort
  const inst = (geo, mat, list, schatten, stueck) => {
    if (!list.length) return;
    if (stueck) { const teile = new Map(); for (const e of list) { const k = Math.floor(e.x / stueck) + ',' + Math.floor(e.z / stueck); if (!teile.has(k)) teile.set(k, []); teile.get(k).push(e); } for (const l of teile.values()) inst(geo, mat, l, schatten); return; }
    const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D();
    list.forEach((e, k) => { o.position.set(e.x, e.y, e.z); o.rotation.set(0, e.r || 0, 0); o.scale.set(e.sx, e.sy, e.sz); o.updateMatrix(); m.setMatrixAt(k, o.matrix); if (e.c) m.setColorAt(k, e.c); });
    m.castShadow = !!schatten; m.receiveShadow = true; m.computeBoundingSphere(); g.add(m);
  };
  inst(grasGeo, grasMat, L.gras, false, 48);
  inst(grasGeo, feldMat, L.feld, false, 48);
  bauGartenTeile(g, L, s);
  inst(grasGeo, gartenFernMat, L.gartenFern, false, 48);
  inst(blueteGeo, blueteMat, L.bluete, false, 48);
  inst(blueteGeo, fleckMat, L.flecken, false, 48);
  inst(stammGeo, stammMat, L.stamm, true, 96);
  inst(kroneGeo, kroneMat, L.krone, true, 96);
  inst(kegelGeo, kroneMat, L.kegel, true);
  inst(kroneGeo, kahlMat, L.kahl, false);
  inst(stammGeo, sStammMat, L.sstamm, true, 96);
  inst(kroneGeo, sKroneMat, L.skrone, true, 96);
  inst(kroneGeo, sKahlMat, L.skahl, false);
  inst(blueteGeo, sFleckMat, L.sflecken, false, 48);
  inst(stammGeo, bStammMat, L.bstamm, true, 96);
  inst(kroneGeo, bKroneMat, L.bkrone, true, 96);
  inst(kegelGeo, bKroneMat2, L.bkegel, true);
  inst(kroneGeo, bKahlMat, L.bkahl, false);
  inst(blueteGeo, bFleckMat, L.bflecken, false, 48);
  inst(stammGeo, jStammMat, L.jstamm, true, 96);
  inst(kroneGeo, jKroneMat, L.jkrone, true, 96);
  inst(kegelGeo, jKroneMat2, L.jkegel, true);
  inst(kroneGeo, jKahlMat, L.jkahl, false);
  inst(new THREE.BoxGeometry(0.13, 1.25, 0.13).translate(0, 0.62, 0), holzMat, L.pfosten, true);
  inst(new THREE.BoxGeometry(1, 0.07, 0.05), holzMat, L.latte, false);
  inst(fernKroneGeo, kroneMat, L.fernKrone, false, 120);
  inst(fernKegelGeo, kroneMat, L.fernKegel, false, 120);
  inst(fernKroneGeo, kahlMat, L.fernKahl, false, 120);
  for (const b of gebaeude) bauHaus(g, b);
  return L;
}

// ---------- Hof ----------
const fensterMat = new THREE.MeshLambertMaterial({ color: 0x2a2a2a, emissive: 0xffc070, emissiveIntensity: 0 });
function dach(bw, bh, bd, uebers = 0.6) {
  const x = bw / 2 + uebers, z = bd / 2 + uebers, p = [-x, 0, -z, -x, 0, z, -x, bh, 0, x, 0, -z, x, 0, z, x, bh, 0];
  const f = [0, 2, 3, 3, 2, 5, 1, 4, 2, 2, 4, 5, 0, 1, 2, 3, 5, 4];
  const pos = []; for (const k of f) pos.push(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
function bauHaus(g, b) {
  const y0 = Math.min(hoehe(b.x - 5, b.z - 4), hoehe(b.x + 5, b.z + 4), hoehe(b.x + 5, b.z - 4), hoehe(b.x - 5, b.z + 4)) - 0.4;
  const grp = new THREE.Group(); grp.position.set(b.x, y0, b.z); grp.rotation.y = b.haus ? 0.08 : -0.05;
  const bw = b.haus ? 11 : 14, bh = b.haus ? 5.2 : 4.6, bd = b.haus ? 7.5 : 9;
  haeuser.push({ x: b.x, z: b.z, bw, bd, first: y0 + bh + (b.haus ? 4.2 : 3.6), haus: b.haus });
  const wand = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd).translate(0, bh / 2, 0), new THREE.MeshLambertMaterial({ color: b.haus ? 0xe4dac6 : 0x7a5a3c }));
  const d = new THREE.Mesh(dach(bw, b.haus ? 4.2 : 3.6, bd), new THREE.MeshLambertMaterial({ color: b.haus ? 0x7c3b2c : 0x5c564e, side: THREE.DoubleSide })); d.position.y = bh;
  wand.castShadow = wand.receiveShadow = d.castShadow = true; grp.add(wand, d);
  if (b.haus) {
    for (const [x, y] of [[-3, 1.6], [0.2, 1.6], [3.2, 1.6], [-3, 3.7], [0.2, 3.7], [3.2, 3.7]]) for (const sd of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), fensterMat); f.position.set(x, y, sd * (bd / 2 + 0.02)); if (sd < 0) f.rotation.y = Math.PI; grp.add(f); }
    const tuer = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshLambertMaterial({ color: 0x4a3324 })); tuer.position.set(-1.4, 1.1, bd / 2 + 0.03); grp.add(tuer);
    const kamin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 0.7), new THREE.MeshLambertMaterial({ color: 0x8a4a3a })); kamin.position.set(2.5, bh + 3, 0.8); kamin.castShadow = true; grp.add(kamin);
  } else {
    const tor = new THREE.Mesh(new THREE.PlaneGeometry(4, 3.4), new THREE.MeshLambertMaterial({ color: 0x3e2c1e })); tor.position.set(0, 1.7, bd / 2 + 0.03); grp.add(tor);
  }
  g.add(grp);
}

// ---------- Tal aufbauen ----------
function bauTal(o = {}) {
  seedN = ((w.seed || 1) * 31) % 1000 + 3;
  bauBach(); bauHoehen();
  if (talGruppe) { scene.remove(talGruppe); talGruppe.traverse(o => { if (o.geometry && ![grasGeo, blueteGeo, stammGeo, kroneGeo, kegelGeo, fernKroneGeo, fernKegelGeo].includes(o.geometry)) o.geometry.dispose(); }); }
  haeuser = []; straeucher = []; baeume = []; jungBaeume = []; talGruppe = new THREE.Group(); bauGelaende(talGruppe); bauWasser(talGruppe); const L = bauPflanzen(talGruppe); laubAufBoden(); scene.add(talGruppe);
  kronen = [...L.krone, ...L.kahl, ...L.skrone, ...L.skahl, ...L.bkrone, ...L.bkahl, ...L.jkrone, ...L.jkahl].map(k => ({ x: k.x, z: k.z, top: k.y + k.sy * 1.06 })).concat([...L.kegel, ...L.bkegel, ...L.jkegel].map(k => ({ x: k.x, z: k.z, top: k.y + k.sy * 0.97 })));
  for (const k of kronen) k.h = k.top - hoehe(k.x, k.z);
  bluehend = L.bluehend; eignungCache = null; heute = wetterFuer(tagNr);
  if (o.tiere !== false) { klang.neuVerteilen(); tierwelt.neu(); } else tierwelt.statischNeu(); // nach einer kleinen Tat bleiben die Tiere, wo sie sind
  kraeuter.neu(); strauchwelt.neu(); baumwelt.neu(); bauSpuren(); bauTotholz(); pilzwelt.neu(); hindernisseBauen();
}

// ---------- Spuren deiner Hände: Schnittgut, frische Erde, liegende Stämme ----------
const spurGruppe = new THREE.Group(); scene.add(spurGruppe);
const spurMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const SPURFORM = (() => {
  const { Bau, C: Cw, rng: rw } = werkzeug, out = {};
  { const b = new Bau(), r = rw(4711); // ein Haufen Schnittgut: Zweige über Kreuz, ein paar welke Blätter
    for (let k = 0; k < 16; k++) { const a = r() * 3.1416, l = 0.5 + r() * 0.5, y = 0.03 + r() * 0.28 * (1 - k / 20), x0 = (r() - 0.5) * 0.4, z0 = (r() - 0.5) * 0.3;
      b.roehre([[x0 - Math.cos(a) * l / 2, y, z0 - Math.sin(a) * l / 2], [x0, y + 0.04, z0], [x0 + Math.cos(a) * l / 2, y - 0.02, z0 + Math.sin(a) * l / 2]], 0.012, 0.004, Cw(k % 3 ? '#6a5240' : '#8a7058'), 4); }
    for (let k = 0; k < 9; k++) b.ball([(r() - 0.5) * 0.7, 0.08 + r() * 0.22, (r() - 0.5) * 0.45], 0.07 + r() * 0.05, Cw(r() < 0.5 ? '#7a6a3a' : '#8a5a32'), 0.5, 2, 6);
    out.schnitt = b.geometrie(); }
  { const b = new Bau(), r = rw(815), n = 14, P = []; // frische Erde: ein flacher, unregelmäßiger Fleck
    for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = 0.75 + r() * 0.35; P.push([Math.cos(a) * rr, 0.012, Math.sin(a) * rr]); }
    for (let k = 0; k < n; k++) b.tri([0, 0.04, 0], P[(k + 1) % n], P[k], Cw(k % 2 ? '#4e3d2c' : '#56432f'), [0, 1, 0]);
    out.erde = b.geometrie(); }
  { const b = new Bau(); b.roehre([[-0.5, 0, 0], [0, 0.02, 0], [0.5, 0, 0]], 1, 0.92, Cw('#ffffff'), 8); // ein liegender Stamm, Farbe je Art
    out.stamm = b.geometrie(); }
  return out;
})();
function bauSpuren() {
  for (const m of [...spurGruppe.children]) { spurGruppe.remove(m); m.dispose && m.dispose(); }
  if (!w) return; const d = spurDaten(), nach = { schnitt: [], erde: [], stamm: [] };
  for (const o of d.orte) if (nach[o.typ]) nach[o.typ].push(o);
  const _o = new THREE.Object3D(), _c = new THREE.Color();
  for (const [typ, L] of Object.entries(nach)) {
    if (!L.length) continue; const m = new THREE.InstancedMesh(SPURFORM[typ], spurMat, L.length); m.receiveShadow = true; m.castShadow = typ !== 'erde';
    L.forEach((o, k) => {
      const alter = d.jz - o.jz, y = hoehe(o.x, o.z), sink = typ === 'schnitt' ? 1 - 0.12 * alter : 1; // Schnittgut sackt zusammen
      _o.position.set(o.x, y + (typ === 'stamm' ? (o.dick || 0.2) * 0.8 : 0), o.z); _o.rotation.set(0, o.rot || 0, 0);
      if (typ === 'stamm') _o.scale.set(o.len || 3, o.dick || 0.2, o.dick || 0.2); else _o.scale.set((o.gr || 1), (o.gr || 1) * Math.max(0.3, sink), (o.gr || 1));
      _o.updateMatrix(); m.setMatrixAt(k, _o.matrix);
      _c.set(typ === 'stamm' ? (RINDE[o.art] || '#6a5a4a') : '#ffffff'); if (typ === 'schnitt' && alter > 1) _c.multiplyScalar(0.85); m.setColorAt(k, _c);
    });
    m.computeBoundingSphere(); spurGruppe.add(m);
  }
}

// ---------- Totholz am Boden, Zelle für Zelle aus dem Kern ----------
// Der Kern legt in einem Wald liegende Stämme in einzelne Zellen (je mehr Totholz, desto mehr), in einer Benjeshecke liegt Reisig.
// Hier liegen sie genau dort, fest über die Jahreszeiten, bis jemand einen Stamm zu Brennholz sägt oder der Vorrat zerfällt.
const totGruppe = new THREE.Group(); scene.add(totGruppe);
const MORSCH = new THREE.Color('#4a4034'), MOOS = new THREE.Color('#58683a');
let totholz = [];
function bauTotholz() {
  for (const m of [...totGruppe.children]) { totGruppe.remove(m); m.dispose && m.dispose(); }
  totholz = []; if (!w || !S.bewuchs) return;
  const { hash: hw } = werkzeug, L = [];
  w.tiles.forEach((t, i) => {
    if (t.t !== 'wald' && !(t.t === 'hecke' && t.benjes)) return;
    let B; try { B = S.bewuchs(w, i); } catch (e) { return; } if (!B) return;
    const tx = (i % W) * T, tz = Math.floor(i / W) * T, cs = T / B.seite, sh = t.sh || {}, art = Object.keys(sh).filter(a => RINDE[a]).sort((a, b) => sh[b] - sh[a])[0];
    B.zellen.forEach((z, k) => {
      if (z.bo !== 'stamm' && z.bo !== 'totholz') return;
      const r = rng(hw(i * 61 + k, (w.seed || 1) % 100003, 4219)), cx = tx + (k % B.seite + 0.5) * cs, cz = tz + (Math.floor(k / B.seite) + 0.5) * cs;
      if (z.bo === 'stamm') {   // der Stamm liegt dort in der Zelle, wo am meisten Platz zwischen den stehenden Bäumen ist
        const x0 = cx - cs / 2, z0 = cz - cs / 2, stehen = [...(z.b || []), ...(z.s || [])].filter(b => (b.h || 0) > 1).map(b => [x0 + b.u * cs, z0 + b.v * cs]);
        let bx = cx, bz = cz, bp = -1; for (let n = 0; n < 5; n++) { const x = cx + (r() - 0.5) * cs * 0.5, zz = cz + (r() - 0.5) * cs * 0.5, p = stehen.length ? Math.min(...stehen.map(([sx, sz]) => Math.hypot(sx - x, sz - zz))) : 9; if (p > bp) { bp = p; bx = x; bz = zz; } }
        L.push({ typ: 'stamm', i, k, x: bx, z: bz, len: 2.4 + r() * 2.6, dick: 0.1 + r() * 0.14, rot: r() * 3.1416, art, alt: r() }); }
      else for (let j = 0; j < 5; j++) L.push({ typ: 'reisig', i, k, x: cx + (r() - 0.5) * cs * 0.6, z: cz + (r() - 0.5) * cs * 0.6, len: 1 + r() * 1.4, dick: 0.025 + r() * 0.03, rot: r() * 3.1416, hoch: j * 0.05, alt: r() });
    });
  });
  // wo du selbst einen Baum gefällt und liegen gelassen hast, liegt dieser Stamm schon: kein zweiter in derselben Fläche daneben
  for (const g of spurDaten().orte) if (g.typ === 'stamm') { let best = null, bd = 9; for (const o of L) { if (o.typ !== 'stamm' || o.weg || o.i !== tileAt(g.x, g.z)) continue; const d = Math.hypot(o.x - g.x, o.z - g.z); if (d < bd) { bd = d; best = o; } } if (best) best.weg = true; }
  totholz = L.filter(o => !o.weg); if (!totholz.length) return;
  const m = new THREE.InstancedMesh(SPURFORM.stamm, spurMat, totholz.length); m.receiveShadow = true; m.castShadow = true;
  const _o = new THREE.Object3D(), _c = new THREE.Color();
  totholz.forEach((o, n) => {
    const ex = Math.cos(o.rot) * o.len / 2, ez = -Math.sin(o.rot) * o.len / 2, h0 = hoehe(o.x - ex, o.z - ez), h1 = hoehe(o.x + ex, o.z + ez);   // dem Hang folgend
    o.y = (h0 + h1) / 2 + o.dick * 0.75 + (o.hoch || 0);
    _o.position.set(o.x, o.y, o.z); _o.rotation.set(0, o.rot, Math.atan2(h1 - h0, o.len)); _o.scale.set(o.len, o.dick, o.dick); _o.updateMatrix(); m.setMatrixAt(n, _o.matrix);
    _c.set(o.typ === 'stamm' && o.art ? RINDE[o.art] : '#6a5a48').lerp(MORSCH, 0.3 + 0.4 * o.alt); if (o.typ === 'stamm') _c.lerp(MOOS, 0.15 + 0.3 * o.alt); m.setColorAt(n, _c);   // ältere Stämme morscher und moosiger
  });
  m.computeBoundingSphere(); totGruppe.add(m);
}

// ---------- Tag und Nacht ----------
const SONNE = [{ auf: 6.3, unter: 20.1, hoch: 44 }, { auf: 5.2, unter: 21.6, hoch: 61 }, { auf: 7.4, unter: 18.4, hoch: 32 }, { auf: 8.3, unter: 16.4, hoch: 15 }];
let stunde = 8.5;
const HIMMEL = { tagO: C('#4a83c6'), tagH: C('#b7d2e4'), abendO: C('#3b4c7c'), abendH: C('#e9a166'), nachtO: C('#03060f'), nachtH: C('#0d1526'), winterH: C('#c4d0d8') };
const tmpA = new THREE.Color(), tmpB = new THREE.Color(), sonnenRichtung = new THREE.Vector3(), mondRichtung = new THREE.Vector3();
function sonnenStand(h, s) {
  const S0 = SONNE[s], tag = S0.unter - S0.auf;
  let el, az;
  if (h >= S0.auf && h <= S0.unter) { const p = (h - S0.auf) / tag; el = S0.hoch * Math.sin(Math.PI * p); az = Math.PI * p; }
  else { const n = ((h - S0.unter + 24) % 24) / (24 - tag); el = -(70 - S0.hoch * 0.6) * Math.sin(Math.PI * n) * 0.7; az = Math.PI + Math.PI * n; }
  const e = el * Math.PI / 180;
  sonnenRichtung.set(Math.cos(e) * Math.cos(az), Math.sin(e), Math.cos(e) * Math.sin(az));
  const me = Math.max(0.35, -e * 0.9 + 0.2); mondRichtung.set(-Math.cos(me) * Math.cos(az) * 0.8, Math.sin(me), -Math.cos(me) * Math.sin(az) * 0.8 - 0.3).normalize();
  return el;
}
// ---------- Wetter des Tages ----------
// Das Modell kennt das Wetter des Jahres (mehr oder weniger Regen, Dürre, Starkregen, Winterstürme).
// Daraus wird für jeden Tag der Jahreszeit ein eigenes Wetter gezogen: fest je Tag, damit es beim Zurückkommen gleich bleibt.
let tagNr = 0, heute = null, blitz = 0, wj = { regen: 0, nebel: 0, wind: 0.3, wolken: 0, schneefall: false, gewitter: false, wort: '' };
function wetterFuer(tag) {
  const W = w.wetter || {}, s = w.season, r = rng(((w.seed || 1) % 1e6) * 31 + w.year * 977 + s * 131 + tag * 17 + 5);
  const nass = clamp(W.regen || 1, 0.5, 1.5), art = W.art;
  const pR = [0.42, 0.32, 0.48, 0.4][s] * nass * (art === 'duerre' ? 0.2 : art === 'nass' ? 1.3 : 1);
  const t = { regen: null, nebel: 0, nebelBis: 0, wind: 0.2 + r() * 0.35, gewitter: false, trocken: art === 'duerre' || (s === 1 && nass < 0.85) };
  if (art === 'sturm' && s === 3 && r() < 0.6) t.wind = 0.8 + r() * 0.2;
  if (r() < pR) {
    const st = s === 1 ? (r() < 0.35 || art === 'starkregen' ? 0.7 + r() * 0.3 : 0.12 + r() * 0.5) : s >= 2 ? Math.pow(r(), 1.6) * 0.8 + 0.06 : 0.1 + r() * 0.6;
    const von = s === 1 && st > 0.65 ? 13 + r() * 5 : r() * 20, dauer = st > 0.65 ? 0.8 + r() * 1.5 : 1.5 + r() * 7;
    t.regen = { von, bis: von + dauer, st, schnee: s === 3 && r() < 0.65 };
    t.gewitter = s === 1 && st > 0.65; t.wind = Math.max(t.wind, 0.35 + st * 0.5);
  }
  if (r() < [0.22, 0.07, 0.5, 0.4][s] * (art === 'duerre' ? 0.4 : 1)) { t.nebel = 0.5 + r() * 0.5; t.nebelBis = 8.5 + r() * 3.5; }
  return t;
}
function wetterJetzt() {
  const t = heute, h = stunde; let regen = 0, wolken = 0, nebel = 0;
  if (t.regen) {
    const { von, bis, st } = t.regen, hh = (h < von && bis > 24) ? h + 24 : h;
    regen = st * smooth(von - 0.3, von + 0.3, hh) * (1 - smooth(bis - 0.4, bis + 0.2, hh));
    wolken = clamp(smooth(von - 2.5, von, hh) * (1 - smooth(bis, bis + 2, hh)) * (0.55 + st * 0.6));
  }
  if (t.nebel && h < 13) nebel = t.nebel * (1 - smooth(t.nebelBis - 1.2, t.nebelBis, h));
  const schneefall = !!(t.regen && t.regen.schnee && regen > 0.02);
  let wort = '';
  if (regen > 0.05) wort = schneefall ? (regen < 0.3 ? 'leichter Schneefall' : 'Schneefall') : t.gewitter && regen > 0.4 ? 'Gewitter' : regen < 0.25 ? 'Nieselregen' : regen < 0.6 ? 'Regen' : 'Starkregen';
  else if (nebel > 0.3) wort = 'Nebel'; else if (t.wind > 0.75) wort = 'Sturm'; else if (wolken > 0.5) wort = 'bewölkt'; else if (t.trocken && w.season === 1) wort = 'trocken';
  return { regen, nebel, wind: t.wind, wolken: Math.max(wolken, nebel * 0.5), schneefall, gewitter: t.gewitter && regen > 0.3, wort };
}
// Regen als Striche, Schnee als Flocken, beide wandern mit dem Blick
const REGEN_N = 1600, regenPos = new Float32Array(REGEN_N * 6);
for (let i = 0; i < REGEN_N; i++) { const x = (Math.random() - 0.5) * 44, y = Math.random() * 24 - 4, z = (Math.random() - 0.5) * 44; regenPos.set([x, y, z, x, y + 0.5, z], i * 6); }
const regenGeo = new THREE.BufferGeometry(); regenGeo.setAttribute('position', new THREE.BufferAttribute(regenPos, 3));
const regenLinien = new THREE.LineSegments(regenGeo, new THREE.LineBasicMaterial({ color: 0xbcc8d0, transparent: true, opacity: 0, depthWrite: false }));
regenLinien.frustumCulled = false; scene.add(regenLinien);
const FLOCKEN_N = 1800, flockenPos = new Float32Array(FLOCKEN_N * 3);
for (let i = 0; i < FLOCKEN_N; i++) flockenPos.set([(Math.random() - 0.5) * 40, Math.random() * 18 - 3, (Math.random() - 0.5) * 40], i * 3);
const flockenGeo = new THREE.BufferGeometry(); flockenGeo.setAttribute('position', new THREE.BufferAttribute(flockenPos, 3));
const flockenTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
const flocken = new THREE.Points(flockenGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.07, map: flockenTex, transparent: true, opacity: 0, depthWrite: false }));
flocken.frustumCulled = false; scene.add(flocken);
function niederschlag(dt) {
  const r = wj.regen, schnee = wj.schneefall;
  regenLinien.visible = r > 0.01 && !schnee; flocken.visible = r > 0.01 && schnee;
  if (regenLinien.visible) {
    const n = Math.floor(REGEN_N * clamp(r * 1.2)), v = (r < 0.25 ? 5 : 11) * dt, len = r < 0.25 ? 0.25 : 0.6, sx = wj.wind * 0.25;
    for (let i = 0; i < n; i++) { const o = i * 6; let y = regenPos[o + 1] - v; let x = regenPos[o] - sx * v; if (y < -4) { y += 24; x = (Math.random() - 0.5) * 44; } if (x < -22) x += 44; regenPos[o] = x; regenPos[o + 1] = y; regenPos[o + 3] = x + sx * len; regenPos[o + 4] = y + len; }
    regenGeo.attributes.position.needsUpdate = true; regenGeo.setDrawRange(0, n * 2);
    regenLinien.material.opacity = 0.18 + r * 0.32; regenLinien.position.copy(camera.position);
  }
  if (flocken.visible) {
    const n = Math.floor(FLOCKEN_N * clamp(r * 1.5)), t = performance.now() / 1000;
    for (let i = 0; i < n; i++) { const o = i * 3; let y = flockenPos[o + 1] - (0.7 + (i % 5) * 0.12) * dt; if (y < -3) y += 18; flockenPos[o + 1] = y; flockenPos[o] += Math.sin(t * 0.7 + i) * 0.25 * dt + wj.wind * 0.6 * dt; if (flockenPos[o] > 20) flockenPos[o] -= 40; }
    flockenGeo.attributes.position.needsUpdate = true; flockenGeo.setDrawRange(0, n); flocken.material.opacity = 0.85; flocken.position.copy(camera.position);
  }
}

function himmel() {
  const s = w ? w.season : 1, el = sonnenStand(stunde, s);
  const tagF = smooth(-7, 12, el), dammer = smooth(-11, -1, el) * (1 - smooth(4, 16, el));
  tmpA.copy(HIMMEL.nachtO).lerp(HIMMEL.tagO, tagF).lerp(HIMMEL.abendO, dammer * 0.55);
  tmpB.copy(HIMMEL.nachtH).lerp(s === 3 ? HIMMEL.winterH : HIMMEL.tagH, tagF).lerp(HIMMEL.abendH, dammer * 0.8);
  const wo = wj.wolken, nb = wj.nebel, hell = lerp(0.12, 1, tagF);
  tmpA.lerp(C('#7a858e').multiplyScalar(hell), wo * 0.8); tmpB.lerp(C('#a3abb1').multiplyScalar(hell), wo * 0.7);
  tmpB.lerp(C('#c8cdd0').multiplyScalar(hell), nb * 0.85); tmpA.lerp(tmpB, nb * 0.8);
  if (blitz > 0) { tmpA.lerp(C('#e8ecff'), blitz * 0.6); tmpB.lerp(C('#e8ecff'), blitz * 0.6); }
  skyU.top.value.copy(tmpA); skyU.hor.value.copy(tmpB); skyU.sunDir.value.copy(sonnenRichtung); skyU.moonDir.value.copy(mondRichtung);
  skyU.sunVis.value = smooth(-4, 2, el) * (1 - wo) * (1 - nb); skyU.moonVis.value = (1 - smooth(-6, 4, el)) * (1 - wo);
  skyU.sunCol.value.set(el < 8 ? '#ffb26a' : '#fff0d0');
  scene.fog.color.copy(tmpB);
  scene.fog.near = lerp(lerp(lerp(40, 90, tagF), 15, wj.regen * 0.6), 2, nb); scene.fog.far = lerp(lerp(lerp(320, 560, tagF), 200, wj.regen * 0.8), 55, nb);
  berge.material.color.copy(tmpB).lerp(tmpA, 0.25 * (1 - nb)).multiplyScalar(lerp(lerp(0.55, 0.78, tagF), 1, Math.max(nb, wo * 0.5)));
  const sonneI = 2.9 * smooth(-1, 10, el) * (1 - 0.78 * wo) * (1 - 0.6 * nb), mondI = 0.45 * (1 - smooth(-6, 1, el)) * (1 - 0.7 * wo);
  const nacht = sonneI < mondI;
  sun.intensity = Math.max(sonneI, mondI);
  sun.color.set(nacht ? '#9fb4e0' : el < 10 ? '#ffc28a' : '#fff3df');
  const dir = nacht ? mondRichtung : sonnenRichtung;
  sun.position.copy(camera.position).addScaledVector(dir, 220); sun.target.position.copy(camera.position); sun.target.updateMatrixWorld();
  hemi.intensity = lerp(0.42, 1.65, smooth(-10, 14, el)) * (s === 3 ? 1.75 : 1) * (1 - 0.2 * wo) + blitz * 5; hemi.color.copy(tmpA).lerp(C('#ffffff'), s === 3 ? 0.75 : 0.45); hemi.groundColor.set(s === 3 ? '#b8bcc0' : '#4a5a30').multiplyScalar(lerp(0.4, 1, tagF));
  stars.material.opacity = (1 - smooth(-13, -3, el)) * (1 - wo) * (1 - nb);
  fensterMat.emissiveIntensity = 1.2 * (1 - smooth(-3, 7, el));
  wasserMat.color.copy(C('#2c4a54')).lerp(tmpB, 0.35); teichMat.color.copy(C('#26403f')).lerp(tmpB, 0.3);
  return el;
}

// ---------- Gehen und Schauen ----------
const ich = { x: WM / 2, z: HM / 2, yaw: 0, pitch: -0.05, y: 0 };
const tasten = {}, stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, blick = { id: null, x: 0, y: 0 };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; tasten[e.code] = true; if (e.code === 'KeyL' && spielt) lauschen(); });
addEventListener('keyup', e => { tasten[e.code] = false; });
addEventListener('blur', () => { for (const k in tasten) tasten[k] = false; });
canvas.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.45 && stick.id === null) {
    stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = stick.y = 0;
    const el = $('stick'); el.style.left = (e.clientX - 62) + 'px'; el.style.top = (e.clientY - 62) + 'px'; el.style.display = 'block'; el.firstElementChild.style.transform = '';
    zuLauschen();
  } else if (blick.id === null) { blick.id = e.pointerId; blick.x = e.clientX; blick.y = e.clientY; }
  try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerId === stick.id) {
    let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const l = Math.hypot(dx, dy), R = 52; if (l > R) { dx *= R / l; dy *= R / l; }
    stick.x = dx / R; stick.y = dy / R; $('stick').firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
  } else if (e.pointerId === blick.id) {
    const k = (e.pointerType === 'touch' ? 0.0055 : 0.0042) * (fernglas ? 0.3 : 1);
    ich.yaw -= (e.clientX - blick.x) * k; ich.pitch = clamp(ich.pitch - (e.clientY - blick.y) * k, -1.3, 1.2); blick.x = e.clientX; blick.y = e.clientY;
  }
});
const los = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('stick').style.display = 'none'; } if (e.pointerId === blick.id) blick.id = null; };
canvas.addEventListener('pointerup', los); canvas.addEventListener('pointercancel', los);
canvas.addEventListener('contextmenu', e => e.preventDefault());

// ---------- Stämme, Sträucher und Häuser: man geht um sie herum ----------
const ICH_R = 0.3, DORNIG = new Set(['schlehe', 'weissdorn', 'hundsrose', 'brombeere', 'stachelbeere']);
let hindernis = new Map();   // 6-m-Feld → was hineinreicht
function hindernisseBauen() {
  hindernis = new Map();
  const rein = o => { for (let gz = Math.floor((o.z - o.R) / 6); gz <= Math.floor((o.z + o.R) / 6); gz++) for (let gx = Math.floor((o.x - o.R) / 6); gx <= Math.floor((o.x + o.R) / 6); gx++) {
    const k = gz * 1000 + gx; if (!hindernis.has(k)) hindernis.set(k, []); hindernis.get(k).push(o); } };
  for (const b of baeume) { const r = stammRadius(b.id, b.hoch) + 0.05; rein({ x: b.x, z: b.z, r, R: r + ICH_R }); }
  for (const s of straeucher) { if (s.hoch < 0.8) continue;   // durch Heidelbeeren und niedriges Gestrüpp geht man hindurch
    const b = s.hoch * s.breite, dorn = DORNIG.has(s.id), r = clamp((dorn ? 0.34 : 0.24) * b, 0.2, 1.1), weich = 0.85 * b;
    rein({ x: s.x, z: s.z, r, weich, zaeh: dorn ? 0.4 : 0.6, R: Math.max(r + ICH_R, weich) }); }
  for (const h of haeuser) { const hx = h.bw / 2, hz = (h.bd || h.bw) / 2; rein({ x: h.x, z: h.z, hx, hz, R: Math.hypot(hx, hz) + ICH_R }); }
}
const hindernisseBei = (x, z) => hindernis.get(Math.floor(z / 6) * 1000 + Math.floor(x / 6)) || [];
function gestruepp(x, z) {   // im Rand eines Strauchs kommt man nur langsam voran, zwischen Dornen noch langsamer
  let f = 1; for (const o of hindernisseBei(x, z)) if (o.weich) { const d = Math.hypot(x - o.x, z - o.z); if (d < o.weich) f = Math.min(f, lerp(o.zaeh, 1, d / o.weich)); }
  return f;
}
function wegStossen(vx, vz) {   // aus Stamm, Strauchkern oder Wand wieder heraus, entlang der Oberfläche gleitend
  for (let n = 0; n < 2; n++) for (const o of hindernisseBei(ich.x, ich.z)) {
    if (o.hx) { const px = clamp(ich.x, o.x - o.hx, o.x + o.hx), pz = clamp(ich.z, o.z - o.hz, o.z + o.hz), dx = ich.x - px, dz = ich.z - pz, d = Math.hypot(dx, dz);
      if (d >= ICH_R) continue;
      if (d > 1e-6) { ich.x = px + dx / d * ICH_R; ich.z = pz + dz / d * ICH_R; continue; }
      const ax = o.hx - Math.abs(ich.x - o.x), az = o.hz - Math.abs(ich.z - o.z);   // drinnen: zur nächsten Wand hinaus
      if (ax < az) ich.x = o.x + Math.sign(ich.x - o.x || 1) * (o.hx + ICH_R); else ich.z = o.z + Math.sign(ich.z - o.z || 1) * (o.hz + ICH_R);
      continue; }
    if (!o.r) continue;
    let dx = ich.x - o.x, dz = ich.z - o.z, d = Math.hypot(dx, dz); const m = o.r + ICH_R; if (d >= m) continue;
    if (d < 1e-6) { dx = -vx || 1; dz = -vz; d = Math.hypot(dx, dz) || 1; }
    ich.x = o.x + dx / d * m; ich.z = o.z + dz / d * m;
  }
}
let schrittWeg = 0, ruhe = 0, hockt = false;
// Worauf man gerade tritt: aus Fläche, Jahreszeit, Schnee, Nässe des Bodens und Regen des Tages
function untergrund(x, z) {
  const s = w.season, i = tileAt(x, z), t = i >= 0 ? w.tiles[i] : null, d = distBach(x, z);
  for (const p of ponds) if (Math.hypot(x - p.x, z - p.z) < Math.min(7.2, p.wr - 0.8)) return 'wasser';
  if (d < 2.3) return 'wasser';
  if (s === 3 && schneeAt(x, z) > 0.45) return 'schnee';
  if (!t) return 'laub';
  const nachRegen = heute.regen && stunde > heute.regen.bis && stunde < heute.regen.bis + 4;
  const nass = (t.water || 0) > 0.72 || t.t === 'feucht' || wj.regen > 0.15 || nachRegen || (s === 2 && stunde < 10);
  if (t.t === 'hof') return 'kies';
  if (t.t === 'wald' || (t.t === 'brache' && (t.wood || 0) > 0.5)) return 'laub';
  if (t.t === 'acker') return nass ? 'matsch' : (s === 1 && heute.trocken ? 'trocken' : 'erde');
  if (d < 6 && nass) return 'matsch';
  if (nass) return 'nass';
  if (heute.trocken && s === 1) return 'trocken';
  return s === 3 ? 'erde' : 'gras';
}
function gehen(dt) {
  let f = 0, r = 0;
  if (tasten.KeyW || tasten.ArrowUp) f += 1; if (tasten.KeyS || tasten.ArrowDown) f -= 1;
  if (tasten.KeyD) r += 1; if (tasten.KeyA) r -= 1;
  if (tasten.ArrowLeft) ich.yaw += dt * 1.8; if (tasten.ArrowRight) ich.yaw -= dt * 1.8;
  f -= stick.y; r += stick.x;
  const l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; }
  const v = (hockt ? 0.9 : tasten.ShiftLeft || tasten.ShiftRight ? 9 : 4.2) * (l > 0.05 ? 1 : 0) * (l > 0.05 ? gestruepp(ich.x, ich.z) : 1);
  const sy = Math.sin(ich.yaw), cy = Math.cos(ich.yaw);
  ich.x += (-sy * f + cy * r) * v * dt; ich.z += (-cy * f - sy * r) * v * dt;
  if (v) wegStossen(-sy * f + cy * r, -cy * f - sy * r);
  ich.x = clamp(ich.x, -8, WM + 8); ich.z = clamp(ich.z, -8, HM + 8);
  let boden = hoehe(ich.x, ich.z);
  for (const p of ponds) if (Math.hypot(ich.x - p.x, ich.z - p.z) < Math.min(8, p.wr)) boden = Math.max(boden, p.wy - 0.3); // im Teich watet man
  const ziel = boden + (hockt ? 0.42 : 1.68); ich.y = ich.y ? lerp(ich.y, ziel, clamp(dt * (hockt ? 4 : 10))) : ziel;
  ruhe = v ? 0 : ruhe + dt;
  if (v) { pfadMeter += v * dt * (l > 1 ? 1 : l); if (pfadMeter > 3 && S.schritt) { S.schritt(w, ich.x, ich.z, pfadMeter); pfadMeter = 0; }   // wo du gehst, entsteht mit der Zeit ein Pfad
    schrittWeg += v * dt * (l > 1 ? 1 : l); const lang = hockt ? 0.45 : v > 5 ? 2.6 : 1.55; if (schrittWeg > lang) { schrittWeg = 0; klang.schritt(untergrund(ich.x, ich.z), hockt ? 0.35 : v > 5 ? 1.2 : clamp(l, 0.5, 1)); tierwelt.schritt(ich.x, ich.z, ich.yaw); } } else schrittWeg = 0.9;
  camera.position.set(ich.x, ich.y + (v ? Math.sin(performance.now() / 160) * 0.025 : 0), ich.z);
  camera.rotation.set(ich.pitch, ich.yaw, 0);
  if (l > 0.05 && $('lausch').style.display === 'block' && !stick.id) zuLauschen();
}

// ---------- Anzeige ----------
let toastT = 0;
function toast(t, ms = 3500) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), ms); }
function hierI() { return tileAt(ich.x, ich.z); }
function ortName(i) {
  if (i < 0) return 'Am Hang über dem Tal';
  const t = w.tiles[i]; let n = S.tileName(t) || t.t; if (t.weide && !/weide/i.test(n)) n += ', Weide'; if (t.pond && !/teich/i.test(n)) n += ', mit Teich'; return n;
}
function hud() {
  const i = hierI(), hh = Math.floor(stunde), mm = Math.floor((stunde - hh) * 60);
  $('titel').textContent = mode === 'besuch' ? besuchName : 'Lauschendes Tal';
  $('ort').textContent = ortName(i);
  const kraft = typeof S.kraftMax === 'function' && mode !== 'besuch' ? ` · Kraft ${w.kraft ?? '?'}` : '';
  $('uhr').innerHTML = `${esc(S.SEASONS[w.season])}, Jahr ${w.year}<br>${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} Uhr${wj.wort ? ' · ' + esc(wj.wort) : ''}${esc(kraft)}`;
}
function zuLauschen() { $('lausch').style.display = 'none'; if (!tafelOffen()) $('knoepfe').style.display = ''; klang.fokus(false); }
function lauschen() {
  const i = hierI();
  if (i < 0) { toast('Hier oben am Hang ist nur der Wind. Geh hinunter ins Tal.'); return; }
  if (tafelOffen()) tafelZu();
  let r;
  try { r = S.listen(w, i); } catch (e) { toast('Lauschen ging hier nicht: ' + (e.message || e)); return; }
  if (!r || !r.ok) { toast((r && (r.msg || r.why)) || 'Gerade kannst du hier nicht lauschen.'); return; }
  if (mode !== 'besuch') sichern();
  const zeit = stunde < 5 || stunde > 21.5 ? 'in der Nacht' : stunde < 9 ? 'am Morgen' : stunde > 18 ? 'am Abend' : '';
  $('lausch').innerHTML = `<h3>${esc(ortName(i))}${zeit ? ' ' + zeit : ''}</h3><ul>` + r.lines.map(l => `<li class="${esc(l.kind || '')}${l.isNew ? ' new' : ''}">${l.name ? `<em>${esc(l.name)}${l.isNew ? ' · neu im Feldbuch' : ''}</em>` : ''}${esc(l.text)}</li>`).join('') + '</ul>' + (mode === 'besuch' ? '<p style="margin:0 0 10px;color:var(--dim);font-size:14px">Ein besuchtes Tal: Was du hier hörst, bleibt hier.</p>' : '') + '<button id="bWeg">Weitergehen</button>';
  $('lausch').style.display = 'block'; $('knoepfe').style.display = 'none'; klang.fokus(true);
  $('bWeg').onclick = zuLauschen; hud();
}
$('bLausch').onclick = lauschen;
$('bZeit').onclick = () => {
  if (mode === 'probe') {
    const b = $('bZeit'); b.disabled = true;
    try { S.stepSeason(w); sichern(); tagNr = 0; bauTal(); stunde = SONNE[w.season].auf + 1.5; toast(`${S.SEASONS[w.season]} im Jahr ${w.year}`); } catch (e) { toast('Weitergehen ging nicht: ' + (e.message || e)); }
    b.disabled = false; hud();
  } else { ortSichern(); try { const i = hierI(); if (i >= 0) localStorage.setItem('lauschendes-tal-2d-sel', JSON.stringify({ i, seed: w.seed, t: Date.now() })); } catch (e) {} location.href = 'index.html'; } // auf der Karte ist dann gewählt, wo du standest
};

// ---------- Hand anlegen ----------
// Dieselben Taten wie auf der Karte, aus dem Kern (S.ACTIONS, S.actionState, S.applyAction), aber nur dort, wo du stehst.
// Gehst du weiter, wechselt die Tafel mit dir zur nächsten Fläche. Was du getan hast, baut sich beim Schließen ins Tal.
const WERKZEUGE = ['Hände', 'Spaten', 'Bauen', 'Sense', 'Sichel', 'Astschere', 'Säge', 'Hühner', 'Herden', 'Jagen', 'Bagger'];
const MONAT = { maerz: 'März', mai: 'Mai', juni: 'Juni', juli: 'Juli', august: 'Aug.', september: 'Sept.', oktober: 'Okt.' };
const TIERTAT = ['weide', 'weide_fern', 'auslauf', 'pferch', 'pferch_umsetzen', 'pferch_abbauen', 'teich', 'vernaessen', 'biberrohr', 'zaun', 'zaun_weg'];
let tafelI = -1, tafelMsg = '', heckeWahl = null, umbau = false, tiereNeu = false;
const tafelOffen = () => $('tafel').style.display === 'block';
function tafelHTML() {
  const i = tafelI, t = w.tiles[i], km = typeof S.kraftMax === 'function' ? S.kraftMax(w) : null;
  let h = `<h3>${esc(ortName(i))}</h3><p class="sub">Kraft ${w.kraft ?? '?'}${km ? ` von ${km}` : ''} · Holz ${Math.floor(w.holz || 0)}</p>`;
  if (tafelMsg) h += `<p class="msg">${esc(tafelMsg)}</p>`;
  if (heckeWahl) { // welche Sträucher in die neue Hecke kommen
    const known = S.SHRUBS.filter(k => w.knownShrubs && w.knownShrubs[k] && S.PLANTS[k].form !== 'mistel'), st = S.actionState(w, i, S.ACTIONS.find(a => a.id === 'hecke'));
    h += '<p>Welche Sträucher setzt du? Eine Mischung blüht länger, trägt Verschiedenes und hält mit Dornen Rehe ab.</p>';
    h += known.length ? `<div>${known.map(k => `<button class="chip" data-hp="${k}" aria-pressed="${heckeWahl.includes(k)}">${esc(S.PLANTS[k].name)}</button>`).join('')}</div>` : '<p class="sub">Du kennst noch keine Sträucher. In der Nahansicht auf der Karte nimmst du Stecklinge im Wäldchen und am Hofrand.</p>';
    h += heckeWahl.map(k => `<p class="sub"><b>${esc(S.PLANTS[k].name)}:</b> ${esc(S.PLANTS[k].info || '')}</p>`).join('');
    h += `<button class="tat" data-hecke="los" ${heckeWahl.length && st.ok ? '' : 'disabled'}><b>Hecke anlegen</b><small>${st.ok ? '2 Kraft' : esc(st.why)}</small></button><button class="chip" data-hecke="zurueck">Zurück</button>`;
    return h;
  }
  if (t.garten) { const G = t.garten, pf = G.pflege || 'mulchen';
    const gruppe = (g, l) => `<p class="ml">${l}</p><div>${Object.keys(S.GARTEN).filter(k => (S.GARTEN[k].gruppe || 'garten') === g).map(k => `<button class="chip" data-beet="${k}" aria-pressed="${G.beete.includes(k)}">${esc(S.GARTEN[k].name)}</button>`).join('')}</div>`;
    h += `<p class="ml">Was hier wächst: ${G.beete.length} von 5 Beeten</p>` + gruppe('garten', 'Gemüse, Kräuter, Begleiter') + gruppe('korn', 'Körner und Saaten') + gruppe('gemenge', 'Zusammen gesät');
    const einj = G.beete.some(k => !S.GARTEN[k].dauer);
    if (einj && G.gepflanzt !== w.year) h += `<p class="sub">${w.season === 0 ? 'Dieses Jahr noch nicht gesät. Einjährige Beete brauchen jedes Frühjahr „Säen und pflanzen“.' : 'Dieses Jahr wurde nicht gesät, die einjährigen Beete bleiben leer.'}</p>`;
    const reif = S.kornReif ? S.kornReif(w, t) : [];
    if (reif.length) h += `<p class="sub">Reif und noch nicht geerntet: ${esc(reif.map(k => S.GARTEN[k].name).join(', '))}.</p>`;
    h += `<p class="ml">Boden</p><div>${Object.entries(S.PFLEGE).map(([k, l]) => `<button class="chip" data-pflege="${k}" aria-pressed="${pf === k}">${esc(l)}</button>`).join('')}<button class="chip" data-eigen="1" aria-pressed="${!!G.eigen}">Eigenes Saatgut</button></div>`;
    if (S.setAnordnung) h += `<p class="ml">Anordnung</p><div>${[['reihen', 'In Reihen'], ['gemenge', 'Durchmischt']].map(([k, l]) => `<button class="chip" data-anordnung="${k}" aria-pressed="${(G.anordnung || 'reihen') === k}">${l}</button>`).join('')}</div>`;
  }
  if (t.t === 'wiese' && !t.weide && S.monateOf) { const mon = S.monateOf(t);
    h += `<p class="ml">Gemäht wird im</p><div>${S.MONATE.map(v => `<button class="chip" data-mahd="${v}" aria-pressed="${mon.includes(v)}">${MONAT[v] || v}</button>`).join('')}</div>`;
    if (S.setHeu) { const hv = t.heu || 'wie', HW = { wie: 'wie überall', abgeben: 'abgeben', kompost: 'Kompost', verfuettern: 'verfüttern', liegen: 'liegen lassen' };
      h += `<p class="ml">Heu</p><div>${Object.entries(HW).map(([k, l]) => `<button class="chip" data-heuw="${k}" aria-pressed="${hv === k}">${l}</button>`).join('')}</div>`; } }
  const nach = {}, knopf = (a, st, ti) => {
    const kost = S.kostenOf(w, a), mat = a.holz ? ` · ${a.holz} Holz${(w.holz || 0) < a.holz ? ' (Rest zukaufen)' : ''}` : '';
    const klein = st.ok ? (a.lassen && kost === 0 ? `ohne Kraft · noch ${S.lassenFrei(w)}` : `${kost} Kraft${mat}`) : st.why;
    const g = nach[a.tool] = nach[a.tool] || { geht: [], nicht: [] };
    g[st.ok ? 'geht' : 'nicht'].push(`<button class="tat" data-act="${a.id}"${ti !== i ? ` data-ort="${ti}"` : ''} ${st.ok ? '' : 'disabled'}><b>${esc(a.label)}</b><span>${esc(a.desc || '')}${a.wood ? (w.takeWood ? ' Das Holz nimmst du mit.' : ' Das Holz bleibt als Totholz liegen.') : ''}</span><small>${esc(klein)}</small></button>`);
  };
  const zeigen = st => !st.hide && !(st.locked && st.why === 'Noch fern.') && st.why !== 'Hier nicht möglich.'; // was hier gar nicht in Frage kommt, bleibt weg
  for (const a of S.ACTIONS) { if (!a.on.includes(t.t)) continue; const st = S.actionState(w, i, a); if (zeigen(st)) knopf(a, st, i); }
  // Auf der Weide stehst du bei deinen Tieren: was der Kern am Hof für sie anbietet, geht auch hier
  const hofI = w.tiles.findIndex(x => x.t === 'hof');
  if (t.weide && hofI >= 0 && w.herden) {
    const da = Object.keys(w.herden).filter(k => { const x = w.herden[k]; return x.n + x.jung > 0 && !x.frei; });
    for (const a of S.ACTIONS) { if (a.tool !== 'Herden' || !a.on.includes('hof') || !da.some(k => a.id.endsWith('_' + k))) continue; const st = S.actionState(w, hofI, a); if (zeigen(st)) knopf(a, st, hofI); }
  }
  const reihe = [...WERKZEUGE, ...Object.keys(nach).filter(k => !WERKZEUGE.includes(k))].filter(k => nach[k]);
  h += reihe.map(k => { const g = nach[k]; return `<p class="ml">${esc(k)}</p>${g.geht.join('')}${g.nicht.length ? (g.geht.length ? `<details><summary>Gerade nicht · ${g.nicht.length}</summary>${g.nicht.join('')}</details>` : g.nicht.join('')) : ''}`; }).join('') || '<p class="sub">Hier gibt es gerade nichts zu tun.</p>';
  return h;
}
function tafelZeigen() { const el = $('tafel'), oben = el.scrollTop; el.innerHTML = tafelHTML() + '<button class="haupt" id="tafelZu">Weiter</button>'; el.scrollTop = tafelMsg ? 0 : oben; }
function tafelAuf() {
  const i = hierI(); if (i < 0) { toast('Hier oben am Hang gehört nichts zum Tal. Geh hinunter.'); return; }
  if (mode === 'besuch') return;
  zuLauschen(); tafelI = i; tafelMsg = ''; heckeWahl = null;
  $('knoepfe').style.display = 'none'; $('tafel').style.display = 'block'; tafelZeigen();
}
function tafelZu() {
  $('tafel').style.display = 'none'; $('knoepfe').style.display = ''; heckeWahl = null;
  if (!umbau) return;
  const tiere = tiereNeu; umbau = false; tiereNeu = false; toast('Das Tal nimmt auf, was du getan hast …', 1800);
  setTimeout(() => { try { bauTal({ tiere }); ausDemWasser(); } catch (e) { toast('Neu aufbauen ging nicht: ' + (e.message || e)); console.error(e); } }, 60);
}
// wer mitten in einem frisch gegrabenen Teich steht, steht danach am Ufer
function ausDemWasser() { for (const p of ponds) { const dx = ich.x - p.x, dz = ich.z - p.z, d = Math.hypot(dx, dz); if (d < 8.6) { const f = 8.8 / Math.max(d, 0.01); ich.x = p.x + (d < 0.01 ? 8.8 : dx * f); ich.z = p.z + (d < 0.01 ? 0 : dz * f); } } }
$('tafel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset, i = tafelI; let r = null;
  if (b.id === 'tafelZu') return tafelZu();
  if (d.hp) { heckeWahl = heckeWahl.includes(d.hp) ? heckeWahl.filter(x => x !== d.hp) : [...heckeWahl, d.hp]; return tafelZeigen(); }
  if (d.hecke === 'zurueck') { heckeWahl = null; return tafelZeigen(); }
  if (d.act === 'hecke') { heckeWahl = []; tafelMsg = ''; return tafelZeigen(); }
  try {
    if (d.hecke === 'los') { r = S.plantHedge(w, i, heckeWahl); if (r.ok) heckeWahl = null; }
    else if (d.beet) r = S.setBeet(w, i, d.beet);
    else if (d.pflege) r = S.setPflege(w, i, d.pflege);
    else if (d.anordnung) { r = S.setAnordnung(w, i, d.anordnung); if (r.ok) beetNeu(i); }
    else if (d.eigen) r = S.setEigenSaat(w, i);
    else if (d.mahd) r = S.setMahd(w, i, 'monat', d.mahd);
    else if (d.heuw) r = S.setHeu(w, i, d.heuw);
    else if (d.act) { r = S.applyAction(w, d.ort ? +d.ort : i, d.act); const a = S.ACTIONS.find(x => x.id === d.act); if (r.ok && a && (['Herden', 'Hühner', 'Bagger'].includes(a.tool) || TIERTAT.includes(a.id))) tiereNeu = true; }
  } catch (e) { r = { ok: false, why: 'Das ging nicht: ' + (e.message || e) }; console.error(e); }
  if (!r) return;
  if (r.ok === false) tafelMsg = r.why || 'Das geht hier gerade nicht.';
  else { tafelMsg = r.msg || 'Erledigt.'; umbau = true; if (mode !== 'besuch') sichern(); }
  hud(); tafelZeigen();
});
$('bTun').onclick = () => tafelOffen() ? tafelZu() : tafelAuf();
addEventListener('keydown', e => { if (e.code === 'KeyE' && spielt && mode !== 'besuch' && e.target.tagName !== 'INPUT') $('bTun').click(); });

// ---------- Beobachten ----------
// Wer etwas eine Weile im Blick hält, sieht es genau: es kommt in die Liste „Gesehen“.
// Arten aus dem Feldbuch tragen ihren Namen. Unbekannte zeigen erst, wie sie aussehen; nach dreimal genauem Hinsehen auch den Namen.
const HAUSNAME = { kuh: 'Kuh', hausschwein: 'Schwein', schaf: 'Schaf', ziege: 'Ziege', pferd: 'Pferd', gans: 'Gans', huhn: 'Huhn', heuschrecke: 'Heuschrecke' };
let blickRef = null, blickT = 0, sichtT = 0, speicherT = 0, schauen = false;
const _f3 = new THREE.Vector3();
// Pflanzen stehen im Feldbuch unter eigenem Schlüssel (pfl:…), damit sie sich nicht mit Arten des Kerns kreuzen
const PFL = 'pfl:', GNAME = { karotte: 'moehre' }, PGRUPPE = { kraut: 'Kräuter und Gräser', garten: 'Im Garten', strauch: 'Sträucher', baum: 'Bäume', pilz: 'Pilze zum Bestimmen' };
// Die Liste liegt unter w.zuFuss.gesehen. (w.gesehen gehört dem Kern: wann zuletzt nach den Herden gesehen wurde.)
function buch() {
  w.zuFuss = w.zuFuss || {};
  if (w.gesehen && typeof w.gesehen === 'object') { w.zuFuss.gesehen = Object.assign(w.zuFuss.gesehen || {}, w.gesehen); delete w.gesehen; } // frühere Fassung aufräumen
  return w.zuFuss.gesehen || (w.zuFuss.gesehen = {});
}
function pflanzenName(pid) {
  if (pid.startsWith('g_')) { const g = S.GARTEN[GNAME[pid.slice(2)] || pid.slice(2)]; return g ? g.name : pid === 'g_mangold' ? 'Mangold' : null; }
  return S.PLANTS[pid] ? S.PLANTS[pid].name : null;
}
function nameVon(id) {
  if (HAUSNAME[id]) return HAUSNAME[id];
  if (id.startsWith('pz:')) { const a = id.slice(3); return w.pilze && w.pilze[a] && S.PILZE[a] ? S.PILZE[a].name : null; } // Pilze kennst du erst, wenn du sie bestimmt hast
  if (id.startsWith(PFL)) { const pid = id.slice(PFL.length), g = buch()[id]; return pid.startsWith('g_') || (g && g.n >= 3) || (w.seenPlants && w.seenPlants[pid]) ? pflanzenName(pid) : null; } // was du selbst gesät oder in der Nahansicht gesehen hast, kennst du
  const sp = S.SP[id], g = buch()[id];
  if (sp && ((w.book && w.book[id]) || (g && g.n >= 3 && !g.spur))) return sp.name;
  return null;
}
// Pflanzen um dich: alle paar Schritte neu gesammelt, als senkrechte Strecke mit Breite
let pflMitte = null, pflT = 0, pflListe = [];
const pflSchon = new Set(); // in diesem Besuch schon genau angesehene Pflanzen
function pflanzenUm(dt) {
  pflT -= dt;
  if (pflMitte && pflT > 0 && Math.hypot(ich.x - pflMitte.x, ich.z - pflMitte.z) < 0.7 && pflMitte.glas === fernglas) return pflListe;
  pflMitte = { x: ich.x, z: ich.z, glas: fernglas }; pflT = 1.5; pflListe = [];
  const s = w.season, rk = fernglas ? 12 : 8, rs = fernglas ? 50 : 16, rb = fernglas ? 80 : 26;
  for (const p of kraeuter.pflanzen(ich.x, ich.z, rk)) {
    const garten = p.id.startsWith('g_');
    pflListe.push({ key: `k${p.x.toFixed(2)},${p.z.toFixed(2)}`, id: PFL + p.id, art: garten ? 'garten' : 'kraut', x: p.x, z: p.z, y0: p.y + p.h * 0.3, y1: p.y + p.h, r: clamp(p.h * 0.18, 0.03, 0.1), max: rk, au: garten ? '' : krautAussehen(p.id, p.st) });
  }
  for (const p of pilzwelt.liste()) { const d = Math.hypot(p.x - ich.x, p.z - ich.z); if (d > rk) continue; const P = S.PILZE[p.art];
    pflListe.push({ key: `p${p.i}:${p.k}:${posKey(p.x, p.z)}`, id: 'pz:' + p.art, art: 'pilz', pilz: p.art, i: p.i, k: p.k, x: p.x, z: p.z, y0: p.y, y1: p.y + p.h * p.gr, r: 0.15, max: rk, au: pilzAussehen(p.art, P) }); }
  for (const b of jungBaeume) { const d = Math.hypot(b.x - ich.x, b.z - ich.z); if (d > rs + 3) continue;
    pflListe.push({ key: `j${b.x.toFixed(2)},${b.z.toFixed(2)}`, id: PFL + b.id, art: 'strauch', kern: b.kern, x: b.x, z: b.z, y0: b.y + b.hoch * 0.15, y1: b.y + b.hoch, r: Math.max(0.2, b.hoch * 0.3), max: rs, au: baumAussehen(b.id, s) }); }
  for (const b of straeucher) { const d = Math.hypot(b.x - ich.x, b.z - ich.z); if (d > rs + 3) continue;
    pflListe.push({ key: `s${b.x.toFixed(2)},${b.z.toFixed(2)}`, id: PFL + b.id, art: 'strauch', kern: b.kern, x: b.x, z: b.z, y0: b.y + b.hoch * 0.15, y1: b.y + b.hoch, r: Math.max(0.2, b.hoch * (b.breite || 1) * 0.45), max: rs, au: strauchAussehen(b.id, s, S.PLANTS[b.id]) }); }
  for (const b of baeume) { const d = Math.hypot(b.x - ich.x, b.z - ich.z); if (d > rb + 6) continue;
    pflListe.push({ key: `b${b.x.toFixed(2)},${b.z.toFixed(2)}`, id: PFL + b.id, art: 'baum', kern: b.kern, x: b.x, z: b.z, y0: b.y, y1: b.y + b.hoch, r: b.hoch * 0.2, stamm: b.y + b.hoch * 0.35, rs: Math.max(0.3, b.hoch * 0.025), max: rb, au: baumAussehen(b.id, s) }); }
  return pflListe;
}
// welche Pflanze liegt im Blick: die nächste, deren Umriss der Blick trifft
function pflanzeImBlick(dt) {
  const O = camera.position, F = _f3, fh = F.x * F.x + F.z * F.z; let best = null, bd = 1e9;
  for (const c of pflanzenUm(dt)) {
    const dx = c.x - O.x, dz = c.z - O.z, dh = Math.hypot(dx, dz); if (dh > c.max) continue;
    const t = fh > 1e-6 ? (dx * F.x + dz * F.z) / fh : 0; if (t <= 0 && dh > 0.6) continue;
    const y = clamp(O.y + F.y * Math.max(t, 0), c.y0, c.y1), dy = y - O.y, d = Math.hypot(dh, dy); if (d < 0.2) continue;
    const cos = (dx * F.x + dy * F.y + dz * F.z) / d; if (cos < 0.8) continue;
    const r = c.stamm && y < c.stamm ? c.rs : c.r, tol = Math.max(Math.atan(r / d), fernglas ? 0.006 : 0.02);
    const ang = Math.acos(Math.min(1, cos)), vorn = d - r * 0.8; // gemessen bis zur Außenseite: der Strauch vor dem Kraut gewinnt
    const wert = c.art === 'pilz' && ang < tol * 0.9 ? vorn - 0.5 : vorn;   // ein Pilz, auf den du genau zielst, gewinnt vor dem Baum, an dem er wächst
    if (ang < tol && wert < bd) { bd = wert; best = c; best.dist = vorn; best.q = ang / tol; }
  }
  return best;
}
function sichtZeigen(html, ms) { const el = $('sicht'); el.innerHTML = html; el.classList.add('on'); clearTimeout(sichtT); sichtT = setTimeout(() => el.classList.remove('on'), ms); }
function textVon(c) { const nm = nameVon(c.id), g = buch()[c.id]; if (nm) return nm; const au = c.au || (g && g.au) || tierwelt.AUSSEHEN[c.id] || 'etwas, das du noch nicht kennst'; return au.charAt(0).toUpperCase() + au.slice(1); }
function anzeige(c) { if (!c.spur) return textVon(c); const nm = nameVon(c.id); return (tierwelt.SPURNAME[c.id] || 'eine Spur') + (nm ? ` · ${nm}` : ''); }
// ---------- Hinschauen: Handgriffe an dem, was du ansiehst ----------
// Was der Kern in der Nahansicht anbietet (S.zoomCells, S.cellOptions, S.cellAction), aber an der Pflanze, die du ansiehst.
// Der Kern denkt in Zellen einer Fläche: Zu dem Strauch vor dir sucht das 3D eine Zelle mit derselben Art.
// Eine Kraft gibt fünf Handgriffe an einer Fläche für die Jahreszeit (so ist es im Kern).
const REICH = { kraut: 2.3, garten: 2.3, strauch: 3.0, baum: 3.2, pilz: 2.3 };
const FEST = new Set(['bodenmoos', 'baummoos', 'bartflechte', 'gelbflechte']);   // Moos und Flechten: still an ihrem Platz
const PFL_TATEN = ['ernten', 'samen', 'triebe', 'schneiden', 'ausreissen', 'saemling', 'roden', 'faellen', 'habitatbaum', 'pilz_bestimmen', 'pilz_sammeln'];
const BODEN_TATEN = ['saeen', 'setzen', 'saemling', 'stamm_holen'];
let griff = null, bodenT = 0, bodenKey = '';
const zoomGesehen = new Set();
const posKey = (x, z) => `${x.toFixed(2)},${z.toFixed(2)}`;
// was du an einzelnen Pflanzen getan hast, merkt sich das 3D für diese Jahreszeit (gefällte Bäume länger)
const SPUR_ALTER = { erde: 2, schnitt: 6, stamm: 16, gesetzt: 8, stumpf: 40 }; // wie viele Jahreszeiten eine Spur sichtbar bleibt
function spurDaten() {
  w.zuFuss = w.zuFuss || {}; const jz = w.year * 4 + w.season, d = w.zuFuss.spur || (w.zuFuss.spur = { jz, m: {}, gefaellt: {} });
  d.orte = d.orte || []; d.schnitt = d.schnitt || {};
  if (d.jz !== jz) { d.jz = jz; d.m = {}; for (const k in d.gefaellt) if (jz - d.gefaellt[k] > 8) delete d.gefaellt[k]; for (const k in d.schnitt) if (jz - d.schnitt[k] > 4) delete d.schnitt[k]; d.orte = d.orte.filter(o => jz - o.jz < (SPUR_ALTER[o.typ] || 4)); }
  return d;
}
// Zurückgeschnitten: kleiner, und über ein Jahr wächst es wieder heran (Bäume weniger stark als Sträucher)
function schnittFaktor(x, z, baum) { if (!w) return 1; const d = spurDaten(), j = d.schnitt[posKey(x, z)]; if (j === undefined) return 1; const f = 0.66 + 0.34 * clamp((d.jz - j) / 4, 0, 1); return baum ? 1 - (1 - f) * 0.45 : f; }
// Bäume schneidet man an den Ästen: frisch geschnitten (1), halb nachgewachsen (2), sonst nichts (0)
function schnittStufe(x, z) { if (!w) return 0; const d = spurDaten(), j = d.schnitt[posKey(x, z)]; if (j === undefined) return 0; const a = d.jz - j; return a < 2 ? 1 : a < 4 ? 2 : 0; }
function ortSetzen(typ, x, z, extra) { const d = spurDaten(); d.orte.push({ typ, x: +x.toFixed(2), z: +z.toFixed(2), jz: d.jz, ...(extra || {}) }); }
function spurAt(x, z) { if (!w) return null; const d = spurDaten(), k = posKey(x, z); return d.gefaellt[k] !== undefined ? 'gefaellt' : d.m[k] || null; }
function spurSetzen(x, z, was) { const d = spurDaten(), k = posKey(x, z); if (was === 'gefaellt') d.gefaellt[k] = d.jz; else d.m[k] = was; }
// der Boden vor deinen Füßen, wenn du hinunterschaust
const _bp = new THREE.Vector3();
function bodenImBlick() {
  if (_f3.y > -0.25) return null; const O = camera.position;
  for (let s = 0.3; s < 3.2; s += 0.08) { _bp.copy(_f3).multiplyScalar(s).add(O); if (_bp.y <= hoehe(_bp.x, _bp.z) + 0.02) { if (Math.hypot(_bp.x - ich.x, _bp.z - ich.z) > 2.6) return null; if (tileAt(_bp.x, _bp.z) < 0) return null; const bb = beetAt(_bp.x, _bp.z); return { boden: true, x: _bp.x, z: _bp.z, key: bb ? `beet${bb.g.i}:${bb.b.n}` : 'b' + Math.round(_bp.x * 2) + ',' + Math.round(_bp.z * 2) }; } }
  return null;
}
// ---------- Die Fläche, auf der du gerade arbeitest: ein heller Rand am Boden ----------
const werkMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
let werkRand = null, werkRandI = -1;
function werkRandZeigen() {
  const W0 = w && w.work, an = W0 && W0.key === w.year * 4 + w.season && W0.left > 0 ? W0.i : -1;
  if (an === werkRandI) return; werkRandI = an;
  if (werkRand) { scene.remove(werkRand); werkRand.geometry.dispose(); werkRand = null; }
  if (an < 0) return;
  const x0 = (an % W) * T, z0 = Math.floor(an / W) * T, ecken = [[x0, z0], [x0 + T, z0], [x0 + T, z0 + T], [x0, z0 + T], [x0, z0]], pos = [], idx = [], hb = 0.1;
  for (let e = 0; e < 4; e++) { const [ax, az] = ecken[e], [bx, bz] = ecken[e + 1], n = Math.ceil(T / 1.5), lx = (bx - ax) / T, lz = (bz - az) / T, nx = -lz * hb, nz = lx * hb;   // ein schmales Band, dem Gelände folgend
    for (let k = 0; k <= n; k++) { const px = ax + (bx - ax) * k / n, pz = az + (bz - az) * k / n, b0 = pos.length / 3;
      for (const sd of [-1, 1]) { const qx = px + nx * sd, qz = pz + nz * sd; pos.push(qx, hoehe(qx, qz) + 0.06, qz); }
      if (k < n) idx.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  werkRand = new THREE.Mesh(geo, werkMat); werkRand.renderOrder = 3; scene.add(werkRand);
}
function griffWerk(i) { const W0 = w.work, jz = w.year * 4 + w.season; return W0 && W0.i === i && W0.key === jz ? W0.left : -1; }
// Die Nahansicht des Kerns zeigt eine Fläche in wenigen Zellen, als Stichprobe. Seltene Arten fehlen dort oft,
// obwohl sie im Tal stehen. Schaust du eine solche Pflanze an, legt das 3D sie in eine freie Zelle (Gebüsch, Boden, Gras
// oder eine doppelte Art derselben Sorte), so wie die Nahansicht sie zeigen könnte. Erst wenn du handelst, bleibt sie dort.
const SPENDER = { strauch: ['gebuesch', 'boden', 'gras', 'laub', 'nadeln'], kraut: ['gras', 'boden', 'laub', 'nadeln'], baum: [] };
function spender(cells, pid, art, reihe) {
  const frei = c => !c.pilz && !c.sown && !c.h && !c.cut && !c.hb && !c.alt && !c.seedT;
  for (const typ of SPENDER[art] || []) { const k = reihe.find(k => cells[k].c === typ && frei(cells[k])); if (k !== undefined) return k; }
  const P = S.PLANTS[pid], n = {}; cells.forEach(c => n[c.c] = (n[c.c] || 0) + 1);
  const k = reihe.find(k => { const c = cells[k]; return frei(c) && n[c.c] > 1 && S.PLANTS[c.c] && P && S.PLANTS[c.c].kind === P.kind && (S.PLANTS[c.c].form === 'baum') === (P.form === 'baum'); });
  return k === undefined ? -1 : k;
}
// Die Zellen liegen als Raster über der Fläche. Eine Pflanze gehört zur nächsten Zelle mit ihrer Art,
// so trifft eine Ameisenstraße des Kerns nur die Pflanzen, die wirklich an ihr stehen.
function zellenNachLage(i, cells, x, z) {
  const seite = Math.round(Math.sqrt(cells.length)) || 4, cs = T / seite, tx = (i % W) * T, tz = Math.floor(i / W) * T;
  return cells.map((c, k) => [k, Math.hypot(tx + (k % seite + 0.5) * cs - x, tz + (Math.floor(k / seite) + 0.5) * cs - z)]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
}
function griffOptionen(g) {
  const i = g.i, out = new Map(); let cells; try { cells = S.zoomCells(w, i); } catch (e) { console.error(e); return []; }
  const t = w.tiles[i], reihe = zellenNachLage(i, cells, g.x, g.z);
  const BW = S.bewuchs ? S.bewuchs(w, i) : null;
  if (BW && !g.pilz && !g.boden && g.pid) { // der Kern weiß, was in welcher Zelle steht: dort handelst du an genau dieser Pflanze
    const k = g.kern && g.kern.i === i ? g.kern.k : reihe.find(k => (S.zellArten(w, i, k) || []).includes(g.pid) || cells[k].c === g.pid || cells[k].u === g.pid);
    if (k === undefined) return [];
    let ops = []; try { ops = S.cellOptions(w, i, k, g.pid); } catch (e) { console.error(e); }
    const c = cells[k];
    for (const o of ops) { const unten = o.id.endsWith('_u'), basis = unten ? o.id.slice(0, -2) : o.id;
      if (!PFL_TATEN.includes(basis) || basis.startsWith('pilz_')) continue;
      if (!o.art && (unten ? c.u !== g.pid : c.c !== g.pid)) continue; // nur was zu dieser Art gehört
      if (!out.has(basis)) out.set(basis, { id: o.id, basis, k, label: unten ? o.label.replace(/^Darunter, [^:]*: /, '') : o.label, needs: o.needs, opt: { art: g.pid, ...(g.kern && g.kern.j != null ? { j: g.kern.j } : {}) } }); }
    return [...out.values()];
  }
  if (!g.boden && !g.pilz && g.pid && !g.pid.startsWith('g_') && t.cells === cells && !cells.some(c => c.c === g.pid || c.u === g.pid) && ((t.sh || {})[g.pid] || (t.pl || {})[g.pid])) {
    const d = spender(cells, g.pid, g.art, reihe);
    if (d >= 0) { const alt = cells[d], neu = alt.u && g.art === 'baum' ? { c: g.pid, u: alt.u } : { c: g.pid }; cells[d] = neu; // nur zum Nachsehen
      try { for (const o of S.cellOptions(w, i, d)) { const unten = o.id.endsWith('_u'); if (unten || !PFL_TATEN.includes(o.id)) continue; out.set(o.id, { id: o.id, basis: o.id, k: d, label: o.label, needs: o.needs, spende: neu }); } }
      catch (e) {} finally { cells[d] = alt; }
      return [...out.values()];
    }
  }
  for (const k of reihe) { const c = cells[k]; // die nächste Zelle zuerst
    if (g.pilz && k !== g.k) continue; // ein Pilz gehört zu genau einer Zelle
    let ops = []; try { ops = S.cellOptions(w, i, k); } catch (e) {}
    for (const o of ops) {
      const unten = o.id.endsWith('_u'), basis = unten ? o.id.slice(0, -2) : o.id.replace(/_p\d$/, ''), art = unten ? c.u : c.c;   // _p1, _p2: weitere Pilzarten am selben Stamm
      if (g.boden ? !BODEN_TATEN.includes(basis) : (!PFL_TATEN.includes(basis) || (g.pilz ? (o.pilz || c.pilz) !== g.pilz || unten || !basis.startsWith('pilz_') : art !== g.pid || basis.startsWith('pilz_')))) continue;
      if (!out.has(basis)) out.set(basis, { id: o.id, basis, k, label: unten ? o.label.replace(/^Darunter, [^:]*: /, '') : basis === 'pilz_bestimmen' ? 'Pilz bestimmen' : o.label, needs: o.needs });
    }
  }
  return [...out.values()];
}
function griffAuf(ziel) {
  const bb = ziel.boden && beetAt(ziel.x, ziel.z);
  if (bb) { griff = { ...ziel, beet: bb, i: bb.g.i, weg: 0, ort: { x: ich.x, z: ich.z }, msg: '', wahl: false, opts: [] }; $('sicht').classList.remove('on'); griffZeigen(); return; } // ein Beet der Pflanzung
  const i = tileAt(ziel.x, ziel.z); if (i < 0) return;
  const jz = w.year * 4 + w.season;
  if (!zoomGesehen.has(i + ':' + jz)) { zoomGesehen.add(i + ':' + jz); try { S.seeZoom(w, i); S.zoomEncounters(w, i); } catch (e) { console.error(e); } } // wer hinschaut, lernt kennen: wie die Nahansicht der Karte
  griff = { ...ziel, i: ziel.pilz ? ziel.i : i, pid: ziel.id ? ziel.id.replace(/^pfl:|^pz:/, '') : null, weg: 0, ort: { x: ich.x, z: ich.z }, msg: '', ask: null, wahl: null };
  griff.opts = griffOptionen(griff);
  if (!griff.opts.length) { // nichts zu tun: kurz sagen, warum, damit man nicht rätselt
    griff.leer = true; if (ziel.boden || !griff.pid) { $('griff').style.display = 'none'; return; }
    const P = S.PLANTS[griff.pid], fr = P && (P.fruit || []), jz = ['im Frühling', 'im Sommer', 'im Herbst', 'im Winter'];
    const warum = fr.length && !fr.includes(w.season) ? `Früchte gibt es hier ${fr.map(s => jz[s]).join(' und ')}.` : 'Gerade gibt es hier nichts zu tun.';
    $('griff').innerHTML = `<b>${esc(anzeige(griff))}</b><p class="sub">${esc(warum)}</p>`; $('griff').style.display = 'block'; return;
  }
  $('sicht').classList.remove('on'); griffZeigen();
}
function griffZu() { griff = null; $('griff').style.display = 'none'; }
// Säen mit der Hand: was in dieses Beet kommt (der Kern führt die Liste, das 3D die Lage)
function beetHTML(g) {
  const { g: gt, b } = g.beet, ga = w.tiles[gt.i].garten, G = S.GARTEN;
  let h = `<b>${b.k ? `Beet ${b.n + 1}: ${esc(G[b.k].name)}` : `Beet ${b.n + 1}, frei`}</b>`;
  if (g.msg) h += `<p class="msg">${esc(g.msg)}</p>`;
  if (g.wahl) {
    const gruppe = (gr, l) => { const ks = Object.keys(G).filter(k => (G[k].gruppe || 'garten') === gr); return ks.length ? `<p class="sub">${l}</p><div>${ks.map(k => `<button class="chip" data-saat="${k}" aria-pressed="${k === b.k}">${esc(G[k].name)}</button>`).join('')}</div>` : ''; };
    return h + gruppe('garten', 'Gemüse, Kräuter, Begleiter') + gruppe('korn', 'Körner und Saaten') + gruppe('gemenge', 'Zusammen gesät') + '<button class="chip" data-zurueck="1">Zurück</button>';
  }
  const pf = S.ACTIONS.find(a => a.id === 'pflanzen'), st = pf && S.actionState(w, gt.i, pf), einj = ga.beete.some(k => G[k] && !G[k].dauer), saen = st && !st.hide && einj;
  h += `<div><button class="chip" data-beet="waehlen">${b.k ? 'Etwas anderes säen' : 'Hier säen'}</button>${b.k ? '<button class="chip" data-beet="raeumen">Beet räumen</button>' : ''}${saen ? `<button class="chip" data-beet="pflanzen" ${st.ok ? '' : 'disabled'}>Säen und pflanzen</button>` : ''}</div>`;
  h += `<small>${saen ? (st.ok ? `Säen und pflanzen: ${S.kostenOf(w, pf)} Kraft, für alle Beete in diesem Jahr` : esc(st.why)) : ga.gepflanzt === w.year ? 'In diesem Jahr ist gesät.' : ''}</small>`;
  return h;
}
function beetNeu(i) { for (const gt of gaerten) if (gt.i === i) gt.beete = gartenBeete(gt); kraeuter.neu(); }
function beetSaat(X) {
  const g = griff, { g: gt, b } = g.beet, i = gt.i, L = beetLage(i), alt = b.k; let r = { ok: true, msg: '' };
  if (X === alt) { g.wahl = false; return griffZeigen(); }
  const j = L.indexOf(X);
  if (j >= 0) { L[j] = alt; L[b.n] = X; r.msg = alt ? `Getauscht: ${S.GARTEN[X].name} hier, ${S.GARTEN[alt].name} in Beet ${j + 1}.` : `${S.GARTEN[X].name} jetzt in diesem Beet.`; }
  else { if (alt) S.setBeet(w, i, alt); r = S.setBeet(w, i, X); if (r.ok) L[b.n] = X; else if (alt) S.setBeet(w, i, alt); }
  beetNeu(i); g.wahl = false; g.msg = r.ok === false ? (r.msg || 'Das geht hier gerade nicht.') : r.msg;
  if (mode !== 'besuch') sichern(); griffZeigen();
}
function beetTun(was) {
  const g = griff, { g: gt, b } = g.beet, i = gt.i;
  if (was === 'waehlen') { g.wahl = true; g.msg = ''; return griffZeigen(); }
  let r;
  if (was === 'raeumen' && b.k) { r = S.setBeet(w, i, b.k); const L = beetLage(i); if (L[b.n] === b.k) L[b.n] = null; beetNeu(i); }
  else if (was === 'pflanzen') { r = S.applyAction(w, i, 'pflanzen'); hud(); kraeuter.neu(); }
  if (!r) return; g.msg = r.ok === false ? (r.why || r.msg || 'Das geht gerade nicht.') : (r.msg || 'Erledigt.');
  if (r.ok !== false && mode !== 'besuch') sichern(); griffZeigen();
}
function griffZeigen() {
  const g = griff, el = $('griff'); if (!g) return;
  if (g.beet) { el.innerHTML = beetHTML(g); el.style.display = 'block'; return; }
  const titel = g.boden ? 'Der Boden hier' : anzeige(g), left = griffWerk(g.i);
  let h = `<b>${esc(titel)}</b>`;
  if (g.msg) h += `<p class="msg">${esc(g.msg)}</p>`;
  if (g.ask) h += `<p>${esc(g.ask.enc.text)}</p><div>${g.ask.options.map(([id, l]) => `<button class="chip" data-ch="${id}">${esc(l)}</button>`).join('')}</div>`;
  else if (left === 0) h += '<p class="sub">Deine Handgriffe hier sind für diese Jahreszeit aufgebraucht.</p>';
  else if (g.wahl) { // Samen oder Gehölz wählen
    const o = g.wahl, t = w.tiles[g.i];
    let liste;
    if (o.needs === 'seed') { const nurGehoelz = ['hecke', 'wald'].includes(t.t), nurKraut = ['wiese', 'feucht'].includes(t.t);
      liste = Object.keys(w.seeds || {}).filter(k => w.seeds[k] > 0 && S.PLANTS[k] && !(nurGehoelz && S.PLANTS[k].kind !== 'shrub') && !(nurKraut && S.PLANTS[k].kind === 'shrub')).map(k => [k, `${S.PLANTS[k].name} (${w.seeds[k]})`]); }
    else liste = S.SHRUBS.filter(k => w.knownShrubs && w.knownShrubs[k] && S.PLANTS[k].form !== 'mistel').map(k => [k, S.PLANTS[k].name]);
    h += `<p class="sub">${esc(o.label)}:</p>` + (liste.length ? `<div>${liste.map(([k, l]) => `<button class="chip" data-arg="${k}">${esc(l)}</button>`).join('')}</div>` : `<p class="sub">${o.needs === 'seed' ? 'Noch keine passenden Samen. Sammle sie im Sommer und Herbst an den Pflanzen.' : 'Du kennst noch keine Gehölze. Schau dir Sträucher genau an.'}</p>`) + '<button class="chip" data-zurueck="1">Zurück</button>';
  }
  else h += `<div>${g.opts.map((o, n) => `<button class="chip" data-o="${n}">${esc(o.label)}</button>`).join('')}</div>`;
  const W0 = w.work, woanders = left < 0 && W0 && W0.key === w.year * 4 + w.season && W0.i !== g.i && W0.left > 0;   // die Pflanze steht schon auf der nächsten Fläche
  if (woanders) h += `<p class="sub">Das hier gehört schon zur nächsten Fläche. Ein Handgriff hier kostet eine neue Kraft. Auf deiner Fläche, hell umrandet, hast du noch ${W0.left}.</p>`;
  else h += `<small>${left > 0 ? `Handgriffe hier: ${'●'.repeat(left)}${'○'.repeat(Math.max(0, 5 - left))}` : left < 0 ? 'Der erste Handgriff hier kostet 1 Kraft, dann hast du 5 für diese Jahreszeit. Die Fläche wird dann hell umrandet.' : ''}</small>`;
  el.innerHTML = h; el.style.display = 'block';
}
function griffTun(o, arg, choice) {
  const g = griff; let r;
  if (o.spende) { const cells = S.zoomCells(w, g.i); if (cells[o.k].c !== o.spende.c) cells[o.k] = { ...o.spende }; } // jetzt bleibt die Pflanze in ihrer Zelle
  let opt = o.opt;
  if (o.basis === 'setzen' && S.bewuchs && S.bewuchs(w, g.i)) { const cs = T / 4, tx = (g.i % W) * T + (o.k % 4) * cs, tz = Math.floor(g.i / W) * T + Math.floor(o.k / 4) * cs; opt = { u: clamp((g.x - tx) / cs, 0.02, 0.98), v: clamp((g.z - tz) / cs, 0.02, 0.98) }; } // gesetzt, wo du stehst
  try { r = S.cellAction(w, g.i, o.k, o.id, arg, choice, opt); } catch (e) { r = { ok: false, why: 'Das ging nicht: ' + (e.message || e) }; console.error(e); }
  if (r.ask) { g.ask = { ...r, o, arg }; g.wahl = null; return griffZeigen(); }
  g.ask = null; g.wahl = null; g.msg = r.ok ? (r.msg || 'Erledigt.') : (r.why || 'Das geht gerade nicht.');
  if (r.ok && !r.kept) {
    if (mode !== 'besuch') sichern(); hud();
    const b = o.basis, holzBleibt = !w.takeWood, eintrag = (g.art === 'strauch' ? straeucher : g.art === 'baum' ? baeume : []).find(e => posKey(e.x, e.z) === posKey(g.x, g.z));
    const zuMir = (abst, gr) => { const dx = ich.x - g.x, dz = ich.z - g.z, dd = Math.hypot(dx, dz) || 1, a = Math.atan2(dz, dx) + (Math.random() - 0.5) * 1.2; return { x: g.x + Math.cos(a) * abst, z: g.z + Math.sin(a) * abst, rot: Math.random() * 6.283, gr }; };
    if ((b === 'ernten' || b === 'samen') && (g.art === 'strauch' || g.art === 'baum')) { spurSetzen(g.x, g.z, 'geerntet'); (g.art === 'strauch' ? strauchwelt : baumwelt).neu(); } // Früchte und Samen sind weg
    else if (b === 'ernten' && g.art === 'kraut' && ((S.PLANTS[g.pid] || {}).teile || {})[w.season] && S.PLANTS[g.pid].teile[w.season].graben) { spurSetzen(g.x, g.z, 'weg'); ortSetzen('erde', g.x, g.z, { gr: 0.4, rot: Math.random() * 6.283 }); kraeuter.neu(); pflMitte = null; bauSpuren(); }   // ausgegraben: frische Erde bleibt
    else if (b === 'ernten' && g.art === 'kraut' && S.PLANTS[g.pid] && S.PLANTS[g.pid].bluete) { spurSetzen(g.x, g.z, 'gepflueckt'); kraeuter.neu(); }
    else if (b === 'samen' && g.art === 'kraut') { spurSetzen(g.x, g.z, 'gesammelt'); kraeuter.neu(); }
    else if (b === 'ausreissen') { spurSetzen(g.x, g.z, 'weg'); ortSetzen('erde', g.x, g.z, { gr: 0.35, rot: Math.random() * 6.283 }); kraeuter.neu(); pflMitte = null; bauSpuren(); }
    else if (b === 'schneiden' || b === 'triebe') { // zurückgeschnitten: kleiner, und das Schnittgut liegt daneben
      const d = spurDaten(), k = posKey(g.x, g.z), vorher = schnittFaktor(g.x, g.z, g.art === 'baum');
      d.schnitt[k] = b === 'triebe' ? Math.min(d.schnitt[k] ?? 1e9, d.jz - 2) : d.jz;
      if (eintrag && g.art === 'strauch') eintrag.hoch *= schnittFaktor(g.x, g.z, false) / vorher; // Strauch kleiner; der Baum bekommt kürzere Äste (eigene Form)
      (g.art === 'strauch' ? strauchwelt : baumwelt).neu();
      if (b === 'schneiden' && holzBleibt) { const hoch = eintrag ? eintrag.hoch : 2, p = zuMir(Math.max(0.9, hoch * (g.art === 'baum' ? 0.15 : 0.45))); ortSetzen('schnitt', p.x, p.z, { rot: p.rot, gr: 0.9 + Math.random() * 0.4 }); }
      bauSpuren();
    }
    else if (b === 'saeen' || b === 'saemling' || b === 'setzen' || b === 'roden') { // frische Erde, und was du gesetzt hast, steht da
      ortSetzen('erde', g.x, g.z, { gr: b === 'saeen' ? 0.7 : b === 'roden' ? 1 : 0.45, rot: Math.random() * 6.283 });
      if ((b === 'saemling' || b === 'roden') && S.bewuchs && S.bewuchs(w, g.i)) { const msg = g.msg; griffZu(); toast(msg, 4000); setTimeout(() => { bauTal({ tiere: false }); pflMitte = null; }, 60); return; } // der Sämling ist fort
      if (b === 'setzen' && arg) { ortSetzen('gesetzt', g.x, g.z, { art: arg, hoch: STRAUCH(arg) ? 0.55 : 0.8 }); const msg = g.msg; griffZu(); toast(msg, 4000); setTimeout(() => { bauTal({ tiere: false }); pflMitte = null; }, 60); return; }
      bauSpuren();
    }
    else if (b === 'pilz_sammeln') { pilzwelt.neu(); pflMitte = null; }
    else if (b === 'faellen') {
      spurSetzen(g.x, g.z, 'gefaellt'); if (eintrag) ortSetzen('stumpf', g.x, g.z, { art: g.pid, dick: 0.06 + eintrag.hoch * 0.016 }); // der Kern nimmt den Baum heraus, der Stumpf bleibt
      if (holzBleibt && eintrag) { const a = Math.atan2(g.z - ich.z, g.x - ich.x) + (Math.random() - 0.5) * 0.8, len = Math.min(7, eintrag.hoch * 0.55), dick = Math.min(0.45, 0.1 + eintrag.hoch * 0.012); // ein Stück Stamm liegt, vom Stumpf weg
        ortSetzen('stamm', g.x + Math.cos(a) * (len / 2 + 0.4), g.z + Math.sin(a) * (len / 2 + 0.4), { art: g.pid, len, dick, rot: -a }); }
      const msg = g.msg; griffZu(); toast(msg, 4000); setTimeout(() => { bauTal({ tiere: false }); pflMitte = null; }, 60); return;
    }
  }
  g.opts = griffOptionen(g); griffZeigen();
}
$('griff').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !griff) return; const g = griff, d = b.dataset;
  if (d.zurueck) { g.wahl = g.beet ? false : null; return griffZeigen(); }
  if (g.beet && d.beet) return beetTun(d.beet);
  if (g.beet && d.saat) return beetSaat(d.saat);
  if (d.ch && g.ask) return griffTun(g.ask.o, g.ask.arg, d.ch);
  if (d.arg && g.wahl) return griffTun(g.wahl, d.arg, null);
  if (d.o != null) { const o = g.opts[+d.o]; if (!o) return; if (o.needs) { g.wahl = o; g.msg = ''; return griffZeigen(); } return griffTun(o, null, null); }
});
addEventListener('keydown', e => { if (!griff || !spielt || e.target.tagName === 'INPUT') return; const n = +e.key; if (n >= 1 && n <= 9) { const bs = $('griff').querySelectorAll('button'); if (bs[n - 1]) bs[n - 1].click(); } });
// Bleibt der Blick auf demselben Ziel, bleibt auch die Hand dort; schaut man weg oder geht weiter, schließt sie sich
function hinschauen(dt, ziel) {
  if (tafelOffen() || $('lausch').style.display === 'block') { if (griff) griffZu(); return; }
  if (ziel && ziel.boden) { if (ziel.key !== bodenKey) { bodenKey = ziel.key; bodenT = 0; } bodenT += dt; if (bodenT < 0.6 && !(griff && griff.key === ziel.key)) ziel = null; } else { bodenKey = ''; bodenT = 0; }
  if (griff) {
    const nah = ziel && ziel.key === griff.key;
    griff.weg = nah ? 0 : griff.weg + dt;
    if (griff.weg > 1.4 || Math.hypot(ich.x - griff.ort.x, ich.z - griff.ort.z) > 2) griffZu();
    else if (griff.leer && !nah) griffZu();
    if (griff) return;
  }
  if (ziel) griffAuf(ziel);
}
function beobachten(dt) {
  const korn = $('korn');
  if (!schauen) { blickRef = null; blickT = 0; korn.style.opacity = 0; if (griff) griffZu(); return; } // einfach schauen
  camera.getWorldDirection(_f3);
  let best = null, bs = 1;
  for (const c of tierwelt.beobachtbar()) {
    const dx = c.x - camera.position.x, dy = c.y - camera.position.y, dz = c.z - camera.position.z, d = Math.hypot(dx, dy, dz);
    const weit = Math.max(1.5, c.gr * (fernglas ? 900 : hockt ? 140 : 160)); if (d > weit || d < 0.15) continue;
    const cos = (dx * _f3.x + dy * _f3.y + dz * _f3.z) / d; if (cos < 0.95) continue;
    const ang = Math.acos(Math.min(1, cos)), tol = Math.max(Math.atan(c.gr / d) * 1.6, fernglas ? 0.012 : 0.035), q = ang / tol;
    if (q < bs) { bs = q; best = c; best.__d = d; }
  }
  // Tiere zuerst, sie bleiben nicht lange. Steht aber eine Pflanze in Reichweite vor dir, gilt sie: der Kleiber am Stamm hindert dich nicht am Ernten.
  // Moos und Flechten sitzen auf dem Baum: Zielst du genau auf sie, gelten sie, auch wenn der Baum in Reichweite steht.
  const pfl = pflanzeImBlick(dt), fest = best && FEST.has(best.id) && bs < 0.9 && pfl && best.__d <= pfl.dist + 0.6 && !(pfl.art === 'pilz' && pfl.q <= bs);   // zwischen Moos und Pilz gilt, worauf du genauer zielst
  if (!best || (pfl && !fest && pfl.dist <= (REICH[pfl.art] || 0) && best.__d > pfl.dist - 0.3)) best = pfl;
  if (!best) { blickRef = null; blickT = 0; korn.style.opacity = 0.55; korn.style.setProperty('--p', 0); hinschauen(dt, bodenImBlick()); return; }
  const ref = best.key || best.ref;
  if (ref !== blickRef) {
    blickRef = ref; blickT = 0;
    if (best.key ? pflSchon.has(ref) : ref.__gesehen === true) sichtZeigen(esc(anzeige(best)), 1600); // schon angesehen: nur der Name
  }
  blickT += dt; const fertig = best.key ? pflSchon.has(ref) : ref.__gesehen === true;
  korn.style.opacity = 1; korn.style.setProperty('--p', fertig ? 100 : Math.min(100, blickT / 1.1 * 100));
  if (!fertig && blickT >= 1.1) { if (best.key) pflSchon.add(ref); else ref.__gesehen = true; gesehen(best); }
  hinschauen(dt, best.key && (fertig || blickT >= 1.1) && best.dist <= (REICH[best.art] || 0) ? best : null);
}
function gesehen(c) {
  const id = c.id, B = buch();
  const neu = !B[id], g = B[id] || (B[id] = { n: 0, erst: `${S.SEASONS[w.season]}, Jahr ${w.year}`, spur: true });
  g.n++; if (!c.spur) g.spur = false; if (c.art) { g.art = c.art; if (c.au && !g.au) g.au = c.au; }
  let insBuch = null;
  if (!c.spur && g.n >= 3 && S.erkannt) { // dreimal genau hingesehen: das gilt auch im Feldbuch des Kerns
    const pfl = id.startsWith(PFL), kid = pfl ? id.slice(PFL.length) : id;
    if (!(pfl && kid.startsWith('g_'))) { try { const e = S.erkannt(w, kid, pfl); if (e.neu) insBuch = e.name; } catch (e) { console.error(e); } }
  }
  const nm = nameVon(id), bekannt = nm && g.n === 3 && id.startsWith(PFL) && !id.startsWith(PFL + 'g_');
  const text = anzeige(c);
  sichtZeigen(`${neu ? '<b>Neu gesehen</b><br>' : bekannt || insBuch ? '<b>Jetzt erkennst du es</b><br>' : ''}${esc(text)}${!nm && !c.spur && g.n < 3 ? `<span> · ${g.n} von 3</span>` : ''}${insBuch ? '<span> · jetzt auch im Feldbuch</span>' : ''}`, 2800);
  $('bBuch').textContent = 'Gesehen: ' + Object.keys(B).length;
  if (mode !== 'besuch') { clearTimeout(speicherT); speicherT = setTimeout(sichern, neu ? 300 : 4000); } // nicht mitten im Bild speichern
}
const GRUPPEN = ['Vogel', 'Säugetier', 'Amphibie', 'Reptil', 'Fisch', 'Insekt', 'Spinnentier', 'Weichtier', 'Bodentier', 'Pilz'];
$('bBuch').onclick = () => {
  const G = buch(), ids = Object.keys(G), nach = {};
  for (const id of ids) { const gr = id.startsWith(PFL) || id.startsWith('pz:') ? PGRUPPE[G[id].art] || 'Kräuter und Gräser' : S.SP[id] ? S.SP[id].group : HAUSNAME[id] && id !== 'heuschrecke' ? 'Haustiere' : 'Insekt'; (nach[gr] = nach[gr] || []).push(id); }
  let h = `<h3>Gesehen</h3><p style="margin:0 0 8px;color:var(--dim);font-size:14px">${ids.length ? `${ids.length} Arten. Mit »Beobachten« hältst du etwas eine Weile im Blick und siehst es genau.` : 'Noch nichts. Schalte »Beobachten« ein und halte ein Tier, eine Pflanze, eine Spur oder einen Pilz eine Weile im Blick.'}</p>`;
  for (const gr of [...GRUPPEN, 'Haustiere', ...Object.values(PGRUPPE)]) if (nach[gr]) {
    h += `<p style="margin:10px 0 2px;font-weight:600">${esc(gr === 'Vogel' ? 'Vögel' : gr === 'Säugetier' ? 'Säugetiere' : gr === 'Insekt' ? 'Insekten' : gr === 'Pilz' ? 'Pilze' : gr === 'Amphibie' ? 'Amphibien' : gr === 'Reptil' ? 'Reptilien' : gr === 'Fisch' ? 'Fische' : gr === 'Spinnentier' ? 'Spinnentiere' : gr === 'Weichtier' ? 'Weichtiere' : gr === 'Bodentier' ? 'Bodentiere' : gr)}</p><ul>`;
    for (const id of nach[gr]) { const g = G[id], nm = nameVon(id), au = g.au || tierwelt.AUSSEHEN[id] || ''; h += `<li>${nm ? `<em>${esc(nm)}</em>` : `<em>?</em>${esc(au.charAt(0).toUpperCase() + au.slice(1))}. `}${g.spur ? `Nur die Spur: ${esc(tierwelt.SPURNAME[id] || 'eine Spur')}. ` : ''}${g.n}× gesehen, zuerst ${esc(g.erst)}</li>`; }
    h += '</ul>';
  }
  $('lausch').innerHTML = h + '<button id="bWeg">Weitergehen</button>'; $('lausch').style.display = 'block'; $('knoepfe').style.display = 'none'; $('bWeg').onclick = zuLauschen;
};

// ---------- Ort merken ----------
function ortSichern() { if (mode === 'besuch') return; try { localStorage.setItem(ORTKEY, JSON.stringify({ mode, seed: w.seed, year: w.year, season: w.season, x: ich.x, z: ich.z, yaw: ich.yaw, stunde, tag: tagNr })); } catch (e) {} }
addEventListener('pagehide', ortSichern);
setInterval(() => { if (spielt) ortSichern(); }, 5000);
// Kommst du von der Karte, wo ein Ort gewählt war, stehst du dort: am Rand der Fläche, mit Blick hinein
function zielOrt(i) {
  const cx = (i % W + 0.5) * T, cz = (Math.floor(i / W) + 0.5) * T, frei = (x, z) => distBach(x, z) > 2.6 && !ponds.some(p => Math.hypot(x - p.x, z - p.z) < 9) && !haeuser.some(h => Math.abs(x - h.x) < h.bw / 2 + 1 && Math.abs(z - h.z) < h.bw * 0.45 + 1) && !imGarten(x, z);
  for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7], [0, 0.4], [0.4, 0], [-0.4, 0], [0, -0.4]]) {
    const x = cx + dx * (T / 2 - 3), z = cz + dz * (T / 2 - 3); if (!frei(x, z)) continue;
    return { x, z, yaw: Math.atan2(-(cx - x), -(cz - z)) };
  }
  return { x: cx, z: cz + T / 2 - 3, yaw: 0 };
}
function startOrt() {
  let o = null, z = null; try { o = JSON.parse(localStorage.getItem(ORTKEY)); z = JSON.parse(localStorage.getItem('lauschendes-tal-3d-ziel')); localStorage.removeItem('lauschendes-tal-3d-ziel'); } catch (e) {}
  const gleich = o && o.mode === mode && o.seed === w.seed && mode !== 'besuch';
  if (z && mode === 'echt' && z.seed === w.seed && Date.now() - z.t < 6e5 && w.tiles[z.i]) {
    const p = zielOrt(z.i); Object.assign(ich, { x: p.x, z: p.z, yaw: p.yaw, y: 0 }); ich.pitch = -0.12;
    const zeit = gleich && o.year === w.year && o.season === w.season;
    stunde = zeit ? o.stunde : SONNE[w.season].auf + 1.5; tagNr = zeit ? (o.tag || 0) : 0; heute = wetterFuer(tagNr); return;
  }
  if (gleich) {
    Object.assign(ich, { x: o.x, z: o.z, yaw: o.yaw, y: 0 });
    const zeit = o.year === w.year && o.season === w.season;
    stunde = zeit ? o.stunde : SONNE[w.season].auf + 1.5; tagNr = zeit ? (o.tag || 0) : 0; heute = wetterFuer(tagNr); return;
  }
  const h = w.tiles.findIndex(t => t.t === 'hof'), hx = h >= 0 ? (h % W + 0.5) * T : WM / 2, hz = h >= 0 ? (Math.floor(h / W) + 0.5) * T : HM / 2;
  const b = brook[Math.floor(brook.length / 2)];
  ich.x = hx + (b.x > hx ? 14 : -14); ich.z = hz + 16; ich.y = 0;
  ich.yaw = Math.atan2(-(b.x - ich.x), -(b.z - ich.z)); ich.pitch = -0.08;
  stunde = SONNE[w.season].auf + 2.5; tagNr = 0; heute = wetterFuer(0);
}

// ---------- Schleife ----------
let spielt = false, zuletzt = performance.now(), hudT = 0;
function groesse() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', groesse); groesse();
function bild(dt) {
  gehen(dt);
  if (tafelOffen() && hierI() !== tafelI) { if (hierI() < 0) tafelZu(); else { tafelI = hierI(); tafelMsg = ''; heckeWahl = null; tafelZeigen(); } } // die Tafel geht mit dir
  const S0 = SONNE[w.season], nachts = stunde < S0.auf - 0.5 || stunde > S0.unter + 0.7;
  const vorher = stunde;
  stunde = (stunde + dt / (nachts ? 6 : 18.5)) % 24; // ein Tag dauert etwa fünf Minuten, die Nacht vergeht schneller
  if (stunde < vorher) { tagNr++; heute = wetterFuer(tagNr); } // ein neuer Tag in derselben Jahreszeit
  wj = wetterJetzt();
  blitz = Math.max(0, blitz - dt * 7);
  if (wj.gewitter && Math.random() < dt * 0.06 * wj.regen) { blitz = 1; klang.donner(300 + Math.random() * 2500); }
  const el = himmel();
  niederschlag(dt);
  {
    const fx = -Math.sin(ich.yaw), fz = -Math.cos(ich.yaw), bp = bachPunkt(ich.x, ich.z), s = w.season, W0 = w.wetter || {};
    const fluss = [1, 0.55, 0.72, 0.85][s] * clamp(W0.regen || 1, 0.6, 1.3) * (W0.art === 'duerre' ? 0.45 : 1) + wj.regen * 0.35;
    const zst = { hier: { x: ich.x, y: ich.y, z: ich.z, fx, fz, bx: fx * Math.cos(ich.pitch || 0), by: Math.sin(ich.pitch || 0), bz: fz * Math.cos(ich.pitch || 0) }, el, h: stunde, s, regen: wj.regen, wind: wj.wind, nebel: wj.nebel, schneefall: wj.schneefall,
      fluss, tagF: smooth(-4, 8, el), daemm: smooth(-12, -3, el) * (1 - smooth(3, 10, el)), talBoden: hoehe(bp.x, bp.z), ruhe, hockt, glas: fernglas };
    kraeuter.update(zst); NAH.pos.value.set(ich.x, 0, ich.z); NAH.r.value = kraeuter.radius() - 0.5;
    strauchwelt.update(zst); { const m = strauchwelt.mitte(); if (m) { NAHS.pos.value.set(m.x, 0, m.z); NAHS.r.value = strauchwelt.radius(); } else NAHS.r.value = 0; }
    werkRandZeigen(); pilzwelt.update(zst); baumwelt.update(zst); { const m = baumwelt.mitte(); if (m) { NAHB.pos.value.set(m.x, 0, m.z); NAHB.r.value = baumwelt.radius(); NAHJ.r.value = baumwelt.jungRadius(); const k = m.kegel; NAHB.kegel.cos.value = k ? k.cos : 2; NAHB.kegel.max.value = k ? k.max : 0; if (k) NAHB.kegel.dir.value.set(k.dx, k.dz); } else { NAHB.r.value = 0; NAHJ.r.value = 0; NAHB.kegel.cos.value = 2; } }
    tierwelt.update(dt, zst);
    try { beobachten(dt); } catch (e) { blickRef = null; blickT = 0; console.error(e); if (!fehlerGezeigt) { fehlerGezeigt = true; toast('Beim Beobachten ging etwas schief: ' + (e && e.message || e), 9000); } }
    if (klang.laeuft()) klang.update(dt, zst);
  }
  U.value += dt; wasserTex.offset.y -= dt * 0.18; teichTex.offset.x += dt * 0.01; teichTex.offset.y += dt * 0.006;
  sky.position.copy(camera.position); stars.position.copy(camera.position); berge.position.set(camera.position.x, 0, camera.position.z);
  weiten(dt);
  renderer.render(scene, camera);
  hudT -= dt; if (hudT <= 0) { hud(); hudT = 0.3; }
}
function wasserY(x, z) { return rohH(x, z, 0) - 0.42; }
// Nächster Punkt am Bach
function bachPunkt(x, z) {
  let best = 1e9, bx = brook[0].x, bz = brook[0].z;
  for (let i = 0; i < brook.length - 1; i++) {
    const a = brook[i], b = brook[i + 1], dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz;
    const t = L ? clamp(((x - a.x) * dx + (z - a.z) * dz) / L) : 0, px = a.x + dx * t, pz = a.z + dz * t, d = (px - x) ** 2 + (pz - z) ** 2;
    if (d < best) { best = d; bx = px; bz = pz; }
  }
  return { x: bx, z: bz };
}
let fehlerGezeigt = false;
function schleife(jetzt) {
  requestAnimationFrame(schleife); // zuerst den nächsten Takt bestellen, damit ein Fehler das Bild nicht anhält
  const dt = Math.min(0.05, (jetzt - zuletzt) / 1000); zuletzt = jetzt;
  if (!spielt) return;
  try { bild(dt); } catch (e) { console.error(e); if (!fehlerGezeigt) { fehlerGezeigt = true; toast('Ein Fehler ist aufgetreten, das Tal läuft weiter: ' + (e && e.message || e), 9000); } }
}

function betreten(welt, m, name) {
  if (welt && S.sporenStart) S.sporenStart(welt);   // Arten, die es im Tal immer schon gab, die der Kern aber erst jetzt kennt
  w = welt; mode = m; besuchName = name || '';
  if (tonGewollt) klang.start();
  $('laden').textContent = 'Das Tal wächst …';
  setTimeout(() => {
    try { bauTal(); } catch (e) { $('laden').textContent = 'Das Tal ließ sich nicht aufbauen: ' + (e.message || e); console.error(e); return; }
    startOrt(); $('start').style.display = 'none'; spielt = true;
    $('bZeit').textContent = m === 'probe' ? 'Zur nächsten Jahreszeit' : 'Zur Karte';
    $('bTun').style.display = m === 'besuch' ? 'none' : ''; umbau = false; tiereNeu = false; if (tafelOffen()) { $('tafel').style.display = 'none'; $('knoepfe').style.display = ''; }
    $('bBuch').textContent = 'Gesehen: ' + Object.keys(buch()).length; hockt = false; $('bHock').textContent = 'Hocken';
    hud(); toast(m === 'besuch' ? `Du besuchst ${name}.` : `${S.SEASONS[w.season]} im Jahr ${w.year}. Tag und Nacht wechseln, bis du weitergehst.`, 4500);
  }, 30);
}

// ---------- Klang ----------
const TONKEY = 'lauschendes-tal-3d-ton';
let tonGewollt = true, utGewollt = true;
try { const t = JSON.parse(localStorage.getItem(TONKEY)); if (t) { tonGewollt = t.ton !== false; utGewollt = t.ut !== false; } } catch (e) {}
let tierwelt = null;
const klang = machKlang({
  S, T, W, hoehe, tileAt, bachPunkt, schneeAt: (x, z) => schneeAt(x, z),
  w: () => w, teiche: () => teicheVoll, kronen: () => kronen, tag: () => tagNr,
  eignung: () => { if (!eignungCache) { try { eignungCache = S.suitMap(w).m || {}; } catch (e) { eignungCache = {}; } } return eignungCache; },
  blueteNah: (x, z) => { let b = null, bd = 35; for (const k of bluehend) { const d = Math.hypot(k.x - x, k.z - z); if (d < bd) { bd = d; b = k; } } return b; },
  kroneNah: (x, z) => { let b = null, bd = 12; for (const k of kronen) { const d = Math.hypot(k.x - x, k.z - z); if (d < bd && k.h > 3) { bd = d; b = k; } } return b ? { ...b, d: bd } : null; },
  untertitel: (text, wo, unbekannt) => untertitel(text, wo, unbekannt),
  tiere: () => tierwelt.liste(), singt: (e, ab, dauer) => tierwelt.singt(e, ab, dauer)
});
klang.an(tonGewollt); klang.untertitel = utGewollt;
tierwelt = machTierwelt({
  S, T, W, hoehe, tileAt, bachPunkt, wasserY, w: () => w, teiche: () => teicheVoll, kronen: () => kronen, haeuser: () => haeuser, tag: () => tagNr, totholz: () => totholz,
  // echte Pflanzen in der Nähe: woran Netze hängen und Käfer sitzen
  pflanzen: (x, z, r) => kraeuter.pflanzen(x, z, r), punktAuf: (p, u0, u1, r, nahe) => kraeuter.punktAuf(p, u0, u1, r, nahe), kerne: (x, z, r) => strauchwelt.kerne(x, z, r), pflStand: () => kraeuter.stand() + ':' + strauchwelt.stand(),
  eignung: () => { if (!eignungCache) { try { eignungCache = S.suitMap(w).m || {}; } catch (e) { eignungCache = {}; } } return eignungCache; },
  flatter: (x, y, z, gr) => klang.flatter(x, y, z, gr), ruf: e => klang.ruf(e), platsch: (x, y, z, g) => klang.platsch(x, y, z, g), summFlug: (art, weg, dauer) => klang.summFlug(art, weg, dauer), schnarren: (x, y, z, f) => klang.schnarren(x, y, z, f)
});
scene.add(tierwelt.gruppe);
const kraeuter = machKraeuter({ S, T, W, w: () => w, hoehe, tileAt, windZeit: U, grasHier, schnee: (x, z) => schneeAt(x, z), gaerten: () => gaerten, garten: (x, z) => imGarten(x, z), spur: (x, z) => spurAt(x, z),
  frei: (x, z, amWasser) => (amWasser || (distBach(x, z) > 2.6 && !ponds.some(p => Math.hypot(x - p.x, z - p.z) < 8.2) && !senken.some(p => Math.hypot(x - p.x, z - p.z) < p.r))) && !haeuser.some(h => Math.abs(x - h.x) < h.bw / 2 + 0.5 && Math.abs(z - h.z) < h.bw * 0.45 + 0.5),
  pfad: (x, z) => aufPfad(x, z),
  wasser: (x, z) => { for (const p of ponds) { const d = Math.hypot(x - p.x, z - p.z); if (d < 8.6) return { teich: 1, d, wr: p.wr, y: p.wy }; } for (const p of senken) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r + 0.4) return { teich: 1, d, wr: p.r, y: p.y }; } const db = distBach(x, z); return db < 5 ? { bach: 1, d: db } : null; } });
scene.add(kraeuter.gruppe);
const strauchwelt = machStraeucher({ w: () => w, windZeit: U, liste: () => straeucher, hoehe, spur: (x, z) => spurAt(x, z), radius: () => kraeuter.radius() });
scene.add(strauchwelt.gruppe);
const baumwelt = machBaeume({ w: () => w, windZeit: U, liste: () => baeume, jung: () => jungBaeume, hoehe, spur: (x, z) => spurAt(x, z), schnitt: (x, z) => schnittStufe(x, z), radius: () => kraeuter.radius(), schnee: (x, z) => schneeAt(x, z),
  frei: (x, z) => distBach(x, z) > 2.2 && !ponds.some(p => Math.hypot(x - p.x, z - p.z) < 8.2) && !haeuser.some(h => Math.abs(x - h.x) < h.bw / 2 + 0.3 && Math.abs(z - h.z) < h.bw * 0.45 + 0.3) && !imGarten(x, z) });
scene.add(baumwelt.gruppe);
const pilzwelt = machPilze({ S, T, W, w: () => w, hoehe, stammBei: (b, y) => baumwelt.stammBei ? baumwelt.stammBei(b, y) : null, baeume: () => baeume, straeucher: () => straeucher, totholz: () => totholz,
  frei: (x, z) => distBach(x, z) > 2.4 && !ponds.some(p => Math.hypot(x - p.x, z - p.z) < 8.6) && !haeuser.some(h => Math.abs(x - h.x) < h.bw / 2 + 0.5 && Math.abs(z - h.z) < h.bw * 0.45 + 0.5) && !imGarten(x, z) });
scene.add(pilzwelt.gruppe);
// ---------- Die Weitung: wer lange still lauscht, sieht mehr ----------
const weitung = machWeitung({ S, T, W, w: () => w, hoehe, baeume: () => baeume, straeucher: () => straeucher, pilze: () => pilzwelt.liste(),
  tierwelt: () => tierwelt.beobachtbar(), alle: () => tierwelt.liste(), kraeuter: (x, z, r) => kraeuter.pflanzen(x, z, r) });
scene.add(weitung.gruppe);
let weitT = 0, weitK = 0, weitOrt = null, weitZeit = 0, weitGesagt = false;
// Ab 20 Sekunden sanft, dann lange flach, ab 50 Sekunden immer schneller, ab 60 richtig; danach wird es noch langsam wilder
function weitKurve(t) {
  if (t < 20) return 0;
  if (t < 30) { const u = (t - 20) / 10; return 0.3 * u * u * (3 - 2 * u); }
  if (t < 50) return 0.3 + 0.1 * (t - 30) / 20;
  if (t < 60) return 0.4 + 0.6 * Math.pow((t - 50) / 10, 2);
  return 1 + Math.min(0.6, (t - 60) / 80);
}
function weiten(dt) {
  const lauscht = $('lausch').style.display === 'block';
  if (lauscht && weitOrt && Math.hypot(ich.x - weitOrt.x, ich.z - weitOrt.z) < 0.35) weitT += dt;
  else { if (weitK > 0.02 && lauscht) zuLauschen(); weitT = 0; weitOrt = lauscht ? { x: ich.x, z: ich.z } : null; } // wer losgeht, beendet die Weitung
  const ziel = weitKurve(weitT); weitK += (ziel - weitK) * Math.min(1, dt * (ziel > weitK ? 1.2 : 2.5)); if (ziel === 0 && weitK < 0.004) weitK = 0;
  if (weitK > 0.005 && !weitung.an()) { const zeigt = weitung.start({ x: ich.x, z: ich.z }); weitGesagt = false; weitung.zeigt = zeigt; }
  if (weitK === 0 && weitung.an()) weitung.stop();
  weitZeit += dt * (1 + Math.max(0, weitK - 0.4) * 1.5);
  const wild = Math.max(0, Math.min(1, (weitK - 0.4) / 0.6)) + Math.max(0, weitK - 1);
  weitung.update(dt, weitK, wild, weitZeit, { x: ich.x, z: ich.z });
  document.body.classList.toggle('weit', weitK > 0.02);
  canvas.style.filter = weitK > 0.005 ? `saturate(${(1 + 0.8 * wild).toFixed(3)}) hue-rotate(${(Math.sin(weitZeit * 0.35) * 32 * wild).toFixed(1)}deg) brightness(${(1 - 0.2 * Math.min(1, weitK)).toFixed(3)}) contrast(${(1 + 0.12 * wild).toFixed(3)})` : '';
  $('weitSchleier').style.opacity = Math.min(1, weitK).toFixed(3);
  if (weitK > 0.28 && !weitGesagt && weitung.zeigt) { weitGesagt = true; const el = $('weitText'); el.textContent = 'Du siehst: ' + weitung.zeigt.join(', ') + '.'; el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 7000); }
}
// ein Tippen ohne Wischen beendet die Weitung
let tippAn = null;
canvas.addEventListener('pointerdown', e => { tippAn = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', e => { if (tippAn && weitK > 0.05 && Math.hypot(e.clientX - tippAn.x, e.clientY - tippAn.y) < 8 && performance.now() - tippAn.t < 350) zuLauschen(); tippAn = null; });
// Fernglas: der Blick wird eng, die Bewegung ruhiger
let fernglas = false;
function sichtfeld() { camera.fov = fernglas ? 9 : hockt ? 46 : 68; camera.updateProjectionMatrix(); }
$('bHock').onclick = () => { hockt = !hockt; sichtfeld(); $('bHock').textContent = hockt ? 'Aufstehen' : 'Hocken'; if (hockt) toast('Du hockst dich hin. Jetzt siehst du auch die Kleinen am Boden.', 2500); };
addEventListener('keydown', e => { if (e.code === 'KeyC' && spielt && e.target.tagName !== 'INPUT') $('bHock').click(); });
$('bSchau').onclick = () => { schauen = !schauen; $('bSchau').classList.toggle('an', schauen); $('bSchau').textContent = schauen ? 'Nur schauen' : 'Beobachten'; $('korn').classList.toggle('an', schauen);
  toast(schauen ? 'Du beobachtest. Halte ein Tier oder eine Pflanze eine Weile im Blick.' : 'Du schaust einfach.', 2200); };
addEventListener('keydown', e => { if (e.code === 'KeyB' && spielt && e.target.tagName !== 'INPUT') $('bSchau').click(); });
$('bGlas').onclick = () => { fernglas = !fernglas; sichtfeld(); $('glas').style.display = fernglas ? 'block' : 'none'; $('bGlas').textContent = fernglas ? 'Fernglas ab' : 'Fernglas'; };
function untertitel(text, wo, unbekannt) {
  const box = $('untertitel'), el = document.createElement('div');
  el.className = unbekannt ? 'u' : 'b';
  el.innerHTML = (unbekannt ? esc(text.charAt(0).toUpperCase() + text.slice(1)) : '<b>' + esc(text) + '</b>') + ` <span>${esc(wo)}</span>`;
  box.appendChild(el); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.classList.add('weg'), 4500); setTimeout(() => el.remove(), 5600);
}
function tonKnopf() { $('bTon').textContent = 'Ton: ' + (tonGewollt ? 'an' : 'aus'); $('bUT').textContent = 'Untertitel: ' + (utGewollt ? 'an' : 'aus'); $('bUT').hidden = !tonGewollt; }
function tonMerken() { try { localStorage.setItem(TONKEY, JSON.stringify({ ton: tonGewollt, ut: utGewollt })); } catch (e) {} }
$('bTon').onclick = () => {
  tonGewollt = !tonGewollt;
  if (tonGewollt && !klang.start()) { toast('Ton ist in diesem Browser leider nicht möglich.'); tonGewollt = false; }
  klang.an(tonGewollt); tonMerken(); tonKnopf();
};
$('bUT').onclick = () => { utGewollt = !utGewollt; klang.untertitel = utGewollt; if (!utGewollt) $('untertitel').innerHTML = ''; tonMerken(); tonKnopf(); };
canvas.addEventListener('pointerdown', () => { if (tonGewollt && !klang.laeuft()) klang.start(); });
document.addEventListener('visibilitychange', () => klang.pause(document.hidden));
tonKnopf();

// ---------- Start ----------
function startWahl() {
  const echt = laden2D(), probe = laden3D(), wahlEl = $('wahl'); let h = '';
  if (echt) h += `<button id="bEcht" class="haupt">In dein Tal gehen</button>`;
  else h += probe ? `<button id="bProbe" class="haupt">Weiter im Probetal</button><button id="bNeu">Neues Probetal</button>` : `<button id="bNeu" class="haupt">Ein Probetal betreten</button>`;
  h += `<button id="bDatei">Ein Tal besuchen</button>`;
  wahlEl.innerHTML = h;
  $('laden').textContent = echt ? `Dein Tal von der Karte: ${S.SEASONS[echt.season]} im Jahr ${echt.year}.` : 'Auf der Karte ist noch kein Tal gespeichert. Ein Probetal zeigt, wie es geht.';
  if (echt) $('bEcht').onclick = () => betreten(laden2D(), 'echt');
  if ($('bProbe')) $('bProbe').onclick = () => betreten(laden3D(), 'probe');
  if ($('bNeu')) $('bNeu').onclick = () => { const welt = S.createWorld((Math.random() * 1e6) | 0); try { localStorage.setItem(KEY3D, JSON.stringify(welt)); } catch (e) {} betreten(welt, 'probe'); };
  $('bDatei').onclick = () => $('datei').click();
  $('datei').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { const d = ausDatei(JSON.parse(await f.text())); if (!d) throw new Error('In der Datei steckt kein Tal.'); betreten(d.tal, 'besuch', d.name); }
    catch (er) { $('laden').textContent = 'Die Datei ging nicht: ' + (er.message || er); }
  };
}
window.__tal3d = { kamera: () => ({ x: camera.position.x, y: camera.position.y, z: camera.position.z }), listen: () => ({ baeume, straeucher, haeuser, hindernis, pilze: pilzwelt.liste(), totholz, jung: jungBaeume, baumInfo: baumwelt.info ? baumwelt.info() : null, jungR: baumwelt.jungRadius() }), pflListe: () => pflListe, pilzwelt: () => pilzwelt, griff: () => griff, griffOptionen: g => griffOptionen(g), spurAt: (x, z) => spurAt(x, z), bauTal: () => bauTal(), pflBlick: () => { camera.getWorldDirection(_f3); const b = pflanzeImBlick(0); return b && { ...b, cam: camera.position.toArray(), f: _f3.toArray() }; }, S, scene, camera, renderer, ich, bild, betreten, hud: () => w && hud(), klang, tierwelt: () => tierwelt, kraeuter: () => kraeuter, strauchwelt: () => strauchwelt, baumwelt: () => baumwelt, baeume: () => baeume, straeucher: () => straeucher, hoeheAt: hoehe, gaerten: () => gaerten, glas: () => $('bGlas').click(), setRuhe: v => { ruhe = v; }, setHeute: t => { heute = Object.assign(wetterFuer(tagNr), t); }, wetter: () => wj, get w() { return w; }, setStunde: h => { stunde = h; }, startWahl, bauTal };
startWahl();
if (!window.__test3d) requestAnimationFrame(schleife);
