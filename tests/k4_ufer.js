// K4: Ufer- und Wasserpflanzen
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.71.js')); const S = globalThis.TalSim; const fs = require('fs');
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const tal = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'fixtures', 'tal_beispiel.json'))).tal;
const WASSER = ['seerose', 'wasserlinse', 'laichkraut', 'hornblatt'], UFER = ['schilf', 'rohrkolben', 'schwertlilie', 'wasserminze', 'froschloeffel', 'bachbunge', 'brunnenkresse'];
const P = S.PLANTS, f2 = x => (+x).toFixed(3);

// 1. Die Arten selbst: wer wo wächst
{
  const teich = (klar, Pc, tiefe) => ({ t: 'feucht', pond: true, water: 1, n: 0.5, age: 20, teich: { klar, Pc, tiefe } });
  const klar = teich(0.9, 0.02, 1), gruen = teich(0.15, 0.2, 1), flach = teich(0.9, 0.02, 0.3);
  pruef(P.laichkraut.fit(klar) > P.wasserlinse.fit(klar), `klarer Teich: Laichkraut ${f2(P.laichkraut.fit(klar))} vor Wasserlinse ${f2(P.wasserlinse.fit(klar))}`);
  pruef(P.wasserlinse.fit(gruen) > P.laichkraut.fit(gruen), `grüner Teich: Wasserlinse ${f2(P.wasserlinse.fit(gruen))} vor Laichkraut ${f2(P.laichkraut.fit(gruen))}`);
  pruef(P.hornblatt.fit(gruen) > 0.2, `Hornblatt hält trübes Wasser aus (${f2(P.hornblatt.fit(gruen))})`);
  pruef(P.seerose.fit(flach) === 0 && P.seerose.fit(klar) > 0.5, `Seerose braucht Tiefe (flach ${f2(P.seerose.fit(flach))}, tief ${f2(P.seerose.fit(klar))})`);
  const wiese = { t: 'wiese', water: 0.5, n: 0.5, age: 20 };
  pruef(WASSER.concat(UFER).every(k => P[k].fit(wiese, true) === 0), 'auf einer trockenen Wiese wächst keine davon');
  pruef(P.brunnenkresse.fit({ t: 'feucht', water: 0.95, amBach: true, bachN: 0.1 }) > P.brunnenkresse.fit({ t: 'feucht', water: 0.95, amBach: true, bachN: 0.9 }) && P.brunnenkresse.fit({ t: 'feucht', water: 0.95 }) === 0, 'Brunnenkresse nur am Bach und im sauberen Wasser');
}

// 2. Im Tal: Feuchtflächen und ein neuer Teich, 30 Jahre
const lauf = (ohneRoehricht) => {
  const w = JSON.parse(JSON.stringify(tal)); w.season = 0;
  const feucht = w.tiles.map((t, i) => t.t === 'feucht' ? i : -1).filter(i => i >= 0);
  const ti = w.tiles.findIndex((t, i) => t.t === 'wiese' && !feucht.includes(i));
  const t = w.tiles[ti]; t.t = 'feucht'; t.pond = true; t.age = 0; t.water = t.w0 = 1; t.wood = 0; t.teich = null;
  const verlauf = [];
  for (let y = 0; y < 30; y++) { for (let q = 0; q < 4; q++) { if (ohneRoehricht) { t.pl = t.pl || {}; t.pl.schilf = 0; t.pl.rohrkolben = 0; } S.stepSeason(w); } verlauf.push(Object.fromEntries(WASSER.concat(UFER).map(k => [k, (t.pl || {})[k] || 0]))); }
  return { w, ti, feucht, verlauf, t };
};
const A = lauf(false), B = lauf(true);
{
  const { w, ti, feucht, verlauf, t } = A, end = verlauf[verlauf.length - 1], fr = verlauf[2];
  console.log('Teich nach 3 Jahren:', Object.entries(fr).filter(([, v]) => v > 0.001).map(([k, v]) => k + ' ' + f2(v)).join(', '));
  console.log('Teich nach 30 Jahren:', Object.entries(end).filter(([, v]) => v > 0.001).map(([k, v]) => k + ' ' + f2(v)).join(', '), '| klar', f2(t.teich.klar), 'Pc', f2(t.teich.Pc), 'tiefe', f2(t.teich.tiefe));
  pruef(WASSER.reduce((a, k) => a + end[k], 0) > 0.03, 'im Teich wachsen Wasserpflanzen');
  pruef(WASSER.reduce((a, k) => a + end[k], 0) <= 0.25 * 0.86, 'sie lassen offenes Wasser frei');
  pruef(end.schilf + end.rohrkolben > 0.02, 'am Teich steht Röhricht');
  pruef(fr.froschloeffel > end.froschloeffel, `Froschlöffel zuerst am frischen Ufer (${f2(fr.froschloeffel)} → ${f2(end.froschloeffel)})`);
  const fe = feucht.map(i => w.tiles[i].pl || {}), fw = fe.map(p => WASSER.reduce((a, k) => a + (p[k] || 0), 0)), fu = fe.map(p => UFER.reduce((a, k) => a + (p[k] || 0), 0));
  console.log('Feuchtflächen: Wasserpflanzen', fw.map(f2).join(' '), '| Ufer', fu.map(f2).join(' '));
  pruef(fu.some(v => v > 0.02), 'auf den Feuchtflächen wachsen Uferpflanzen');
  // Zellen: Wasserpflanzen nur im Wasser
  const B0 = S.bewuchs(w, ti); let imWasser = 0, anLand = 0;
  B0.zellen.forEach(z => z.kr.forEach(([a, m]) => { if (P[a] && P[a].wasser) { if (z.bo === 'wasser') imWasser += m; else anLand += m; } }));
  pruef(imWasser > 0 && anLand < 0.05 * imWasser, `in den Zellen: Wasserpflanzen im Wasser ${f2(imWasser)}, an Land ${f2(anLand)}`);
  const zc = S.zoomCells(w, ti), wz = zc.filter(c => c.c === 'wasser');
  console.log('Wasserzellen in der Nahansicht:', wz.map(c => c.u || '-').join(', '));
  pruef(wz.some(c => c.u && P[c.u] && (P[c.u].wasser || P[c.u].ufer)), 'die Nahansicht zeigt Pflanzen in den Wasserzellen');
}
// 3. Röhricht hält Nährstoff fest und lässt den Teich verlanden
{
  const nA = A.t.st.wasser.P, nB = B.t.st.wasser.P, fA = A.t.st.fest.P, fB = B.t.st.fest.P;
  const led = w => { const L = ((w.nBudget || {}).detail || {}).P || {}; return (L.intern || {}).roehricht || 0; }, rA = led(A.w), rB = led(B.w);
  console.log(`Phosphor im Wasser mit Röhricht ${(+nA).toFixed(4)}, ohne ${(+nB).toFixed(4)} (hängt auch an Wegen und Wetter)`);
  pruef(rA > rB, `Röhricht holt Phosphor aus dem Wasser in den Schlamm: ${rA.toExponential(1)} im letzten Jahr, mit kurz gehaltenem Röhricht ${rB.toExponential(1)}`);
  pruef(fA > fB, `mit Röhricht mehr Phosphor fest im Grund (${(+fA).toFixed(4)} gegen ${(+fB).toFixed(4)})`);
  pruef(A.t.teich.tiefe < B.t.teich.tiefe, `mit Röhricht verlandet der Teich schneller (Tiefe ${f2(A.t.teich.tiefe)} gegen ${f2(B.t.teich.tiefe)})`);
}
console.log(fehler ? `${fehler} Fehler` : 'alles gut');
