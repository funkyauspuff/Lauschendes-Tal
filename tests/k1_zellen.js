// K1: Bewuchs mit Schichten je Zelle. Prüft Bilanz mit vielen Handgriffen, seltene Arten, Stabilität, Eingriffe, alte Spielstände.
const pfad = process.argv[2] || require('path').join(__dirname, '..', 'sim-0.87.js');
require(pfad); const S = globalThis.TalSim; const fs = require('fs');
const NEU = t => !t.garten && ['wiese', 'brache', 'hecke', 'wald', 'feucht'].includes(t.t);
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
// 1) Bilanz über 60 Jahre mit Handgriffen an allen Arten in den Zellen
{
  const w = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal, T = w.tiles; w.skills = { schneiden: 3, bauen: 3, erde: 3, beobachten: 5, deuten: 3, lauschen: 3, pilze: 3 }; w.takeWood = true;
  let rs = 12345; const R = () => { rs = rs + 0x6D2B79F5 | 0; let q = Math.imul(rs ^ rs >>> 15, 1 | rs); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  let maxErr = 0, neg = 0, n = 0, ok = 0, art = 0, typen = {};
  for (let st = 0; st < 240; st++) {
    for (const a of S.ACTIONS) { if (R() > 0.25) continue; const tiles = T.map((t, i) => i).filter(i => S.actionState(w, i, a).ok); if (tiles.length) S.applyAction(w, tiles[(R() * tiles.length) | 0], a.id); }
    w.kraft = 50;
    for (let q = 0; q < 4; q++) { const i = (R() * T.length) | 0; S.seeZoom(w, i); const cells = S.zoomCells(w, i);
      for (let c = 0; c < cells.length; c++) { if (R() > 0.4) continue;
        const arten = S.zellArten(w, i, c).filter(x => x !== cells[c].c && x !== cells[c].u), a = arten.length && R() < 0.4 ? arten[(R() * arten.length) | 0] : undefined;
        const opts = S.cellOptions(w, i, c, a); if (!opts.length) continue; const o = opts[(R() * opts.length) | 0];
        const arg = o.needs === 'seed' ? Object.keys(w.seeds).find(x => w.seeds[x] > 0) : o.needs === 'shrub' ? 'hasel' : null; if (o.needs && !arg) continue;
        let r; try { r = S.cellAction(w, i, c, o.id, arg, "trotzdem", o.art ? { art: o.art } : undefined); } catch (e) { console.log("FEHLER bei", T[i].t, i, c, o.id, o.art, JSON.stringify(cells[c]), JSON.stringify(S.bewuchs(w,i).zellen[c]).slice(0,300)); throw e; } n++; if (r.ok) ok++; if (o.art) art++; typen[T[i].t] = (typen[T[i].t] || 0) + 1; } }
    const res = S.stepSeason(w);
    if (res.rec) { const e = res.rec.nb.err; for (const k of ['N', 'P', 'K', 'C']) maxErr = Math.max(maxErr, Math.abs(e[k])); }
    for (const t of T) if (t.t !== 'bach') for (const k of ['n', 'org', 'P', 'K']) if ((t[k] || 0) < -1e-12) neg++;
  }
  console.log('Handgriffe', n, 'davon gelungen', ok, 'an anderen Arten der Zelle', art, JSON.stringify(typen));
  pruef(maxErr < 1e-8, 'Bilanz geht auf über 60 Jahre (max Fehler ' + maxErr.toExponential(2) + ')');
  pruef(neg === 0, 'keine negativen Vorräte');
  pruef(ok > 500, 'Handgriffe gelingen');
}
// 2) Seltene Arten stehen in den Zellen, Gehölze nach Anteilen
const tal = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
{
  let fehlt = [], fehltG = [], n = 0;
  tal.tiles.forEach((t, i) => { if (!NEU(t)) return; n++; const B = S.bewuchs(tal, i);
    const da = new Set(B.zellen.flatMap(z => z.kr.map(e => e[0]))), gda = new Set(B.zellen.flatMap(z => z.b.concat(z.s).map(x => x.a)));
    for (const [a, v] of Object.entries(t.pl || {})) if (v >= 0.005 && S.PLANTS[a] && !da.has(a)) fehlt.push(t.t + i + ':' + a + ' ' + v.toFixed(3));
    const nG = B.zellen.reduce((s, z) => s + z.b.length + z.s.filter(x => !x.ranke).length, 0);
    for (const [a, v] of Object.entries(t.sh || {})) { const P = S.PLANTS[a]; if (!P || !['baum', 'strauch', 'zwerg'].includes(P.form)) continue; const tot = Object.values(t.sh).reduce((x, y) => x + y, 0);
      if (nG >= 8 && v / tot >= 0.15 && !gda.has(a)) fehltG.push(t.t + i + ':' + a + ' ' + (v / tot).toFixed(2)); } });
  pruef(!fehlt.length, `jede Kräuterart ab 0,5 % steht in einer Zelle (${n} Flächen)` + (fehlt.length ? ' fehlt: ' + fehlt.slice(0, 6).join(', ') : ''));
  pruef(!fehltG.length, 'häufige Gehölze (ab 15 %) stehen in Zellen' + (fehltG.length ? ' fehlt: ' + fehltG.slice(0, 6).join(', ') : ''));
}
// 3) Stabil: ein Jahr weiter bewegt sich kaum ein Gehölz, und die Zellen wechseln wenig
{
  const w = JSON.parse(JSON.stringify(tal)); for (let q = 0; q < 4; q++) S.stepSeason(w); const vor = {}; // erst ein Jahr, damit die Kohorten da sind
  w.tiles.forEach((t, i) => { if (NEU(t)) { const B = S.bewuchs(w, i); vor[i] = { g: new Map(B.zellen.flatMap((z, k) => z.b.concat(z.s).map(x => [x.j, k + ':' + x.a]))), c: S.zoomCells(w, i).map(c => c.c) }; } });
  for (let q = 0; q < 4; q++) S.stepSeason(w);
  let gl = 0, gb = 0, cl = 0, cg = 0;
  for (const i in vor) { const t = w.tiles[i]; if (!NEU(t) || t.cellsType !== t.t) continue; const B = S.bewuchs(w, +i); const jetzt = new Map(B.zellen.flatMap((z, k) => z.b.concat(z.s).map(x => [x.j, k + ':' + x.a])));
    for (const [j, v] of vor[i].g) if (jetzt.has(j)) { gl++; if (jetzt.get(j) === v) gb++; }
    S.zoomCells(w, +i).forEach((c, k) => { cl++; if (c.c === vor[i].c[k]) cg++; }); }
  console.log(`nach einem Jahr: ${gb} von ${gl} Gehölzen am selben Platz mit derselben Art, ${cg} von ${cl} Zellen zeigen dasselbe`);
  pruef(gb / Math.max(1, gl) > 0.75, 'Gehölze bleiben meist an ihrem Platz');
  pruef(cg / Math.max(1, cl) > 0.5, 'die Nahansicht wechselt nicht wild');
}
// 4) Eingriffe: Habitatbaum bleibt, gefällter Baum bleibt weg, gesetztes Gehölz steht da, ausgerissenes Kraut fehlt dieses Jahr
{
  const w = JSON.parse(JSON.stringify(tal)); w.skills = { schneiden: 3, erde: 3, beobachten: 5 }; w.kraft = 50; w.season = 2;
  const i = w.tiles.findIndex((t, j) => t.t === 'wald' && !t.forst && j > 5); let cells = S.zoomCells(w, i);
  const kb = cells.findIndex(c => S.PLANTS[c.c] && S.PLANTS[c.c].form === 'baum'), art = cells[kb].c;
  let r = S.cellAction(w, i, kb, 'habitatbaum', null, 'trotzdem'); pruef(r.ok && S.zoomCells(w, i)[kb].hb, 'Habitatbaum gesetzt: ' + art);
  const kf = S.zoomCells(w, i).findIndex((c, k) => k !== kb && S.PLANTS[c.c] && S.PLANTS[c.c].form === 'baum'), B0 = S.bewuchs(w, i), jf = B0.zellen[kf].b[0].j, af = B0.zellen[kf].b[0].a;
  r = S.cellAction(w, i, kf, 'faellen', null, 'trotzdem'); pruef(r.ok, 'gefällt: ' + af + ' (j ' + jf + ')');
  const weg = () => !S.bewuchs(w, i).zellen.some(z => z.b.some(x => x.j === jf));
  pruef(weg(), 'der gefällte Baum ist fort');
  w.season = 0; let sid = 'setzen'; const kl = S.zoomCells(w, i).findIndex((c, k) => S.cellOptions(w, i, k).some(o => { if (o.id.startsWith('setzen')) { sid = o.id; return true; } }));
  pruef(kl >= 0, 'Gehölz setzen wird angeboten'); if (kl >= 0) { r = S.cellAction(w, i, kl, sid, 'hasel', 'trotzdem', { u: 0.4, v: 0.6 }); pruef(r.ok && S.bewuchs(w, i).zellen[kl].s.some(x => x.a === 'hasel' && x.jung === 0 && x.u === 0.4), 'gesetzte Hasel steht in ihrer Zelle, am angegebenen Platz'); }
  let hbDa = true, wegJ = 0, jahre = 0;
  for (let y = 0; y < 12; y++) { for (let q = 0; q < 4; q++) S.stepSeason(w); if (w.tiles[i].t !== 'wald') break; jahre++; const c = S.zoomCells(w, i); if (!(c[kb].hb && c[kb].c === art)) hbDa = false; if (weg()) wegJ++; }
  pruef(hbDa, `der Habitatbaum steht nach ${jahre} Jahren noch in seiner Zelle`);
  // fällt der Wald einem Sturm zum Opfer, endet der Versuch früher: dann muss der Baum in allen Jahren bis dahin fort sein
  pruef(jahre >= 3 && wegJ >= Math.min(8, jahre), `der gefällte Baum blieb ${wegJ} von ${jahre} Jahren weg (bis 10 Jahre)${jahre < 12 ? `, danach wurde der Wald zur Lichtung` : ''}`);
  const h = w.tiles.findIndex(t => t.t === 'wiese'); w.season = 1; cells = S.zoomCells(w, h);
  const kh = cells.findIndex(c => S.PLANTS[c.c] && S.PLANTS[c.c].kind === 'herb' && c.c !== 'gras'), ah = cells[kh].c;
  r = S.cellAction(w, h, kh, 'ausreissen', null, 'trotzdem'); pruef(r.ok && !S.bewuchs(w, h).zellen[kh].kr.some(e => e[0] === ah) && S.zoomCells(w, h)[kh].c !== ah, 'ausgerissen: ' + ah + ' fehlt in der Zelle');
  const sel = S.zellArten(w, h, 5).filter(a => a !== S.zoomCells(w, h)[5].c && a !== S.zoomCells(w, h)[5].u);
  const so = sel.length ? S.cellOptions(w, h, 5, sel[sel.length - 1]) : []; pruef(so.length > 0, 'an einer seltenen Art der Zelle geht etwas: ' + (sel[sel.length - 1] || '-') + ' → ' + so.map(o => o.id).join(','));
}
// 5) Alter Spielstand: Zellen aus 0.54 werden übernommen, Habitatbäume bleiben
{
  const w = JSON.parse(JSON.stringify(tal)); const i = w.tiles.findIndex(t => t.t === 'wald');
  w.tiles[i].cells = [{ c: 'eiche', u: 'laub', hb: true }].concat(Array.from({ length: 15 }, () => ({ c: 'laub' }))); w.tiles[i].cellsType = 'wald'; w.tiles[i].cellsYear = w.year; delete w.tiles[i].cellsV;
  const c = S.zoomCells(w, i); pruef(c[0].hb && c[0].c === 'eiche', 'alter Habitatbaum bleibt in Zelle 0 als Eiche');
  let n = 0; for (let q = 0; q < 8; q++) { S.stepSeason(w); n++; } pruef(S.zoomCells(w, i)[0].c === 'eiche', 'auch zwei Jahre später');
  const s = JSON.stringify(w).length; console.log('Spielstand', (s / 1024).toFixed(0), 'KB');
}
// 6) Schnell genug
{ const t0 = Date.now(); for (let r = 0; r < 20; r++) tal.tiles.forEach((t, i) => { if (NEU(t)) { t.pl.gras = (t.pl.gras || 0) + 0.01; S.bewuchs(tal, i); } }); const ms = (Date.now() - t0) / 20; pruef(ms < 40, `alle Flächen neu: ${ms.toFixed(1)} ms`); }
// 7) K1c: Acker, Hof, Pflanzung
{
  const w = JSON.parse(JSON.stringify(tal)); const S2 = S;
  const a = w.tiles.findIndex(t => t.t === 'acker'), A = S2.bewuchs(w, a), innen = [5, 6, 9, 10], kr = k => A.zellen[k].kr.reduce((s, e) => s + e[1], 0);
  pruef(innen.every(k => kr(k) < 0.3 * Math.max(...[0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15].map(kr))), 'gespritzter Acker: Ackerkräuter vor allem am Rand');
  const h = S2.hofGebaeude(w)[0], hc = S2.zoomCells(w, h), HB = S2.bewuchs(w, h);
  pruef(innen.every(k => hc[k].c === 'haus'), 'am Hof stehen Haus oder Scheune in der Mitte');
  pruef([1, 2, 4, 7, 8, 11, 13, 14].every(k => !HB.zellen[k].b.length && !HB.zellen[k].s.some(x => !x.ranke)), 'auf dem Hofplatz stehen keine Gehölze');
  const g = w.tiles.findIndex(t => t.garten); w.zuFuss = { beete: { [g]: [null, 'moehre', null, 'roggen', 'erdbeere'] } }; delete w.tiles[g].garten.lage;
  const L = S2.gartenLage(w, g); pruef(L[1] === 'moehre' && L[3] === 'roggen', 'die Lage der Beete aus dem 3D wird übernommen: ' + L.join(','));
  w.season = 1; const GB = S2.bewuchs(w, g), bz = GB.zellen.map((z, k) => z.ku ? k : -1).filter(k => k >= 0);
  pruef(bz.length === 4, 'die Pflanzung liegt auf vier Zellen: ' + bz.join(','));
  const oben = bz.slice(0, 2).flatMap(k => GB.zellen[k].ku.map(e => e[0])), unten = bz.slice(2).flatMap(k => GB.zellen[k].ku.map(e => e[0]));
  pruef(oben.includes('moehre') && !unten.includes('moehre') && unten.includes('erdbeere') && !oben.includes('erdbeere'), 'in Reihen: Möhre oben, Erdbeere unten');
  S2.setAnordnung(w, g, 'gemenge'); const GM = S2.bewuchs(w, g), arten = new Set(bz.flatMap(k => GM.zellen[k].ku.map(e => e[0])));
  pruef(arten.size >= 3 && bz.filter(k => GM.zellen[k].ku.length >= 2).length >= 3, 'durchmischt: mehrere Kulturen je Zelle (' + [...arten].join(',') + ')');
  pruef(S2.zoomCells(w, g).filter(c => c.c.startsWith('k_')).length >= 3, 'die Nahansicht zeigt die Kulturen');
}
console.log(fehler ? fehler + ' FEHLER' : 'alles gut');
