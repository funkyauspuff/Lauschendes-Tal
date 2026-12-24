// Ganze Herde abgeben (v0.76): eine Kraft für alle; halbwilde Tiere lassen sich nicht alle einfangen; Hühner ebenso; die Stoffbilanz bleibt geschlossen
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.76.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const A = id => S.ACTIONS.find(a => a.id === id);
const bau = () => { const w = JSON.parse(JSON.stringify(basis)), hof = w.tiles.findIndex(t => t.t === 'hof');
  w.anfrage = { art: 'schwein', n: 30, jahr: w.year + 1 }; w.kraft = 9; S.applyAction(w, hof, 'aufnehmen');
  for (let s = 0; s < 4; s++) S.stepSeason(w);
  w.hof.hennen = 20; w.pops.huhn = w.hof.hennen + w.hof.hahn + w.hof.jung; w.season = 1; w.kraft = 7; w.lassen = null; return { w, hof }; };
const tun = (w, hof, id) => { const st = A(id) ? S.actionState(w, hof, A(id)) : null; if (!st || st.ok === false || st.hidden) return null; const k0 = w.kraft; const r = S.applyAction(w, hof, id); return { kost: k0 - w.kraft, msg: typeof r === 'string' ? r : (r && (r.msg || r.text)) || JSON.stringify(r) }; };
pruef(!!A('herde_abgeben_schwein') && !!A('herde_abgeben_kuh') && !!A('huehner_abgeben'), 'es gibt „Abgeben: alle …“ für jede Herde und „Alle Hühner abgeben“');
// 1. eine Herde im Stall: alle gehen mit, eine Kraft
{ const { w, hof } = bau(), vor = w.herden.kuh.n + w.herden.kuh.jung, r = tun(w, hof, 'herde_abgeben_kuh');
  pruef(!!r && r.kost === 1 && (w.pops.kuh || 0) === 0 && w.herden.kuh.n + w.herden.kuh.jung === 0, `${vor} Kühe im Stall abgeben: ${r ? r.kost : '-'} Kraft, danach ${w.pops.kuh || 0} Kühe`); }
// 2. halbwilde Schweine im Tal: nur ein Teil lässt sich einfangen, der Rest wird scheuer
{ const { w, hof } = bau(), H = w.herden.schwein; H.frei = true; H.wild = 0.65; const vor = H.n + H.jung, r = tun(w, hof, 'herde_abgeben_schwein'), nach = H.n + H.jung;
  const erwartet = vor - Math.round(vor * (1 - 0.4 * 0.65));
  pruef(!!r && r.kost === 1 && nach === erwartet && nach > 0 && w.pops.schwein === nach && H.wild > 0.65, `${vor} halbwilde Schweine: ${vor - nach} gehen mit, ${nach} bleiben, eine Kraft, Scheu ${H.wild.toFixed(2)}`);
  pruef(!!r && /scheu/.test(r.msg) && /noch einmal/.test(r.msg), 'die Meldung sagt, dass einige bleiben und man es noch einmal versuchen kann');
  const r2 = (w.season = 2, w.kraft = 7, tun(w, hof, 'herde_abgeben_schwein')); pruef(!!r2 && H.n + H.jung < nach, `in der nächsten Jahreszeit noch einmal: ${H.n + H.jung} bleiben`); }
// 3. alle Hühner auf einmal, der Stall bleibt
{ const { w, hof } = bau(), vor = w.pops.huhn, r = tun(w, hof, 'huehner_abgeben');
  pruef(!!r && r.kost === 1 && w.pops.huhn === 0 && !!w.hof, `${vor} Hühner abgeben: ${r ? r.kost : '-'} Kraft, danach ${w.pops.huhn} Hühner, Stall bleibt`); }
// 4. Stoffbilanz bleibt geschlossen
{ const { w, hof } = bau(); w.herden.schwein.frei = true; w.herden.schwein.wild = 0.3; tun(w, hof, 'herde_abgeben_schwein'); tun(w, hof, 'huehner_abgeben'); tun(w, hof, 'herde_abgeben_kuh');
  let err = 0; for (let s = 0; s < 8; s++) { const res = S.stepSeason(w); if (res && res.rec) for (const k of ['N', 'P', 'K', 'C']) err = Math.max(err, Math.abs(res.rec.nb.err[k])); }
  pruef(err < 1e-6, `Stoffbilanz zwei Jahre danach: größter Fehler ${err.toExponential(1)}`); }
// 5. einzelne Tiere abgeben geht weiter
pruef(!!A('abgeben_schwein') && !!A('huhn_abgeben'), 'einzelne Tiere abgeben gibt es weiter');
console.log(fehler ? fehler + ' Fehler' : 'alles gut');
