// K2: einzelne Gehölze entnehmen, Heu je Wiese
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.74.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const tal = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const einzel = (w, i) => { const B = S.bewuchs(w, i); return new Map(B.zellen.flatMap((z, k) => z.b.concat(z.s).filter(x => !x.ranke).map(x => [x.j, k + ':' + x.a + ':' + x.u + ':' + x.v]))); };
for (const [typ, tat] of [['brache', 'faellen'], ['hecke', 'roden'], ['hecke', 'faellen'], ['hof', 'faellen']]) {
  const w = JSON.parse(JSON.stringify(tal)); w.season = 2; w.kraft = 20; w.skills = { schneiden: 1, erde: 1 };
  const i = w.tiles.findIndex((t, k) => t.t === typ && (typ !== 'brache' || t.wood >= 0.5) && (typ !== 'hof' || S.hofGebaeude(w).includes(k)));
  if (i < 0) { console.log('keine Fläche', typ); continue; }
  const cells = S.zoomCells(w, i), vor = einzel(w, i), w0 = w.tiles[i].wood;
  let k = -1, art = null;
  for (let q = 0; q < 16 && k < 0; q++) { const o = S.cellOptions(w, i, q); if (o.some(x => x.id === tat)) { k = q; art = cells[q].c; } }
  if (k < 0) { pruef(false, `${typ}: ${tat} wird angeboten`); continue; }
  const j = S.bewuchs(w, i).zellen[k].b.concat(S.bewuchs(w, i).zellen[k].s).find(x => x.a === art).j;
  const r = S.cellAction(w, i, k, tat, null, 'trotzdem', { art, j });
  const nach = einzel(w, i), fort = [...vor.keys()].filter(x => !nach.has(x)), bewegt = [...vor.keys()].filter(x => nach.has(x) && nach.get(x) !== vor.get(x)), neu = [...nach.keys()].filter(x => !vor.has(x));
  pruef(r.ok && fort.length === 1 && fort[0] === j && !neu.length, `${typ}: ${tat} ${art} → genau dieses fort (fort ${fort.join(',')}, neu ${neu.join(',') || '-'}, verschoben ${bewegt.length}); Holz ${w0.toFixed(3)} → ${w.tiles[i].wood.toFixed(3)}`);
  let back = 0; for (let y = 0; y < 12; y++) { for (let q = 0; q < 4; q++) S.stepSeason(w); if (w.tiles[i].t !== typ) break; if (einzel(w, i).has(j)) back++; }
  pruef(back <= 3, `${typ}: es bleibt zehn Jahre fort, danach wächst wieder eins (${back} der 12 Jahre da)`);
}
// Heu: die giftige Wiese auf den Kompost, die anderen verfüttern
{
  const lauf = (wahl) => { const w = JSON.parse(JSON.stringify(tal)); w.heu = 'verfuettern'; let gift = [];
    w.tiles.forEach((t, i) => { if (t.t === 'wiese' && !t.weide && wahl && ((t.pl || {}).jakobskreuzkraut || 0) + 1.5 * ((t.pl || {}).herbstzeitlose || 0) > 0.03) S.setHeu(w, i, 'kompost'); });
    for (let q = 0; q < 12; q++) { S.stepSeason(w); if (w.season === 0) gift.push(w.heuGift || 0); } return { gift: gift.reduce((a, b) => a + b, 0) / gift.length, kompost: w.kompost, heu: w.heuVorrat }; };
  const alle = lauf(false), gezielt = lauf(true);
  console.log('Heu alles verfüttert:', JSON.stringify(alle), ' giftige Wiesen auf den Kompost:', JSON.stringify(gezielt));
  pruef(gezielt.gift < alle.gift * 0.7, 'weniger Gift im Heu, wenn die giftigen Wiesen auf den Kompost gehen');
  const w = JSON.parse(JSON.stringify(tal)); const i = w.tiles.findIndex(t => t.t === 'wiese' && !t.weide);
  pruef(S.setHeu(w, i, 'liegen').ok && w.tiles[i].heu === 'liegen' && S.setHeu(w, i, 'wie').ok && w.tiles[i].heu === undefined, 'Heu je Wiese setzen und zurücknehmen');
}
console.log(fehler ? fehler + ' FEHLER' : 'alles gut');
