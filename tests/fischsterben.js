// Fischsterben im Teich (v0.87): Der Rückblick nennt nur die Fische, die im Teich lebten.
// Vorher stand dort immer „Rotfedern und Hechte trieben an der Oberfläche“, auch in Tälern ohne Hechte.
require(process.argv[2] || require('path').join(__dirname,'..','sim-0.89.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname,'fixtures','tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));
const NB = i => { const x = i % S.W, y = Math.floor(i / S.W), o = []; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < S.W && b < S.H) o.push(b * S.W + a); } return o; };

// Ein Teich abseits vom Bach (dort wandert kein Hecht ein), ein heißer Sommer, viel Schlamm: der Sauerstoff wird knapp
function teichJahre(fische, jahre, vorher) {
  const w = kopie(basis); if (vorher) vorher(w);
  const i = w.tiles.findIndex((t, i) => ['feucht', 'wiese', 'brache'].includes(t.t) && !NB(i).some(j => w.tiles[j].t === 'bach'));
  const t = w.tiles[i]; t.t = 'feucht'; t.pond = true;
  for (const u of w.tiles) if (u !== t && u.pond) u.pond = false;            // nur dieser eine Teich
  w.gast = { wetterJ: {} };
  for (let y = w.year; y < w.year + jahre + 1; y++) w.gast.wetterJ[y] = { regen: 0.6, licht: 1.2, art: 'duerre' };
  const texte = [];
  for (let j = 0; j < jahre; j++) {
    if (t.teich) { t.teich.fisch = true; t.teich.f = { ...fische }; if (t.st && t.st.schlamm) t.st.schlamm.C = 4000; }
    else { t.teich = { tiefe0: 1, tiefe: 1, klar: 0.3, trueb: 0.7, o2: 0.2, blau: 0, fisch: true, f: { ...fische } }; }
    for (let s = 0; s < 4; s++) { if (vorher) vorher(w); const r = S.stepSeason(w); if (r && r.rec) for (const e of r.rec.events || []) if (e.title === 'Fischsterben im Teich') texte.push(e.cause); }
    if (texte.length) break;
  }
  return texte;
}

// 1. Ohne Hechte und Barsche: keine Hechte im Text
{ const T = teichJahre({ rotfeder: 3, schleie: 1.5, hecht: 0, barsch: 0 }, 6), x = T[0] || '';
  pruef(T.length > 0, 'im heißen Sommer mit viel Schlamm sterben Fische');
  pruef(/Rotfedern/.test(x) && !/Hechte/.test(x) && !/Barsche/.test(x) && /Schleien halten mehr aus/.test(x), `Teich mit Rotfedern und Schleien: „${x}“`); }

// 2. Mit Hechten: dann stehen sie da
{ const T = teichJahre({ rotfeder: 3, schleie: 1.5, hecht: 1, barsch: 0 }, 6), x = T[0] || '';
  pruef(/Rotfedern und Hechte/.test(x), `Teich mit Rotfedern, Hechten und Schleien: „${x}“`); }

// 3. Nur Schleien: Sie halten viel aus, aber nicht alles
{ const T = teichJahre({ rotfeder: 0, schleie: 2.5, hecht: 0, barsch: 0 }, 6), x = T[0] || '';
  pruef(/Schleien/.test(x) && !/Rotfedern|Hechte|Barsche/.test(x), `Teich nur mit Schleien: „${x}“`); }

// 4. Die Fresser: nur Tiere, die im Tal leben. Ein Tal ohne Graureiher
{ const SP = S.SP.graureiher, alt = SP.suit; SP.suit = () => 0;
  const T = teichJahre({ rotfeder: 3, schleie: 1.5, hecht: 0, barsch: 0 }, 6, w => { w.pops.graureiher = 0; }), x = T[0] || '';
  SP.suit = alt;
  pruef(T.length > 0 && !/Reiher/.test(x) && /Futter für .*Aaskäfer\./.test(x), `Tal ohne Reiher: „${x.replace(/^.*Die toten/, 'Die toten')}“`); }

console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exit(fehler ? 1 : 0);
