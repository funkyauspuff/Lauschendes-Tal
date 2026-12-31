// K3: Kohorten. Schichten, Verbiss der Jungen, Selbstausdünnung, Holz nach Alter
require(process.argv[2] || require('path').join(__dirname, '..', 'sim-0.88.js')); const S = globalThis.TalSim;
let fehler = 0; const pruef = (ok, text) => { console.log((ok ? 'ok   ' : 'FEHL ') + text); if (!ok) fehler++; };
const jahr = (w, n = 1) => { for (let y = 0; y < n; y++) for (let q = 0; q < 4; q++) S.stepSeason(w); };
// 1) Alte und junge Bäume nebeneinander
{ const w = S.createWorld(5); const i = w.tiles.findIndex(t => t.t === 'wald' && !t.forst); jahr(w, 40); const t = w.tiles[i];
  const K = t.ko || []; console.log('  Wald nach 40 Jahren:', t.t, JSON.stringify(K.map(c => [c.g, c.al, Math.round(c.n), c.h])));
  pruef(K.some(c => c.h > 18) && K.some(c => c.h < 10 && c.n > 10), 'alte, hohe Bäume und darunter viele junge'); }
// 2) Wie dicht die Jungen stehen, hängt am Verbiss
{ const lauf = zaun => { const w = S.createWorld(5); const i = w.tiles.findIndex(t => t.t === 'wiese' && !t.weide); const t = w.tiles[i]; t.t = 'brache'; t.age = 3; t.wood = 0.15; t.sh = { eiche: 0.3, buche: 0.2, birke: 0.2, hasel: 0.3 }; t.fence = zaun;
    let jung = 0; for (let y = 0; y < 12; y++) { w.pops.reh = 40; w.pops.rothirsch = 25; jahr(w); }
    jung = (t.ko || []).reduce((a, c) => a + c.n, 0); return { jung: Math.round(jung), biss: t.koBiss, typ: t.t, wood: +(t.wood || 0).toFixed(2), ko: (t.ko || []).map(c => [c.al, Math.round(c.n), c.h]) }; };
  const mit = lauf(true), ohne = lauf(false); console.log('  mit Zaun', JSON.stringify(mit), '\n  ohne Zaun, viele Rehe und Hirsche', JSON.stringify(ohne));
  pruef(mit.jung > ohne.jung * 1.5, 'hinter dem Zaun wachsen viel mehr junge Bäume auf'); }
// 3) Selbstausdünnung: in einem jungen Bestand werden die Bäume größer und weniger
{ const w = S.createWorld(7); const F = w.tiles.map((t, i) => t.t === 'wald' && t.forst && (t.age || 0) < 45 ? i : -1).filter(i => i >= 0), L = F.map(() => []);   // alle jungen Forstflächen, damit ein Sturm auf einer nicht alles entscheidet
  for (let y = 0; y < 30; y++) { jahr(w); F.forEach((i, k) => { const c = (w.tiles[i].ko || []).slice().sort((a, b) => b.h - a.h)[0]; if (w.tiles[i].t !== 'wald') L[k].sturm = 1; if (c && !L[k].sturm) L[k].push([c.al, Math.round(c.n), c.h]); }); }   // vom Sturm geworfene Flächen zählen nicht
  console.log('  Forst, oberste Kohorte:', JSON.stringify(L[0].filter((_, k) => k % 6 === 0)));
  const stehen = L.filter(l => l.length > 12), gut = stehen.filter(l => { const a = l[0], b = l[12]; return b[2] > a[2] && b[1] < a[1]; }).length;
  pruef(stehen.length > 0 && gut >= Math.ceil(stehen.length * 0.6), `Selbstausdünnung: größer und weniger (auf ${gut} von ${stehen.length} jungen Forstflächen, die kein Sturm geworfen hat)`); }
// 4) Holz wächst mit dem Alter: ein Wald nach dem Kahlschlag
{ const w = S.createWorld(7); const i = w.tiles.findIndex(t => t.t === 'wald' && t.forst); const t = w.tiles[i]; t.age = 90; jahr(w, 2);
  const H = []; for (let y = 0; y < 80; y++) { jahr(w); if (y % 10 === 0) H.push([t.t, t.age, +t.st.holz.N.toFixed(2)]); }
  console.log('  nach dem Kahlschlag:', JSON.stringify(H));
  const wald = H.filter(h => h[0] === 'wald'); pruef(H[0][2] < 0.4 && Math.max(...H.map(h => h[2])) > H[0][2] * 2.5, 'nach dem Kahlschlag wächst das Holz wieder heran'); }
// 5) Hofbäume haben Holz, und die Bilanz geht auf
{ const w = S.createWorld(5); jahr(w, 3); const h = S.hofGebaeude(w)[0], t = w.tiles[h]; pruef(t.ko && t.ko.length && t.st.holz.N > 0.05, `Hofbäume: ${JSON.stringify((t.ko || []).map(c => [Math.round(c.n), c.h]))}, Holz ${t.st.holz.N.toFixed(2)}`); }
// 6) Sukzession: erst überholen die Birken alle, unter ihnen kommen Buchen, und wenn die Birken alt werden, übernehmen die Buchen
{ const w = S.createWorld(5); const i = w.tiles.findIndex(t => t.t === 'wiese' && !t.weide); const t = w.tiles[i]; t.t = 'brache'; t.age = 3; t.wood = 0.1; t.sh = { birke: 0.45, salweide: 0.1, buche: 0.25, eiche: 0.1, hasel: 0.1 }; t.fence = true;
  const L = []; let pOben = 0, sSpaet = 0;
  for (let y = 1; y <= 170; y++) { for (let q = 0; q < 4; q++) { if (w.wetter && w.wetter.art === 'sturm') w.wetter.art = 'ruhig'; S.stepSeason(w); }   // ohne Stürme: hier geht es um die Folge der Arten, Stürme prüft der Test zum Kahlschlag
    if (t.t !== 'brache' && t.t !== 'wald') break; const K = t.ko || [], hp = Math.max(0, ...K.filter(c => c.g === 'p').map(c => c.h)), hs = Math.max(0, ...K.filter(c => c.g === 's').map(c => c.h));
    const bp = K.filter(c => c.g === 'p').reduce((a, c) => a + c.b, 0), bs = K.filter(c => c.g === 's').reduce((a, c) => a + c.b, 0);
    if (y % 20 === 0) L.push([y, t.t, +hp.toFixed(1), +hs.toFixed(1), +bp.toFixed(2), +bs.toFixed(2)]); if (y === 25 && hp > hs) pOben = 1; if (y >= 120 && bs > bp) sSpaet++; }
  console.log('  Jahr, Fläche, Höhe Pioniere, Höhe Buchen, Holz Pioniere, Holz Buchen:', JSON.stringify(L));
  pruef(pOben === 1, 'nach 25 Jahren sind die Pioniere oben'); pruef(sSpaet > 0, 'ohne Stürme haben die Buchen nach 120 bis 170 Jahren mehr Holz als die Pioniere'); }
// 7) Ränder: Licht von der Seite, Randbäume, Schatten auf die Nachbarfläche im Norden
{ const w = S.createWorld(5); jahr(w, 6); const W = S.W, T = w.tiles;
  const rand = T.map((t, i) => [t, i]).filter(([t]) => t.t === 'wald' && t.rand), innen = T.map((t, i) => [t, i]).filter(([t]) => t.t === 'wald' && !t.rand);
  const ml = L => L.length ? L.reduce((a, [t]) => a + (t.licht || 0), 0) / L.length : 0;
  console.log(`  Waldflächen am Rand ${rand.length}, innen ${innen.length}; Licht am Boden am Rand ${ml(rand).toFixed(3)}, innen ${ml(innen).toFixed(3)}`);
  pruef(rand.length > 0 && (innen.length === 0 || ml(rand) > ml(innen)), 'am Rand kommt mehr Licht auf den Boden');
  const rb = rand.length ? S.bewuchs(w, rand[0][1]).zellen.flatMap(z => z.b.concat(z.s)).filter(x => x.rand).length : 0; pruef(rb > 0, `Randbäume stehen breit an der offenen Seite (${rb})`);
  const sch = T.filter(t => t.randSchatten > 0); pruef(sch.length > 0, `Flächen im Schatten eines Waldes im Süden: ${sch.length}, z. B. ${sch.slice(0, 3).map(t => t.t + ' ' + t.randSchatten).join(', ')}`); }
console.log(fehler ? fehler + ' FEHLER' : 'alles gut');
