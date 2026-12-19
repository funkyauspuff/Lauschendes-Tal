// Die Weitung: wer lange still lauscht, sieht, was sonst verborgen ist.
// Magisch, nicht mystisch: Jedes Licht hat eine Quelle im Modell (Tiere aus der Tierwelt, Wasser, Stickstoff,
// Pilzfäden, Samen und begrenzende Stoffe aus den Flächen des Kerns, Zeigerwerte der Pflanzen).
// Was du siehst, hängt davon ab, was du im Werkzeugbaum gelernt hast.
import * as THREE from 'three';

const PUNKT_V = `
uniform float uZeit, uA, uWild, uGr;
attribute vec3 aFarbe; attribute vec4 aArt; attribute vec3 aRicht;
varying vec3 vF; varying float vA;
void main() {
  vec3 p = position; float ph = aArt.y, a = 1.0;
  if (aArt.x > 0.5 && aArt.x < 1.5) { float u = fract(uZeit * 0.07 * (1.0 + uWild) + ph); p.y += u * aArt.w; p.xz += aRicht.xz * u * 2.0; a = sin(u * 3.1416); } // steigt aus dem Boden und zieht hangab
  else if (aArt.x > 1.5) { a = 0.35 + 0.65 * (0.5 + 0.5 * sin(uZeit * 1.1 + ph * 6.283)); }                                                                  // funkelt
  p.xz += vec2(sin(uZeit * 0.7 + ph * 9.0), cos(uZeit * 0.6 + ph * 7.0)) * 0.3 * uWild;
  p.y += sin(uZeit * 0.9 + ph * 5.0) * 0.18 * uWild;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float puls = 0.75 + 0.25 * sin(uZeit * 2.0 + ph * 6.283);
  gl_PointSize = aArt.z * uGr * puls * (1.0 + 1.2 * uWild) * 520.0 / max(0.6, -mv.z);
  gl_Position = projectionMatrix * mv;
  float h = clamp(uWild, 0.0, 1.5) * (0.5 + 0.5 * sin(uZeit * 0.31 + ph * 6.283)) * 0.45;
  vF = mix(aFarbe, aFarbe.gbr, h); vA = a * uA;
}`;
const PUNKT_F = `
varying vec3 vF; varying float vA;
void main() { vec2 q = gl_PointCoord - 0.5; float r = length(q); if (r > 0.5) discard; float g = pow(1.0 - r * 2.0, 1.7); gl_FragColor = vec4(vF, g * vA); }`;
const FADEN_V = `
uniform float uZeit, uWild;
attribute vec3 aFarbe; attribute vec2 aU;
varying vec3 vF; varying float vU, vPh;
void main() { vec3 p = position; p.y += sin(uZeit * 0.8 + aU.x * 6.0 + aU.y * 9.0) * 0.1 * uWild; vF = aFarbe; vU = aU.x; vPh = aU.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const FADEN_F = `
uniform float uZeit, uA, uWild;
varying vec3 vF; varying float vU, vPh;
void main() { float puls = smoothstep(0.86, 1.0, fract(vU * 2.0 - uZeit * (0.22 + 0.5 * uWild) + vPh)); gl_FragColor = vec4(mix(vF, vec3(1.0), puls * 0.4), (0.3 + 0.7 * puls) * uA * (1.0 + 0.6 * uWild)); }`;

const C = h => new THREE.Color(h);
const FARBE = { Vogel: C('#ffd36a'), Insekt: C('#c8ff6a'), 'Säugetier': C('#ff8a5a'), Amphibie: C('#5affd8'), Reptil: C('#9aff8a'), Pilz: C('#fff2c0'), wasser: C('#58a8ff'), stick: C('#b07aff'), samen: C('#ffe7a8'), faden: C('#e8d8a0'), spur: C('#ff6a3a'),
  N: C('#b07aff'), P: C('#ff9a3c'), W: C('#58a8ff'), L: C('#fff08a'), K: C('#7affb0'), naehr: C('#ff9a3c'), mager: C('#e8f4ff'), feucht: C('#4aa8ff'), sauer: C('#7affb0'), kalk: C('#ffb0e0') };
const PILZGRUPPE = new Set(['mykorrhiza', 'pilze', 'saftlinge']);
function zufall(s) { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function machWeitung(env) {
  const gruppe = new THREE.Group(); gruppe.visible = false;
  const U = { uZeit: { value: 0 }, uWild: { value: 0 } };
  const punktMat = a => new THREE.ShaderMaterial({ vertexShader: PUNKT_V, fragmentShader: PUNKT_F, uniforms: { uZeit: U.uZeit, uWild: U.uWild, uA: { value: 0 }, uGr: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }); // durch Gras und Boden hindurch: es zeigt das Verborgene
  const fadenMat = () => new THREE.ShaderMaterial({ vertexShader: FADEN_V, fragmentShader: FADEN_F, uniforms: { uZeit: U.uZeit, uWild: U.uWild, uA: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
  let schichten = [], an = false, wer = { klang: [], spuren: new Map() }, zeigt = [];

  function punkte(L, ab, gr = 1) { // L: [x,y,z, farbe, art, phase, groesse, hoehe, rx, rz]
    const n = L.length, P = new Float32Array(n * 3), F = new Float32Array(n * 3), A = new Float32Array(n * 4), R = new Float32Array(n * 3);
    L.forEach((e, k) => { P.set([e[0], e[1], e[2]], k * 3); F.set([e[3].r, e[3].g, e[3].b], k * 3); A.set([e[4], e[5], e[6], e[7] || 0], k * 4); R.set([e[8] || 0, 0, e[9] || 0], k * 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aFarbe', new THREE.BufferAttribute(F, 3)); g.setAttribute('aArt', new THREE.BufferAttribute(A, 4)); g.setAttribute('aRicht', new THREE.BufferAttribute(R, 3));
    const m = new THREE.Points(g, punktMat()); m.frustumCulled = false; m.material.uniforms.uGr.value = gr; gruppe.add(m); schichten.push({ m, ab }); return m;
  }
  function faeden(L, ab) { // L: [x0,y0,z0,x1,y1,z1, farbe, phase] als Strecken, in drei Stücken mit leichtem Schwung
    const P = [], F = [], Uu = [];
    for (const [x0, y0, z0, x1, y1, z1, f, ph] of L) {
      const n = 4, ox = (z1 - z0) * 0.12 * Math.sin(ph * 17), oz = -(x1 - x0) * 0.12 * Math.sin(ph * 17);
      let px = x0, py = y0, pz = z0;
      for (let k = 1; k <= n; k++) { const u = k / n, b = Math.sin(u * Math.PI), x = x0 + (x1 - x0) * u + ox * b, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u + oz * b;
        P.push(px, py, pz, x, y, z); F.push(f.r, f.g, f.b, f.r, f.g, f.b); Uu.push((k - 1) / n, ph, u, ph); px = x; py = y; pz = z; }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aFarbe', new THREE.Float32BufferAttribute(F, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(Uu, 2));
    const m = new THREE.LineSegments(g, fadenMat()); m.frustumCulled = false; gruppe.add(m); schichten.push({ m, ab }); return m;
  }

  function boegen(n, nSeg, ab) { // Antwortbögen: Lage und Farbe setzt tiere() in jedem Bild
    const m = n * nSeg * 2, P = new Float32Array(m * 6).fill(-999), F = new Float32Array(m * 6), Uu = [];
    for (let a = 0; a < n; a++) { const ph = Math.random(); for (let st = 0; st < 2; st++) for (let k = 0; k < nSeg; k++) Uu.push(k / nSeg, ph, (k + 1) / nSeg, ph); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aFarbe', new THREE.BufferAttribute(F, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(Uu, 2));
    const mm = new THREE.LineSegments(g, fadenMat()); mm.frustumCulled = false; gruppe.add(mm); schichten.push({ m: mm, ab }); mm.userData = { n, nSeg }; return mm;
  }

  function start(hier) {
    stop(); an = true; gruppe.visible = true; zeigt = [];
    const w = env.w(), S = env.S, T = env.T, W = env.W, sk = id => (w.skills || {})[id] || 0, R = 30;
    const beob = sk('beobachten'), deut = sk('deuten'), lau = sk('lauschen'), jag = sk('jagen'), pilz = sk('pilze');
    const flaechen = []; w.tiles.forEach((t, i) => { const cx = (i % W + 0.5) * T, cz = (Math.floor(i / W) + 0.5) * T; if (Math.hypot(cx - hier.x, cz - hier.z) < R + 17) flaechen.push([t, i, cx, cz]); });
    const nah = (x, z) => Math.hypot(x - hier.x, z - hier.z) < R;
    // Stimmen: jede Stimme ein Licht (immer, Lauschen ist der Anfang)
    zeigt.push('Stimmen');
    wer.klang = []; wer.spuren = new Map();
    wer.klangM = punkte(Array.from({ length: 90 }, () => [0, -999, 0, C('#000'), 0, Math.random(), 0.5]), 0, 1);
    wer.lied = new Map(); wer.rufe = []; wer.boegen = [];
    if (lau >= 2) { wer.fadenM = boegen(24, 12, 0.12); wer.funkenM = punkte(Array.from({ length: 24 }, () => [0, -999, 0, C('#000'), 0, Math.random(), 0]), 0.12, 1); zeigt.push('wer wem antwortet'); }
    if (jag >= 2) { wer.spurM = faeden(Array.from({ length: 160 }, () => [0, -999, 0, 0, -999, 0, C('#000'), Math.random()]), 0.2); zeigt.push('Fährten'); }
    // Boden: Wasser und Stickstoff steigen auf und ziehen hangab (Bodensonde)
    if (beob >= 2) {
      const L = [];
      for (const [t, i, cx, cz] of flaechen) { if (t.t === 'bach') continue; const r = zufall(i * 977 + 13);
        const nW = Math.round(Math.min(1, t.water || 0) * 40), nN = Math.round(Math.min(1, (t.n || 0) * 6) * 40);
        for (let k = 0; k < nW + nN; k++) { const x = cx + (r() - 0.5) * T, z = cz + (r() - 0.5) * T; if (!nah(x, z)) continue; const y = env.hoehe(x, z);
          const gx = env.hoehe(x + 1, z) - env.hoehe(x - 1, z), gz = env.hoehe(x, z + 1) - env.hoehe(x, z - 1), gl = Math.hypot(gx, gz) || 1;
          L.push([x, y, z, k < nW ? FARBE.wasser : FARBE.stick, 1, r(), 0.22 + r() * 0.16, 0.8 + r() * 1.2, -gx / gl * Math.min(1, gl * 2), -gz / gl * Math.min(1, gl * 2)]); }
      }
      if (L.length) { punkte(L, 0.1); zeigt.push('Wasser und Stickstoff im Boden'); }
    }
    // Pilzfäden zwischen Gehölzen und im Boden, Nährstoffe wandern als Lichtpulse (Mikroskop)
    if (beob >= 3) {
      const knoten = [], L = [];
      for (const [t, i, cx, cz] of flaechen) { const f = Math.min(1, t.fungi || 0); if (f < 0.15) continue; const r = zufall(i * 331 + 7);
        for (let k = 0, n = Math.round(f * 12 + Math.min(9, t.netz || 0)); k < n; k++) { const x = cx + (r() - 0.5) * T, z = cz + (r() - 0.5) * T; if (nah(x, z)) knoten.push([x, z, f]); } }
      for (const b of [...env.baeume(), ...env.straeucher()]) if (nah(b.x, b.z)) knoten.push([b.x, b.z, 1]);
      if (pilz >= 1) for (const p of env.pilze()) if (nah(p.x, p.z)) knoten.push([p.x, p.z, 1]);
      const gesehen = new Set();
      knoten.forEach((a, ia) => {
        const nb = knoten.map((b, ib) => [ib, Math.hypot(b[0] - a[0], b[1] - a[1])]).filter(([ib, d]) => ib !== ia && d < 7.5).sort((p, q) => p[1] - q[1]).slice(0, 3);
        for (const [ib] of nb) { const k = ia < ib ? ia + ':' + ib : ib + ':' + ia; if (gesehen.has(k) || L.length > 700) continue; gesehen.add(k); const b = knoten[ib];
          L.push([a[0], env.hoehe(a[0], a[1]) + 0.05, a[1], b[0], env.hoehe(b[0], b[1]) + 0.05, b[1], FARBE.faden, Math.random()]); }
      });
      if (L.length) { faeden(L, 0.22); zeigt.push('Pilzfäden');
        const perlen = []; for (const e of L) for (let k = 1; k < 4; k++) { const u = k / 4; perlen.push([e[0] + (e[3] - e[0]) * u, e[1] + (e[4] - e[1]) * u, e[2] + (e[5] - e[2]) * u, FARBE.faden, 2, Math.random(), 0.06]); } // Perlen an den Fäden, damit man sie sieht
        punkte(perlen, 0.22); }
      // schlafende Samen im Boden
      const S2 = [];
      for (const [t, i, cx, cz] of flaechen) { const sum = Object.values(t.pseed || {}).reduce((a, b) => a + b, 0); const r = zufall(i * 71 + 3);
        for (let k = 0, n = Math.min(30, Math.round(sum * 5)); k < n; k++) { const x = cx + (r() - 0.5) * T, z = cz + (r() - 0.5) * T; if (nah(x, z)) S2.push([x, env.hoehe(x, z) + 0.03, z, FARBE.samen, 2, r(), 0.07]); } }
      if (S2.length) { punkte(S2, 0.28); zeigt.push('schlafende Samen'); }
    }
    // was das Wachsen gerade begrenzt (Bodenanalyse)
    if (beob >= 5) {
      const L = [];
      for (const [t, i, cx, cz] of flaechen) { const f = FARBE[t.limit]; if (!f) continue; const r = zufall(i * 19 + 5);
        for (let k = 0; k < 10; k++) { const x = cx + (r() - 0.5) * T, z = cz + (r() - 0.5) * T; if (nah(x, z)) L.push([x, env.hoehe(x, z) + 0.2, z, f, 2, r(), 1.6]); } }
      if (L.length) { punkte(L, 0.34, 1); zeigt.push('was das Wachsen begrenzt'); }
    }
    // Zeigerpflanzen leuchten in der Farbe dessen, was sie anzeigen (Deuten)
    if (deut >= 1) {
      const L = [];
      for (const p of env.kraeuter(hier.x, hier.z, 14)) { const P = S.PLANTS[p.id]; if (!P || !P.wz) continue; const z = P.wz; let f = null;
        if (z.N != null && z.N >= 7) f = FARBE.naehr; else if (z.N != null && z.N <= 3) f = FARBE.mager; else if (z.F != null && z.F >= 7) f = FARBE.feucht;
        if (deut >= 2 && !f) { if (z.R != null && z.R <= 3) f = FARBE.sauer; else if (z.R != null && z.R >= 8) f = FARBE.kalk; }
        if (f && L.length < 300) L.push([p.x, p.y + p.h * 0.9, p.z, f, 0, Math.random(), 0.2]); }
      if (L.length) { punkte(L, 0.15); zeigt.push('Zeigerpflanzen'); }
    }
    // Pilze als Knoten im Netz
    if (pilz >= 1) { const L = env.pilze().filter(p => nah(p.x, p.z)).map(p => [p.x, p.y + 0.1, p.z, FARBE.Pilz, 0, Math.random(), 0.45]); if (L.length) { punkte(L, 0.2); zeigt.push('Pilze'); } }
    return zeigt;
  }
  function stop() { for (const { m } of schichten) { gruppe.remove(m); m.geometry.dispose(); m.material.dispose(); } schichten = []; an = false; gruppe.visible = false; wer = { klang: [], spuren: new Map(), lied: new Map(), rufe: [], boegen: [] }; }

  // Stimmen und Fährten bewegen sich mit den Tieren
  let spurT = 0;
  function tiere(dt, hier) {
    const S = env.S, jetzt = performance.now() / 1000, geht = c => !PILZGRUPPE.has(c.id) && c.id !== 'kreuzspinne';
    // die sichtbaren Tiere und dazu die verborgenen: der Vogel tief in der Krone singt auch
    const B = env.tierwelt().filter(c => c.ref && !c.spur && geht(c)), drin = new Set(B.map(c => c.ref)), alle = env.alle ? env.alle() : [];
    for (const e of alle) if (!drin.has(e) && geht(e) && e.x != null && !(e.a && e.a.form === 'unsichtbar' && !(e.singtBis > jetzt))) B.push({ ref: e, id: e.id, x: e.x, y: e.y, z: e.z, gr: ((e.a && e.a.gr) || 0.15) * (e.gr || 1) });
    const d2 = c => (c.x - hier.x) ** 2 + (c.z - hier.z) ** 2;
    const L = B.filter(c => d2(c) < 35 * 35 || (c.ref.singtBis > jetzt && d2(c) < 90 * 90)).sort((a, b) => d2(a) - d2(b)).slice(0, 90);
    const M = wer.klangM; if (!M) return;
    const P = M.geometry.attributes.position, F = M.geometry.attributes.aFarbe, A = M.geometry.attributes.aArt;
    for (let k = 0; k < 90; k++) { const c = L[k]; if (!c) { P.setXYZ(k, 0, -999, 0); continue; } const sp = S.SP[c.id], f = FARBE[sp && sp.group] || FARBE.Pilz;
      const sing = c.ref.singtBis > jetzt ? 0.5 + 0.5 * Math.sin(jetzt * 9) : 0; // wer gerade singt, leuchtet auf
      P.setXYZ(k, c.x, c.y + 0.1, c.z); F.setXYZ(k, f.r + (1 - f.r) * sing * 0.5, f.g + (1 - f.g) * sing * 0.5, f.b + (1 - f.b) * sing * 0.5);
      A.setZ(k, Math.max(0.25, Math.min(1.4, (c.gr || 0.2) * 3)) * (1 + 1.3 * sing)); }
    P.needsUpdate = F.needsUpdate = A.needsUpdate = true;
    if (wer.fadenM) { // wer wem antwortet: singt eine Stimme, kurz nachdem eine andere derselben Art sang, spannt sich ein Bogen von der ersten zur zweiten
      for (const e of alle) { if (!(e.singtBis > jetzt) || wer.lied.get(e) === e.singtBis || !geht(e)) continue;
        wer.lied.set(e, e.singtBis);
        if (Math.hypot(e.x - hier.x, e.z - hier.z) > 160) continue;
        const vor = wer.rufe.filter(r => r.e !== e && r.e.id === e.id && jetzt - r.t < 12 && Math.hypot(r.e.x - e.x, r.e.z - e.z) < 170).pop();
        if (vor && !wer.boegen.some(b => b.a === vor.e && b.b === e && jetzt - b.t0 < 3)) { const sp = S.SP[e.id]; wer.boegen.push({ a: vor.e, b: e, t0: jetzt, f: FARBE[sp && sp.group] || FARBE.Pilz }); }
        wer.rufe.push({ e, t: jetzt });
      }
      wer.rufe = wer.rufe.filter(r => jetzt - r.t < 15); wer.boegen = wer.boegen.filter(b => jetzt - b.t0 < 9).slice(-24);
      const G = wer.fadenM.geometry.attributes.position, FF = wer.fadenM.geometry.attributes.aFarbe, { n, nSeg } = wer.fadenM.userData;
      const FP = wer.funkenM.geometry.attributes.position, FC = wer.funkenM.geometry.attributes.aFarbe, FA = wer.funkenM.geometry.attributes.aArt;
      for (let a = 0; a < n; a++) { const bg = wer.boegen[a], i0 = a * nSeg * 2 * 2;
        if (!bg) { for (let i = i0; i < i0 + nSeg * 4; i++) G.setXYZ(i, 0, -999, 0); FP.setXYZ(a, 0, -999, 0); continue; }
        const alt = jetzt - bg.t0, al = Math.min(1, alt / 0.5) * (1 - Math.max(0, Math.min(1, (alt - 7) / 2)));
        const ax = bg.a.x, ay = bg.a.y + 0.2, az = bg.a.z, bx = bg.b.x, by = bg.b.y + 0.2, bz = bg.b.z, d = Math.hypot(bx - ax, bz - az), h = 1 + Math.min(10, d * 0.2);
        const pt = u => [ax + (bx - ax) * u, ay + (by - ay) * u + Math.sin(u * Math.PI) * h, az + (bz - az) * u];
        let i = i0;
        for (let st = 0; st < 2; st++) for (let k = 0; k < nSeg; k++) { const p0 = pt(k / nSeg), p1 = pt((k + 1) / nSeg), dy = st * 0.16;
          G.setXYZ(i, p0[0], p0[1] + dy, p0[2]); G.setXYZ(i + 1, p1[0], p1[1] + dy, p1[2]);
          FF.setXYZ(i, bg.f.r * al, bg.f.g * al, bg.f.b * al); FF.setXYZ(i + 1, bg.f.r * al, bg.f.g * al, bg.f.b * al); i += 2; }
        const f = pt(Math.min(1, alt / 1.8)); // ein Funke wandert von der ersten Stimme zur antwortenden
        FP.setXYZ(a, ...f); FC.setXYZ(a, bg.f.r, bg.f.g, bg.f.b); FA.setZ(a, 0.9 * al);
      }
      G.needsUpdate = FF.needsUpdate = FP.needsUpdate = FC.needsUpdate = FA.needsUpdate = true;
    }
    if (wer.spurM) { // Fährten: wo die Säugetiere gegangen sind
      spurT -= dt;
      if (spurT <= 0) { spurT = 0.35; for (const c of L) { if ((S.SP[c.id] || {}).group !== 'Säugetier') continue; const s = wer.spuren.get(c.ref) || []; const l = s[s.length - 1]; if (!l || Math.hypot(l[0] - c.x, l[2] - c.z) > 0.25) s.push([c.x, env.hoehe(c.x, c.z) + 0.04, c.z]); if (s.length > 40) s.shift(); wer.spuren.set(c.ref, s); } }
      const G = wer.spurM.geometry.attributes.position, FF = wer.spurM.geometry.attributes.aFarbe; let i = 0;
      for (const s of wer.spuren.values()) for (let k = 1; k < s.length && i < G.count - 1; k++) { G.setXYZ(i, ...s[k - 1]); G.setXYZ(i + 1, ...s[k]); FF.setXYZ(i, FARBE.spur.r, FARBE.spur.g, FARBE.spur.b); FF.setXYZ(i + 1, FARBE.spur.r, FARBE.spur.g, FARBE.spur.b); i += 2; }
      for (; i < G.count; i++) G.setXYZ(i, 0, -999, 0); G.needsUpdate = FF.needsUpdate = true;
    }
  }
  function update(dt, k, wild, zeit, hier) {
    if (!an) return;
    U.uZeit.value = zeit; U.uWild.value = wild;
    for (const { m, ab } of schichten) m.material.uniforms.uA.value = Math.max(0, Math.min(1, (k - ab) / 0.15)) * (0.85 + 0.15 * Math.min(1, wild));
    tiere(dt, hier);
  }
  return { gruppe, start, stop, update, an: () => an };
}
