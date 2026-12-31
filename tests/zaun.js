// Zaun auf Brachen und im Wald (v0.88): Ein Zaun hält Rehe, Hirsche und Weidetiere von jungen Gehölzen fern,
// an einer Hecke, auf einer Brache und in einer Waldfläche. Eine Regel für alle Flächen. Und man kann ihn wieder abbauen.
require(process.argv[2] || require('path').join(__dirname,'..','sim-0.88.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname,'fixtures','tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));
const A = id => S.ACTIONS.find(a => a.id === id);
const brache = w => w.tiles.findIndex(t => t.t === 'brache' && !t.fence && !t.garten && !t.weide && (t.wood || 0) > 0.2 && (t.wood || 0) < 0.45);
const wald = w => w.tiles.findIndex(t => t.t === 'wald' && !t.fence && !t.weide);

// 1. Ein Zaun lässt sich auf einer Brache und im Wald setzen
{ const w = kopie(basis); w.kraft = 9; w.holz = 10; const i = brache(w), j = wald(w);
  const sb = S.actionState(w, i, A('zaun')), sw = S.actionState(w, j, A('zaun'));
  const r = sb.ok ? S.applyAction(w, i, 'zaun') : { ok: false, why: sb.why };
  pruef(sb.ok && sw.ok && r.ok && w.tiles[i].fence === true, `Zaun auf der Brache: ${sb.ok ? 'geht' : sb.why}; im Wald: ${sw.ok ? 'geht' : sw.why}; ${r.msg || r.why || ''}`); }

// 2. Auf der eingezäunten Brache wachsen die Gehölze trotz vieler Rehe und Hirsche, daneben kaum
{ const lauf = zaun => { const w = kopie(basis), i = brache(w); if (zaun) w.tiles[i].fence = true; const w0 = w.tiles[i].wood;
    for (let s = 0; s < 12; s++) { w.pops.reh = 40; w.pops.rothirsch = 12; S.stepSeason(w); }
    return { d: w.tiles[i].wood - w0, typ: w.tiles[i].t }; };
  const mit = lauf(true), ohne = lauf(false);
  pruef(mit.d > 0.08 && mit.d > ohne.d + 0.05, `Gehölze in drei Jahren bei viel Verbiss: hinter dem Zaun +${mit.d.toFixed(2)} (${mit.typ}), ohne Zaun ${ohne.d >= 0 ? '+' : ''}${ohne.d.toFixed(2)}`); }

// 3. Im eingezäunten Wald wachsen junge Bäume nach, auch wenn viele Hirsche im Tal leben
{ const lauf = zaun => { const w = kopie(basis), j = wald(w); if (zaun) w.tiles[j].fence = true;
    for (let s = 0; s < 4; s++) { w.pops.rothirsch = 30; S.stepSeason(w); }
    return w.tiles[j].regen; };
  const mit = lauf(true), ohne = lauf(false);
  pruef(mit >= 0.95 && ohne < 0.6, `Nachwuchs im Wald bei 30 Hirschen: im Zaun ${mit.toFixed(2)}, ohne Zaun ${ohne.toFixed(2)}`); }

// 4. Der Zaun lässt sich wieder abbauen; den Weidezaun und den Auslauf baut das nicht ab
{ const w = kopie(basis); w.kraft = 9; w.holz = 10; const i = brache(w); S.applyAction(w, i, 'zaun');
  const a = A('zaun_weg'), st = a ? S.actionState(w, i, a) : { ok: false, why: 'gibt es nicht' }, r = st.ok ? S.applyAction(w, i, 'zaun_weg') : { ok: false };
  const k = w.tiles.findIndex(t => t.weide && t.fence), sk = a && k >= 0 ? S.actionState(w, k, a) : { hide: true };
  pruef(st.ok && r.ok && !w.tiles[i].fence && !sk.ok, `Zaun abbauen: ${st.ok ? (r.msg || '') : st.why}; an der Weide ${sk.ok ? 'ginge es auch (falsch)' : 'nicht angeboten'}`); }

console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exit(fehler ? 1 : 0);
