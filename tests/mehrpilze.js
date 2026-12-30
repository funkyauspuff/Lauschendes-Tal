// Mehrere Pilzarten an einem Stamm (v0.83): Im Holz eines liegenden Stamms leben neben einer mehrjährigen Konsole bis zu zwei weitere Arten,
// jede in ihrem Abschnitt der Zersetzung. Sie bleiben, bis das Holz für sie zu weit zersetzt ist, und tragen nebeneinander Fruchtkörper.
// Konsolen, die das ganze Jahr stehen, bleiben das ganze Jahr sichtbar. Jede Art am Stamm lässt sich bestimmen und sammeln.
require(process.argv[2] || require('path').join(__dirname,'..','sim-0.86.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname,'fixtures','tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));
const bau = () => { const w = kopie(basis);
  w.tiles.forEach(t => { if (t.t === 'wald') { t.dead = 1; if (t.st && t.st.tot) t.st.tot.N = 0.8; t.sh = { buche: 0.5, birke: 0.3, eiche: 0.2 }; } });
  return w; };
const stammZellen = (w, i) => { const B = S.bewuchs(w, i); return B ? B.zellen.map((z, k) => z.bo === 'stamm' ? k : -1).filter(k => k >= 0) : []; };
const waelder = w => w.tiles.map((t, i) => t.t === 'wald' ? i : -1).filter(i => i >= 0);
const bisJahreszeit = (w, s) => { while (w.season !== s) S.stepSeason(w); };
const wetterNormal = w => { if (w.wetter) { w.wetter.regen = 1; w.wetter.art = null; } };
const arten = c => [c.pilz, ...(c.pilzMehr || [])].filter(Boolean);
const FENSTER = { spaltblaettling: [0, 6], birkenporling: [0, 5], schmetterlingstramete: [1, 12], austernseitling: [1, 10], samtfussruebling: [1, 10], druesling: [1, 10], hallimasch: [3, 30], zitterzahn: [8, 50], stachelbart: [8, 40] };

// 1. Im Herbst tragen viele Stämme zwei oder drei Arten zugleich, auch neben einer mehrjährigen Konsole
{ const w = bau(); let staemme = 0, mehr = 0, neben = 0, drei = 0;
  for (let y = 0; y < 5; y++) { bisJahreszeit(w, 2); wetterNormal(w);
    for (const i of waelder(w)) { const c = S.zoomCells(w, i), t = w.tiles[i];
      for (const k of stammZellen(w, i)) { staemme++; const a = arten(c[k]); if (a.length >= 2) mehr++; if (a.length >= 3) drei++;
        if (t.dauerPilz && t.dauerPilz[k] && a.some(p => p !== t.dauerPilz[k].p)) neben++; } }
    S.stepSeason(w); }
  pruef(staemme > 20 && mehr / staemme >= 0.15, `im Herbst tragen ${Math.round(100 * mehr / Math.max(1, staemme))} % der Stämme zwei oder mehr Arten zugleich (${mehr} von ${staemme}, davon ${drei} mit drei)`);
  pruef(neben >= 5, `an Stämmen mit mehrjähriger Konsole wachsen ${neben}-mal weitere Arten daneben`); }

// 2. Was im Holz lebt, bleibt: Arten am Stamm von einem Jahr zum nächsten, solange das Holz zu ihnen passt
{ const w = bau(); bisJahreszeit(w, 1); let paare = 0, bleibt = 0, info = 0; let vorher = null;
  for (let y = 0; y < 6; y++) { const jetzt = {};
    for (const i of waelder(w)) for (const k of stammZellen(w, i)) { const si = S.stammInfo(w, i, k); if (!si || !si.myzel) continue; info++; jetzt[i + ':' + k] = { m: si.myzel, alter: si.alter }; }
    if (vorher) for (const [key, v] of Object.entries(vorher)) { const n = jetzt[key]; if (!n) continue;
      for (const p of v.m) if (FENSTER[p] && n.alter <= FENSTER[p][1]) { paare++; if (n.m.includes(p)) bleibt++; } }
    vorher = jetzt; for (let q = 0; q < 4; q++) S.stepSeason(w); }
  pruef(info > 0 && paare > 20 && bleibt / paare >= 0.95, `${bleibt} von ${paare} Arten im Holz sind im nächsten Jahr noch da (das Holz passt noch zu ihnen)`); }

// 3. Folge der Zersetzung: nur Arten, deren Abschnitt und Baumart passen, höchstens zwei neben der Konsole; Erstbesiedler ziehen sich zurück
{ const w = bau(); let falsch = 0, zuviel = 0, n = 0, frueheAlt = 0, alte = 0; const gesehen = new Set();
  for (let y = 0; y < 16; y++) { for (let q = 0; q < 4; q++) S.stepSeason(w);
    for (const i of waelder(w)) { const t = w.tiles[i]; for (const [k, st] of Object.entries(t.staemme || {})) { const m = Object.keys(st.m || {}), a = w.year - st.j; n++;
      if (m.length > 2) zuviel++;
      for (const p of m) { gesehen.add(p); const F = FENSTER[p]; if (!F || a < F[0] || a > F[1] || (p === 'birkenporling' && st.b !== 'birke') || (p === 'zitterzahn' && !['fichte', 'tanne', 'kiefer', 'douglasie'].includes(st.b)) || (p === 'stachelbart' && (!st.d || !['buche', 'eiche'].includes(st.b)))) falsch++; }
      if (a >= 8) { alte++; if (m.some(p => p === 'spaltblaettling' || p === 'birkenporling')) frueheAlt++; } } } }
  pruef(n > 50 && falsch === 0 && zuviel === 0, `${n} Stammjahre: ${falsch} Arten außerhalb ihres Abschnitts oder an falschem Holz, ${zuviel}-mal mehr als zwei im Holz (gesehen: ${[...gesehen].join(', ')})`);
  pruef(alte > 0 && frueheAlt === 0 && gesehen.has('hallimasch'), `an ${alte} Stämmen ab acht Jahren keine Erstbesiedler mehr; Hallimasch kommt später dazu`); }

// 4. Konsolen, die das ganze Jahr stehen, sind das ganze Jahr zu sehen; Pilze mit Hut kommen und gehen mit der Jahreszeit
{ const w = bau(); bisJahreszeit(w, 0); let fruehling = 0, ganz = 0;
  for (let y = 0; y < 4; y++) { const spur = {};
    for (let s = 0; s < 4; s++) { for (const i of waelder(w)) { const c = S.zoomCells(w, i); for (const k of stammZellen(w, i)) for (const p of arten(c[k])) if (['schmetterlingstramete', 'spaltblaettling', 'birkenporling'].includes(p)) (spur[i + ':' + k + ':' + p] = spur[i + ':' + k + ':' + p] || []).push(s); }
      S.stepSeason(w); }
    for (const v of Object.values(spur)) if (v[0] === 0) { fruehling++; if (v.length === 4) ganz++; } }
  pruef(fruehling > 10 && ganz / fruehling >= 0.9, `${ganz} von ${fruehling} Konsolen, die im Frühling am Stamm stehen, sind bis in den Winter zu sehen`); }

// 5. Jede Art am Stamm lässt sich bestimmen und sammeln, jede für sich
{ const w = bau(); bisJahreszeit(w, 2); wetterNormal(w); w.kraft = 20; w.skills = w.skills || {}; w.skills.pilze = 3; w.pilze = {};
  let ort = null;
  for (let y = 0; y < 6 && !ort; y++) { for (const i of waelder(w)) { const c = S.zoomCells(w, i); for (const k of stammZellen(w, i)) if ((c[k].pilzMehr || []).length && !ort) ort = { i, k }; } if (!ort) for (let q = 0; q < 4; q++) S.stepSeason(w); }
  if (!ort) pruef(false, 'kein Stamm mit zwei Arten gefunden');
  else { const { i, k } = ort, c = S.zoomCells(w, i)[k], erst = c.pilz, zweit = c.pilzMehr[0];
    const o1 = S.cellOptions(w, i, k), b2 = o1.find(o => o.id === 'pilz_bestimmen_p1');
    const r1 = b2 ? S.cellAction(w, i, k, 'pilz_bestimmen_p1') : { ok: false };
    pruef(!!b2 && b2.pilz === zweit && r1.ok && w.pilze[zweit] && !w.pilze[erst] && S.zoomCells(w, i)[k].pilz === erst, `am Stamm ${erst} und ${zweit}: den zweiten bestimmt (${(r1.msg || '').slice(0, 60)}…), der erste bleibt unbestimmt`);
    // sammeln: eine essbare Art als zweite an den Stamm
    const c2 = S.zoomCells(w, i)[k]; c2.pilzMehr = ['schmetterlingstramete']; delete c2.pilzMehrH; w.pilze.schmetterlingstramete = w.year;
    const s2 = S.cellOptions(w, i, k).find(o => o.id === 'pilz_sammeln_p1'), tee0 = w.vorrat, r2 = s2 ? S.cellAction(w, i, k, 'pilz_sammeln_p1') : { ok: false }, c3 = S.zoomCells(w, i)[k];
    const nochmal = S.cellOptions(w, i, k).some(o => o.id === 'pilz_sammeln_p1');
    pruef(!!s2 && r2.ok && (c3.pilzMehrH || []).includes('schmetterlingstramete') && !c3.pilzH && c3.pilz === erst && !nochmal && w.vorrat > tee0, `Schmetterlingstramete als zweite Art gesammelt (${(r2.msg || '').slice(0, 50)}), danach nicht noch einmal; der erste Pilz bleibt stehen`); } }

// 6. Ein Spielstand von vor 0.83, mitten im Herbst: die Stämme holen ihr Geflecht nach, ohne Fehler
{ const w = bau(); bisJahreszeit(w, 2); wetterNormal(w); for (const i of waelder(w)) S.zoomCells(w, i);
  for (const i of waelder(w)) { const t = w.tiles[i]; for (const st of Object.values(t.staemme || {})) { delete st.m; delete st.mj; } (t.cells || []).forEach(c => { delete c.pilzMehr; delete c.pilzMehrH; }); }
  let ok = true, mit = 0, mehr = 0; try { for (const i of waelder(w)) { const c = S.zoomCells(w, i); for (const k of stammZellen(w, i)) { const si = S.stammInfo(w, i, k); if (si && si.myzel && si.myzel.length) mit++; if (arten(c[k]).length >= 2) mehr++; } } } catch (e) { ok = false; console.log(e); }
  for (let q = 0; q < 4; q++) S.stepSeason(w);
  const alleMit = waelder(w).every(i => Object.values(w.tiles[i].staemme || {}).every(st => st.m));
  pruef(ok && mit > 5 && mehr > 0 && alleMit, `alter Spielstand: ${mit} Stämme kennen gleich ihr Geflecht, ${mehr} tragen zwei Arten; nach einem Jahr haben alle Stämme ihr Geflecht`); }

// 7. Ob man hinschaut oder nicht: dasselbe Tal
{ const a = bau(), b = bau();
  for (let q = 0; q < 16; q++) { for (const i of waelder(a)) S.zoomCells(a, i); S.stepSeason(a); S.stepSeason(b); }
  const sig = w => JSON.stringify([waelder(w).map(i => [w.tiles[i].staemme || null, w.tiles[i].dauerPilz || null]), Object.entries(w.pops).map(([k, v]) => [k, +v.toFixed(6)])]);
  pruef(sig(a) === sig(b), 'ob man in die Nahansicht schaut oder nicht: dieselben Stämme, dasselbe Geflecht, dieselben Tiere'); }

console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exitCode = fehler ? 1 : 0;
