// Zwei geglättete Kanten (v0.89): Der Bagger, der nie erreichbar war, ist aus dem Werkzeugbaum verschwunden,
// und der Rückblick zählt die Küken in richtigem Deutsch („ein junger Hahn“ statt „1 junge Hähne“).
require(process.argv[2] || require('path').join(__dirname,'..','sim-0.89.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const basis = JSON.parse(fs.readFileSync(process.env.TAL_BEISPIEL || require('path').join(__dirname,'fixtures','tal_beispiel.json'))).tal;
const kopie = x => JSON.parse(JSON.stringify(x));

// 1. Kein Bagger: weder als Handlung noch als fernes Ziel im Werkzeugbaum
{ const handlung = S.ACTIONS.filter(a => a.tool === 'Bagger' || a.id === 'bagger').map(a => a.id);
  const fern = (S.ARMS || []).filter(a => /Bagger/.test(a.far || '')).map(a => a.id);
  pruef(!handlung.length && !fern.length, `Bagger im Werkzeugbaum: ${handlung.length || fern.length ? [...handlung, ...fern].join(', ') : 'keiner'}`); }

// 2. Küken richtig gezählt: Mit einer Henne und einem Hahn schlüpft ein Küken
{ const texte = [];
  for (let z = 0; z < 40 && !texte.length; z++) {
    const w = kopie(basis); w.seed = (w.seed + z * 7919) >>> 0;
    const i = w.tiles.findIndex(t => t.t === 'wiese' && w.tiles.some((u, j) => u.t === 'hof'));
    w.hof = { hennen: 1, hahn: 1, jung: 0, brut: true, futter: 'selbst', eier: 0 };
    for (let s = 0; s < 4; s++) { const r = S.stepSeason(w); if (r && r.rec) for (const e of r.rec.events || []) if (e.title === 'Küken') texte.push(e.cause); }
  }
  const x = texte[0] || '';
  pruef(texte.length > 0, 'mit Hahn und liegengelassenen Eiern schlüpfen Küken');
  pruef(!/\b1 junge\b|\b0 junge\b|\b1 Küken\b/.test(x) && /(ein Küken|\d+ Küken)/.test(x) && /(eine junge Henne|\d junge Hennen)/.test(x), `Rückblick: „${x}“`); }

console.log(fehler ? fehler + ' Fehler' : 'alles gut');
process.exit(fehler ? 1 : 0);
