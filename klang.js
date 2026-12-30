// Lauschendes Tal zu Fuß – Klangebene (Stufe 2)
// Kein einziger Klang ist aufgenommen. Alles wird im Gerät erzeugt und aus dem Modell gespeist:
// wer im Tal lebt, wo er lebt (Eignung je Feld), wann er aktiv ist, und wie das Wetter des Tages ist.
// Jedes Tier ist ein Einzelwesen mit eigener Stimmlage, eigenem Tempo und eigenen Motiven.
// Darauf kann später die Vererbung von Ruf-Eigenheiten aufbauen.

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = Math.random;
const pick = a => a[Math.floor(R() * a.length)];

export function machKlang(env) {
  let ctx = null, an = true, fokus = 0, fokusZiel = 0, stummZiel = 1;
  let master, muffle, bettBus, evBus, hallIn, schrittBus, weiss, rosa, braun;
  const K = { untertitel: true };
  let zirper = [], zirpMitte = null, spawnSchluessel = '', aktiv = 0;
  let boee = 0.7, boeeZiel = 0.7, boeeT = 0, flatter = 0, umg = null, umgT = 0, schedT = -1;
  const B = {}; // Betten (Dauerklänge)
  const zuletztText = {};

  // ---------- Aufbau ----------
  function puffer(art) {
    const n = ctx.sampleRate * 3, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const x = R() * 2 - 1;
      if (art === 'w') d[i] = x;
      else if (art === 'p') { b0 = 0.99886 * b0 + x * 0.0555179; b1 = 0.99332 * b1 + x * 0.0750759; b2 = 0.969 * b2 + x * 0.153852; b3 = 0.8665 * b3 + x * 0.3104856; b4 = 0.55 * b4 + x * 0.5329522; b5 = -0.7616 * b5 - x * 0.016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + x * 0.5362) * 0.11; b6 = x * 0.115926; }
      else { last = (last + 0.02 * x) / 1.02; d[i] = last * 3.5; }
    }
    return b;
  }
  function hallImpuls(sek) {
    const n = Math.floor(ctx.sampleRate * sek), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp = lp * 0.6 + (R() * 2 - 1) * 0.4; d[i] = lp * Math.pow(1 - i / n, 3.2) * (i < 200 ? i / 200 : 1); } }
    return b;
  }
  const bq = (typ, f, q = 0.7, g = 0) => { const b = ctx.createBiquadFilter(); b.type = typ; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; };
  const setze = (p, v, tc = 0.3) => { p.setTargetAtTime(v, ctx.currentTime, tc); };
  function setPos(p, x, y, z) { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); }
  function panner(x, y, z, ref = 6, roll = 1) { const p = ctx.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll; p.maxDistance = 10000; setPos(p, x, y, z); return p; }
  function bett(buf, filter, pan) {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
    let n = s; for (const f of filter) { n.connect(f); n = f; }
    const g = ctx.createGain(); g.gain.value = 0; n.connect(g);
    if (pan) { g.connect(pan); pan.connect(bettBus); } else g.connect(bettBus);
    s.start(0, R() * 2.5); return { g, f: filter, p: pan };
  }
  function bau() {
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.01; comp.release.value = 0.25;
    muffle = bq('lowpass', 18000, 0.5);
    muffle.connect(master); master.connect(comp); comp.connect(ctx.destination);
    bettBus = ctx.createGain(); bettBus.gain.value = 1.5; evBus = ctx.createGain(); schrittBus = ctx.createGain(); schrittBus.gain.value = 1.5;
    bettBus.connect(muffle); evBus.connect(muffle); schrittBus.connect(muffle);
    const hall = ctx.createConvolver(); hall.buffer = hallImpuls(1.7); hallIn = ctx.createGain(); hallIn.gain.value = 0.25; hallIn.connect(hall); hall.connect(muffle);
    weiss = puffer('w'); rosa = puffer('p'); braun = puffer('b');
    // Wind über Gras: Rauschen und feines Wispern
    B.wiese = bett(rosa, [bq('bandpass', 1500, 0.55)]);
    B.wispern = bett(weiss, [bq('bandpass', 4200, 1.1), bq('highshelf', 6000, 0.7, -6)]);
    // Wind in den Kronen: tiefes Rauschen der Wipfel
    B.wald = bett(braun, [bq('lowpass', 650, 0.6), bq('peaking', 320, 0.8, 4)]);
    B.blaetter = bett(rosa, [bq('bandpass', 2600, 0.8)]);
    // Wind an Kanten und kahlen Zweigen: ein dünnes Pfeifen; Wind an den Ohren
    B.pfeifen = bett(weiss, [bq('bandpass', 1150, 9)]);
    B.ohr = bett(braun, [bq('lowpass', 160, 0.7)]);
    // Bach: ein Klang, der immer am nächsten Punkt des Bachs steht
    B.bachPan = panner(0, 0, 0, 7, 1.15);
    B.bach = bett(weiss, [bq('bandpass', 900, 0.45), bq('lowshelf', 300, 0.7, 6)], B.bachPan);
    B.bachTief = bett(braun, [bq('lowpass', 420, 0.7)], B.bachPan);
    B.bachIn = ctx.createGain(); B.bachIn.connect(B.bachPan);
    // Teich: leises Plätschern am Ufer
    B.teichPan = panner(0, 0, 0, 5, 1.4);
    B.teich = bett(braun, [bq('bandpass', 380, 1.2)], B.teichPan);
    // Regen: Rauschen auf Wiese und auf Laub
    B.regen = bett(weiss, [bq('highpass', 450, 0.5), bq('lowpass', 7000, 0.4)]);
    B.regenTief = bett(braun, [bq('lowpass', 900, 0.5)]);
    B.regenLaub = bett(rosa, [bq('bandpass', 3800, 0.9)]);
    B.tropfen = ctx.createGain(); B.tropfen.connect(bettBus);
    // Summen vieler Insekten über blühender Fläche
    B.summ = summBank(null);
    // Summen an einem blühenden Baum
    B.baumPan = panner(0, 0, 0, 6, 1.2);
    B.baum = summBank(B.baumPan);
  }
  function summBank(pan) {
    const g = ctx.createGain(); g.gain.value = 0; const lp = bq('lowpass', 1400, 0.6), bp = bq('peaking', 480, 1.2, 5);
    const am = ctx.createGain(); am.gain.value = 0.7; const amO = ctx.createOscillator(); amO.frequency.value = 7.3; const amG = ctx.createGain(); amG.gain.value = 0.3; amO.connect(amG).connect(am.gain); amO.start();
    for (const f of [168, 191, 206, 229, 247, 139]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * (0.98 + R() * 0.04);
      const v = ctx.createOscillator(); v.frequency.value = 0.3 + R() * 0.9; const vg = ctx.createGain(); vg.gain.value = f * 0.03; v.connect(vg).connect(o.frequency); v.start();
      const og = ctx.createGain(); og.gain.value = 0.05; o.connect(og).connect(lp); o.start();
    }
    lp.connect(bp).connect(am).connect(g);
    if (pan) { g.connect(pan); pan.connect(bettBus); } else g.connect(bettBus);
    return { g };
  }

  // ---------- Bausteine für Ereignisse ----------
  // Ein Ereignis klingt an einem Ort. Ab einiger Entfernung fehlen die Höhen, wie draußen.
  let hier = { x: 0, y: 0, z: 0, fx: 0, fz: -1 };
  function quelle(x, y, z, laut, dauer, ref = 6, hall = 0.25) {
    const g = ctx.createGain(); g.gain.value = laut;
    const d = Math.hypot(x - hier.x, y - hier.y, z - hier.z); let n = g;
    if (d > 30) { const lp = bq('lowpass', clamp(22000 * 30 / d, 900, 20000), 0.5); g.connect(lp); n = lp; }
    const p = panner(x, y, z, ref, 1.05); n.connect(p); p.connect(evBus);
    let hs = null; if (hall > 0) { hs = ctx.createGain(); hs.gain.value = hall; p.connect(hs); hs.connect(hallIn); }
    aktiv++; setTimeout(() => { aktiv--; try { p.disconnect(); if (hs) hs.disconnect(); } catch (e) {} }, (dauer + 2.5) * 1000);
    g.pan = p; return g;
  }
  function huelle(g, t, d, a, an = 0.012, ab = 0.3) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a, t + Math.min(an, d * 0.3));
    g.gain.setValueAtTime(a, t + d * (1 - ab)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  }
  function ton(o, t, d, f0, f1, a, typ = 'sine', vib = 0, vibF = 30) {
    const s = ctx.createOscillator(); s.type = typ; s.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) s.frequency.exponentialRampToValueAtTime(f1, t + d);
    if (vib) { const l = ctx.createOscillator(); l.frequency.value = vibF; const lg = ctx.createGain(); lg.gain.value = f0 * vib; l.connect(lg).connect(s.frequency); l.start(t); l.stop(t + d + 0.05); }
    const g = ctx.createGain(); huelle(g, t, d, a); s.connect(g).connect(o); s.start(t); s.stop(t + d + 0.03);
  }
  // Pfiff mit leiser Oberwelle, klingt mehr nach Vogel als ein reiner Sinus
  function pfiff(o, t, d, f0, f1, a, vib = 0) { ton(o, t, d, f0, f1, a, 'sine', vib, 28); ton(o, t, d, f0 * 2, f1 * 2, a * 0.12); }
  function rausch(o, t, d, f, q, a, f1 = 0, typ = 'bandpass', buf = weiss) {
    const s = ctx.createBufferSource(); s.buffer = buf; const b = ctx.createBiquadFilter(); b.type = typ; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + d); b.Q.value = q;
    s.loop = d > 0.4; const g = ctx.createGain(); huelle(g, t, d, a, 0.004, 0.6); s.connect(b).connect(g).connect(o); s.start(t, R() * 2.5, d + 0.05);
  }
  // Rauer Ruf: Sägezahn durch zwei Formanten, dazu Rauschen (Krähe, Ente, Gans, Reiher, Reh)
  function krah(o, t, d, f, a, rau = 0.5, f1 = 0) {
    const s = ctx.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f * 1.04, t); s.frequency.linearRampToValueAtTime(f1 || f * 0.9, t + d);
    const l = ctx.createOscillator(); l.frequency.value = 35 + R() * 35; const lg = ctx.createGain(); lg.gain.value = f * 0.1 * rau; l.connect(lg).connect(s.frequency); l.start(t); l.stop(t + d + 0.05);
    const g = ctx.createGain(); huelle(g, t, d, a, 0.02, 0.35);
    const f1b = bq('bandpass', f * 2.3, 3), f2b = bq('bandpass', f * 4.2, 4); s.connect(f1b).connect(g); s.connect(f2b).connect(g); g.connect(o);
    s.start(t); s.stop(t + d + 0.03);
    if (rau > 0.3) rausch(o, t, d, f * 3, 1.2, a * 0.35 * rau);
  }
  // Blöken: Sägezahn mit Tremolo durch zwei Formanten (Schaf tief und weich, Ziege höher und zitternder)
  function maeh(o, t, d, f, a, tremF, tremT) {
    const s2 = ctx.createOscillator(); s2.type = 'sawtooth'; s2.frequency.setValueAtTime(f, t); s2.frequency.linearRampToValueAtTime(f * 0.92, t + d);
    const l = ctx.createOscillator(); l.frequency.value = tremF; const lg = ctx.createGain(); lg.gain.value = f * tremT; l.connect(lg).connect(s2.frequency);
    const g = ctx.createGain(); huelle(g, t, d, a, 0.05, 0.35); const b1 = bq('bandpass', f * 2.1, 3), b2 = bq('bandpass', f * 5.5, 4);
    s2.connect(b1).connect(g); s2.connect(b2).connect(g); g.connect(o); s2.start(t); l.start(t); s2.stop(t + d + 0.05); l.stop(t + d + 0.05);
  }
  function klick(o, t, f, a, d = 0.006) { rausch(o, t, d, f, 2, a, 0, 'bandpass'); }

  // ---------- Stimmen der Tiere ----------
  // e = das Einzeltier: e.p Stimmlage, e.v Tempo, e.m eigene Motive (fest je Tier)
  const motive = (e, n, bau) => { if (!e.m) { const r = rng(e.seed); e.m = Array.from({ length: n }, () => bau(r)); } return e.m; };
  const S = {
    amsel(o, t, e) { // flötende Strophen aus eigenen Motiven, am Ende ein leises Zwitschern
      const M = motive(e, 5, r => Array.from({ length: 3 + Math.floor(r() * 4) }, () => [1300 + r() * 1300, 0.8 + r() * 0.5, 0.08 + r() * 0.17]));
      let x = t; for (const [f, g, d] of pick(M)) { pfiff(o, x, d / e.v, f * e.p, f * g * e.p, 0.22, 0.01); x += (d + 0.05) / e.v; }
      for (let i = 0, n = 3 + Math.floor(R() * 5); i < n; i++) { const f = 3200 + R() * 2200; ton(o, x, 0.035, f, f * 0.8, 0.05); x += 0.045; }
      return x - t;
    },
    singdrossel(o, t, e) { // jede Phrase zwei- bis viermal
      const M = motive(e, 7, r => ({ n: 1 + Math.floor(r() * 3), f: 1800 + r() * 2600, g: 0.7 + r() * 0.6, d: 0.05 + r() * 0.1 }));
      let x = t; for (let k = 0; k < 3; k++) { const m = pick(M), w = 2 + Math.floor(R() * 3); for (let j = 0; j < w; j++) { for (let i = 0; i < m.n; i++) { pfiff(o, x, m.d, m.f * e.p, m.f * m.g * e.p, 0.2); x += m.d + 0.03; } x += 0.12 / e.v; } x += 0.35; }
      return x - t;
    },
    buchfink(o, t, e) { // Triller abwärts, schneller werdend, dann „zia-zia“ und ein Schlussschnörkel
      let x = t, n = 7 + Math.floor(R() * 4), f = 4600 * e.p, dt = 0.085 / e.v;
      for (let i = 0; i < n; i++) { ton(o, x, 0.045, f, f * 0.82, 0.16); f *= 0.965; x += dt; dt *= 0.94; }
      for (let i = 0; i < 3; i++) { ton(o, x, 0.07, 2900 * e.p, 3900 * e.p, 0.18); x += 0.1; }
      ton(o, x, 0.12, 5200 * e.p, 1900 * e.p, 0.2); return x - t + 0.15;
    },
    zaunkoenig(o, t, e) { // erstaunlich laut für so einen kleinen Vogel: schnelle Tonfolgen, ein schnurrender Triller in der Mitte, ein schmetternder Schluss
      let x = t; for (let i = 0, n = 6 + Math.floor(R() * 4); i < n; i++) { const f = (4200 + R() * 2600) * e.p; pfiff(o, x, 0.05, f, f * (0.85 + R() * 0.3), 0.3); x += 0.075; }
      const ft = (5000 + R() * 900) * e.p; for (let i = 0; i < 14; i++) { ton(o, x, 0.024, ft, ft * 0.9, 0.26); x += 0.031; }
      for (let i = 0, n = 5 + Math.floor(R() * 3); i < n; i++) { const f = (3800 + R() * 3000) * e.p; pfiff(o, x, 0.06, f, f * 1.1, 0.3); x += 0.08; }
      for (let i = 0; i < 10; i++) { ton(o, x, 0.022, 6200 * e.p, 5600 * e.p, 0.26); x += 0.028; }
      return x - t;
    },
    rotkehlchen(o, t, e) { // dünne, perlende Kaskade
      let x = t; for (let i = 0, n = 10 + Math.floor(R() * 10); i < n; i++) { const f = (2600 + R() * 4400) * e.p, d = 0.03 + R() * 0.1; pfiff(o, x, d, f, f * (0.8 + R() * 0.45), 0.1); x += d + 0.02 + R() * 0.05; }
      return x - t;
    },
    moenchsgrasmuecke(o, t, e) { // leises Schwätzen, dann laut und flötend
      let x = t; for (let i = 0; i < 12; i++) { const f = 3000 + R() * 2500; ton(o, x, 0.04, f * e.p, f * 0.9 * e.p, 0.04); x += 0.06; }
      const M = motive(e, 3, r => Array.from({ length: 5 }, () => [1700 + r() * 1300, 0.85 + r() * 0.4]));
      for (const [f, g] of pick(M)) { pfiff(o, x, 0.14, f * e.p, f * g * e.p, 0.22); x += 0.17; }
      return x - t;
    },
    feldlerche(o, t, e) { // ein Stück aus dem langen Gesang hoch über dem Feld
      let x = t; for (let i = 0; i < 40; i++) { const f = (2600 + R() * 3600) * e.p; if (R() < 0.25) { for (let j = 0; j < 4; j++) { ton(o, x, 0.022, f, f * 1.05, 0.1); x += 0.03; } } else { ton(o, x, 0.05 + R() * 0.06, f, f * (0.75 + R() * 0.5), 0.12); x += 0.07 + R() * 0.05; } }
      return x - t;
    },
    kuckuck(o, t, e) { // je aufgeregter, desto schneller, länger, etwas höher, manchmal „ku-ku-kuck“
      const er = e.erreg || 0, p = e.p * (1 + 0.03 * er), takt = 1.05 / e.v / (1 + 0.3 * er);
      let x = t; for (let i = 0, n = 4 + Math.floor(R() * 6 + er * 7); i < n; i++) {
        if (er > 0.4 && R() < er * 0.35) { ton(o, x, 0.13, 690 * p, 660 * p, 0.28); ton(o, x + 0.2, 0.13, 690 * p, 660 * p, 0.28); ton(o, x + 0.42, 0.3, 545 * p, 520 * p, 0.3); x += takt * 1.3; }
        else { ton(o, x, 0.2, 690 * p, 650 * p, 0.3, 'sine', 0.004, 6); ton(o, x + 0.32, 0.36, 545 * p, 520 * p, 0.3); x += takt; }
      }
      return x - t;
    },
    kuckucksweibchen(o, t, e) { let x = t; for (let i = 0; i < 18; i++) { ton(o, x, 0.045, 2300 * e.p * (1 - i * 0.008), 2000 * e.p, 0.12, 'triangle'); x += 0.065; } return x - t; },
    braunkehlchen(o, t, e) { // kurze, kratzige Strophe aus Pfiffen und Schnarrlauten, oft mit Nachgeahmtem
      let x = t; for (let i = 0, n = 6 + Math.floor(R() * 5); i < n; i++) { const k = R(); if (k < 0.5) { const f = (2400 + R() * 2600) * e.p; ton(o, x, 0.06, f, f * (0.8 + R() * 0.4), 0.11, 'triangle'); x += 0.09; } else if (k < 0.8) { rausch(o, x, 0.07, 4200, 3, 0.07); x += 0.09; } else { pfiff(o, x, 0.12, 3200 * e.p, 2600 * e.p, 0.1); x += 0.15; } }
      return x - t + 0.2;
    },
    rebhuhn(o, t, e) { // ein raues, knarrendes „girrhäk“ in der Dämmerung
      rausch(o, t, 0.22, 2200, 2, 0.08); ton(o, t, 0.22, 1100 * e.p, 2000 * e.p, 0.12, 'sawtooth', 0.4, 45); ton(o, t + 0.25, 0.16, 1900 * e.p, 1500 * e.p, 0.1, 'sawtooth', 0.3, 45); return 0.5;
    },
    wendehals(o, t, e) { // eine Reihe nasaler „gjä“, fast wie ein Falke, leicht abfallend
      let x = t; const n = 10 + Math.floor(R() * 6); for (let i = 0; i < n; i++) { const f = (1450 - i * 18) * e.p; ton(o, x, 0.11, f * 0.85, f, 0.12, 'triangle', 0.15, 30); x += 0.19; }
      return x - t + 0.3;
    },
    kiebitz(o, t, e) { // „kie-witt“, gepresst und gleitend
      ton(o, t, 0.16, 650 * e.p, 1500 * e.p, 0.14, 'triangle', 0.02, 60); rausch(o, t, 0.16, 1400, 2, 0.03); ton(o, t + 0.2, 0.11, 1250 * e.p, 1700 * e.p, 0.13, 'triangle'); return 0.4;
    },
    star(o, t, e) { // Pfeifen, Schnalzen, Knarren, Nachgeahmtes
      let x = t; for (let i = 0; i < 6; i++) { const k = R(); if (k < 0.4) { const f = (1200 + R() * 3000) * e.p; pfiff(o, x, 0.25, f, f * (R() < 0.5 ? 0.5 : 1.6), 0.15); x += 0.32; } else if (k < 0.7) { for (let j = 0; j < 5; j++) { klick(o, x, 3000 + R() * 3000, 0.12); x += 0.04; } x += 0.1; } else { krah(o, x, 0.2, 900 * e.p, 0.06, 0.8); x += 0.28; } }
      return x - t;
    },
    haussperling(o, t, e) { let x = t; for (let i = 0, n = 3 + Math.floor(R() * 6); i < n; i++) { ton(o, x, 0.07, 3700 * e.p, 2900 * e.p, 0.12, 'triangle'); ton(o, x + 0.02, 0.05, 2900 * e.p, 3400 * e.p, 0.08); x += 0.24 + R() * 0.12; } return x - t; },
    hausrotschwanz(o, t, e) { let x = t; pfiff(o, x, 0.3, 3300 * e.p, 3000 * e.p, 0.14); x += 0.32; for (let i = 0; i < 4; i++) { ton(o, x, 0.05, 4200 * e.p, 3800 * e.p, 0.08); x += 0.07; } rausch(o, x, 0.45, 4500, 3, 0.09); return x - t + 0.5; },
    ringeltaube(o, t, e) { let x = t; for (let k = 0; k < 3; k++) { for (const [f, d] of [[400, 0.18], [440, 0.38], [410, 0.2], [400, 0.18], [395, 0.24]]) { ton(o, x, d, f * e.p, f * 0.97 * e.p, 0.26, 'sine', 0.01, 8); x += d + 0.08; } x += 0.5; } return x - t; },
    rabenkraehe(o, t, e) { let x = t; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { krah(o, x, 0.33, 520 * e.p, 0.3, 0.7); x += 0.62; } return x - t; },
    dohle(o, t, e) { let x = t; for (let i = 0, n = 1 + Math.floor(R() * 3); i < n; i++) { krah(o, x, 0.12, 980 * e.p, 0.22, 0.4, 1150 * e.p); x += 0.3; } return x - t; },
    elster(o, t, e) { let x = t; for (let i = 0, n = 6 + Math.floor(R() * 8); i < n; i++) { krah(o, x, 0.07, 1100 * e.p, 0.16, 0.9); rausch(o, x, 0.07, 2600, 1.5, 0.08); x += 0.085; } return x - t; },
    eichelhaeher(o, t, e) { krah(o, t, 0.38, 760 * e.p, 0.22, 1); rausch(o, t, 0.38, 2200, 0.8, 0.18); return 0.4; },
    stieglitz(o, t, e) { let x = t; for (let i = 0, n = 15 + Math.floor(R() * 15); i < n; i++) { const f = (3200 + R() * 3000) * e.p; ton(o, x, 0.05, f, f * (0.8 + R() * 0.5), 0.09); x += 0.06 + R() * 0.03; } return x - t; },
    neuntoeter(o, t, e) { let x = t; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { rausch(o, x, 0.08, 3000 * e.p, 2.5, 0.16); x += 0.2; } return x - t; },
    mauersegler(o, t, e) { // Rufe im Vorbeiflug hoch über dem Kopf
      let x = t; for (let i = 0; i < 3; i++) { ton(o, x, 0.35, 7200 * e.p, 6400 * e.p, 0.08, 'sawtooth', 0.04, 90); x += 0.45; } return x - t;
    },
    stockente(o, t, e) { let x = t, a = 0.3; for (let i = 0, n = 3 + Math.floor(R() * 4); i < n; i++) { krah(o, x, 0.18, 470 * e.p, a, 0.35); x += 0.24; a *= 0.82; } return x - t; },
    graugans(o, t, e) { let x = t; for (let i = 0, n = 2 + Math.floor(R() * 4); i < n; i++) { krah(o, x, 0.22, 390 * e.p, 0.3, 0.3, 430 * e.p); x += 0.34; } return x - t; },
    graureiher(o, t, e) { krah(o, t, 0.42, 380 * e.p, 0.32, 1); return 0.45; },
    storch(o, t, e) { let x = t; for (let i = 0; i < 40; i++) { rausch(o, x, 0.012, 1300, 4, 0.22); x += 0.05; } return x - t; },
    maeusebussard(o, t, e) { ton(o, t, 0.75, 2500 * e.p, 1800 * e.p, 0.14, 'sine', 0.02, 40); rausch(o, t, 0.75, 2300, 3, 0.03); return 0.8; },
    turmfalke(o, t, e) { let x = t; for (let i = 0; i < 7; i++) { ton(o, x, 0.065, 3300 * e.p, 3100 * e.p, 0.12, 'triangle'); x += 0.1; } return x - t; },
    baumfalke(o, t, e) { let x = t; for (let i = 0; i < 5; i++) { ton(o, x, 0.09, 2600 * e.p, 2450 * e.p, 0.12, 'triangle'); x += 0.15; } return x - t; },
    buntspecht(o, t, e) { // Trommeln im Frühling, sonst ein kurzes „kix“
      if (e.s === 0 && R() < 0.7) { let x = t, dt = 0.05 / e.v; for (let i = 0; i < 14; i++) { rausch(o, x, 0.025, 950 * e.p, 5, 0.35 * (1 - i / 22)); x += dt; dt *= 1.015; } return x - t; }
      ton(o, t, 0.04, 2100 * e.p, 1900 * e.p, 0.18, 'triangle'); return 0.1;
    },
    kleiber(o, t, e) { let x = t; for (let i = 0, n = 4 + Math.floor(R() * 5); i < n; i++) { pfiff(o, x, 0.09, 2300 * e.p, 3300 * e.p, 0.2); x += 0.19 / e.v; } return x - t; },
    lachmoewe(o, t, e) { krah(o, t, 0.4, 1150 * e.p, 0.22, 0.6, 950 * e.p); return 0.45; },
    bekassine(o, t, e) { // Meckern im Balzflug: ein bebendes Brummen
      const s = ctx.createOscillator(); s.frequency.value = 420 * e.p; const am = ctx.createGain(); const l = ctx.createOscillator(); l.frequency.value = 11; const lg = ctx.createGain(); lg.gain.value = 0.5; l.connect(lg).connect(am.gain); am.gain.value = 0.5;
      const g = ctx.createGain(); huelle(g, t, 1.8, 0.16, 0.6, 0.4); s.connect(am).connect(g).connect(o); s.start(t); l.start(t); s.stop(t + 1.9); l.stop(t + 1.9); return 1.9;
    },
    uhu(o, t, e) { ton(o, t, 0.28, 310 * e.p, 290 * e.p, 0.3); ton(o, t + 0.45, 0.55, 300 * e.p, 270 * e.p, 0.24); return 1.1; },
    // Waldkauz: das Männchen ein langes „huuu“, Pause, dann ein bebendes „hu-huhuhuhuu“; das Weibchen ein helles „kuwitt“
    waldkauz(o, t, e) { if (R() < 0.35) { ton(o, t, 0.3, 1450 * e.p, 1900 * e.p, 0.16, 'triangle'); return 0.35; }
      ton(o, t, 0.75, 540 * e.p, 500 * e.p, 0.22, 'sine', 0.008, 7); let x = t + 1.9; ton(o, x, 0.14, 520 * e.p, 500 * e.p, 0.15); x += 0.32;
      for (let i = 0; i < 5; i++) { ton(o, x, 0.08, 560 * e.p, 520 * e.p, 0.14); x += 0.11; } ton(o, x, 0.6, 560 * e.p, 480 * e.p, 0.18, 'sine', 0.02, 9); return x + 0.6 - t; },
    // Luchs: im Spätwinter ein heiseres, klagendes „auuu“
    luchs(o, t, e) { krah(o, t, 0.8, 420 * e.p, 0.22, 1, 300 * e.p); krah(o, t + 1.3, 0.6, 400 * e.p, 0.18, 1, 320 * e.p); return 2; },
    // Dachs: Schnaufen und Grunzen
    dachs(o, t, e) { let x = t; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { rausch(o, x, 0.16, 500, 2, 0.05); ton(o, x + 0.02, 0.1, 140 * e.p, 120 * e.p, 0.08, 'triangle'); x += 0.35 + R() * 0.2; } return x - t; },
    // Baummarder: ein keckerndes Fauchen
    baummarder(o, t, e) { let x = t; for (let i = 0; i < 9; i++) { krah(o, x, 0.045, 1100 * e.p, 0.12, 1); x += 0.06; } return x - t; },
    // Habicht: „kjak-kjak-kjak“
    habicht(o, t, e) { let x = t; for (let i = 0, n = 5 + Math.floor(R() * 4); i < n; i++) { ton(o, x, 0.12, 1500 * e.p, 1250 * e.p, 0.13, 'triangle'); x += 0.19; } return x - t; },
    // Sperber: ein schnelles, hohes „kikiki“
    sperber(o, t, e) { let x = t; for (let i = 0; i < 9; i++) { ton(o, x, 0.05, 2700 * e.p, 2600 * e.p, 0.1, 'triangle'); x += 0.08; } return x - t; },
    // Rotmilan: ein wiehernder, langgezogener Ruf
    rotmilan(o, t, e) { ton(o, t, 0.5, 1900 * e.p, 1600 * e.p, 0.13, 'sine', 0.05, 11); ton(o, t + 0.55, 0.9, 1750 * e.p, 1350 * e.p, 0.12, 'sine', 0.07, 9); return 1.5; },
    eichhoernchen(o, t, e) { let x = t; for (let i = 0; i < 8; i++) { rausch(o, x, 0.05, 2600, 2, 0.14); x += 0.12; } return x - t; },
    fuchs(o, t, e) { let x = t; for (let i = 0, n = 1 + Math.floor(R() * 3); i < n; i++) { krah(o, x, 0.26, 700 * e.p, 0.24, 1, 520 * e.p); x += 0.75; } return x - t; },
    reh(o, t, e) { let x = t; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { krah(o, x, 0.3, 330 * e.p, 0.28, 0.9, 260 * e.p); x += 1.3; } return x - t; },
    wildschwein(o, t, e) { let x = t; for (let i = 0, n = 3 + Math.floor(R() * 5); i < n; i++) { krah(o, x, 0.18, 110 * e.p, 0.32, 1); x += 0.28 + R() * 0.3; } rausch(o, t, x - t, 900, 0.7, 0.06); return x - t; },
    igel(o, t, e) { // unvorsichtiges Rascheln, Schnaufen und Schmatzen
      let x = t; for (let i = 0, n = 6 + Math.floor(R() * 10); i < n; i++) { if (R() < 0.6) rausch(o, x, 0.08 + R() * 0.15, 2500 + R() * 2000, 0.8, 0.12); else rausch(o, x, 0.05, 500, 1, 0.14, 0, 'lowpass'); x += 0.12 + R() * 0.25; } return x - t;
    },
    feldmaus(o, t, e) { let x = t; for (let i = 0, n = 5 + Math.floor(R() * 10); i < n; i++) { rausch(o, x, 0.012, 4500 + R() * 2500, 2, 0.07); x += 0.025 + R() * 0.03; } if (R() < 0.3) ton(o, x + 0.05, 0.03, 9000, 9600, 0.03); return x - t + 0.1; },
    steinmarder(o, t, e) { let x = t; for (let i = 0; i < 8; i++) { rausch(o, x, 0.04, 3000, 1, 0.1); x += 0.07; } x += 0.2; if (R() < 0.6) for (let i = 0; i < 5; i++) { krah(o, x, 0.07, 750 * e.p, 0.15, 1); x += 0.11; } return x - t; },
    wolf(o, t, e) { const s = ctx.createOscillator(); s.frequency.setValueAtTime(380 * e.p, t); s.frequency.linearRampToValueAtTime(560 * e.p, t + 0.8); s.frequency.linearRampToValueAtTime(470 * e.p, t + 3.2); const g = ctx.createGain(); huelle(g, t, 3.4, 0.22, 0.5, 0.4); s.connect(g).connect(o); s.start(t); s.stop(t + 3.5); return 3.5; },
    laubfrosch(o, t, e) { // ein lautes, schnelles „äpp-äpp-äpp“ im Chor, vor allem im Frühling
      const n = e.s === 0 ? 8 + Math.floor(R() * 8) : e.s === 1 ? 3 + Math.floor(R() * 3) : 1; let x = t;
      for (let i = 0; i < n; i++) { ton(o, x, 0.055, 1150 * e.p, 950 * e.p, 0.16, 'sawtooth', 0.2, 60); rausch(o, x, 0.04, 1800, 3, 0.04); x += 0.13 + R() * 0.03; }
      return x - t + 0.2;
    },
    grasfrosch(o, t, e) { // leises Knurren aus dem Wasser
      let x = t; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { const s = ctx.createOscillator(); s.type = 'square'; s.frequency.value = 34 + R() * 8; const b = bq('bandpass', 450 * e.p, 4), g = ctx.createGain(); huelle(g, x, 0.5, 0.16, 0.05, 0.3); s.connect(b).connect(g).connect(o); s.start(x); s.stop(x + 0.55); x += 0.7; } return x - t;
    },
    fisch(o, t, e) { // Fisch an der Oberfläche oder ein Sprung
      if (R() < 0.7) { ton(o, t, 0.08, 480, 220, 0.15); rausch(o, t, 0.12, 1200, 1, 0.08); return 0.2; }
      rausch(o, t, 0.25, 1800, 0.6, 0.22, 600, 'lowpass'); for (let i = 0; i < 4; i++) ton(o, t + 0.05 + i * 0.05, 0.05, 500 + R() * 600, 300, 0.05); return 0.4;
    },
    kuh(o, t, e) { const s = ctx.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(105 * e.p, t); s.frequency.linearRampToValueAtTime(140 * e.p, t + 0.6); s.frequency.linearRampToValueAtTime(100 * e.p, t + 1.5); const b = bq('lowpass', 700, 2), g = ctx.createGain(); huelle(g, t, 1.6, 0.3, 0.2, 0.3); s.connect(b).connect(g).connect(o); s.start(t); s.stop(t + 1.65); return 1.7; },
    huhn(o, t, e) { let x = t; for (let i = 0, n = 2 + Math.floor(R() * 4); i < n; i++) { krah(o, x, 0.1, 780 * e.p, 0.16, 0.6); x += 0.22; } krah(o, x, 0.35, 900 * e.p, 0.2, 0.6, 700 * e.p); return x - t + 0.4; },
    roehren(o, t, e) { // Brunft des Rothirschs: tiefes, langes Röhren, dann kurzes Knören
      let x = t; for (let i = 0, n = 1 + Math.floor(R() * 3); i < n; i++) {
        const d = 1.6 + R() * 1.2, s2 = ctx.createOscillator(); s2.type = 'sawtooth'; s2.frequency.setValueAtTime(150 * e.p, x); s2.frequency.linearRampToValueAtTime(195 * e.p, x + d * 0.3); s2.frequency.linearRampToValueAtTime(105 * e.p, x + d);
        const l = ctx.createOscillator(); l.frequency.value = 28; const lg = ctx.createGain(); lg.gain.value = 22; l.connect(lg).connect(s2.frequency);
        const g = ctx.createGain(); huelle(g, x, d, 0.42, 0.15, 0.4); const b1 = bq('bandpass', 480, 2.5), b2 = bq('bandpass', 1100, 3); s2.connect(b1).connect(g); s2.connect(b2).connect(g); g.connect(o);
        s2.start(x); l.start(x); s2.stop(x + d + 0.05); l.stop(x + d + 0.05); rausch(o, x, d, 700, 0.8, 0.08); x += d + 0.8 + R();
      }
      for (let k = 0; k < 3; k++) { krah(o, x, 0.25, 140 * e.p, 0.25, 1); x += 0.35; } return x - t;
    },
    wisent(o, t, e) { krah(o, t, 0.5, 85 * e.p, 0.35, 1); return 0.6; },
    hausschwein(o, t, e) { // Grunzen, Ferkel quieken
      let x = t; if (e.jung && R() < 0.5) { for (let i = 0; i < 3; i++) { ton(o, x, 0.18, 1100 * e.p, 1500 * e.p, 0.12, 'sawtooth'); x += 0.26; } return x - t; }
      for (let i = 0, n = 3 + Math.floor(R() * 4); i < n; i++) { krah(o, x, 0.12, 170 * e.p, 0.3, 1); x += 0.18 + R() * 0.14; } return x - t;
    },
    schaf(o, t, e) { maeh(o, t, 0.8 + R() * 0.3, 380 * e.p, 0.26, 6, 0.05); return 1.1; },
    ziege(o, t, e) { maeh(o, t, 0.55 + R() * 0.2, 600 * e.p, 0.24, 9, 0.09); return 0.8; },
    pferd(o, t, e) { // Wiehern, danach ein Schnauben
      const s2 = ctx.createOscillator(); s2.type = 'sawtooth'; s2.frequency.setValueAtTime(1000 * e.p, t); s2.frequency.linearRampToValueAtTime(1350 * e.p, t + 0.25); s2.frequency.linearRampToValueAtTime(600 * e.p, t + 1.3);
      const l = ctx.createOscillator(); l.frequency.value = 9; const lg = ctx.createGain(); lg.gain.value = 70; l.connect(lg).connect(s2.frequency);
      const b = bq('bandpass', 1500, 1.5), g = ctx.createGain(); huelle(g, t, 1.35, 0.18, 0.05, 0.5); s2.connect(b).connect(g).connect(o); s2.start(t); l.start(t); s2.stop(t + 1.4); l.stop(t + 1.4);
      rausch(o, t + 1.6, 0.35, 700, 0.6, 0.2, 300, 'lowpass'); return 2;
    },
    hahn(o, t, e) { let x = t; for (const [f, d] of [[620, 0.16], [760, 0.14], [900, 0.2], [820, 0.6]]) { krah(o, x, d, f * e.p, 0.3, 0.5); x += d + 0.03; } return x - t; },
    gans(o, t, e) { return S.graugans(o, t, e); },
    // Insekten und Kleines
    flug(o, t, e) { return 0; },
    sumpfschrecke(o, t, e) { let x = t; for (let i = 0, n = 3 + Math.floor(R() * 9); i < n; i++) { klick(o, x, 7000, 0.12, 0.01); x += 0.25 + R() * 0.1; } return x - t; },
    heuschrecke(o, t, e) { let x = t; for (let i = 0, n = 6 + Math.floor(R() * 8); i < n; i++) { rausch(o, x, 0.06, 7000 * e.p, 3, 0.13); x += 0.1; } return x - t; },
    grille(o, t, e) { let x = t; for (let k = 0; k < 6; k++) { for (let i = 0; i < 4; i++) { ton(o, x, 0.018, 4500 * e.p, 4400 * e.p, 0.16); x += 0.03; } x += 0.33 / e.v; } return x - t; },
    heupferd(o, t, e) { let x = t; for (let i = 0; i < 40; i++) { rausch(o, x, 0.03, 9500 * e.p, 4, 0.09); x += 0.05; } return x - t; },
    raupenkot(o, t, e) { let x = t; for (let i = 0, n = 2 + Math.floor(R() * 5); i < n; i++) { klick(o, x, 5000 + R() * 3000, 0.07, 0.004); x += R() * 0.9; } return x - t; },
    schnecke(o, t, e) { let x = t; for (let i = 0, n = 6 + Math.floor(R() * 8); i < n; i++) { rausch(o, x, 0.02, 3000 + R() * 1500, 3, 0.035); x += 0.11 + R() * 0.05; } return x - t; }
  };

  // Was jedes Tier sagt, wo es sitzt und wann es aktiv ist.
  // wo: krone · boden · himmel · wasser · strauch. zeit: saenger · tag · nacht · daemmerung · morgen.
  // text: wie es klingt, solange man die Art noch nicht kennt.
  const KAT = {
    amsel: { s: 'amsel', laut: 0.6, ref: 9, iv: [7, 14], wo: 'krone', zeit: 'saenger', abend: 1, text: 'ein flötender Gesang' },
    singdrossel: { s: 'singdrossel', laut: 0.6, ref: 10, iv: [6, 12], wo: 'krone', zeit: 'saenger', abend: 0.6, text: 'Rufe, jeder zwei-, dreimal wiederholt' },
    buchfink: { s: 'buchfink', laut: 0.55, ref: 8, iv: [7, 13], wo: 'krone', zeit: 'saenger', text: 'ein schmetternder Triller' },
    rotkehlchen: { s: 'rotkehlchen', laut: 0.5, ref: 7, iv: [8, 16], wo: 'strauch', zeit: 'saenger', abend: 1, winter: 0.6, herbst: 1, text: 'ein dünnes, perlendes Lied' },
    zaunkoenig: { s: 'zaunkoenig', laut: 0.85, ref: 9, iv: [7, 15], wo: 'strauch', zeit: 'saenger', abend: 0.6, winter: 0.5, herbst: 0.6, text: 'ein erstaunlich lautes, schmetterndes Lied mit einem schnurrenden Triller' },
    moenchsgrasmuecke: { s: 'moenchsgrasmuecke', laut: 0.55, ref: 8, iv: [8, 15], wo: 'strauch', zeit: 'saenger', text: 'Schwätzen, dann ein lauter Überschlag' },
    feldlerche: { s: 'feldlerche', laut: 0.45, ref: 12, iv: [3.4, 4.2], wo: 'himmel', zeit: 'tag', text: 'Trillern hoch über dem Feld' },
    kuckuck: { s: 'kuckuck', laut: 0.55, ref: 20, iv: [25, 70], wo: 'krone', zeit: 'saenger', text: 'zwei Töne, immer wieder' },
    kiebitz: { s: 'kiebitz', laut: 0.6, ref: 14, iv: [12, 35], wo: 'boden', zeit: 'tag', text: 'ein gepresstes „kie-witt“' },
    braunkehlchen: { s: 'braunkehlchen', laut: 0.5, ref: 10, iv: [6, 14], wo: 'strauch', zeit: 'saenger', text: 'eine kurze, kratzige Strophe von einer Staude' },
    rebhuhn: { s: 'rebhuhn', laut: 0.75, ref: 14, iv: [8, 25], wo: 'boden', zeit: 'daemmerung', text: 'ein raues, knarrendes „girrhäk“ vom Feldrand' },
    wendehals: { s: 'wendehals', laut: 0.7, ref: 14, iv: [12, 30], wo: 'krone', zeit: 'tag', text: 'ein lautes, abfallendes „gjä-gjä-gjä“, fast wie ein Falke' },
    star: { s: 'star', laut: 0.5, ref: 9, iv: [8, 18], wo: 'krone', zeit: 'saenger', text: 'Pfeifen, Schnalzen und Knarren durcheinander' },
    haussperling: { s: 'haussperling', laut: 0.5, ref: 8, iv: [5, 12], wo: 'hof', zeit: 'tag', text: 'Tschilpen am Haus' },
    hausrotschwanz: { s: 'hausrotschwanz', laut: 0.5, ref: 9, iv: [10, 20], wo: 'hof', zeit: 'morgen', text: 'ein kratzender Gesang vom Dach' },
    ringeltaube: { s: 'ringeltaube', laut: 0.4, ref: 12, iv: [20, 45], wo: 'krone', zeit: 'saenger', text: 'weiches Gurren' },
    rabenkraehe: { s: 'rabenkraehe', laut: 0.75, ref: 25, iv: [25, 70], wo: 'krone', zeit: 'tag', text: 'heiseres Krächzen' },
    dohle: { s: 'dohle', laut: 0.6, ref: 16, iv: [20, 50], wo: 'krone', zeit: 'tag', text: 'kurze „kja“-Rufe' },
    elster: { s: 'elster', laut: 0.6, ref: 16, iv: [30, 80], wo: 'krone', zeit: 'tag', text: 'ein schnelles Schackern' },
    eichelhaeher: { s: 'eichelhaeher', laut: 0.7, ref: 18, iv: [35, 90], wo: 'krone', zeit: 'tag', text: 'ein rätschender Schrei im Wald' },
    stieglitz: { s: 'stieglitz', laut: 0.45, ref: 7, iv: [10, 22], wo: 'krone', zeit: 'tag', text: 'klirrendes Zwitschern' },
    neuntoeter: { s: 'neuntoeter', laut: 0.45, ref: 8, iv: [20, 45], wo: 'strauch', zeit: 'tag', text: 'ein scharfes „tschäk“ aus der Hecke' },
    mauersegler: { s: 'mauersegler', laut: 0.45, ref: 18, iv: [12, 30], wo: 'himmel', zeit: 'abendflug', text: 'schrille Schreie im Vorbeiflug' },
    stockente: { s: 'stockente', laut: 0.6, ref: 14, iv: [30, 90], wo: 'wasser', zeit: 'tag', text: 'Quaken am Wasser' },
    graugans: { s: 'graugans', laut: 0.7, ref: 22, iv: [40, 100], wo: 'wasser', zeit: 'tag', text: 'trompetende Rufe' },
    graureiher: { s: 'graureiher', laut: 0.7, ref: 22, iv: [60, 160], wo: 'wasser', zeit: 'tag', text: 'ein rauer Schrei' },
    storch: { s: 'storch', laut: 0.6, ref: 18, iv: [60, 150], wo: 'hof', zeit: 'tag', text: 'Klappern wie Holz auf Holz' },
    maeusebussard: { s: 'maeusebussard', laut: 0.6, ref: 26, iv: [30, 80], wo: 'himmel', zeit: 'tag', text: 'ein miauender Ruf von oben' },
    turmfalke: { s: 'turmfalke', laut: 0.55, ref: 16, iv: [50, 120], wo: 'himmel', zeit: 'tag', text: 'ein schnelles „kikiki“' },
    baumfalke: { s: 'baumfalke', laut: 0.55, ref: 16, iv: [50, 120], wo: 'himmel', zeit: 'tag', text: 'helle Rufe im Flug' },
    buntspecht: { s: 'buntspecht', laut: 0.65, ref: 20, iv: [15, 40], wo: 'krone', zeit: 'tag', text: 'Trommeln an einem Stamm' },
    kleiber: { s: 'kleiber', laut: 0.6, ref: 14, iv: [12, 30], wo: 'krone', zeit: 'saenger', text: 'laute, steigende Pfiffe' },
    lachmoewe: { s: 'lachmoewe', laut: 0.6, ref: 18, iv: [40, 100], wo: 'himmel', zeit: 'tag', text: 'ein schnarrendes „kriäh“' },
    bekassine: { s: 'bekassine', laut: 0.55, ref: 16, iv: [20, 50], wo: 'himmel', zeit: 'daemmerung', text: 'ein bebendes Meckern in der Luft' },
    uhu: { s: 'uhu', laut: 0.8, ref: 30, iv: [20, 50], wo: 'krone', zeit: 'nacht', text: 'ein tiefes „u-hu“ in der Nacht' },
    waldkauz: { s: 'waldkauz', laut: 0.7, ref: 24, iv: [25, 70], wo: 'krone', zeit: 'nacht', text: 'ein langes, bebendes „huuu … hu-huhuhuhu“ in der Nacht' },
    luchs: { s: 'luchs', laut: 0.7, ref: 26, iv: [120, 300], wo: 'boden', zeit: 'nacht', text: 'ein heiseres, klagendes Rufen aus dem Wald' },
    dachs: { s: 'dachs', laut: 0.35, ref: 6, iv: [20, 60], wo: 'boden', zeit: 'nacht', text: 'ein Schnaufen und Grunzen im Unterholz' },
    baummarder: { s: 'baummarder', laut: 0.45, ref: 10, iv: [90, 240], wo: 'krone', zeit: 'nacht', text: 'ein keckerndes Fauchen in den Kronen' },
    habicht: { s: 'habicht', laut: 0.6, ref: 22, iv: [60, 180], wo: 'krone', zeit: 'tag', text: 'ein scharfes „kjak-kjak-kjak“ aus dem Wald' },
    sperber: { s: 'sperber', laut: 0.45, ref: 14, iv: [80, 220], wo: 'krone', zeit: 'tag', text: 'ein schnelles, hohes „kikiki“ an der Hecke' },
    rotmilan: { s: 'rotmilan', laut: 0.55, ref: 26, iv: [40, 110], wo: 'himmel', zeit: 'tag', text: 'ein wiehernder Ruf hoch über den Wiesen' },
    eichhoernchen: { s: 'eichhoernchen', laut: 0.45, ref: 8, iv: [40, 100], wo: 'krone', zeit: 'tag', text: 'ein schimpfendes Keckern im Baum' },
    fuchs: { s: 'fuchs', laut: 0.7, ref: 20, iv: [60, 200], wo: 'boden', zeit: 'nacht', text: 'ein heiseres Bellen' },
    reh: { s: 'reh', laut: 0.7, ref: 22, iv: [90, 240], wo: 'boden', zeit: 'daemmerung', text: 'ein raues „böö“ am Waldrand' },
    wildschwein: { s: 'wildschwein', laut: 0.6, ref: 12, iv: [40, 120], wo: 'boden', zeit: 'nacht', geht: 0.4, text: 'Grunzen und Wühlen' },
    igel: { s: 'igel', laut: 0.5, ref: 6, iv: [6, 15], wo: 'boden', zeit: 'nacht', geht: 0.25, text: 'lautes Rascheln und Schnaufen im Laub' },
    feldmaus: { s: 'feldmaus', laut: 0.4, ref: 3, iv: [6, 18], wo: 'boden', zeit: 'immer', geht: 0.5, text: 'Huschen im Gras' },
    steinmarder: { s: 'steinmarder', laut: 0.55, ref: 8, iv: [40, 120], wo: 'hof', zeit: 'nacht', geht: 0.5, text: 'Kratzen und Keckern in der Dunkelheit' },
    wolf: { s: 'wolf', laut: 0.8, ref: 40, iv: [120, 300], wo: 'boden', zeit: 'nacht', text: 'ein langes Heulen' },
    grasfrosch: { s: 'grasfrosch', laut: 0.5, ref: 6, iv: [4, 10], wo: 'wasser', zeit: 'daemmerung', nacht: 1, text: 'leises Knurren aus dem Wasser' },
    laubfrosch: { s: 'laubfrosch', laut: 0.9, ref: 12, iv: [3, 8], wo: 'wasser', zeit: 'daemmerung', nacht: 1, text: 'ein lautes, schnelles „äpp-äpp-äpp“ aus dem Tümpel' },
    bachforelle: { s: 'fisch', laut: 0.5, ref: 6, iv: [40, 120], wo: 'bach', zeit: 'abendwasser', text: 'ein Platschen im Wasser' },
    rotfeder: { s: 'fisch', laut: 0.45, ref: 5, iv: [30, 90], wo: 'teich', zeit: 'abendwasser', text: 'ein Plopp an der Oberfläche' },
    schleie: { s: 'fisch', laut: 0.45, ref: 5, iv: [40, 120], wo: 'teich', zeit: 'abendwasser', text: 'ein Plopp an der Oberfläche' },
    barsch: { s: 'fisch', laut: 0.45, ref: 5, iv: [40, 120], wo: 'teich', zeit: 'abendwasser', text: 'ein Plopp an der Oberfläche' },
    hecht: { s: 'fisch', laut: 0.7, ref: 8, iv: [80, 200], wo: 'teich', zeit: 'abendwasser', text: 'ein kräftiger Schlag im Wasser' },
    sumpfschrecke: { s: 'sumpfschrecke', laut: 0.35, ref: 4, iv: [5, 12], wo: 'boden', zeit: 'warm', text: 'ein tickendes „zick … zick“ im nassen Gras' },
    rothirsch: { s: 'roehren', laut: 0.9, ref: 40, iv: [25, 70], zeit: 'daemmerung', nacht: 1, alarmS: 'reh', text: 'ein tiefes, langes Röhren' },
    wisent: { s: 'wisent', laut: 0.6, ref: 16, iv: [60, 180], zeit: 'tag', text: 'ein tiefes Grunzen' },
    kuh: { s: 'kuh', laut: 0.75, ref: 18, iv: [60, 180], wo: 'weide', zeit: 'tag', name: 'Kuh', herde: 1 },
    hausschwein: { s: 'hausschwein', laut: 0.5, ref: 8, iv: [12, 35], zeit: 'tag', name: 'Schwein', herde: 1 },
    schaf: { s: 'schaf', laut: 0.6, ref: 14, iv: [30, 90], zeit: 'tag', name: 'Schaf', herde: 1 },
    ziege: { s: 'ziege', laut: 0.6, ref: 14, iv: [30, 90], zeit: 'tag', name: 'Ziege', herde: 1 },
    pferd: { s: 'pferd', laut: 0.7, ref: 20, iv: [70, 220], zeit: 'tag', name: 'Pferd', herde: 1 },
    huhn: { s: 'huhn', laut: 0.5, ref: 9, iv: [25, 70], wo: 'hof', zeit: 'tag', name: 'Huhn' },
    gans: { s: 'gans', laut: 0.6, ref: 14, iv: [40, 110], wo: 'hof', zeit: 'tag', name: 'Gans' }
  };

  // In welchem Tonbereich jede Art singt (Hz). Wer im selben Bereich singt, wartet, bis der Nachbar fertig ist.
  // So teilen sich die Stimmen Zeit und Tonhöhe, wie in einem echten Morgenchor.
  const BAND = {
    amsel: [1300, 2700], singdrossel: [1800, 4600], buchfink: [1900, 5300], rotkehlchen: [2600, 7000], zaunkoenig: [3700, 7000], moenchsgrasmuecke: [1700, 5500],
    feldlerche: [2600, 6200], kuckuck: [500, 720], kiebitz: [650, 1750], braunkehlchen: [2300, 5200], rebhuhn: [1000, 2400], wendehals: [1100, 1500], star: [1000, 6000], haussperling: [2900, 3800], hausrotschwanz: [3000, 4600],
    ringeltaube: [380, 470], rabenkraehe: [500, 2400], dohle: [900, 2600], elster: [1000, 3000], eichelhaeher: [700, 2600], stieglitz: [3200, 6200],
    neuntoeter: [2500, 3600], kleiber: [2300, 3400], buntspecht: [800, 2200], maeusebussard: [1800, 2600], turmfalke: [3000, 3400], baumfalke: [2400, 2700], uhu: [260, 320]
  };
  const REVIER = new Set(['amsel', 'singdrossel', 'buchfink', 'rotkehlchen', 'zaunkoenig', 'moenchsgrasmuecke', 'kuckuck', 'star', 'hausrotschwanz', 'kleiber', 'stieglitz', 'ringeltaube', 'feldlerche', 'braunkehlchen', 'wendehals', 'rebhuhn']);
  let laufend = [];
  const ueberlappt = (e, jetzt) => {
    const b = BAND[e.id]; if (!b) return null;
    let spaet = null;
    const nahBeiMir = Math.hypot(e.x - hier.x, e.z - hier.z) < 70;
    for (const l of laufend) {
      if (l.end <= jetzt || l.e === e) continue;
      if (b[0] >= l.hi || l.lo >= b[1]) continue;
      // Nachbarn hören einander; und was nah bei mir singt, soll sich nicht gegenseitig verdecken
      const nachbar = Math.hypot(l.x - e.x, l.z - e.z) < 90, beideNah = nahBeiMir && Math.hypot(l.x - hier.x, l.z - hier.z) < 70;
      if (!nachbar && !(beideNah && R() < 0.85)) continue;
      if (l.id === e.id && (e.erreg || 0) > 0.6 && R() < 0.3) continue; // aufgebrachte Rivalen fallen sich auch ins Wort
      if (!spaet || l.end > spaet) spaet = l.end;
    }
    return spaet;
  };

  // Wann im Jahr gesungen wird [Frühling, Sommer, Herbst, Winter]. Außerhalb der Gesangszeit gibt es nur Rufe.
  // Die Amsel schweigt ab dem Spätsommer, das Rotkehlchen singt auch im Herbst und Winter, der Specht trommelt im Spätwinter.
  const GESANG = {
    amsel: [1, 0.45, 0, 0.03], singdrossel: [1, 0.45, 0.02, 0], buchfink: [1, 0.35, 0, 0.02], rotkehlchen: [1, 0.35, 0.8, 0.55], zaunkoenig: [1, 0.5, 0.35, 0.3],
    moenchsgrasmuecke: [1, 0.4, 0, 0], feldlerche: [1, 0.6, 0.03, 0.02], braunkehlchen: [1, 0.4, 0, 0], wendehals: [1, 0.3, 0, 0], rebhuhn: [1, 0.5, 0.3, 0.1], kuckuck: [1, 0.25, 0, 0], star: [1, 0.3, 0.5, 0.3],
    hausrotschwanz: [1, 0.6, 0.3, 0], ringeltaube: [1, 0.8, 0.25, 0.04], kleiber: [1, 0.2, 0.15, 0.4], stieglitz: [1, 0.7, 0.3, 0.2],
    buntspecht: [1, 0.15, 0.05, 0.5], rothirsch: [0, 0, 1, 0],
    luchs: [0.25, 0, 0.05, 1], waldkauz: [0.6, 0.3, 1, 0.8], habicht: [1, 0.4, 0.2, 0.5], sperber: [0.8, 0.4, 0.3, 0.2], rotmilan: [1, 0.6, 0.3, 0.05], dachs: [0.7, 1, 0.8, 0.1], baummarder: [0.5, 1, 0.6, 0.3]
  };
  const RUF = {
    amsel: { f: (o, t, e) => { let x = t; for (let i = 0, n = 3 + Math.floor(R() * 4); i < n; i++) { rausch(o, x, 0.045, 2300 * e.p, 2, 0.18); ton(o, x, 0.04, 1900 * e.p, 1500 * e.p, 0.1, 'triangle'); x += 0.28 + R() * 0.15; } return x - t; }, text: 'ein tiefes „tschuck“ aus dem Gebüsch', abend: 1.5 },
    singdrossel: { f: (o, t, e) => { ton(o, t, 0.03, 7000 * e.p, 5500 * e.p, 0.12); return 0.1; }, text: 'ein scharfes „zip“' },
    buchfink: { f: (o, t, e) => { let x = t; for (let i = 0, n = 1 + Math.floor(R() * 3); i < n; i++) { ton(o, x, 0.06, 4100 * e.p, 3600 * e.p, 0.14); x += 0.6; } return x - t; }, text: 'ein helles „pink“' },
    rotkehlchen: { f: (o, t, e) => { let x = t; for (let i = 0; i < 4; i++) { ton(o, x, 0.025, 6500 * e.p, 5000 * e.p, 0.1); x += 0.12; } return x - t; }, text: 'ein feines „zick-zick“' },
    zaunkoenig: { f: (o, t, e) => { let x = t; for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) { klick(o, x, 4300 * e.p, 0.22, 0.014); x += 0.16; } if (R() < 0.5) { for (let i = 0; i < 9; i++) { ton(o, x, 0.02, 4200 * e.p, 3900 * e.p, 0.14); x += 0.026; } } return x - t; }, text: 'ein hartes „teck-teck“ und ein schnarrendes „zerrr“ aus dem Unterholz' },
    moenchsgrasmuecke: { f: (o, t, e) => { klick(o, t, 3500, 0.2, 0.015); klick(o, t + 0.25, 3500, 0.2, 0.015); return 0.3; }, text: 'ein hartes „tack“' },
    feldlerche: { f: (o, t, e) => { for (let i = 0; i < 5; i++) ton(o, t + i * 0.03, 0.025, 3600 * e.p, 4200 * e.p, 0.1); return 0.2; }, text: 'ein rollendes „trrli“' },
    braunkehlchen: { f: (o, t, e) => { pfiff(o, t, 0.12, 2700 * e.p, 2300 * e.p, 0.11); klick(o, t + 0.2, 3800, 0.18); klick(o, t + 0.3, 3800, 0.16); return 0.4; }, text: 'ein kurzes „jü-teck-teck“' },
    rebhuhn: { f: (o, t, e) => { rausch(o, t, 0.35, 1800, 2, 0.1); return 0.4; }, text: 'ein schnarrendes „kerrr“ beim Auffliegen' },
    wendehals: { f: (o, t, e) => { klick(o, t, 3000, 0.2); return 0.15; }, text: 'ein hartes „teck“' },
    star: { f: (o, t, e) => { rausch(o, t, 0.18, 3000, 1.5, 0.12); return 0.2; }, text: 'ein Schnarren' },
    hausrotschwanz: { f: (o, t, e) => { ton(o, t, 0.08, 2800 * e.p, 3600 * e.p, 0.12); klick(o, t + 0.12, 4000, 0.15, 0.012); return 0.2; }, text: 'ein „hüid-teck“ vom Dach' },
    kleiber: { f: (o, t, e) => { pfiff(o, t, 0.08, 2400 * e.p, 3200 * e.p, 0.18); return 0.1; }, text: 'ein lautes „twit“' },
    stieglitz: { f: (o, t, e) => { let x = t; for (let i = 0; i < 3; i++) { ton(o, x, 0.05, 4200 * e.p, 3500 * e.p, 0.1); x += 0.08; } return x - t; }, text: 'ein „stiglit“' },
    buntspecht: { f: (o, t, e) => { ton(o, t, 0.04, 2100 * e.p, 1900 * e.p, 0.18, 'triangle'); return 0.1; }, text: 'ein hartes „kix“' }
  };

  // ---------- Tiere aus dem Modell ins Tal setzen ----------
  // Die Tiere setzt die Tierwelt (tiere.js) ein. Der Klang gibt denselben Einzeltieren eine Stimme.
  const alleTiere = () => env.tiere ? env.tiere() : [];

  // ---------- Wann ist wer aktiv ----------
  function aktivitaet(k, z) {
    const { el, h, s, regen, wind } = z;
    const nacht = 1 - smooth(-8, 0, el), tag = smooth(-2, 6, el), daemm = smooth(-12, -3, el) * (1 - smooth(3, 10, el));
    const morgen = h < 12 ? smooth(-10, -2, el) * (1 - smooth(14, 30, el)) : 0;
    let a = 0;
    switch (k.zeit) {
      case 'saenger': a = morgen * 1.6 + tag * 0.45 + (k.abend ? daemm * k.abend * 0.8 : 0); break;
      case 'morgen': a = morgen * 1.4 + tag * 0.25; break;
      case 'tag': a = tag * 0.8; break;
      case 'nacht': a = nacht; break;
      case 'daemmerung': a = daemm * 1.4 + (k.nacht ? nacht * k.nacht * 0.7 : 0.1 * nacht); break;
      case 'abendflug': a = h > 12 ? daemm * 1.5 + tag * 0.25 : tag * 0.15; break;
      case 'abendwasser': a = (s === 1 ? 1 : s === 0 || s === 2 ? 0.35 : 0.05) * (daemm * 1.6 + tag * 0.3 + nacht * 0.2); break;
      case 'warm': a = tag * (s === 1 ? 1 : s === 2 ? 0.6 : 0); break;
      default: a = 0.5;
    }
    return a * (1 - 0.85 * clamp(regen)) * (1 - 0.5 * clamp(wind - 0.6, 0, 1));
  }

  // ---------- Untertitel ----------
  function richtung(x, y, z) {
    const dx = x - hier.x, dz = z - hier.z, d = Math.hypot(dx, dz);
    if (y - hier.y > 12 && d < 50) return 'über dir';
    const a = Math.atan2(dx * hier.fz - dz * hier.fx, dx * hier.fx + dz * hier.fz) * 180 / Math.PI;
    const fern = d > 90 ? ', fern' : '';
    if (Math.abs(a) < 35) return 'vor dir' + fern; if (Math.abs(a) > 145) return 'hinter dir' + fern;
    return (a > 0 ? 'links' : 'rechts') + fern;
  }
  function sag(id, k, x, y, z, laut, artId) {
    if (!K.untertitel || !env.untertitel) return;
    const d = Math.hypot(x - hier.x, y - hier.y, z - hier.z), hoerbar = laut * k.ref / (k.ref + Math.max(0, d - k.ref));
    if (hoerbar < 0.04) return;
    const jetzt = performance.now(); if (zuletztText[id] && jetzt - zuletztText[id] < 25000) return; zuletztText[id] = jetzt;
    const aid = artId || id, w = env.w(), sp = env.S.SP[aid], bekannt = k.name || (w.book && w.book[aid] && sp);
    env.untertitel(bekannt ? (k.name || sp.name) + (k.ruf ? ' ruft' : '') : k.text, richtung(x, y, z), !bekannt);
  }

  // ---------- Schritte ----------
  let schrittLR = 1;
  K.schritt = (art, laut = 1) => {
    if (!ctx || ctx.state !== 'running' || !an) return;
    const t = ctx.currentTime + 0.01, o = ctx.createGain(); o.gain.value = 0.55 * laut * (1 - 0.4 * fokus);
    const sp = ctx.createStereoPanner ? ctx.createStereoPanner() : null; schrittLR = -schrittLR; if (sp) { sp.pan.value = 0.12 * schrittLR; o.connect(sp).connect(schrittBus); } else o.connect(schrittBus);
    const dumpf = () => rausch(o, t, 0.06, 140, 0.7, 0.5, 0, 'lowpass', braun);
    switch (art) {
      case 'schnee': for (let i = 0; i < 16; i++) rausch(o, t + i * 0.012 + R() * 0.01, 0.02, 1200 + R() * 2400, 1.5, 0.22); ton(o, t + 0.05, 0.05, 1700, 1500, 0.03); dumpf(); break;
      case 'kies': for (let i = 0; i < 14; i++) rausch(o, t + R() * 0.12, 0.012, 2200 + R() * 3500, 2, 0.25); dumpf(); break;
      case 'trocken': for (let i = 0; i < 9; i++) rausch(o, t + R() * 0.1, 0.008, 3500 + R() * 3500, 2, 0.22); rausch(o, t, 0.1, 3800, 0.8, 0.1); rausch(o, t, 0.05, 220, 0.8, 0.65, 0, 'lowpass', braun); break;
      case 'nass': rausch(o, t, 0.14, 1500, 0.9, 0.18); rausch(o, t + 0.05, 0.15, 650, 3, 0.2, 380); dumpf(); break;
      case 'matsch': rausch(o, t, 0.2, 900, 4, 0.35, 260); ton(o, t + 0.13, 0.05, 190, 90, 0.18); rausch(o, t, 0.08, 200, 0.7, 0.4, 0, 'lowpass', braun); break;
      case 'laub': { const n = env.w().season === 2 ? 1.6 : 1; rausch(o, t, 0.22, 3000, 0.7, 0.16 * n); for (let i = 0; i < 6 * n; i++) rausch(o, t + R() * 0.2, 0.01, 2500 + R() * 3500, 2, 0.12); if (R() < 0.05) klick(o, t + 0.08, 1600, 0.5, 0.02); dumpf(); break; }
      case 'wasser': rausch(o, t, 0.3, 1600, 0.6, 0.3, 500, 'lowpass'); for (let i = 0; i < 4; i++) ton(o, t + 0.06 + i * 0.05, 0.05, 400 + R() * 700, 250, 0.06); break;
      case 'erde': rausch(o, t, 0.07, 260, 0.8, 0.6, 0, 'lowpass', braun); for (let i = 0; i < 4; i++) rausch(o, t + R() * 0.08, 0.01, 1800 + R() * 1500, 2, 0.1); break;
      default: rausch(o, t, 0.13, 2800, 0.8, 0.15); rausch(o, t + 0.03, 0.08, 1800, 1, 0.06); dumpf();
    }
  };
  K.donner = (dist) => {
    if (!ctx || !an) return; const t = ctx.currentTime + dist / 340, a = clamp(1.4 - dist / 2000, 0.25, 1.2), d = 3 + R() * 3;
    const o = ctx.createGain(); o.gain.value = 1; o.connect(evBus);
    rausch(o, t, 0.25, 2500, 0.5, a * 0.25, 600, 'lowpass');
    for (let i = 0; i < 5; i++) rausch(o, t + i * (0.3 + R() * 0.6), d - i * 0.4, 180, 0.7, a * (0.8 - i * 0.12), 60, 'lowpass', braun);
  };

  // ---------- Fliegende Insekten im Vorbeiflug ----------
  function vorbeiflug(art, nah, wegVorgabe, dauerVorgabe) {
    // Kleine Tiere schwimmen in der Luft: Böen schieben sie, sie gleichen aus, stocken, schweben, rucken weiter.
    // Darum ist der Weg unruhig, und der Flügelschlag ändert sich mit jeder Korrektur.
    const t = ctx.currentTime + 0.05, dur = dauerVorgabe || (art === 'muecke' ? 2 + R() * 2.5 : 1.6 + R() * 2.8), N = wegVorgabe ? wegVorgabe.length - 1 : Math.max(6, Math.round(dur * 7));
    const a = R() * 6.28, d = 1.5 + R() * 3, b = a + 2 + R() * 1.4, d1 = d + R() * 2;
    const x0 = wegVorgabe ? wegVorgabe[0].x : hier.x + Math.cos(a) * d, z0 = wegVorgabe ? wegVorgabe[0].z : hier.z + Math.sin(a) * d, x1 = hier.x + Math.cos(b) * d1, z1 = hier.z + Math.sin(b) * d1;
    const y0 = wegVorgabe ? wegVorgabe[0].y : hier.y - (art === 'muecke' ? 0.1 : 1.1 - R() * 0.6);
    const p = panner(x0, y0, z0, 0.6, 1.3); p.connect(evBus); aktiv++; setTimeout(() => { aktiv--; try { p.disconnect(); } catch (e) {} }, (dur + 1.5) * 1000);
    const f0 = { hummel: 140, wildbiene: 230, schwebfliege: 310, muecke: 620, kaefer: 95, libelle: 30 }[art] * (0.93 + R() * 0.14);
    const amp = (art === 'muecke' ? 0.05 : art === 'kaefer' ? 0.18 : 0.12) * nah;
    const s = ctx.createOscillator(); s.type = art === 'libelle' ? 'square' : 'sawtooth';
    const lp = bq('lowpass', art === 'muecke' ? 3000 : art === 'libelle' ? 600 : 1500, 0.8), g = ctx.createGain();
    // feines Flattern im Flügelschlag
    const fl = ctx.createOscillator(); fl.frequency.value = 5 + R() * 9; const flg = ctx.createGain(); flg.gain.value = 0.12 + R() * 0.15; const am = ctx.createGain(); am.gain.value = 1; fl.connect(flg).connect(am.gain);
    s.connect(lp).connect(am).connect(g).connect(p);
    // ungleichmäßiges Vorankommen: manche Stücke fast Stillstand (Schweben), andere ein Ruck
    const v = Array.from({ length: N }, () => (art === 'schwebfliege' || art === 'wildbiene') && R() < 0.22 ? 0.05 : 0.3 + R() * 1.4), vs = v.reduce((x, y) => x + y, 0);
    const nx = -(z1 - z0), nz = x1 - x0, nl = Math.hypot(nx, nz) || 1;
    s.frequency.setValueAtTime(f0, t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(amp * 0.8, t + 0.25);
    if (p.positionX) { p.positionX.setValueAtTime(x0, t); p.positionY.setValueAtTime(y0, t); p.positionZ.setValueAtTime(z0, t); }
    let u = 0, quer = 0, hoch = 0, px = x0, pz = z0, pd = Math.hypot(x0 - hier.x, z0 - hier.z);
    for (let k = 0; k < N; k++) {
      const tk = t + dur * (k + 1) / N; u += v[k] / vs;
      quer = quer * 0.75 + (R() - 0.5) * 0.9; hoch = hoch * 0.7 + (R() - 0.5) * 0.35;
      const vp = wegVorgabe && wegVorgabe[k + 1];
      const x = vp ? vp.x : lerp(x0, x1, u) + nx / nl * quer, z = vp ? vp.z : lerp(z0, z1, u) + nz / nl * quer, y = vp ? vp.y : y0 + hoch;
      const dd = Math.hypot(x - hier.x, z - hier.z), naeher = (pd - dd) / (dur / N); pd = dd;
      const schweben = vp ? vp.schweben : v[k] < 0.1, fk = f0 * (1 + (R() - 0.5) * 0.08 + (schweben ? -0.03 : 0) + clamp(naeher / 3, -1, 1) * 0.02);
      if (p.positionX) { p.positionX.linearRampToValueAtTime(x, tk); p.positionY.linearRampToValueAtTime(y, tk); p.positionZ.linearRampToValueAtTime(z, tk); }
      s.frequency.linearRampToValueAtTime(fk, tk);
      if (k < N - 1) g.gain.linearRampToValueAtTime(amp * (0.65 + R() * 0.5), tk);
      px = x; pz = z;
    }
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.2);
    s.start(t); fl.start(t); s.stop(t + dur + 0.3); fl.stop(t + dur + 0.3);
    if (art === 'libelle') rausch(g, t, dur, 900, 1, 0.3);
  }

  // ---------- Zirper rund um den Hörer (Heuschrecken am Tag, Grillen in der Nacht) ----------
  function zirperSetzen(z) {
    zirper = []; zirpMitte = { x: hier.x, z: hier.z };
    const w = env.w(), s = w.season; if (s === 3) return;
    const m = env.eignung(), insektReich = (i) => clamp(((m.wildbiene || [])[i] || 0) + ((m.hummel || [])[i] || 0) * 0.5 + (w.tiles[i].fl || 0));
    for (let k = 0; k < 24; k++) {
      const a = R() * 6.28, d = 6 + R() * 32, x = hier.x + Math.cos(a) * d, zz = hier.z + Math.sin(a) * d, i = env.tileAt(x, zz); if (i < 0) continue;
      const t = w.tiles[i]; if (!['wiese', 'brache', 'feucht', 'hecke'].includes(t.t) && !t.weide) continue;
      const nass = t.t === 'feucht' || (t.water || 0) > 0.75;
      const gr = (m.feldgrille || [])[i] || 0, hp = (m.heupferd || [])[i] || 0;
      if (R() > 0.35 + insektReich(i) * 0.6 + gr * 0.4 + hp * 0.3) continue;
      zirper.push({ x, z: zz, y: env.hoehe(x, zz) + 0.2, i, nass, gr, hp, p: 0.94 + R() * 0.12, v: 0.9 + R() * 0.2, naechst: R() * 6, art: null });
    }
  }

  // ---------- Takt ----------
  K.update = (dt, z) => {
    if (!ctx) return;
    hier = z.hier;
    fokus = lerp(fokus, fokusZiel, clamp(dt * 3));
    const L = ctx.listener;
    if (L.positionX) { L.positionX.value = hier.x; L.positionY.value = hier.y; L.positionZ.value = hier.z; L.forwardX.value = hier.fx; L.forwardY.value = 0; L.forwardZ.value = hier.fz; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; }
    else { L.setPosition(hier.x, hier.y, hier.z); L.setOrientation(hier.fx, 0, hier.fz, 0, 1, 0); }
    if (!an || ctx.state !== 'running') return;
    const w = env.w(), s = w.season;
    // Umgebung rund um den Hörer, alle Viertelsekunde
    umgT -= dt;
    if (umgT <= 0 || !umg) {
      umgT = 0.25; let wald = 0, offen = 0, hof = 0, fl = 0, schnee = 0, n = 0, gesSumm = 0;
      for (let dx = -30; dx <= 30; dx += 10) for (let dz = -30; dz <= 30; dz += 10) {
        const x = hier.x + dx, zz = hier.z + dz, i = env.tileAt(x, zz), g = 1 / (1 + Math.hypot(dx, dz) / 12); n += g;
        if (i < 0) { wald += g * 0.75; continue; }
        const t = w.tiles[i];
        if (t.t === 'wald' || (t.t === 'brache' && (t.wood || 0) > 0.5) || t.t === 'hecke') wald += g * (t.t === 'hecke' ? 0.5 : 1); else if (t.t === 'hof') hof += g; else offen += g;
        fl += g * (t.fl || 0); schnee += g * env.schneeAt(x, zz);
      }
      const bluete = env.blueteNah(hier.x, hier.z);
      umg = { wald: wald / n, offen: offen / n, hof: hof / n, fl: fl / n, schnee: schnee / n, bluete, hang: clamp((hier.y - env.hoehe(hier.x, hier.z) + env.hoehe(hier.x, hier.z) - z.talBoden) / 40) };
      const m = env.eignung(); const iHier = env.tileAt(hier.x, hier.z);
      umg.bienen = iHier >= 0 ? clamp(((m.wildbiene || [])[iHier] || 0) + ((m.hummel || [])[iHier] || 0)) : 0;
    }
    const u = umg, wind = z.wind, regen = z.regen, nebel = z.nebel;
    // Böen
    boeeT -= dt; if (boeeT <= 0) { boeeZiel = 0.45 + R() * 0.75 * (0.6 + wind); boeeT = 1.5 + R() * 4; }
    boee = lerp(boee, boeeZiel, clamp(dt * 0.8)); flatter = lerp(flatter, R(), clamp(dt * 12));
    const wb = wind * boee * (1 - 0.6 * fokus), gras = [0.75, 1, 0.9, 0.45][s];
    setze(B.wiese.g.gain, 0.22 * wb * u.offen * gras, 0.4);
    setze(B.wispern.g.gain, 0.09 * wb * u.offen * gras * (0.6 + 0.6 * flatter), 0.08);
    setze(B.wald.g.gain, 0.36 * wb * u.wald * (s === 3 ? 0.65 : 1), 0.5);
    setze(B.blaetter.g.gain, 0.09 * wb * u.wald * (s === 3 ? 0.1 : s === 2 ? 1.3 : 1) * (0.7 + 0.5 * flatter), 0.15);
    setze(B.pfeifen.g.gain, 0.025 * wb * wb * (s === 3 ? u.wald + 0.3 : 0.2 * u.hof), 0.4);
    setze(B.ohr.g.gain, 0.12 * wb * wb * (0.3 + u.hang + u.offen * 0.3), 0.3);
    // Bach
    const bp = env.bachPunkt(hier.x, hier.z), flut = clamp(z.fluss);
    setPos(B.bachPan, bp.x, env.hoehe(bp.x, bp.z) + 0.3, bp.z);
    setze(B.bach.g.gain, 0.38 * flut, 0.5); setze(B.bachTief.g.gain, 0.3 * flut, 0.5);
    // Teich
    const tp = env.teiche().reduce((b, p) => { const d = Math.hypot(p.x - hier.x, p.z - hier.z); return d < b.d ? { d, p } : b; }, { d: 1e9, p: null });
    if (tp.p) { setPos(B.teichPan, tp.p.x, tp.p.lvl, tp.p.z); setze(B.teich.g.gain, 0.1 * (0.4 + wind), 0.6); } else setze(B.teich.g.gain, 0);
    // Regen
    setze(B.regen.g.gain, 0.24 * Math.pow(regen, 1.15) * (z.schneefall ? 0 : 1), 0.8);
    setze(B.regenTief.g.gain, 0.2 * Math.pow(regen, 2) * (z.schneefall ? 0 : 1), 0.8);
    setze(B.regenLaub.g.gain, 0.15 * regen * u.wald * (s === 3 ? 0.4 : 1) * (z.schneefall ? 0 : 1), 0.8);
    // Summen über blühender Fläche und an blühenden Bäumen
    const warm = z.tagF * smooth(3, 12, z.el) * [0.75, 1, 0.45, 0][s] * (1 - regen) * (1 - 0.5 * clamp(wind - 0.5, 0, 1));
    setze(B.summ.g.gain, 0.16 * warm * clamp(u.fl * 2.2) * clamp(0.3 + u.bienen), 0.6);
    if (u.bluete) { setPos(B.baumPan, u.bluete.x, u.bluete.y, u.bluete.z); setze(B.baum.g.gain, 0.32 * warm * clamp(u.bluete.gr / 6), 0.6); } else setze(B.baum.g.gain, 0, 0.6);
    // Dämpfung: Schnee schluckt die Höhen, Nebel auch, beides macht es stiller
    const daempf = Math.max(u.schnee * (s === 3 ? 1 : 0) * 0.85, nebel * 0.7, z.schneefall ? 0.6 : 0);
    setze(muffle.frequency, lerp(17000, 2400, daempf), 0.6);
    setze(evBus.gain, 2.3 * lerp(1, 0.55, daempf) * (1 + 0.3 * fokus), 0.6);
    setze(hallIn.gain, clamp(0.12 + u.wald * 0.3 - daempf * 0.15 + nebel * 0.05, 0.04, 0.45), 0.8);
    setze(master.gain, 1.6 * stummZiel, 0.3);

    // Takt für Ereignisse
    const jetzt0 = ctx.currentTime, schritt = Math.min(1, jetzt0 - schedT); if (schritt < 0.1) return; schedT = jetzt0; // Takt nach der Uhr des Klangs, nicht nach Bildern
    const schl = w.year + ':' + s + ':' + env.tag();
    if (schl !== spawnSchluessel) { spawnSchluessel = schl; zirper = []; zirpMitte = null; }
    const tiere = alleTiere();
    if (aktiv > 48) return;
    const jetzt = ctx.currentTime;
    laufend = laufend.filter(l => l.end > jetzt);
    for (const e of tiere) {
      if (!e.k) { e.k = KAT[e.id] || null; if (e.k) e.naechst = R() * e.k.iv[1]; }
      if (!e.k || e.stumm || (e.jung && !e.k.herde && e.k.s !== 'fisch') || (e.id === 'rothirsch' && e.weib)) continue;
      if (e.erreg) e.erreg *= Math.exp(-schritt / 45);
      e.naechst -= schritt; if (e.naechst > 0) continue;
      const a0 = aktivitaet(e.k, z), g = GESANG[e.id] ? GESANG[e.id][s] : 1, ru = RUF[e.id];
      const aSing = a0 * g, aRuf = ru ? (z.tagF * 0.35 + z.daemm * (ru.abend || 0.6)) * (1 - g) * 0.6 * (1 - 0.85 * clamp(regen)) : 0, a = aSing + aRuf;
      const iv = lerp(e.k.iv[0], e.k.iv[1], R());
      e.naechst = (a > 0.02 ? iv / Math.min(2, a) : 5 + R() * 10) / (1 + (e.erreg || 0) * (e.id === 'kuckuck' ? 1 : 0.4));
      if (a <= 0.02 || R() > Math.min(1, a + 0.3)) continue;
      const d = Math.hypot(e.x - hier.x, e.y - hier.y, e.z - hier.z), hoerw = e.k.ref * 14;
      if (d > hoerw) continue;
      if (R() > aSing / a) { // nur ein Ruf, kein Gesang
        const lr = e.k.laut * 0.8, o = quelle(e.x, e.y, e.z, lr, 3, e.k.ref * 0.7, 0.25), st = jetzt + 0.05 + R() * 0.2;
        const du = ru.f(o, st, e) || 0.3; if (env.singt) env.singt(e, st - jetzt, du);
        sag(e.id + ':ruf', { ...e.k, text: ru.text, ruf: true }, e.x, e.y, e.z, lr, e.id); continue;
      }
      const fn = S[e.k.s]; if (!fn) continue;
      const frei = ueberlappt(e, jetzt);
      if (frei) { e.naechst = frei - jetzt + 0.25 + R() * 0.9; continue; } // warten, bis der Nachbar fertig ist
      const laut = e.k.laut * (e.k.wo === 'himmel' && e.k.s === 'feldlerche' ? 1.4 : 1);
      const o = quelle(e.x, e.y, e.z, laut, 6, e.k.ref, 0.3), start = jetzt + 0.05 + R() * 0.2;
      const dauer = fn(o, start, e) || 1;
      if (env.singt) env.singt(e, start - jetzt, dauer);
      if (BAND[e.id]) laufend.push({ e, id: e.id, x: e.x, z: e.z, lo: BAND[e.id][0], hi: BAND[e.id][1], end: start + dauer });
      sag(e.id, e.k, e.x, e.y, e.z, laut);
      if (e.k.s === 'feldlerche') e.naechst = 0.2 + R() * 0.6 + dauer; // die Lerche singt am Stück
      // Wechselgesang: Reviernachbarn derselben Art antworten, und werden dabei aufgeregter
      if (REVIER.has(e.id)) for (const f of tiere) {
        if (f === e || f.id !== e.id || Math.hypot(f.x - e.x, f.z - e.z) > 170) continue;
        const kk = e.id === 'kuckuck';
        f.erreg = Math.min(1, (f.erreg || 0) + (kk ? 0.35 : 0.06));
        if (kk || R() < 0.4) f.naechst = Math.min(f.naechst, dauer + 0.4 + R() * (kk ? 1.5 : 3));
      }
      // ein aufgebrachtes Kuckucksweibchen antwortet mit sprudelndem Kichern
      if (e.id === 'kuckuck' && (e.erreg || 0) > 0.7 && R() < 0.18) {
        const wa = R() * 6.28, wx = e.x + Math.cos(wa) * (25 + R() * 30), wz = e.z + Math.sin(wa) * (25 + R() * 30), wy = env.hoehe(wx, wz) + 8;
        const ow = quelle(wx, wy, wz, 0.6, 3, 20, 0.3); S.kuckucksweibchen(ow, start + dauer + 0.5, e);
        sag('kuckuckW', { ref: 20, text: 'ein sprudelndes Kichern', name: (w.book || {}).kuckuck ? 'Kuckucksweibchen' : null }, wx, wy, wz, 0.6);
      }
    }
    // Hahn am Morgen
    const pops = w.pops || {};
    if ((pops.huhn || 0) > 0 && z.el > -6 && z.el < 6 && z.h < 12 && R() < 0.04 * schritt) { const h = tiere.find(t => t.id === 'huhn' && t.kamm && !t.jung) || tiere.find(t => t.id === 'huhn' && !t.jung); if (h) { const o = quelle(h.x, h.y + 1, h.z, 0.8, 4, 22, 0.3); S.hahn(o, jetzt + 0.1, h); sag('hahn', { ref: 22, name: 'Hahn' }, h.x, h.y, h.z, 0.8); } }
    // Insekten im Vorbeiflug
    const flugA = z.tagF * z.tagF * smooth(4, 14, z.el) * [0.7, 1, 0.4, 0][s] * (1 - regen) * clamp(u.fl * 3 + u.bienen * 0.5);
    void flugA;
    const naheWasser = Math.min(Math.hypot(bp.x - hier.x, bp.z - hier.z), tp.d);
    if (s === 1 && (pops.muecke || 0) > 5 && z.daemm > 0.2 && naheWasser < 25 && R() < 0.2 * schritt) { vorbeiflug('muecke', 1); sag('muecke', { ref: 1, text: 'ein feines Sirren am Ohr' }, hier.x, hier.y, hier.z, 0.5); }
    if (s === 1 && (pops.libelle || 0) > 2 && z.tagF > 0.5 && naheWasser < 15 && R() < 0.12 * schritt) { vorbeiflug('libelle', 1); sag('libelle', { ref: 1, text: 'trockenes Flügelrascheln über dem Wasser' }, hier.x, hier.y, hier.z, 0.5); }
    if ((s === 0 || s === 1) && z.daemm > 0.3 && u.wald + u.offen * 0.3 > 0.25 && R() < 0.12 * schritt) { vorbeiflug('kaefer', 1); sag('kaefer', { ref: 1, text: 'ein Käfer brummt in der Dämmerung vorbei' }, hier.x, hier.y, hier.z, 0.5); }   // Hirsch- und Maikäfer fliegen sichtbar aus der Tierwelt
    // Zirper
    if (!zirpMitte || Math.hypot(hier.x - zirpMitte.x, hier.z - zirpMitte.z) > 20) zirperSetzen(z);
    for (const c of zirper) {
      c.naechst -= schritt; if (c.naechst > 0) continue;
      if (Math.hypot(c.x - hier.x, c.z - hier.z) < 5 && (z.ruhe || 0) < 12) { c.naechst = 1 + R(); continue; }
      const nacht = 1 - z.tagF, warmTag = z.tagF * (1 - regen) * (s === 1 ? 1 : 0.55);
      let art = null, iv = 4;
      // Feldgrillen singen im Mai und Juni auf warmen, mageren Wiesen, am Tag und bis in die Nacht; Heupferde vom Spätsommernachmittag bis tief in die Nacht
      const grille = (pops.feldgrille || 0) > 5 && c.gr > 0.3 && s <= 1, heupferd = (pops.heupferd || 0) > 5 && c.hp > 0.3 && s >= 1;
      if (c.nass && (pops.sumpfschrecke || 0) > 1 && warmTag > 0.3) { art = 'sumpfschrecke'; iv = 5; }
      else if (grille && regen < 0.3 && (warmTag > 0.25 || nacht > 0.5) && R() < 0.75) { art = 'grille'; iv = 2.5; }
      else if (heupferd && regen < 0.3 && (nacht > 0.4 || z.daemm > 0.3)) { art = 'heupferd'; iv = 2.5; }
      else if (warmTag > 0.35 && s >= 1) { art = 'heuschrecke'; iv = 3; }
      c.naechst = iv * (0.6 + R() * 0.8);
      if (!art) continue;
      const o = quelle(c.x, c.y, c.z, art === 'grille' ? 0.6 : 0.5, 4, 5, 0.15);
      S[art](o, jetzt + R() * 0.2, c);
      if (R() < 0.08) sag(art === 'sumpfschrecke' ? 'sumpfschrecke' : art, art === 'sumpfschrecke' ? KAT.sumpfschrecke : { ref: 3, text: { heuschrecke: 'Heuschrecken schaben im Gras', grille: 'ein helles, gleichmäßiges Zirpen aus dem kurzen Gras', heupferd: 'ein lautes Schwirren aus Hecke und hohem Gras' }[art] }, c.x, c.y, c.z, 0.45, art === 'grille' ? 'feldgrille' : art === 'heupferd' ? 'heupferd' : undefined);
    }
    // Nächte im Sommer: unter Bäumen rieselt es von den Blättern, Schnecken nagen
    if (s === 1 && z.tagF < 0.2) {
      const k = env.kroneNah(hier.x, hier.z);
      if (k && k.d < 7) { const i = env.tileAt(k.x, k.z), fr = i >= 0 ? (w.tiles[i].tfrass || 0) : 0.02; if (R() < (0.5 + fr * 20) * schritt) { const o = quelle(k.x + (R() - 0.5) * 4, k.top - 1 - R() * 3, k.z + (R() - 0.5) * 4, 0.5, 2, 2, 0.05); S.raupenkot(o, jetzt, {}); sag('raupenkot', { ref: 2, text: 'etwas rieselt leise von den Blättern' }, k.x, k.top, k.z, 0.4); } }
    }
    if (s <= 2 && z.tagF < 0.3 && (pops.schnecke || 0) > 50) {
      const i = env.tileAt(hier.x, hier.z), sc = i >= 0 ? ((env.eignung().schnecke || [])[i] || 0) : 0;
      if (sc > 0.4 && R() < 0.1 * sc * schritt) { const a = R() * 6.28, x = hier.x + Math.cos(a) * 1.5, zz = hier.z + Math.sin(a) * 1.5; const o = quelle(x, env.hoehe(x, zz) + 0.3, zz, 0.6, 3, 0.8, 0.02); S.schnecke(o, jetzt, {}); sag('schnecke', { ref: 0.8, text: 'feines Raspeln an einem Blatt' }, x, hier.y, zz, 0.5); }
    }
    // Regentropfen auf Blättern, Plinken auf dem Wasser
    if (regen > 0.05 && !z.schneefall) {
      const n = Math.floor(regen * 60 * schritt * (0.4 + u.wald) + R());
      for (let i = 0; i < n; i++) klick(B.tropfen, jetzt + R() * 0.1, u.wald > 0.3 ? 2500 + R() * 4000 : 1200 + R() * 2000, 0.09 * regen, 0.01);
      if (naheWasser < 12 && R() < 4 * schritt * regen) { const o = quelle(tp.p && tp.d < bp.d ? tp.p.x : bp.x, hier.y - 1.5, tp.p && tp.d < bp.d ? tp.p.z : bp.z, 0.3, 0.5, 3, 0.05); ton(o, jetzt + R() * 0.1, 0.04, 1400 + R() * 1200, 900, 0.12); }
    }
    // Babbeln im Bach
    const babbel = Math.floor(flut * 30 * schritt + R());
    for (let i = 0; i < babbel; i++) { const f = 350 + R() * 1500; rausch(B.bachIn, jetzt + R() * 0.1, 0.03 + R() * 0.06, f, 8 + R() * 8, 0.18 * flut, f * (0.8 + R() * 0.5)); }
  };

  // ---------- Steuerung ----------
  K.start = () => {
    try {
      if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC({ latencyHint: 'interactive' }); bau(); }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch (e) { return false; }
    return true;
  };
  K.an = v => { an = v; stummZiel = v ? 1 : 0; if (ctx) setze(master.gain, 1.6 * stummZiel, 0.15); };
  K.istAn = () => an;
  K.laeuft = () => !!ctx && ctx.state === 'running';
  K.fokus = v => { fokusZiel = v ? 1 : 0; };
  const bereit = () => ctx && ctx.state === 'running' && an;
  K.summFlug = (art, weg, dauer) => { if (!bereit()) return; const hk = art === 'hirschkaefer' || art === 'maikaefer'; vorbeiflug(hk ? 'kaefer' : art, 1, weg, dauer); sag(art, { ref: 1, text: art === 'maikaefer' ? 'ein tiefes Brummen, das um die Kronen kreist' : hk ? 'ein schweres, tiefes Brummen in der Dämmerung' : art === 'hummel' ? 'ein tiefes Brummen fliegt vorbei' : 'ein Summen fliegt vorbei' }, weg[0].x, weg[0].y, weg[0].z, 0.5); };
  K.flatter = (x, y, z, gr) => { // Auffliegen: ein Schwirren der Flügel
    if (!bereit()) return; const t = ctx.currentTime + 0.02, o = quelle(x, y, z, 0.5 * clamp(gr * 3, 0.4, 1.4), 1, 4, 0.1), n = gr < 0.3 ? 8 : 5, f = gr < 0.3 ? 1400 : 700;
    for (let i = 0; i < n; i++) rausch(o, t + i * (gr < 0.3 ? 0.035 : 0.09), gr < 0.3 ? 0.03 : 0.07, f * (0.8 + R() * 0.4), 1.2, 0.35 * (1 - i / (n + 2)));
  };
  K.schnarren = (x, y, z, flug) => { if (!bereit()) return; const o = quelle(x, y, z, 0.35, 1, 1.5, 0.05), t = ctx.currentTime + 0.02; if (!flug) { klick(o, t, 5000, 0.2, 0.01); return; } for (let i = 0; i < 18; i++) rausch(o, t + i * 0.028, 0.02, 5500 + R() * 2000, 2, 0.12); };
  K.platsch = (x, y, z, g) => { if (!bereit()) return; const o = quelle(x, y, z, 0.5 * g, 1, 3, 0.1); ton(o, ctx.currentTime + 0.02, 0.06, 520, 240, 0.2); rausch(o, ctx.currentTime + 0.02, 0.15, 1400, 1, 0.1); };
  K.ruf = e => { // Warnruf oder Schreck: sofort, unabhängig vom Takt
    if (!bereit()) return; const k = KAT[e.id]; if (!k) return; const t = ctx.currentTime + 0.05;
    const o = quelle(e.x, e.y, e.z, k.laut, 4, k.ref, 0.25);
    if (e.id === 'amsel' || e.id === 'rotkehlchen') { let x = t; for (let i = 0; i < 7; i++) { ton(o, x, 0.025, 5600 * e.p, 5200 * e.p, 0.16); x += 0.11 - i * 0.008; } }
    else { const fn = S[k.alarmS || k.s]; if (fn) fn(o, t, e); }
    sag(e.id, k, e.x, e.y, e.z, k.laut);
  };
  K.pause = h => { if (!ctx) return; try { if (h) ctx.suspend(); else if (an) ctx.resume(); } catch (e) {} };
  K.neuVerteilen = () => { spawnSchluessel = ''; };
  K.ctx = () => ctx;
  K.master = () => master;
  K.info = () => { const tiere = alleTiere(); return { tiere: tiere.length, arten: [...new Set(tiere.map(t => t.id))], zirper: zirper.length, aktiv, umg, kuckucke: tiere.filter(t => t.id === 'kuckuck').map(t => +(t.erreg || 0).toFixed(2)) }; };
  K._flug = art => vorbeiflug(art, 1);
  return K;
}
