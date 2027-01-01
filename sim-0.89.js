/* Lauschendes Tal – Simulationskern v0.89 (der Bagger ist aus dem Werkzeugbaum verschwunden, und die Küken werden richtig gezählt; davor v0.88 ein Zaun schützt junge Gehölze auch auf Brachen und im Wald, und man kann ihn wieder abbauen; davor v0.87 beim Fischsterben nennt der Rückblick nur die Fische, die im Teich lebten, und nur die Tiere, die im Tal sind; davor v0.86 gefährdete Arten in Wald und Wasser: Laubfrosch, Mopsfledermaus, Ästiger Stachelbart, Lungenflechte; davor v0.85 Braunkehlchen, Rebhuhn, Wendehals, Feldhamster, Arnika, Fenchel; davor v0.84 Schwalbenschwanz an Wilder Möhre und Dill; davor v0.83 mehrere Pilzarten zugleich an einem liegenden Stamm; davor v0.82 Springschwänze und Hornmilben, Flechtenbären, Zaunkönig; bemoostes Holz als Keimbett, Moospolster halten Wasser; davor v0.81 Moose am Boden und an Stämmen, Bart- und Gelbflechten; Ammoniak je Fläche; davor v0.80 jeder liegende Stamm trägt eigene Holzpilze nach Alter, Baumart und Feuchte; mehrjährige Konsolen bleiben am Stamm; davor v0.79 Risse nennen, wer es war; die Hochrechnung fragt, ob ein Tal wie deins einer Art passt, nicht ob sie gerade da ist; davor v0.78 Wolf als Habitatgeneralist: Beute und ruhige Rückzugsorte statt nur Wald; davor v0.77 Kuckuck lebt von Raupen, Heuschrecken und Käfern; davor v0.76 eine ganze Herde oder alle Hühner auf einmal abgeben; davor v0.75 Rothirsch als Tier halboffener Landschaften: Einstand in Wald, Dickicht und Hecke, Äsung auf Wiesen am Waldrand; Mäusebussard brütet auch tiefer im Wald; davor v0.74 „Nicht mehr mähen“ zählt als Lassen wie „Acker aufgeben“; davor v0.73 Winterpilze: Austernseitling, Judasohr, Samtfußrübling, Zitterzahn, Schmetterlingstramete und Porlinge, Pilze in jeder Jahreszeit; davor v0.72 essbare Kräuter: Rohrkolben, Schilf, Wiesenknopf, Sauerampfer, Wilde Möhre und andere; davor v0.71 Fuchs und Mäusebussard leben auch ohne Feldmäuse, der Fuchs auch im geschlossenen Wald; davor v0.70 Wege: Trampelpfade und Wildwechsel aus dem Gehen von Mensch und Tier; davor v0.69 Erlen und Weiden am Bach fällen, sie schlagen wieder aus; davor v0.68 Bach mit Zellen, Ufern und Gumpen, Angeln in der Gumpe, Insekten trinken vom Blattwasser; davor v0.67 Wasserkreislauf mit Bilanz: Regen, Blätter, Boden, Pflanzen, Grundwasser, Quellen, Bach, Teichpegel, Tiere; davor v0.66 der Fuchs wird häufiger; davor v0.65 weitere Räuber: Luchs, Baummarder, Wildkatze, Dachs, Habicht, Sperber, Rotmilan, Waldkauz; davor v0.64 Flugjahr der Maikäfer ausdrücklich; davor v0.63 Altersklassen der Wirbeltiere; Maikäfer mit Engerling-Jahrgängen und Flugjahren, Feldgrille, Grünes Heupferd; davor v0.62 Ufer- und Wasserpflanzen: Röhricht, Seerose, Wasserlinse, Laichkraut, Hornblatt, Bachbunge, Brunnenkresse; davor v0.61 Schatten am Waldrand, Licht für Hecke und Hof, Hirschkäfer an warmen Rändern mit alten Eichen) – davor v0.60 (Artgruppen in den Kohorten, Licht für Kräuter und Sträucher, Ränder) – davor v0.59 (Kohorten: alte und junge Bäume, Licht durch die Schichten, Ausdünnung, Verbiss der Jungen) – davor v0.58 (Nester statt Sperre: Schneiden, Fällen und Ausgraben in jeder Jahreszeit, im Frühling und Sommer fragt ein Nest) – davor v0.57 (einzelne Gehölze fällen und ausgraben, Heu je Wiese) – davor v0.56 (Acker mit Rand, Hof mit Haus, Pflanzung in Reihen oder durchmischt, alles im Bewuchs) – davor v0.55 (Bewuchs: was wo steht, in Schichten je Zelle, gemeinsam für Nahansicht und 3D; Feldbuch zu Fuß) – davor v0.54 (Kanten aus dem Spielen: Mahdkalender, ferne Weiden, Heu vom abgebenden Hof, Rollen der Arten, mehr Wirkungen, Hinweise; Dünger: was sofort verfügbar ist und was über das Bodenleben geht; Fegen; Streifgebiet der Wisente; Wisente als Gäste der Gegend; Pferch und Lägerfluren; Wald lichtet sich unter Verbiss; Giftpflanzen; Wildkräuter übers Jahr; Lassen ist leichter als Tun; der zweite Schnitt; Mitspieler per Brief)
 * Reine Logik, keine Darstellung. Alles hier ließe sich 1:1 nach Python übertragen.
 * Ein Jahr = ein Schritt. Populationen sind statistisch (Bestandsindex), nicht einzelne Tiere.
 */
(function (g) {
  'use strict';
  const W = 10, H = 14;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  function rng(world) { // mulberry32, Zustand liegt in der Welt
    let t = (world.seed += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  const bachX = y => 5 + Math.round(Math.sin(y * 0.55 + 0.6) * 1.3);
  const idx = (x, y) => y * W + x;

  function neighbors(i) {
    const x = i % W, y = (i / W) | 0, out = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H) out.push(idx(nx, ny));
    }
    return out;
  }
  const NB = Array.from({ length: W * H }, (_, i) => neighbors(i));

  // ---------- Welt ----------
  function createWorld(seed, opt) {
    opt = opt || {}; GEOV = opt.geoV || 'normal';
    const tiles = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const bx = bachX(y), d = Math.abs(x - bx);
      const t = { t: 'acker', n: 0.9, water: 0, wood: 0, fl: 0.04, dead: 0, age: 0, seed: 0.15, fam: 0, sun: x > bx ? 0.85 : 0.45, hist: [] };
      if (d === 0) { t.t = 'bach'; t.n = 0.6; }
      else if (d === 1) { t.t = 'wiese'; t.n = 0.65; t.fl = 0.2; t.seed = 0.25; t.dung = true; }
      if (x <= 2 && y <= 2 && x + y <= 3) { t.t = 'wald'; t.wood = 0.9; t.n = 0.4; t.fl = 0.1; t.dead = 0.3; t.seed = 0.5; }
      if (y <= 1 && x >= 8) { t.t = 'hof'; t.n = 0.7; t.fl = 0.1; }
      if (x >= 8 && y >= 10) { t.t = 'wald'; t.wood = 0.9; t.n = 0.45; t.fl = 0.05; t.dead = 0.05; t.seed = 0.3; t.forst = { ernte: true }; }   // ein Fichtenforst am Hang, mit Forstwegen
      const gg = GEO[geoOf(idx(x, y))];
      t.water = clamp(0.8 - 0.13 * d + (x < bx ? 0.08 : -0.08) - (t.t === 'acker' ? 0.1 : 0) + (gg.ton - 0.25) * 0.4 - (gg.sand - 0.3) * 0.25 - (geoOf(idx(x, y)) === 'kalk' ? 0.06 : 0));
      t.trust = {}; t.pl = {}; t.pseed = {};
      if (t.t === 'wiese') { t.pl = { gras: 0.7, rotklee: 0.2 }; t.pseed = { gras: 1, rotklee: 0.5, margerite: 0.08, hornklee: 0.06, schafgarbe: 0.06, wiesensalbei: 0.04, wiesenknopf: 0.04, moehre: 0.04, kuckuckslichtnelke: 0.05, wiesenknopf_gross: 0.05, wiesenschaumkraut: 0.08, loewenzahn: 0.3, spitzwegerich: 0.2, kohldistel: 0.05, wiesenknoeterich: 0.04, teufelsabbiss: 0.08 }; }  // Reste der alten Wiesenarten in der Samenbank, sie halten sich nur einige Jahrzehnte
      if (t.t === 'acker') { t.pl = { klatschmohn: 0.1 }; t.pseed = { klatschmohn: 0.5, kornblume: 0.3, kamille: 0.4, rittersporn: 0.2 }; }   // Ackerbegleiter warten in der Samenbank
      if (t.t === 'wald') { t.age = 90 + (idx(x, y) % 5) * 15; t.sh = startForest(idx(x, y)); t.pseed = { buschwindroeschen: 1, baerlauch: 1, heidekraut: 0.4, sauerampfer: 0.4 }; }
      if (t.forst) { t.age = [22, 38, 54, 70, 46, 62, 30, 78][(x - 8) + (y - 10) * 2]; t.sh = { fichte: 0.82, kiefer: 0.04, eberesche: 0.03, holunder: 0.02, brombeere: 0.03, heidekraut: 0, heidelbeere: 0.05, buche: 0.01 }; delete t.sh.heidekraut; t.pseed = { heidekraut: 0.5, buschwindroeschen: 0.2 }; }
      // Wege: am Hof, ein Feldweg den Hang hinunter zum Forst, einer quer zum Wäldchen, Forstwege und Rückegassen
      if (t.t === 'hof') { t.weg = 0.3; t.erbeWeg = true; }
      else if (t.forst) { t.weg = 0.12; t.erbeWeg = true; t.wegDir = x === 9 ? 'v' : 'h'; }   // Forstweg den Hang hinab, Rückegassen quer
      else if (t.t !== 'bach' && ((x === 9 && y >= 2 && y <= 9) || (y === 2 && x >= 2 && x <= 8))) { t.weg = 0.12; t.erbeWeg = true; t.wegDir = x === 9 && y === 2 ? '+' : x === 9 ? 'v' : 'h'; }
      if (x === 8 && y === 1) t.altbaum = { art: 'linde', alter: 320 };   // eine alte Dorflinde, hohl, mit Innenwurzel
      if (t.t === 'hof') { t.sh = { ...HOFGARTEN }; t.pl = { natternkopf: 0.25, johanniskraut: 0.12, hornklee: 0.1, wiesensalbei: 0.08, wiesenknopf: 0.06, gras: 0.25, brennnessel: 0.12, breitwegerich: 0.06, gaensebluemchen: 0.08 }; t.pseed = { hornklee: 0.5, wiesensalbei: 0.4, wiesenknopf: 0.4 }; }
      if (opt.art === 'still') stillesTal(t, idx(x, y), x, y, bx, d);
      if (opt.art === 'weide' && t.t === 'acker') { t.t = 'wiese'; t.weide = true; t.fence = true; t.n = 0.55; t.dung = false; t.spray = 0; t.erbeWeg = false; t.pl = { gras: 0.6, rotklee: 0.15, weissklee: 0.08, schafgarbe: 0.05 }; t.pseed = { gras: 1, rotklee: 0.5, weissklee: 0.4, schafgarbe: 0.2, breitwegerich: 0.2, gaensebluemchen: 0.2, loewenzahn: 0.2 }; }
      if (opt.art === 'weide' && t.t === 'wiese') { t.dung = false; t.mahd = 'juni'; }   // die Wiesen am Bach geben Heu für den Winter
      tiles.push(t);
    }
    const world = {
      v: 5, heu: 'abgeben', seed: seed >>> 0 || 12345, year: 1, season: 0, tiles, pops: {}, xp: 0, level: 1,
      kraft: 5, vorrat: 0, kompost: 0, question: null, skills: {}, points: 0, holz: 0, aussen: 0, aussenYear: 0, takeWood: false, seeds: {}, knownShrubs: {}, work: null, zoomCache: {}, heard: {}, book: {}, ach: {}, acted: false, chronicle: [], downN: 0.7
    };
    if (opt.geoV && opt.geoV !== 'normal') world.geoV = opt.geoV;
    updateWater(world);
    const K = capacities(world);
    for (const s of SPECIES) world.pops[s.id] = K[s.id] >= 1 ? K[s.id] * 0.75 : 0;
    for (let k = 0; k < 8; k++) stepYear(world, true); // Einschwingen: das Tal, wie es heute ist, mit gewöhnlichem Wetter
    for (const t of world.tiles) if (t.lichtung) t.lichtung.vor = true;                     // im Vorlauf entstanden, vor der Zeit des Spielers
    Object.assign(world, { year: 1, xp: 0, level: 1, ach: {}, chronicle: [], acted: false, base: { ...world.pops }, marks: {}, waterMark: world.downN, downAvg: world.downN });
    drawWetter(world);
    resetBudgets(world);
    return world;
  }

  // Das stille Tal: Hier wirtschaftet ein Hof noch wie früher. Kleine Felder mit eigenem Saatgut und ihren Begleitern, Hecken, spät gemähte Wiesen, nasse Wiesen am Bach.
  // Ein Rückzugsort für Arten, die anderswo verschwunden sind, und eine kleine Hilfe für die Täler ringsum.
  function stillesTal(t, i, x, y, bx, d) {
    const h = ((i * 2654435761) >>> 0) / 4294967296;
    if (t.t === 'acker') {
      if (h < 0.18) Object.assign(t, { t: 'wald', wood: 0.9, n: 0.45, age: 60 + Math.round(h * 300), dead: 0.3, sh: startForest(i), pseed: { buschwindroeschen: 0.4, baerlauch: 0.3, sauerampfer: 0.2 }, pl: {} });
      else if (h < 0.4) { const f = startForest(i); Object.assign(t, { t: 'hecke', wood: 0.6, n: 0.5, age: 30, sh: { hasel: 0.12, schlehe: 0.12, weissdorn: 0.1, hundsrose: 0.08, holunder: 0.05, brombeere: 0.05, kirsche: 0.03 }, pl: { gras: 0.3, rainfarn: 0.06, schoellkraut: 0.04 }, pseed: {} }); for (const k in f) t.sh[k] = (t.sh[k] || 0) + f[k] * 0.2; }
      else if (h < 0.72) Object.assign(t, { t: 'wiese', n: 0.4, dung: false, mahd: 'juli', pl: { gras: 0.45, rotklee: 0.1, margerite: 0.08, hornklee: 0.06, schafgarbe: 0.05, wiesensalbei: 0.04 },
        pseed: { gras: 1, rotklee: 0.5, margerite: 0.4, hornklee: 0.3, schafgarbe: 0.3, wiesensalbei: 0.3, wiesenknopf: 0.2, moehre: 0.2, natternkopf: 0.1, johanniskraut: 0.1, loewenzahn: 0.2, spitzwegerich: 0.3 } });
      else { Object.assign(t, { t: 'brache', age: 0, n: 0.55, dung: false, pl: { klatschmohn: 0.08, kornblume: 0.06, kamille: 0.05, kornrade: 0.04 }, pseed: { klatschmohn: 0.7, kornblume: 0.5, kamille: 0.5, kornrade: 0.5, rittersporn: 0.3 } });
        const B = [['roggen', 'hafer_erbse', 'lein', 'kartoffel', 'bohne'], ['roggen', 'dinkel', 'hafer', 'erbse_leindotter', 'moehre'], ['roggen', 'hirse', 'sonnenblume', 'kohl', 'kuerbis']][((h * 97) | 0) % 3];
        t.garten = { beete: B.slice(), pflege: 'wild', gepflanzt: null, mulchJahr: null, eigen: true, jahre: 3, alter: {}, landsorte: true }; }
    }
    if (t.t === 'wiese' && d === 1) { t.dung = false; t.mahd = 'juli'; t.n = 0.45; if (y % 3 === 1) { t.t = 'feucht'; t.n = 0.5; t.water = Math.max(t.water, 0.85); t.pl = { maedesuess: 0.2, blutweiderich: 0.15, sumpfdotterblume: 0.1, gras: 0.3 }; } }
    if (t.forst) { t.forst.ernte = false; t.age = (t.age || 40) + 20; }
    if (t.erbeWeg && t.t !== 'hof') { t.erbeWeg = false; t.weg = 0.03; }
  }
  // Im Weidetal hält der Hof seine Herden: Fehlen Tiere, holt er junge von anderen Höfen
  function herdeHalten(nb) {
    const hof = nb.tiles.findIndex(t => t.t === 'hof');
    for (const [art, min, n] of [['kuh', 10, 8], ['pferd', 5, 4], ['schaf', 12, 10]]) { const H = (nb.herden || {})[art]; if (H && H.n + H.jung >= min) continue;
      nb.anfrage = { art, n, jahr: nb.year + 1 }; nb.kraft = 9; applyAction(nb, hof, 'aufnehmen'); }
    nb.anfrage = null;
  }
  // Was ein Hof aus Gewohnheit jedes Jahr tut: säen, im Herbst Wintergetreide, ernten
  function hofRoutine(world) {
    const s = world.season;
    world.tiles.forEach((t, i) => { if (!t.garten || !t.garten.beete.length) return;
      const tu = id => { world.kraft = 9; try { if (actionState(world, i, ACTIONS.find(a => a.id === id)).ok) applyAction(world, i, id); } catch (e) {} };
      if (s === 0) tu('pflanzen'); if (s === 2) tu('herbstsaat'); if (s === 1 || s === 2) tu('korn_ernten'); });
  }
  // ---------- Die Gegend: Nachbartäler, ein Fluss, ein großer See, gemeinsame Luft ----------
  // Jedes Tal so fein wie das eigene, mit eigenem Gestein und eigenem Zufall. Man kann sie besuchen, aber nicht in sie eingreifen.
  // Was ein Tal verlässt, kommt anderswo an: im Fluss und im See, in der Luft, mit wandernden Tieren und Samen. Das Wetter teilen alle, es kommt von weit her.
  const NACHBARN = [
    { name: 'Stilles Tal', dat: 'dem Stillen Tal', art: 'still', geoV: 'spiegel', info: 'Ein Hof wirtschaftet hier noch wie früher: kleine Felder mit eigenem Saatgut und ihren Begleitern, Hecken, spät gemähte Wiesen, nasse Wiesen am Bach. Von hier kam der alte Roggen.' },
    { name: 'Kalktal', dat: 'dem Kalktal', art: 'erbe', geoV: 'kalk', info: 'Ein Erbe wie deins, aber beide Hänge liegen auf Kalk: warm, trocken, flachgründig.' },
    { name: 'Weidetal', dat: 'dem Weidetal', art: 'weide', geoV: 'normal', info: 'Aus den Äckern wurden große Weiden, ungedüngt. Rinder, Pferde und Schafe grasen das ganze Jahr, im Winter bekommen sie Heu von den Wiesen am Bach.' },
    { name: 'Mühltal', dat: 'dem Mühltal', art: 'erbe', geoV: 'spiegel', info: 'Ein Erbe wie deins, nur liegen Sandstein und Kalk andersherum: Kalk am kühlen Nordhang, Sand am warmen Südhang.' },
    { name: 'Sandtal', dat: 'dem Sandtal', art: 'erbe', geoV: 'sand', info: 'Ein Erbe wie deins, aber beide Hänge liegen auf Sandstein: sauer, mager, schnell trocken.' },
    { name: 'Lindental', dat: 'dem Lindental', art: 'erbe', geoV: 'normal', info: 'Ein Erbe fast wie deins, mit eigenem Zufall.' }
  ];
  const RING = NACHBARN.length + 1;
  // ---------- Was die Täler einander abschauen ----------
  // Jedes Tal hat Werte, gezogen aus einer Verteilung. Es sieht, was bei den Nachbarn sichtbar ist, und bewertet es mit seinen eigenen Werten.
  // Nahe Täler zählen mehr. Wie mutig ein Tal ist, folgt einer Glockenkurve: wenige Vorreiter, eine frühe und eine späte Mehrheit, einige, die zögern.
  // Ein Tal probiert erst auf einer Fläche. Wird es für das Tal nicht besser, nimmt es den Schritt zurück. Es kann in beide Richtungen gehen.
  const WERTE = { ertrag: 'Ertrag', ordnung: 'Ordnung', arbeit: 'wenig Arbeit', unabhaengig: 'Unabhängigkeit', lebendig: 'Lebendiges', gesundheit: 'Gesundheit' };
  const MUT = { vorreiter: [0.04, 'probiert gern als Erstes'], frueh: [0.08, 'probiert früh, wenn es irgendwo trägt'], mehrheit: [0.15, 'macht mit, wenn es bei mehreren trägt'], spaet: [0.25, 'wartet lange ab'], zoegernd: [0.4, 'bleibt meist beim Alten'], fest: [9, 'bleibt bei seiner Art'] };
  function zieheWerte(w) {
    let r = (w.seed * 2654435761 + 97) >>> 0; const z = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; };
    const g = () => { let a = 0; for (let k = 0; k < 4; k++) a += z(); return a / 4; };              // eine Glockenkurve aus vier Würfen
    const v = {}; for (const k in WERTE) v[k] = Math.round(g() * 100) / 100;
    if (w.art === 'still') Object.assign(v, { lebendig: 0.8, unabhaengig: 0.8, ertrag: 0.4, ordnung: 0.2, tradition: 1 });
    else if (w.art === 'weide') Object.assign(v, { lebendig: 0.7, arbeit: 0.7, tradition: 0.5 });
    else v.tradition = Math.round((0.2 + 0.6 * g()) * 100) / 100;
    if (w.art === 'erbe') { v.ertrag = Math.max(v.ertrag, 0.5); v.ordnung = Math.max(v.ordnung, 0.4); }   // wer das Erbe weiterführt, schaut zuerst auf Ertrag und Ordnung
    const m = g();
    w.werte = v; w.mut = w.art === 'still' ? 'fest' : m > 0.75 ? 'vorreiter' : m > 0.62 ? 'frueh' : m > 0.5 ? 'mehrheit' : m > 0.36 ? 'spaet' : 'zoegernd';
  }
  // Was man über den Hügel sieht, hört und erzählt bekommt
  function spurJahr(w) {
    const land = w.tiles.filter(t => t.t !== 'bach'), n = land.length || 1, N = w.nahrung || { feld: 1, speicher: 0 };
    const sig = {
      ertrag: clamp((N.feld + N.speicher) / 2),
      ordnung: land.filter(t => t.t === 'acker' || t.t === 'hof' || (t.t === 'wiese' && (t.weide || zeitOf(t) === 'mai' || cutsOf(t) >= 3))).length / n,
      arbeit: 1 - clamp((w.muehe || 0) / 14),
      unabhaengig: 1 - clamp((w.aussenJ != null ? w.aussenJ : 4) / 8),
      lebendig: 0.6 * clamp(Object.values(w.pops).filter(x => x >= 1).length / 75) + 0.4 * clamp(land.reduce((a, t) => a + (t.fl || 0), 0) / n * 2.5),
      gesundheit: clamp(0.5 * (1 - clamp(w.downN || 0.5)) + 0.5 * (1 - clamp((w.krankJ || 0) / 2)) - 0.2 * land.filter(t => (t.spray || 0) > 0).length / n)
    };
    w.spur = w.spur ? Object.fromEntries(Object.keys(sig).map(k => [k, +(w.spur[k] * 0.5 + sig[k] * 0.5).toFixed(3)])) : sig;
    const B = w.nBudget || {}, f = { P: (B.P && B.P.bach) || 0, N: B.bach || 0, nh3: w.nh3 || 0, C: (B.delta && B.delta.C) || 0 };
    w.fracht = w.fracht ? Object.fromEntries(Object.keys(f).map(k => [k, +(w.fracht[k] * 0.8 + f[k] * 0.2).toPrecision(5)])) : f; w.frachtN = (w.frachtN || 0) + 1;   // ein gleitendes Mittel: einzelne Starkregen zählen weniger
    w.muehe = 0;
  }
  const bewertung = (w, v) => { const S = v.spur || {}; let a = 0, b = 0; for (const k in WERTE) { a += (w.werte[k] || 0) * (S[k] || 0); b += w.werte[k] || 0; } return b ? a / b : 0; };
  // Praktiken: was man sieht (grad), ein Schritt dahin (plus) und ein Schritt zurück (minus), mit denselben Handgriffen, die du auch hast
  function tue(w, pred, id, extra) {
    const a = ACTIONS.find(x => x.id === id), L = [];
    w.tiles.forEach((t, i) => { if (pred(t, i)) { w.kraft = 9; if (actionState(w, i, a).ok) L.push(i); } });
    if (!L.length) return -1;
    const i = L[(rng(w) * L.length) | 0]; w.kraft = 9; const r = applyAction(w, i, id); if (r.ok && extra) extra(i);
    return r.ok ? i : -1;
  }
  const amBach = (i, d) => Math.abs((i % W) - bachX((i / W) | 0)) === d;
  const PRAXIS = {
    duengung: { name: 'Wiesen ungedüngt lassen', plusT: 'ließen sie eine Wiese ungedüngt', minusT: 'düngten sie eine Wiese wieder',
      grad: w => { const L = w.tiles.filter(t => t.t === 'wiese' && !t.weide); return L.length ? L.filter(t => !t.dung).length / L.length : 0; },
      plus: w => tue(w, t => t.t === 'wiese' && t.dung, 'extensiv'), minus: w => tue(w, t => t.t === 'wiese' && !t.dung && !t.weide, 'duengen') },
    mahd: { name: 'Spät mähen', plusT: 'mähten sie eine Wiese erst im Juli', minusT: 'mähten sie eine Wiese wieder früh und oft',
      grad: w => { const L = w.tiles.filter(t => t.t === 'wiese' && !t.weide); return L.length ? L.filter(t => ['juli', 'september'].includes(zeitOf(t))).length / L.length : 0; },
      plus: w => { const L = w.tiles.map((t, i) => i).filter(i => w.tiles[i].t === 'wiese' && !w.tiles[i].weide && !['juli', 'september'].includes(zeitOf(w.tiles[i]))); if (!L.length) return -1; const i = L[(rng(w) * L.length) | 0]; setMahd(w, i, 'zeit', 'juli'); return i; },
      minus: w => { const L = w.tiles.map((t, i) => i).filter(i => w.tiles[i].t === 'wiese' && !w.tiles[i].weide && ['juli', 'september'].includes(zeitOf(w.tiles[i]))); if (!L.length) return -1; const i = L[(rng(w) * L.length) | 0]; setMahd(w, i, 'zeit', 'mai'); return i; } },
    rand: { name: 'Ufer ohne Acker', plusT: 'gaben sie einen Acker am Bach auf', minusT: 'gaben sie einen Uferstreifen wieder den Maschinen',
      grad: w => { const L = w.tiles.filter((t, i) => amBach(i, 2)); return L.length ? L.filter(t => t.t !== 'acker').length / L.length : 0; },
      plus: w => tue(w, (t, i) => t.t === 'acker' && amBach(i, 2), 'acker_aufgeben'), minus: w => tue(w, (t, i) => amBach(i, 2) && !t.garten && t.t === 'brache', 'verpachten') },
    anbau: { name: 'Selbst anbauen', plusT: 'legten sie eine Pflanzung an', minusT: 'gaben sie eine Pflanzung den Maschinen',
      grad: w => clamp(w.tiles.filter(t => t.garten && t.garten.beete.length).length / 5),
      plus: w => tue(w, t => t.t === 'acker', 'garten_anlegen', i => { const B = [['kartoffel', 'bohne', 'roggen', 'hafer_erbse', 'kohl'], ['kartoffel', 'erbse', 'dinkel', 'lein', 'moehre'], ['kartoffel', 'bohne', 'hafer', 'kuerbis', 'ringelblume']][(rng(w) * 3) | 0];
        B.forEach(k => setBeet(w, i, k)); if (w.werte && w.werte.unabhaengig > 0.5) w.tiles[i].garten.eigen = true; }),
      minus: w => tue(w, t => !!t.garten && t.t === 'brache', 'verpachten') },
    hecke: { name: 'Hecken pflanzen', plusT: 'pflanzten sie eine Hecke', minusT: null,
      grad: w => clamp(w.tiles.filter(t => t.t === 'hecke').length / 10),
      plus: w => { const L = w.tiles.map((t, i) => i).filter(i => ['acker', 'wiese'].includes(w.tiles[i].t) && !w.tiles[i].weide && NB[i].some(j => w.tiles[j].t === 'acker')); if (!L.length) return -1;
        const i = L[(rng(w) * L.length) | 0]; w.kraft = 9; const r = plantHedge(w, i, ['schlehe', 'weissdorn', 'hundsrose', 'hasel']); return r.ok ? i : -1; }, minus: null },
    forst: { name: 'Den Forst ruhen lassen', plusT: 'ließen sie einen Teil des Forstes ruhen', minusT: 'holten sie wieder Holz aus dem Forst',
      grad: w => { const L = w.tiles.filter(t => t.forst); return L.length ? L.filter(t => !t.forst.ernte).length / L.length : 0; },
      plus: w => tue(w, t => t.forst && t.forst.ernte, 'forst_ruhe'), minus: w => tue(w, t => t.forst && !t.forst.ernte, 'forst_nutzen') },
    klo: { name: 'Komposttoilette', plusT: 'bauten sie eine Komposttoilette', minusT: null,
      grad: w => w.klo ? 1 : 0, plus: w => tue(w, t => t.t === 'hof', 'kompostklo'), minus: null }
  };
  const talVon = n => /[sxzß]$/i.test(n) ? n + '’ Tal' : n + 's Tal';                    // Claudes Tal, Hans’ Tal
  function nbOrt(R, k, form) {                                              // dat: „dem Lindental“ / „Claudes Tal“, im: „im Lindental“ / „in Claudes Tal“
    const nb = R && R.nachbarn[k];
    if (nb && nb.mit) return form === 'im' ? 'in ' + nb.mit.tal : form === 'name' ? nb.mit.tal : nb.mit.tal;
    return form === 'im' ? NACHBARN[k].dat.replace(/^dem /, 'im ') : form === 'name' ? NACHBARN[k].name : NACHBARN[k].dat;
  }
  const RNAME = (R, j) => j === 0 ? 'dein Tal' : nbOrt(R, j - 1, 'name');
  function nachahmen(R, k, player) {
    const V = [player, ...R.nachbarn], j = k + 1, nb = V[j];
    if (!nb.werte) zieheWerte(nb); if (!nb.skills || !nb.skills.bauen) nb.skills = { erde: 2, bauen: 2, schneiden: 2 };
    if (!V.every(v => v.spur)) return;
    const own = bewertung(nb, nb), schw = MUT[nb.mut][0] + (nb.werte.tradition || 0) * 0.1 - (nb.year - (nb.gespraech || -99) <= 3 ? 0.04 : 0), log = [];
    // Wer nach Schritten zurückschaut: Ist es für uns besser geworden?
    const P0 = nb.probe;
    if (P0 && nb.year - P0.j >= 3) { nb.probe = null;
      if (own < P0.s - 0.03 && PRAXIS[P0.p][P0.d > 0 ? 'minus' : 'plus']) { const i = PRAXIS[P0.p][P0.d > 0 ? 'minus' : 'plus'](nb); if (i >= 0) { (nb.enttaeuscht = nb.enttaeuscht || {})[P0.p] = nb.year;
        log.push({ j, jahr: player.year - 1, text: `Im ${nb.name} nahmen sie einen Schritt zurück: ${PRAXIS[P0.p].name} hat sich für sie nicht bewährt.` }); } } }
    if (nb.probe || nb.mut === 'fest') { R.log = log.concat(R.log || []).slice(0, 40); return log; }
    // Was die anderen tun, gewichtet danach, wie nah sie sind und wie gut es dort aussieht, gemessen an den eigenen Werten
    let best = null;
    for (const p in PRAXIS) {
      const P = PRAXIS[p], g0 = P.grad(nb); if (nb.enttaeuscht && nb.year - (nb.enttaeuscht[p] || -99) < 10) continue;
      let sw = 1 + 2 * (nb.werte.tradition || 0), sg = g0 * sw, wer = null, werW = 0;
      for (let m = 0; m < RING; m++) { if (m === j) continue; const d = Math.min(Math.abs(m - j), RING - Math.abs(m - j)), wt = Math.max(RINGW[d] || 0, m === 0 && nb.year - (nb.gespraech || -99) <= 3 ? 1.2 : 0); if (!wt) continue;
        const a = wt * Math.exp(4 * (bewertung(nb, V[m]) - own)), gm = P.grad(V[m]); sw += a; sg += a * gm;
        const beitrag = a * (gm - g0); if (Math.abs(beitrag) > Math.abs(werW)) { werW = beitrag; wer = m; } }
      const gap = sg / sw - g0, dir = gap > 0 ? 1 : -1;
      if (!(dir > 0 ? P.plus : P.minus)) continue;
      const Z = (nb.zuletzt || {})[p]; if (Z && Z.d !== dir && nb.year - Z.j < 8) continue;          // was man gerade begonnen hat, dreht man nicht gleich wieder um
      const druck = Math.abs(gap) - schw; if (druck > 0 && (!best || druck > best.druck)) best = { p, dir, druck, wer };
    }
    if (best && rng(nb) < clamp(0.3 + best.druck * 3)) {
      const P = PRAXIS[best.p], i = (best.dir > 0 ? P.plus : P.minus)(nb);
      if (i >= 0) { nb.probe = { p: best.p, d: best.dir, j: nb.year, s: own }; (nb.zuletzt = nb.zuletzt || {})[best.p] = { d: best.dir, j: nb.year };
        const von = best.wer === 0 ? 'bei dir' : best.wer != null ? nbOrt(R, best.wer - 1, 'im') : 'irgendwo';
        log.push({ j, jahr: player.year - 1, p: best.p, d: best.dir, von: best.wer, text: `Im ${nb.name} ${best.dir > 0 ? P.plusT : P.minusT}. Gesehen hatten sie es ${von}.` }); }
    }
    R.log = log.concat(R.log || []).slice(0, 40);
    return log;
  }
  // Hören und gehört werden: Du verbringst einen Tag drüben und erzählst, was du tust. Sie hören zu, entscheiden aber selbst.
  function besuchen(R, k, player) {
    const nb = R.nachbarn[k];
    if (nb && nb.mit) return { ok: false, why: `${nb.mit.tal} spielt ${nb.mit.name}. Mit ${nb.mit.name} redest du in Briefen.` };
    if (!nb || player.kraft < 1) return { ok: false, why: 'Dafür fehlt dir die Kraft in dieser Jahreszeit.' };
    if (nb.gespraech === player.year) return { ok: false, why: 'Mit ihnen hast du in diesem Jahr schon geredet.' };
    player.kraft -= 1; player.muehe = (player.muehe || 0) + 1; nb.gespraech = player.year;
    if (!nb.werte) zieheWerte(nb);
    const top = Object.entries(nb.werte).filter(([x]) => WERTE[x]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([x]) => WERTE[x]);
    return { ok: true, msg: `Ein Tag ${NACHBARN[k].dat.replace(/^dem /, 'im ')}. Sie hören zu, was du erzählst, und erzählen von sich. Ihnen sind vor allem ${top.join(' und ')} wichtig. In den nächsten Jahren schauen sie genauer hin, was bei dir geschieht. Was sie daraus machen, entscheiden sie selbst.` };
  }
  // ---------- Mitspieler: ein Nachbartal spielt jemand anderes, Briefe tragen es hin und her ----------
  // Die Gegend rechnet weiter bei dir. Das Tal des Mitspielers wartet, bis seine Antwort kommt; bis dahin zählt es so, wie es zuletzt war.
  const KERN = '0.89';                                                     // wie VERSION unten
  const fuerBrief = (w, kurz) => { const c = JSON.parse(JSON.stringify(w)); delete c.zoomCache; c.chronicle = (c.chronicle || []).slice(0, kurz ? 1 : 3); delete c.gast; return c; };
  function mitspielerGeben(R, k, player, name) {
    const nb = R.nachbarn[k], D = NACHBARN[k]; name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 30) || 'Claude';
    if (!nb) return { ok: false, why: 'Das Tal entsteht noch.' };
    if (D.art === 'still') return { ok: false, why: 'Das Stille Tal bleibt bei seiner Art. Es spielt sich selbst.' };
    if (nb.mit) return { ok: false, why: `${nb.mit.tal} spielt schon ${nb.mit.name}.` };
    nb.mit = { name, tal: talVon(name), seit: player.year, briefe: 0, antworten: 0 };
    R.wetterJ = R.wetterJ || {}; if (!R.wetterJ[nb.year]) R.wetterJ[nb.year] = { ...(R.wetter || NORMAL_WETTER) };
    R.log = [{ jahr: player.year, text: `Ab jetzt spielt ${name} ${D.dat.replace(/^dem /, 'das ')}. Es heißt nun ${nb.mit.tal}.` }, ...(R.log || [])].slice(0, 40);
    return { ok: true, msg: `${nb.mit.tal}: Ab jetzt spielt ${name} dieses Tal. Wenn du dein Jahr gespielt hast, schreibst du einen Brief. ${name} spielt dann ein Jahr hier und schickt eine Antwort.` };
  }
  function mitspielerZurueck(R, k, player) {
    const nb = R.nachbarn[k]; if (!nb || !nb.mit) return { ok: false, why: 'Hier spielt niemand mit.' };
    const m = nb.mit; delete nb.mit;
    R.log = [{ jahr: player.year, text: `${m.tal} heißt wieder ${NACHBARN[k].name} und spielt sich selbst.` }, ...(R.log || [])].slice(0, 40);
    return { ok: true, msg: `${NACHBARN[k].name} spielt sich wieder selbst. Was ${m.name} angelegt hat, bleibt.` };
  }
  function briefSchreiben(R, k, player, notiz) {
    const nb = R.nachbarn[k]; if (!nb || !nb.mit) return null;
    const tal = fuerBrief(nb), wj = (R.wetterJ || {})[tal.year];
    if (wj) tal.wetter = { ...wj, year: tal.year };                      // dasselbe Wetter wie bei dir in jenem Jahr
    delete tal.mit;
    nb.mit.briefe = (nb.mit.briefe || 0) + 1; nb.mit.briefJ = player.year;
    const arten = v => SPECIES.filter(s => (v.pops[s.id] || 0) >= 1).length;
    return { art: 'lauschendes-tal-brief', v: 1, kern: KERN, gegend: R.seed, platz: k, an: nb.mit.name, tal_name: nb.mit.tal, jahr: player.year, jahreszeit: player.season,
      notiz: String(notiz || '').slice(0, 4000), geschrieben: new Date().toISOString(),
      blick: { see: seeText(R), du: { jahr: player.year, arten: arten(player) },
        taeler: R.nachbarn.map((v, j) => ({ name: nbOrt(R, j, 'name'), arten: arten(v), jahr: v.year, du: j === k })),
        log: (R.log || []).slice(0, 8).map(e => e.text) },
      nachbar: fuerBrief(player, true), tal,
      wetterJ: Object.fromEntries(Object.entries(R.wetterJ || {}).filter(([y]) => +y >= tal.year && +y <= player.year)) };
  }
  function antwortLesen(R, player, A) {
    if (!A || A.art !== 'lauschendes-tal-antwort') return { ok: false, why: 'Das ist keine Antwort aus dem Lauschenden Tal.' };
    if (A.gegend !== R.seed) return { ok: false, why: 'Diese Antwort gehört zu einer anderen Gegend.' };
    const k = A.platz, nb = R.nachbarn[k], t = A.tal;
    if (!nb || !nb.mit) return { ok: false, why: 'An dieser Stelle der Gegend spielt niemand mit.' };
    if (!t || !Array.isArray(t.tiles) || t.tiles.length !== nb.tiles.length || !t.pops) return { ok: false, why: 'Die Antwort ist unvollständig.' };
    if (t.year > player.year || (t.year === player.year && (t.season || 0) > (player.season || 0))) return { ok: false, why: `${nb.mit.tal} wäre dann weiter als du. Spiel erst bis dahin, dann öffne die Antwort.` };
    if (t.year < nb.year || (t.year === nb.year && (t.season || 0) < (nb.season || 0))) return { ok: false, why: 'Diese Antwort ist älter als das, was du schon von dort hast.' };
    if (A.geschrieben && A.geschrieben === nb.mit.stempel) return { ok: false, why: 'Diese Antwort hast du schon geöffnet.' };
    const keep = {}; for (const f of ['name', 'art', 'nachbar', 'werte', 'mut', 'umland', 'fracht', 'frachtN', 'spur', 'spurJ', 'nh3Letzt', 'wisent']) if (nb[f] !== undefined) keep[f] = nb[f];
    delete t.gast; Object.assign(t, keep);
    t.mit = { ...nb.mit, antworten: (nb.mit.antworten || 0) + 1, antwortJ: player.year, notiz: String(A.notiz || '').slice(0, 4000), stempel: A.geschrieben || null };
    R.nachbarn[k] = t;
    R.log = [{ jahr: player.year, text: `Ein Brief von ${t.mit.name}: ${t.mit.tal} ist jetzt im Jahr ${t.year}.` }, ...(R.log || [])].slice(0, 40);
    return { ok: true, msg: `${t.mit.tal} ist jetzt im Jahr ${t.year}.${t.mit.notiz ? ' Es liegt eine Notiz bei.' : ''}` };
  }
  // Die andere Seite: wer ein Nachbartal mitspielt, öffnet den Brief als eigenes Tal und schreibt die Antwort
  function gastAusBrief(B) {
    if (!B || B.art !== 'lauschendes-tal-brief' || !B.tal || !Array.isArray(B.tal.tiles)) return null;
    const t = B.tal; t.zoomCache = {}; if (t.pops) t.pops.wisent = t.wisent || 0; t.gast = { gegend: B.gegend, platz: B.platz, an: B.an, tal: B.tal_name || talVon(B.an || 'Claude'), hostJahr: B.jahr, hostJZ: B.jahreszeit || 0, notiz: B.notiz || '', blick: B.blick || null, briefJahr: t.year, wetterJ: B.wetterJ || null };
    return t;
  }
  function antwortSchreiben(w, notiz) {
    if (!w.gast) return null;
    return { art: 'lauschendes-tal-antwort', v: 1, kern: KERN, gegend: w.gast.gegend, platz: w.gast.platz, von: w.gast.an, jahr: w.year, jahreszeit: w.season,
      notiz: String(notiz || '').slice(0, 4000), geschrieben: new Date().toISOString(), tal: fuerBrief(w) };
  }
  // Was wäre, wenn alle Täler so handelten wie deins? Eine Hochrechnung, die nichts verändert.
  function hochrechnung(R, player) {
    const V = [player, ...R.nachbarn], F = player.fracht; if (!F || !R.see || !R.see.ref) return null;
    if ((player.frachtN || 0) < 4) return { wenig: true };
    const lade = (P) => { const tr = P / 0.06 / R.see.ref, o2 = clamp(1.05 - 0.7 * tr); return { tr, o2 }; };
    const heute = lade(V.reduce((a, v) => a + ((v.fracht && v.fracht.P) || 0), 0)), alle = lade(F.P * RING);
    const land = V.reduce((a, v) => a + v.tiles.filter(t => t.t !== 'bach').length, 0);
    const depoAlle = 0.35 * F.nh3 * RING / land, depoHeute = 0.35 * V.reduce((a, v) => a + ((v.fracht && v.fracht.nh3) || 0), 0) / land;
    const Kp = capacities(player), tiere = SPECIES.filter(s => !['Pflanze', 'Pilz'].includes(s.group)), wieViele = s => V.filter(v => (v.pops[s.id] || 0) >= 1).length;
    const passt = s => s.id === 'wisent' ? wisentRaum(player) > 0.3 : (player.pops[s.id] || 0) >= 1 || (Kp[s.id] || 0) >= (s.selten ? 0.8 : 1.5);   // eine Regel für alle: Passt ihnen ein Tal wie deins? Nicht: Sind sie gerade da. Wer durch die ganze Gegend zieht, ist immer nur in einem Tal.
    const fehlen = tiere.filter(s => !passt(s) && wieViele(s) >= 1).map(s => s.name);
    const ueberall = tiere.filter(s => passt(s) && wieViele(s) >= 1 && wieViele(s) <= 2).map(s => s.name);
    const pflFehlen = ['kornrade', 'kornblume', 'rittersporn', 'kamille'].filter(k => !player.tiles.some(t => (t.pl || {})[k] > 0.02) && V.some(v => v.tiles.some(t => (t.pl || {})[k] > 0.02))).map(k => PLANTS[k].name);
    return { heute, alle, depoHeute: (0.012 + depoHeute) / 0.012, depoAlle: (0.012 + depoAlle) / 0.012, fehlen: fehlen.concat(pflFehlen), ueberall, kohle: F.C * RING, kohleHeute: V.reduce((a, v) => a + ((v.fracht && v.fracht.C) || 0), 0) };
  }
  const seeZustand = o2 => o2 >= 0.7 ? 'klar bis in die Tiefe' : o2 >= 0.45 ? 'mäßig nährstoffreich, in der Tiefe noch mit Sauerstoff' : o2 >= 0.25 ? 'nährstoffreich, im Spätsommer in der Tiefe sauerstoffarm' : 'in der Tiefe ohne Sauerstoff, mit Blaualgen im Sommer';

  function gegendNeu(player) { const seed = (player.seed * 7 + 13) >>> 0; player.gegendId = seed;   // feste Verbindung: player.seed ist der laufende Zufallszustand
    return { v: 1, seed, nachbarn: [], wetter: { ...(player.wetter || NORMAL_WETTER) }, see: { P: null, N: null, sed: 0, o2: 0.35, hist: [] }, luft: { depo: 0, hist: [] }, kohle: [], jahr: player.year }; }
  function nachbarNeu(R, k, player) {
    const D = NACHBARN[k], seed = (R.seed + 7919 * (k + 1)) >>> 0;
    const nb = createWorld(seed, { geoV: D.geoV, art: D.art });
    Object.assign(nb, { name: D.name, art: D.art, nachbar: k + 1 });
    if (D.art === 'weide') { nb.heu = 'verfuettern'; herdeHalten(nb); }
    if (D.art === 'still') for (const t of nb.tiles) if (t.garten) { t.pseed.kornrade = 0.6; t.pseed.kornblume = Math.max(t.pseed.kornblume || 0, 0.5); t.pseed.rittersporn = Math.max(t.pseed.rittersporn || 0, 0.3); }   // ihr Saatgut haben sie immer behalten
    const n = D.art === 'erbe' ? 2 + (seed % 4) : 10;                      // ein paar Jahre Eigenleben: jedes Tal mit eigenem Stand
    for (let y = 0; y < n; y++) for (let q = 0; q < 4; q++) { if (D.art === 'still') hofRoutine(nb); stepSeason(nb); }
    Object.assign(nb, { year: player.year, season: 0, chronicle: [], base: { ...nb.pops }, question: null });
    nb.nh3 = 0; R.nachbarn[k] = nb; mitTal(player); player.nh3 = 0;
    if (R.nachbarn.filter(Boolean).length === NACHBARN.length) umlandAlle(R, player);
    return nb;
  }
  // Wer wo lebt: Tiere, Gehölze, Kräuter
  function praesenz(world) {
    const T = world.tiles, n = T.length, o = { t: {}, sh: {}, pl: {} };
    for (const s of SPECIES) if ((world.pops[s.id] || 0) >= 1) o.t[s.id] = 1;
    for (const t of T) { for (const k in t.sh || {}) if (t.sh[k] > 0.02) o.sh[k] = (o.sh[k] || 0) + 4 / n; for (const k in t.pl || {}) if (t.pl[k] > 0.02) o.pl[k] = (o.pl[k] || 0) + 4 / n; }
    for (const g of ['sh', 'pl']) for (const k in o[g]) o[g][k] = Math.min(1, o[g][k]);
    return o;
  }
  const RINGW = [0, 1, 0.4, 0.15];                                        // nahe Täler zählen mehr als ferne
  function umlandAlle(R, player) {
    const V = [player, ...R.nachbarn], P = V.map(praesenz), name = j => j === 0 ? 'deinem Tal' : nbOrt(R, j - 1, 'dat');
    V.forEach((w, j) => {
      const u = { t: {}, sh: {}, pl: {}, von: {}, li: {}, re: {} };
      for (const g of ['t', 'sh', 'pl']) { const miss = {};
        for (let m = 0; m < RING; m++) { if (m === j) continue; const d = Math.min(Math.abs(m - j), RING - Math.abs(m - j)), wt = RINGW[d] || 0;
          for (const k in P[m][g]) { miss[k] = (miss[k] == null ? 1 : miss[k]) * (1 - wt * P[m][g][k]);
            if (g === 't' && (u.von[k] == null || d < u.von[k][1])) u.von[k] = [name(m), d]; } }
        for (const k in miss) { const x = 1 - miss[k]; if (x > 0.01) u[g][k] = Math.round(x * 100) / 100; } }
      for (const k in u.von) u.von[k] = u.von[k][0];
      const li = P[(j + RING - 1) % RING].pl, re = P[(j + 1) % RING].pl;
      for (const k in li) if (li[k] > 0.05) u.li[k] = Math.round(li[k] * 100) / 100; for (const k in re) if (re[k] > 0.05) u.re[k] = Math.round(re[k] * 100) / 100;
      w.umland = u;
    });
  }
  // Ein Jahr der Gegend: Die Nachbartäler leben ihr Jahr mit demselben Wetter, dann gehen Fluss, See und Luft weiter
  // Ein Nachbartal lebt ein Jahr. Einzeln aufrufbar, damit die Seite dazwischen atmen kann.
  function nachbarJahr(R, k, player) {
    const nb = R.nachbarn[k]; if (!nb || nb.mit || nb.year >= player.year) return;
    mitTal(nb); nb.wetter = { ...(R.wetter || NORMAL_WETTER), year: nb.year };
    if (nb.art === 'weide') herdeHalten(nb);
    nachahmen(R, k, player);
    for (let q = 0; q < 4; q++) { hofRoutine(nb); stepSeason(nb); }
    nb.chronicle = (nb.chronicle || []).slice(0, 4); nb.zoomCache = {}; nb.question = null;
    mitTal(player);
  }
  function gegendJahr(R, player) {
    if (R.nachbarn.filter(Boolean).length < NACHBARN.length) return null;
    for (let k = 0; k < NACHBARN.length; k++) nachbarJahr(R, k, player);
    return gegendAbschluss(R, player);
  }
  // ---------- Wisente: wilde Gäste der ganzen Gegend ----------
  // Sie kommen nur zurück, wenn du vorher mit allen Tälern gesprochen hast. Danach gehören sie keinem Tal: Sie ziehen dorthin, wo Wald und offene Flächen nebeneinander liegen.
  function wisentRaum(w) {
    const L = w.tiles.filter(t => t.t !== 'bach' && t.t !== 'hof'), n = L.length || 1;
    const gehoelz = L.filter(t => t.t === 'wald' || t.t === 'hecke' || (t.t === 'brache' && t.wood > 0.4)).length / n;
    const offen = L.filter(t => (t.t === 'brache' && t.wood <= 0.4) || t.t === 'feucht' || (t.t === 'wiese' && (!t.dung || t.weide))).length / n;
    const acker = L.filter(t => t.t === 'acker').length / n;
    return clamp(4 * gehoelz * offen) * (1 - 0.5 * acker);
  }
  function wisentStatus(R, player) {
    const g = R.nachbarn.map((nb, k) => { const name = nbOrt(R, k, 'name'); if (!nb) return { name, ok: false };
      const j = nb.mit ? nb.mit.antwortJ : nb.gespraech; return { name, ok: j != null && player.year - j <= 3, mit: !!nb.mit, jahr: j }; });
    const W = R.wisent && R.wisent.n >= 1 ? R.wisent : null;
    return { frei: g.every(x => x.ok), g, herde: W, n: W ? Math.round(W.n) : 0, wo: W ? (W.wo === 0 ? 'in deinem Tal' : nbOrt(R, W.wo - 1, 'im')) : null, ende: R.wisent && !W ? R.wisent.ende : null };
  }
  function wisentHeim(R, player) {
    const st = wisentStatus(R, player);
    if (st.herde) return { ok: false, why: 'Die Wisente leben schon in der Gegend.' };
    if (!st.frei) return { ok: false, why: `Erst mit allen Tälern reden. Noch nicht in den letzten drei Jahren: ${st.g.filter(x => !x.ok).map(x => x.name).join(', ')}.` };
    if (player.kraft < 2) return { ok: false, why: 'Dafür fehlt dir die Kraft in dieser Jahreszeit.' };
    player.kraft -= 2; player.muehe = (player.muehe || 0) + 2;
    R.wisent = { n: 6, wo: 0, seit: player.year, hist: [] }; player.wisent = 6; player.pops.wisent = 6;
    R.log = [{ jahr: player.year, text: 'Wisente sind in die Gegend heimgekehrt, nachdem alle Täler miteinander gesprochen haben. Sie leben zuerst in deinem Tal.' }, ...(R.log || [])].slice(0, 40);
    return { ok: true, msg: 'Sechs Wisente kommen ins Tal: eine alte Kuh, die die Herde führt, drei jüngere Kühe und zwei Kälber. Niemand besitzt oder füttert sie. Wohin sie ziehen, entscheiden sie selbst, und das, was die Täler ihnen bieten.' };
  }
  function wisentJahr(R, V, player) {
    const W = R.wisent; if (!W || !(W.n >= 1)) { if (W) V.forEach(v => { v.wisent = 0; v.pops.wisent = 0; }); return; }
    const sc = V.map(wisentRaum), j = W.wo, s = sc[j], K = 2 + 10 * s, jahr = player.year - 1;
    W.n *= 1 + 0.3 * (s - 0.3);                                            // wo es passt, kommen Kälber; wo nicht, werden es weniger
    if (W.n > K) W.n = K + (W.n - K) * 0.3;                                   // mehr, als das Tal trägt, bleiben nicht
    const li = (j + RING - 1) % RING, re = (j + 1) % RING, best = sc[li] >= sc[re] ? li : re;
    let ziel = j;
    if (sc[best] > s + 0.05 || W.n > K) { if (rng(player) < clamp((sc[best] - s) * 3 + (W.n > K ? 0.4 : 0) + 0.1)) ziel = best; }
    else if (rng(player) < 0.08) ziel = rng(player) < 0.5 ? li : re;          // manchmal ziehen sie einfach weiter
    const ort = m => m === 0 ? 'in deinem Tal' : nbOrt(R, m - 1, 'im');
    if (W.n < 1.5) { W.n = 0; W.ende = jahr; R.log = [{ jahr, text: 'Die letzten Wisente haben die Gegend verlassen. Sie fanden nicht genug Wald und offene Flächen nebeneinander.' }, ...(R.log || [])].slice(0, 40); }
    else if (ziel !== j) { W.wo = ziel; R.log = [{ jahr, text: `Die Wisente sind weitergezogen. Die Herde lebt jetzt ${ort(ziel)}, ${Math.round(W.n)} Tiere.` }, ...(R.log || [])].slice(0, 40); }
    W.hist = [{ j: jahr, wo: W.wo, n: +W.n.toFixed(1) }].concat(W.hist || []).slice(0, 60);
    V.forEach((v, m) => { v.wisent = W.n >= 1 && m === W.wo ? Math.round(W.n) : 0; v.pops.wisent = v.wisent; });
  }
  function gegendAbschluss(R, player) {
    if (R.nachbarn.some(nb => !nb || (!nb.mit && nb.year < player.year))) return null;   // ein Mitspieler-Tal darf warten
    mitTal(player);
    R.wetter = { ...(player.wetter || NORMAL_WETTER) };                   // das Wetter des kommenden Jahres, für alle
    R.wetterJ = R.wetterJ || {}; R.wetterJ[player.year] = { ...R.wetter }; for (const y in R.wetterJ) if (+y < player.year - 12) delete R.wetterJ[y];
    const V = [player, ...R.nachbarn];
    // Fluss und See: alles, was die Bäche forttragen, sammelt sich im großen See
    let loadN = 0, loadP = 0, nh3 = 0, land = 0, kohle = 0;
    for (const w of V) { const B = w.nBudget || {}; loadN += B.bach || 0; loadP += (B.P && B.P.bach) || 0;
      if (w.nh3) w.nh3Letzt = w.nh3; nh3 += w.nh3 || w.nh3Letzt || 0; w.nh3 = 0;              // ein wartendes Tal zählt mit dem, was es zuletzt abgab
      if (w.spurJ !== w.year) { spurJahr(w); w.spurJ = w.year; }
      land += w.tiles.filter(t => t.t !== 'bach').length; kohle += (B.delta && B.delta.C) || 0; }
    for (const nb of R.nachbarn) if (!nb.werte) zieheWerte(nb);
    const S0 = R.see;
    if (S0.P == null) { S0.ref = 0.59 * RING / 0.06; S0.P = S0.ref; S0.N = 12.2 * RING / 0.4; S0.sed = S0.P * 1.5; }   // seit Jahrzehnten im Gleichgewicht mit dem, was Täler wie deins im Mittel bringen
    const intern = S0.sed * 0.025 * clamp((0.4 - S0.o2) / 0.4);           // ohne Sauerstoff löst sich Phosphor aus dem Schlamm
    S0.sed += S0.P * 0.04 - intern;
    S0.P = S0.P * 0.94 + loadP + intern;
    S0.N = S0.N * 0.6 + loadN;                                             // Bakterien veratmen Nitrat, ein Teil fließt ab
    const troph = S0.P / S0.ref;
    S0.o2 += (clamp(1.05 - 0.7 * troph) - S0.o2) * 0.3;
    S0.hist = [{ j: player.year - 1, P: +troph.toFixed(3), o2: +S0.o2.toFixed(3), lP: +loadP.toFixed(4), lN: +loadN.toFixed(3) }].concat(S0.hist || []).slice(0, 60);
    // Luft: Ammoniak aus Ställen, Dung und Dünger regnet zu einem Teil in der Gegend wieder herunter
    const depo = 0.35 * nh3 / Math.max(1, land);
    for (const w of V) w.depo = depo;
    R.luft = { depo, nh3, hist: [{ j: player.year - 1, depo: +depo.toFixed(4) }].concat((R.luft && R.luft.hist) || []).slice(0, 60) };
    R.kohle = [{ j: player.year - 1, C: +kohle.toFixed(2) }].concat(R.kohle || []).slice(0, 60);
    wisentJahr(R, V, player);
    umlandAlle(R, player);
    const neu = (R.log || []).filter(e => e.jahr === player.year - 1).map(e => e.text);   // was in der Gegend geschah, steht auch in deiner Chronik
    if (neu.length && player.chronicle && player.chronicle[0] && player.chronicle[0].year === player.year - 1) player.chronicle[0].gegend = neu;
    R.jahr = player.year;
    return { see: seeText(R), depo };
  }
  function seeText(R) {
    const S0 = R.see, o2 = S0.o2, tr = S0.ref ? S0.P / S0.ref : 1;
    if (o2 >= 0.7) return 'Der große See ist klar. Bis in die Tiefe gibt es Sauerstoff, im kühlen Tiefenwasser leben Maränen.';
    if (o2 >= 0.45) return 'Der große See ist mäßig nährstoffreich. Im Sommer wird er grün, in der Tiefe reicht der Sauerstoff noch.';
    if (o2 >= 0.25) return 'Der große See ist nährstoffreich. Im Spätsommer wird es in der Tiefe sauerstoffarm, Maränen finden dort kaum noch Platz.';
    return 'In der Tiefe des großen Sees fehlt der Sauerstoff. Aus dem Schlamm löst sich Phosphor, der ihn weiter düngt, und im Sommer treiben Blaualgen.' + (tr > 1.5 ? ' Selbst wenn weniger hineinkommt, bleibt das eine Weile so.' : '');
  }
  // Speichern: Zahlen auf sechs Stellen, ohne Zwischenstände, die sich neu ergeben
  function gegendText(R) {
    return JSON.stringify(R, (k, v) => k === 'ledger' || k === 'zoomCache' || k === 'cells' || k === 'hist' && Array.isArray(v) && v.length && typeof v[0] === 'number' ? undefined
      : typeof v === 'number' ? (PLANTS[k] && v >= 0 && v < 1e-4 ? undefined : Number.isInteger(v) ? v : +v.toPrecision(5)) : v);
  }
  // ---------- Kontext je Kachel ----------
  function ctxOf(world, i) {
    const T = world.tiles, nb = NB[i];
    let woodNb = 0, wet = false, open = 0, hecke = false, feucht = false;
    for (const j of nb) {
      const u = T[j];
      woodNb = Math.max(woodNb, u.wood);
      if (u.t === 'bach' || u.t === 'feucht') wet = true;
      if (u.t === 'feucht') feucht = true;   // v0.86: stehendes, flaches Wasser nebenan
      if (u.wood < 0.2 && u.t !== 'hof' && u.t !== 'bach') open++;
      if (u.t === 'hecke') hecke = true;
    }
    return { woodNb, wet, open, hecke, feucht, geo: geoOf(i) };   // v0.85: der Untergrund, für Tiere, die graben
  }

  // ---------- Wasser und Stickstoff im Bach ----------
  function updateWater(world) { routeLeach(world, false); }

  // ---------- Pflanzen ----------
  // Sträucher bilden Hecken (Anteile), Kräuter wachsen auf Wiese, Brache, Feuchtwiese (Deckung 0..1).
  const PLANTS = {
    schlehe: { name: 'Schlehe', kind: 'shrub', form: 'strauch', thorn: 1, early: 1, fruit: [2], col: '#33405e', bloom: '#f4f1ea', fcol: '#2c3a6e', wz: { N: null, R: 7, F: null }, schatten: 0.3, disp: 'vogel', verbiss: 0.2, bienen: 0.7,
      info: 'Blüht als Erste, weiß, noch vor dem Laub. Dornig, Früchte nach dem ersten Frost.' },
    weissdorn: { name: 'Weißdorn', kind: 'shrub', form: 'strauch', thorn: 1, early: 1, fruit: [2], col: '#b2392e', bloom: '#fbf6ee', fcol: '#c0261e', wz: { N: null, R: 7, F: null }, schatten: 0.4, disp: 'vogel', verbiss: 0.2, bienen: 0.7, wirt: 1,
      info: 'Blüht im Mai, dornig, rote Früchte bis in den Winter. Wichtig für Neuntöter und Drosseln.' },
    hasel: { name: 'Hasel', kind: 'shrub', form: 'strauch', thorn: 0, early: 1, fruit: [2], col: '#9db35a', bloom: '#e9d77a', fcol: '#8a5a2a', wz: { N: 5, R: null, F: null }, schatten: 0.6, disp: 'haeher', verbiss: 0.5, bienen: 0.4, sauer: -0.2,
      info: 'Blüht schon im Februar, windbestäubt, früher Pollen für Hummeln. Nüsse im Herbst.' },
    hundsrose: { name: 'Hundsrose', kind: 'shrub', form: 'strauch', thorn: 1, early: 0, fruit: [2], col: '#e07c97', bloom: '#f6c3d1', fcol: '#e0461e', wz: { N: null, R: null, F: null }, schatten: 0.3, disp: 'vogel', verbiss: 0.2, bienen: 0.5,
      info: 'Blüht im Juni, rosa. Hagebutten bleiben bis in den Winter und nähren Vögel.' },
    erle: { name: 'Schwarzerle', kind: 'shrub', form: 'baum', thorn: 0, early: 1, fruit: [], col: '#5d7048', bloom: '#8a6a3a', fixN: 1, wz: { N: null, R: null, F: 8 }, schatten: 0.3, disp: 'wasser', verbiss: 0.2, bienen: 0.1, sauer: -0.2,
      info: 'Baum der Ufer und nassen Böden. An ihren Wurzeln leben Strahlenpilze in Knöllchen, die Stickstoff aus der Luft binden. Kätzchen schon im Februar.' },
    ginster: { name: 'Besenginster', kind: 'shrub', form: 'strauch', thorn: 0, early: 0, fruit: [], col: '#3e6a2a', bloom: '#f2d020', fixN: 1, wz: { N: 3, R: 3, F: null }, schatten: 0.1, disp: 'nah', verbiss: 0.3, bienen: 0.5,
      info: 'Leuchtend gelb im Mai auf saurem, sandigem Boden. Eine Leguminose als Strauch: Knöllchen an den Wurzeln binden Stickstoff.' },
    holunder: { name: 'Holunder', kind: 'shrub', form: 'strauch', thorn: 0, early: 0, fruit: [1, 2], col: '#45304f', bloom: '#f3edd5', fcol: '#2a1a2e', aphids: 1, wz: { N: 8, R: null, F: null }, schatten: 0.5, disp: 'vogel', verbiss: 0.3, bienen: 0.4, sauer: -0.2,
      info: 'Liebt Stickstoff, blüht im Juni in weißen Dolden. Beeren im Spätsommer. Oft voller Blattläuse.' },
    // ---- Bäume ----
    // wz: Zeigerwerte für Stickstoff, Reaktion, Feuchte (null: gleichgültig). schatten: wie gut Junge im Schatten wachsen.
    // disp: wer die Samen trägt. verbiss: wie gern Rehe sie fressen. bienen: Wert der Blüten. sauer: versauernde Streu (negativ: basenreiche Streu).
    buche: { triebe: [0, 1], triebeF: [1, 0.35], name: 'Rotbuche', kind: 'shrub', form: 'baum', fruit: [2], col: '#4e7a3a', bloom: '#9ab060', fcol: '#7a5230', wz: { N: null, R: null, F: 5 }, schatten: 0.95, disp: 'haeher', verbiss: 0.4, bienen: 0, sauer: 0.3,
      info: 'Die Mutter des Waldes in Mitteleuropa. Ihre Jungen wachsen im tiefsten Schatten und warten dort jahrzehntelang. Ohne Menschen wäre fast das ganze Land Buchenwald. Eichelhäher und Mäuse tragen die Bucheckern. Ihre jungen Blätter im Frühling sind essbar, die Bucheckern nur in kleinen Mengen.' },
    eiche: { name: 'Stieleiche', kind: 'shrub', form: 'baum', fruit: [2], col: '#5e7d34', bloom: '#b8c070', fcol: '#8a6a2a', wz: { N: null, R: null, F: null }, schatten: 0.3, disp: 'haeher', verbiss: 0.8, bienen: 0, sauer: 0.2,
      info: 'Lebt Jahrhunderte und trägt mehr Insektenarten als jeder andere Baum hier. Braucht Licht: Im Schatten der Buche kommt sie nicht hoch. Fast jede junge Eiche hat ein Eichelhäher gepflanzt. Rehe verbeißen sie gern.' },
    bergahorn: { name: 'Bergahorn', kind: 'shrub', form: 'baum', early: 0, fruit: [], col: '#5f8a3e', bloom: '#c8d870', wz: { N: 7, R: null, F: 6 }, schatten: 0.7, disp: 'wind', verbiss: 0.7, bienen: 0.5, sauer: -0.2,
      info: 'Seine Samen fliegen als Propeller. Liebt frischen, nährstoffreichen Boden, an Hängen und in Schluchten. Die Streu zersetzt sich schnell.' },
    spitzahorn: { name: 'Spitzahorn', kind: 'shrub', form: 'baum', early: 1, fruit: [], col: '#6a9640', bloom: '#d8e060', wz: { N: 6, R: null, F: null }, schatten: 0.7, disp: 'wind', verbiss: 0.6, bienen: 0.6, sauer: -0.2,
      info: 'Blüht gelbgrün vor dem Laub, früh im Jahr, eine erste Weide für Bienen. Die Propellersamen fliegen weit. Wächst fast überall.' },
    linde: { triebe: [0, 1], triebeF: [1, 0.35], name: 'Winterlinde', kind: 'shrub', form: 'baum', fruit: [], col: '#5a8a46', bloom: '#e8e090', wz: { N: 5, R: null, F: 5 }, schatten: 0.7, disp: 'wind', verbiss: 0.6, bienen: 1, sauer: -0.3,
      info: 'Duftet im Juli, das ganze Tal summt dann. Ein Flügelblatt trägt die Früchte im Wind. Ihre Streu verbessert den Boden. Die Linde am Hof ist ein alter Brauch. Junge Blätter im Frühling sind mild und essbar, aus den Blüten wird Tee.' },
    esche: { name: 'Esche', kind: 'shrub', form: 'baum', fruit: [], col: '#6d9248', bloom: '#5a4a3a', wz: { N: 7, R: 7, F: null }, schatten: 0.6, disp: 'wind', verbiss: 0.7, bienen: 0, sauer: -0.3,
      info: 'Liebt nährstoffreiche, feuchte Böden in der Aue. Seit einigen Jahrzehnten stirbt sie an einem eingeschleppten Pilz, dem Eschentriebsterben. Einige Bäume sind widerstandsfähig.' },
    ulme: { name: 'Bergulme', kind: 'shrub', form: 'baum', early: 1, fruit: [], col: '#58803c', bloom: '#8a5a4a', wz: { N: 7, R: 7, F: 6 }, schatten: 0.6, disp: 'wind', verbiss: 0.6, bienen: 0.2, sauer: -0.3,
      info: 'Selten geworden: Ein Pilz, den Borkenkäfer von Baum zu Baum tragen, lässt Ulmen sterben, meist bevor sie alt werden. Junge Ulmen wachsen immer wieder nach.' },
    kirsche: { name: 'Vogelkirsche', kind: 'shrub', form: 'baum', early: 1, fruit: [1], col: '#5a7e3e', bloom: '#f8f4f0', fcol: '#7a1020', wz: { N: 5, R: 7, F: 5 }, schatten: 0.5, disp: 'vogel', verbiss: 0.6, bienen: 0.8, wirt: 1,
      info: 'Die wilde Stammform der Süßkirsche. Weiße Blüten im April, Kirschen im Sommer für Amseln, Stare und dich. Vögel tragen die Kerne weit.' },
    wildapfel: { name: 'Wildapfel', kind: 'shrub', form: 'baum', early: 0, fruit: [2], col: '#62803e', bloom: '#f4d6dc', fcol: '#a8b040', wz: { N: 5, R: 7, F: null }, schatten: 0.3, disp: 'reh', verbiss: 0.7, bienen: 0.8, wirt: 1,
      info: 'Kleine, saure Äpfel, selten geworden. Rehe, Dachse und Füchse fressen die Früchte und tragen die Kerne weiter. Braucht Licht am Waldrand.' },
    eberesche: { name: 'Eberesche', kind: 'shrub', form: 'baum', fruit: [1, 2], col: '#6a8a44', bloom: '#f2ecd8', fcol: '#e2501c', wz: { N: null, R: 4, F: null }, schatten: 0.4, disp: 'vogel', verbiss: 0.8, bienen: 0.5,
      info: 'Leuchtend orange Beeren, ein Festmahl für Drosseln. Kommt als einer der ersten Bäume auf Lichtungen und saurem Boden. Auch Vogelbeere genannt.' },
    salweide: { name: 'Salweide', kind: 'shrub', form: 'baum', early: 1, fruit: [], col: '#7a9a5a', bloom: '#e8d050', wz: { N: 7, R: 7, F: 6 }, schatten: 0.15, disp: 'wind', verbiss: 0.6, bienen: 1,
      info: 'Ihre Kätzchen sind im März oft die erste Nahrung für Hummelköniginnen und Wildbienen. Die Samen fliegen mit Wolle weit. Ein Pionier auf offenen Flächen.' },
    weide: { name: 'Silberweide', kind: 'shrub', form: 'baum', early: 1, fruit: [], col: '#9ab08a', bloom: '#e0d080', wz: { N: 7, R: 8, F: 8 }, schatten: 0.2, disp: 'wasser', verbiss: 0.5, bienen: 0.7,
      info: 'Baum der Ufer. Zweige, die abbrechen, schlagen im nassen Boden wieder Wurzeln. Das Wasser trägt sie flussabwärts.' },
    pappel: { name: 'Zitterpappel', kind: 'shrub', form: 'baum', early: 1, fruit: [], col: '#88a860', bloom: '#9a8a6a', wz: { N: null, R: null, F: 5 }, schatten: 0.15, disp: 'wind', verbiss: 0.6, bienen: 0.2, wirt: 1,
      info: 'Die Blätter zittern beim leisesten Wind, man hört sie flüstern. Ein Pionier, der sich auch über Wurzelausläufer ausbreitet. Die Samen fliegen mit Wolle weit.' },
    birke: { name: 'Hängebirke', kind: 'shrub', form: 'baum', early: 1, fruit: [], col: '#8ab05a', bloom: '#c8b070', wz: { N: null, R: null, F: null }, schatten: 0.1, disp: 'wind', verbiss: 0.4, bienen: 0.1,
      info: 'Der Pionier schlechthin: Winzige Samen fliegen kilometerweit, und auf offenem Boden ist die Birke als Erste da. Im Schatten anderer Bäume verschwindet sie wieder.' },
    kiefer: { triebe: [0], name: 'Waldkiefer', kind: 'shrub', form: 'baum', nadel: 1, fruit: [], col: '#3e5e38', bloom: '#c8b050', wz: { N: null, R: null, F: null }, schatten: 0.15, disp: 'wind', verbiss: 0.4, bienen: 0, sauer: 0.6,
      info: 'Wächst auch auf armem, trockenem Sand, wo andere Bäume aufgeben. Braucht Licht. Ihre Nadeln versauern den Boden. Die jungen Triebe im Frühling sind essbar, und aus den Nadeln lässt sich Tee kochen.' },
    fichte: { triebe: [0], name: 'Fichte', kind: 'shrub', form: 'baum', nadel: 1, berg: 1, fruit: [], col: '#2a4a30', bloom: '#a04a40', wz: { N: null, R: null, F: 6 }, schatten: 0.7, disp: 'wind', verbiss: 0.15, bienen: 0, sauer: 0.8,
      info: 'Eigentlich ein Baum der Berge. Hier unten wurde sie gepflanzt, weil sie schnell Holz liefert. In trockenen, warmen Jahren leidet sie, dann kommt der Borkenkäfer. Rehe lassen sie meist stehen. Ihre Nadeln versauern den Boden. Im Mai sind die hellgrünen jungen Triebe essbar, sie schmecken nach Zitrone und Harz.' },
    tanne: { triebe: [0], name: 'Weißtanne', kind: 'shrub', form: 'baum', nadel: 1, berg: 1, fruit: [], col: '#2e5238', bloom: '#8a9a50', wz: { N: null, R: null, F: 6 }, schatten: 0.95, disp: 'wind', verbiss: 1, bienen: 0, sauer: 0.3,
      info: 'Erträgt Schatten wie die Buche und wurzelt tief. Rehe fressen ihre Knospen so gern, dass junge Tannen dort kaum hochkommen, wo es viele Rehe gibt. Junge Triebe im Frühling sind essbar. Nicht mit der giftigen Eibe verwechseln: Die Tanne hat zwei weiße Streifen unter den Nadeln, die Eibe nicht.' },
    eibe: { name: 'Eibe', kind: 'shrub', form: 'baum', nadel: 1, fruit: [2], gift: 1, col: '#22402c', bloom: '#b0a050', fcol: '#d82a3a', wz: { N: null, R: 7, F: 5 }, schatten: 1, disp: 'vogel', verbiss: 0.9, bienen: 0.2,
      info: 'Wächst sehr langsam, im tiefsten Schatten, und wird über tausend Jahre alt. Fast alles an ihr ist giftig, nur der rote Samenmantel nicht. Amseln und Drosseln fressen ihn und tragen die Samen weiter. Rehe verbeißen sie trotzdem.' },
    esskastanie: { name: 'Esskastanie', kind: 'shrub', form: 'baum', fruit: [2], col: '#567a36', bloom: '#e8d890', fcol: '#7a4a20', wz: { N: null, R: 4, F: 5 }, schatten: 0.5, disp: 'haeher', verbiss: 0.6, bienen: 0.7, herkunft: 'Von den Römern aus dem Süden gebracht, längst heimisch geworden.',
      info: 'Liebt warmen, sauren Boden. Die Maronen im stacheligen Becher fressen Eichelhäher, Mäuse und Menschen. Blüht spät im Juni und duftet stark.' },
    walnuss: { name: 'Walnuss', kind: 'shrub', form: 'baum', fruit: [2], col: '#5a7a3a', bloom: '#8a9a50', fcol: '#5a4a2a', wz: { N: 7, R: 7, F: 5 }, schatten: 0.3, disp: 'kraehe', verbiss: 0.3, bienen: 0, herkunft: 'Kam mit den Römern, seit langem an Höfen gepflanzt.',
      info: 'Krähen verstecken die Nüsse und vergessen manche. So wachsen junge Walnussbäume weit weg vom Hof, an Hecken und Waldrändern.' },
    robinie: { name: 'Robinie', kind: 'shrub', form: 'baum', thorn: 1, fruit: [], col: '#7a9a4a', bloom: '#f4f2e4', wz: { N: null, R: null, F: 4 }, schatten: 0.1, disp: 'aussen', verbiss: 0.3, bienen: 1, fixN: 1, herkunft: 'Aus Nordamerika, im Tal nicht heimisch.',
      info: 'Bindet mit Knöllchenbakterien Stickstoff und düngt so armen Sand, bis Brennnesseln kommen. Breitet sich über Wurzelausläufer aus. Ihre Blüten geben den „Akazienhonig“.' },
    douglasie: { triebe: [0], name: 'Douglasie', kind: 'shrub', form: 'baum', nadel: 1, fruit: [], col: '#2e4e36', bloom: '#a06a50', wz: { N: null, R: null, F: 5 }, schatten: 0.6, disp: 'aussen', verbiss: 0.4, bienen: 0, sauer: 0.6, herkunft: 'Aus Nordamerika, in Forsten gepflanzt.',
      info: 'Wird als Forstbaum gepflanzt, weil sie Trockenheit besser verträgt als die Fichte. Nur wenige heimische Insekten leben an ihr. Ab und zu fliegen Samen aus Forsten in der Nähe ins Tal. Ihre jungen Triebe sind essbar und duften nach Zitrone.' },
    // ---- Gartenbäume am Hof: breiten sich nicht von selbst aus ----
    apfelbaum: { name: 'Apfelbaum', kind: 'shrub', form: 'baum', garten: 1, fruit: [2], col: '#5e8240', bloom: '#f6dde2', fcol: '#c03a2a', wz: { N: 6, R: 7, F: 5 }, schatten: 0.3, disp: 'garten', verbiss: 0.7, bienen: 0.9, wirt: 1,
      info: 'Alte Hochstämme am Hof, eine Streuobstwiese im Kleinen. Totholz und Höhlen in alten Apfelbäumen beherbergen Käfer, Fledermäuse und Vögel. Oft wächst in ihren Kronen eine Mistel.' },
    rosskastanie: { name: 'Rosskastanie', kind: 'shrub', form: 'baum', garten: 1, fruit: [2], gift: 1, col: '#4e7234', bloom: '#f4ece0', fcol: '#6a3a1a', wz: { N: 7, R: null, F: 5 }, schatten: 0.5, disp: 'garten', verbiss: 0.3, bienen: 0.7, herkunft: 'Vom Balkan, als Schattenbaum gepflanzt.',
      info: 'Weiße Blütenkerzen im Mai, glänzende Kastanien im Herbst. Eine kleine Motte miniert ihre Blätter, sodass sie oft schon im Sommer braun werden. Die Kastanien sind für Menschen giftig, Rehe und Wildschweine fressen sie.' },
    ginkgo: { name: 'Ginkgo', kind: 'shrub', form: 'baum', garten: 1, fruit: [], col: '#9ab838', bloom: '#c8d060', wz: { N: null, R: null, F: null }, schatten: 0.4, disp: 'garten', verbiss: 0.1, bienen: 0, herkunft: 'Aus China, nur gepflanzt.',
      info: 'Ein lebendes Fossil: Seit den Zeiten der Dinosaurier hat er sich kaum verändert. Die fächerförmigen Blätter werden im Herbst goldgelb. Kaum ein Tier hier nutzt ihn.' },
    magnolie: { name: 'Magnolie', kind: 'shrub', form: 'strauch', garten: 1, early: 1, fruit: [], col: '#5a7a4a', bloom: '#f4d0e0', wz: { N: 6, R: 5, F: 5 }, schatten: 0.4, disp: 'garten', verbiss: 0.3, bienen: 0.2, herkunft: 'Aus Ostasien oder Nordamerika, nur gepflanzt.',
      info: 'Eine der ältesten Blütenpflanzen. Ihre Blüten werden von Käfern bestäubt, weil es noch keine Bienen gab, als sie entstanden.' },
    // ---- Sträucher, Ranken und Zwergsträucher ----
    brombeere: { name: 'Brombeere', kind: 'shrub', form: 'strauch', thorn: 1, fruit: [1, 2], col: '#3e6034', bloom: '#f2e4ee', fcol: '#1a1224', wz: { N: 6, R: null, F: null }, schatten: 0.5, disp: 'vogel', verbiss: 0.5, bienen: 0.9,
      info: 'Erobert Brachen und Waldränder mit bogigen Ranken, die wieder Wurzeln schlagen. Blüht lange, Beeren für Vögel, Füchse und dich. Im Dickicht nisten Vögel sicher.' },
    himbeere: { name: 'Himbeere', kind: 'shrub', form: 'strauch', thorn: 1, fruit: [1], col: '#5a7e44', bloom: '#f2f0e4', fcol: '#d02a44', wz: { N: 6, R: null, F: null }, schatten: 0.3, disp: 'vogel', verbiss: 0.5, bienen: 0.8,
      info: 'Wächst auf Lichtungen, wo ein Baum gefallen ist, und zieht sich zurück, wenn es wieder schattig wird.' },
    stachelbeere: { name: 'Stachelbeere', kind: 'shrub', form: 'strauch', thorn: 1, early: 1, fruit: [1], col: '#5a8040', bloom: '#c8c080', fcol: '#9ab848', wz: { N: 6, R: 7, F: null }, schatten: 0.6, disp: 'vogel', verbiss: 0.3, bienen: 0.6,
      info: 'Wild in Auwäldern und an Hecken, kleiner als im Garten. Blüht früh, die Beeren reifen im Sommer.' },
    johannisbeere: { name: 'Rote Johannisbeere', kind: 'shrub', form: 'strauch', early: 1, fruit: [1], col: '#5e8446', bloom: '#b8c070', fcol: '#d81a2a', wz: { N: 6, R: null, F: 7 }, schatten: 0.6, disp: 'vogel', verbiss: 0.4, bienen: 0.6,
      info: 'Die wilde Form wächst in feuchten Auwäldern. Rote Trauben im Sommer, Amseln holen sie gern.' },
    heidelbeere: { name: 'Heidelbeere', kind: 'shrub', form: 'zwerg', fruit: [1], col: '#3e6a3a', bloom: '#e8b0b8', fcol: '#2a2a5a', wz: { N: 3, R: 2, F: null }, schatten: 0.6, disp: 'vogel', verbiss: 0.5, bienen: 0.6, sauer: 0.3,
      info: 'Zwergstrauch auf saurem, armem Waldboden. Färbt Zunge und Finger blau. Lebt mit Pilzen, die ihr im armen Boden Nährstoffe beschaffen.' },
    efeu: { name: 'Efeu', kind: 'shrub', form: 'ranke', fruit: [3], gift: 1, col: '#24482a', bloom: '#c8d070', fcol: '#1a1a24', wz: { N: null, R: null, F: null }, schatten: 0.95, disp: 'vogel', verbiss: 0.4, bienen: 1, spaet: 1,
      info: 'Klettert an Bäumen hoch, ohne ihnen zu schaden. Blüht erst im Herbst, wenn sonst kaum etwas blüht, eine letzte Weide für Insekten. Die Beeren reifen im Spätwinter, wenn Vögel sonst wenig finden. Für Menschen sind sie giftig.' },
    waldrebe: { name: 'Waldrebe', kind: 'shrub', form: 'ranke', fruit: [], col: '#5a8040', bloom: '#f0ecd8', wz: { N: 7, R: 7, F: null }, schatten: 0.4, disp: 'wind', verbiss: 0.3, bienen: 0.6,
      info: 'Die wilde Liane unserer Wälder, an Hecken und Waldrändern auf Kalk. Im Winter hängen ihre federigen Samenstände wie Bärte in den Sträuchern.' },
    geissblatt: { name: 'Deutsches Geißblatt', kind: 'shrub', form: 'ranke', fruit: [2], gift: 1, col: '#4e7a3e', bloom: '#f2dca0', fcol: '#c81a1a', wz: { N: null, R: 3, F: null }, schatten: 0.6, disp: 'vogel', verbiss: 0.4, bienen: 0.5,
      info: 'Windet sich in Hecken hoch. Die Blüten duften am Abend am stärksten und locken Nachtfalter mit langem Rüssel. Die roten Beeren fressen Vögel, für Menschen sind sie giftig.' },
    wein: { name: 'Weinrebe', kind: 'shrub', form: 'ranke', garten: 1, fruit: [2], col: '#5a8040', bloom: '#c8c890', fcol: '#4a2a5a', wz: { N: 6, R: 7, F: 4 }, schatten: 0.3, disp: 'garten', verbiss: 0.5, bienen: 0.2,
      info: 'Rankt an der sonnigen Hauswand. Im Herbst holen sich Amseln und Wespen die Trauben, bevor du da bist.' },
    mistel: { name: 'Mistel', kind: 'shrub', form: 'mistel', fruit: [3], gift: 1, col: '#9ab048', bloom: '#d8d880', fcol: '#f4f2e4', wz: { N: null, R: null, F: null }, schatten: 1, disp: 'mistel', verbiss: 0, bienen: 0.3,
      info: 'Wächst als immergrüne Kugel in den Kronen von Apfelbäumen, Pappeln, Linden und Weißdorn und zapft ihnen Wasser ab. Drosseln fressen die klebrigen Beeren und streifen die Samen an Ästen ab. Für Menschen sind sie giftig.' },
    gras: { name: 'Gräser', kind: 'herb', flower: 0.05, col: '#6f9c45', rain: 0.5, fit: (t, m) => 0.15 + 0.75 * t.n,
      info: 'Glatthafer, Knaulgras und andere. Je mehr Stickstoff, desto mehr verdrängen sie die Blumen.' },
    rotklee: { ph: [5.5, 8], name: 'Rotklee', kind: 'herb', bs: [1], flower: 0.7, col: '#c9567a', rain: 0.1, fit: (t, m) => m ? clamp(0.75 - Math.abs(t.n - 0.5)) : 0.3,
      edible: [1], bluete: 1, info: 'Bindet Stickstoff aus der Luft. Hummeln lieben ihn, ihr Rüssel reicht tief genug. Die Blüten sind essbar und schmecken süßlich, am besten in kleinen Mengen.' },
    margerite: { edible: [0], ernteHinweis: 'Junge Blätter vor der Blüte, würzig, ein wenig wie Rucola.', ph: [5.5, 8], lean: 1, name: 'Wiesen-Margerite', kind: 'herb', bs: [1], flower: 1, col: '#f7f3e3', fit: (t, m) => (m ? 1 : 0.45) * clamp((0.6 - t.n) * 2.5),
      info: 'Zeigt mageren Boden an. Braucht Mahd, sonst wird sie überwachsen.' },
    moehre: { edible: [2], teile: { 2: { label: 'Wurzeln graben', text: 'Wurzeln junger Pflanzen ohne Blütenstand gegraben, dünn, hell und würzig nach Möhre', kost: 'gemuese', menge: 0.5, abtrag: 0.04, graben: 1 } }, ph: [6, 8.2], name: 'Wilde Möhre', kind: 'herb', bs: [1], flower: 0.8, col: '#ece7d4', rain: 0.05, fit: (t, m) => (m ? 0.4 : 1) * clamp(1 - Math.abs(t.n - 0.45) * 2.5) * (0.5 + 0.5 * t.sun),
      info: 'Weiße Dolden mit einer dunklen Blüte in der Mitte. Liebt Brachen und Säume, viele Insekten besuchen sie.' },
    natternkopf: { ph: [6.5, 8.2], lean: 1, name: 'Natternkopf', kind: 'herb', bs: [1], flower: 1, col: '#4f6fd0', fit: (t, m) => clamp((0.55 - t.n) * 3) * t.sun * (1.1 - t.water) * (m ? 0.5 : 1),
      info: 'Leuchtend blau auf trockenem, magerem Boden. Eine der besten Bienenpflanzen. Wächst am Hofrand.' },
    maedesuess: { edible: [1], bluete: 1, ernteHinweis: 'Sie duften nach Honig und Mandel. Als Tee oder Sirup, früher würzte man damit Met.', ph: [5.5, 8], name: 'Mädesüß', kind: 'herb', bs: [1], wet: 1, flower: 0.8, col: '#efe6c0', fit: (t, m) => t.water > 0.65 ? clamp(t.water) * (m ? 0.4 : 1) : 0,
      info: 'Cremeweiße, duftende Blüten in nassen Wiesen und an Ufern.' },
    brennnessel: { ph: [5.5, 8], name: 'Brennnessel', kind: 'herb', bs: [], edible: [0, 1, 2], ernteF: [1, 0.6, 0.5], flower: 0, col: '#3f6a34', rain: 0.1, fit: (t, m) => t.n > 0.55 ? clamp((t.n - 0.55) * 2.5) * (m ? 0.2 : 1) : 0,
      info: 'Zeigt viel Stickstoff an. Futter für Raupen von Tagpfauenauge und Admiral. Junge Triebe sind essbar, im Frühling am meisten. Wo sie gemäht oder geschnitten wird, treibt sie bis in den Herbst frisch nach.' },
    // Ackerbegleiter: kamen vor Jahrtausenden mit dem Getreide. Sie keimen, wenn der Boden offen liegt, und blühen zwischen den Halmen. t.seg sagt, wie offen eine Pflanzung in diesem Jahr ist und ob Korn darin steht.
    klatschmohn: { ph: [6, 8.2], seg: 1, halt: 0.97, name: 'Klatschmohn', kind: 'herb', bs: [1], flower: 1, col: '#d8342a', fit: (t) => t.garten ? (t.seg || 0) * (0.6 + 0.4 * (t.segW || 0)) : t.t === 'brache' ? (t.age <= 2 ? 1 : 0.1) : t.t === 'acker' ? 0.1 : 0,
      info: 'Ackerbegleiter, vor allem auf kalkreichem Boden. Seine Samen überdauern Jahrzehnte im Boden und keimen, sobald der Boden offen liegt. Hummeln und Wildbienen holen sich den dunklen Pollen.' },
    kornblume: { ph: [4.8, 7.2], seg: 1, halt: 0.75, name: 'Kornblume', kind: 'herb', bs: [1], flower: 1, col: '#3d6fe0', fit: (t) => clamp(1.2 - t.n) * (t.garten ? (t.seg || 0) * (0.5 + 0.5 * (t.segW || 0)) : t.t === 'brache' ? (t.age <= 2 ? 1 : 0.1) : 0),
      info: 'Ackerbegleiter, gern auf sandigem, eher saurem und magerem Boden. Keimt meist im Herbst und überwintert mit dem Wintergetreide. Ihre Samen halten nur wenige Jahre im Boden, ohne Korn verschwindet sie bald. An den Samen hängt ein kleines Anhängsel, für das Ameisen sie forttragen. Stieglitze picken die Samen aus den Köpfen.' },
    kornrade: { ph: [5.5, 8.2], seg: 1, halt: 0.3, saat: 1, name: 'Kornrade', kind: 'herb', bs: [1], flower: 0.9, col: '#b0408a', fit: (t) => clamp(1.3 - 0.8 * t.n) * (t.garten ? (t.seg || 0) * (0.3 + 0.7 * (t.segW || 0)) : t.t === 'brache' ? (t.age <= 1 ? 0.5 : 0) : 0),
      info: 'Einst in fast jedem Roggenfeld, mit purpurnen Blüten über dem Korn. Ihre Samen reifen mit dem Getreide, fallen kaum aus und halten im Boden kaum ein Jahr. Sie lebt davon, mit dem Korn geerntet und wieder ausgesät zu werden. Seit das Saatgut gereinigt wird, ist sie fast verschwunden. Die schwarzen, höckrigen Samen sind giftig: Ihre Saponine reizen Schleimhäute und Darm, schon wenige Gramm im Mehl machen krank.' },
    kamille: { edible: [1], bluete: 1, ernteHinweis: 'Zum Trocknen für Tee. Echte Kamille hat einen hohlen Blütenboden, daran erkennt man sie.', ph: [5.2, 7.8], seg: 1, halt: 0.93, name: 'Echte Kamille', kind: 'herb', bs: [1], flower: 0.8, col: '#f6f2d8', fit: (t) => clamp(0.4 + t.n) * (t.garten ? (t.seg || 0) : t.t === 'brache' ? (t.age <= 2 ? 0.7 : 0.05) : t.t === 'acker' ? 0.08 : 0),
      info: 'Ackerbegleiter auf Lehm, verträgt auch reicheren Boden. Duftet nach Apfel, wenn man darüber streicht. Die Blüten werden als Tee getrocknet. Kleine Käfer und Fliegen sitzen auf den gelben Böden.' },
    rittersporn: { ph: [6.8, 8.4], seg: 1, halt: 0.8, name: 'Acker-Rittersporn', kind: 'herb', bs: [1], flower: 0.9, col: '#5a3fb8', fit: (t) => clamp(1.3 - t.n) * (t.garten ? (t.seg || 0) * (0.4 + 0.6 * (t.segW || 0)) : t.t === 'brache' ? (t.age <= 2 ? 0.6 : 0.05) : 0),
      info: 'Ackerbegleiter der Kalkäcker, mit tiefblauen Blüten und einem langen Sporn, an den nur Hummeln mit langem Rüssel reichen. Keimt im Herbst und braucht Wintergetreide. Die ganze Pflanze ist giftig. Mit Dünger verschwindet er zuerst.' },
    rainfarn: { ph: [5, 8], name: 'Rainfarn', kind: 'herb', bs: [1, 2], flower: 0.6, col: '#e6c229', rain: 0.03, fit: (t) => t.t === 'brache' && t.age >= 2 ? 0.7 * (0.5 + 0.5 * t.sun) : 0,
      info: 'Gelbe Knöpfe an Wegrändern und älteren Brachen. Blüht bis in den Herbst, viele Käfer überwintern in den Stängeln.' },
    johanniskraut: { ph: [5.5, 8], lean: 1, name: 'Johanniskraut', kind: 'herb', bs: [1], flower: 0.8, col: '#f2cf2e', rain: 0.01, fit: (t, m) => (t.t === 'brache' ? 1 : m ? 0.3 : 0) * clamp((0.65 - t.n) * 2.5) * (0.4 + 0.6 * t.sun),
      info: 'Gelbe Blüten um Johanni im Juni. Liebt mageren, sonnigen Boden.' },
    sumpfdotterblume: { ph: [5.5, 7.8], name: 'Sumpfdotterblume', kind: 'herb', bs: [0], wet: 1, flower: 0.9, col: '#f5c518', fit: (t) => t.water > 0.85 ? 0.8 : 0,
      info: 'Leuchtend gelb im frühen Frühling an nassen Stellen. Eine der ersten Nahrungen für Hummelköniginnen.' },
    blutweiderich: { ph: [5, 8], name: 'Blutweiderich', kind: 'herb', bs: [1], wet: 1, flower: 0.9, col: '#b5307a', fit: (t, m) => t.water > 0.75 ? 0.7 * (m ? 0.5 : 1) : 0,
      info: 'Purpurne Ähren an Ufern und Gräben, lange im Sommer. Viele Wildbienen und Schwebfliegen besuchen ihn.' },
    buschwindroeschen: { ph: [5, 7.8], name: 'Buschwindröschen', kind: 'herb', bs: [0], forest: 1, flower: 0.5, col: '#f4f4ee', fit: (t) => t.t === 'wald' ? 0.6 : 0,
      info: 'Weißer Teppich im Wald, bevor sich das Laub schließt. Danach zieht es sich in den Boden zurück.' },
    baerlauch: { ph: [6, 8], name: 'Bärlauch', kind: 'herb', bs: [0], edible: [0], forest: 1, flower: 0.4, col: '#f0f2ea', fit: (t) => t.t === 'wald' ? 0.5 * clamp(0.3 + t.water * 1.2) : 0,
      info: 'Riecht nach Knoblauch, im Frühling essbar. Wächst in feuchten Wäldern.' },
    // Neue Arten mit Zeigerwerten (angelehnt an Ellenberg: Stickstoff N, Reaktion R, Feuchte F, je 1 bis 9). Ihr Wachstum folgt direkt daraus.
    hornklee: { z: { N: 3, R: 7, F: 4 }, zfit: 1, lean: 1, legume: 1, mown: 1, name: 'Hornklee', kind: 'herb', bs: [1], flower: 0.9, col: '#f0c020',
      info: 'Gelbe Schmetterlingsblüten auf mageren, kalkhaltigen Wiesen. Leguminose: Knöllchenbakterien an den Wurzeln binden Stickstoff. Futterpflanze vieler Bläulinge.' },
    weissklee: { edible: [1], bluete: 1, ernteHinweis: 'Süßlich, wie beim Rotklee am besten in kleinen Mengen.', z: { N: 6, R: 6, F: 5 }, zfit: 1, legume: 1, mown: 1, rain: 0.12, kurz: 0.5, name: 'Weißklee', kind: 'herb', bs: [1], flower: 0.6, col: '#f4f0e8',
      info: 'Kriechender Klee in kurzen, oft gemähten oder beweideten Rasen. Leguminose, bindet Stickstoff.' },
    vogelwicke: { z: { N: 4, R: 6, F: 6 }, zfit: 1, legume: 1, rain: 0.04, name: 'Vogelwicke', kind: 'herb', bs: [1], flower: 0.8, col: '#7a5ad0',
      info: 'Rankt mit violetten Trauben an Säumen und in Brachen. Leguminose, beliebt bei Hummeln.' },
    luzerne: { z: { N: 4, R: 8, F: 3 }, zfit: 1, legume: 1, rain: 0.02, name: 'Luzerne', kind: 'herb', bs: [1], flower: 0.7, col: '#8a70d8',
      info: 'Tiefwurzelnde Leguminose für trockene, kalkreiche Böden, einst als Futter angebaut. Wurzelt meterweit hinab.' },
    wiesensalbei: { edible: [0, 1], ernteF: [1, 0.7, 0, 0], ernteHinweis: 'Milder als Gartensalbei, Blätter und Blüten passen in Salat und Tee.', z: { N: 4, R: 8, F: 3 }, zfit: 1, lean: 1, mown: 1, name: 'Wiesen-Salbei', kind: 'herb', bs: [1], flower: 1, col: '#5560c8',
      info: 'Blauviolette Lippenblüten auf trockenen, kalkreichen Wiesen. Zeigt Kalk und Wärme an.' },
    wiesenknopf: { edible: [0, 1, 2, 3], ernteF: [1, 0.7, 0.7, 0.4], ernteHinweis: 'Sie schmecken nach Gurke. Als Pimpinelle gehört der Kleine Wiesenknopf in die Frankfurter Grüne Soße.', z: { N: 2, R: 8, F: 3 }, zfit: 1, lean: 1, mown: 1, name: 'Kleiner Wiesenknopf', kind: 'herb', bs: [1], flower: 0.4, col: '#9a3a4a',
      info: 'Kleine rote Köpfchen auf Kalkmagerrasen. Ein Zeiger für mageren, basischen Boden.' },
    sauerampfer: { edible: [0, 1, 2], ernteF: [1, 0.6, 0.6, 0], ernteHinweis: 'Sie schmecken frisch und sauer. Das Saure ist Oxalsäure, darum eher eine Handvoll als eine Schüssel.', z: { N: 2, R: 2, F: 3 }, zfit: 1, lean: 1, rain: 0.02, name: 'Kleiner Sauerampfer', kind: 'herb', bs: [1], flower: 0.3, col: '#b04030',
      info: 'Rötliche Rispen auf sandigem, saurem Boden. Ein Zeiger für Säure und Magerkeit.' },
    heidekraut: { z: { N: 1, R: 1, F: 4 }, zfit: 1, lean: 1, name: 'Heidekraut', kind: 'herb', bs: [2], flower: 0.8, col: '#c060a8',
      info: 'Zwergstrauch der Heiden auf armem, saurem Sand. Blüht spät im Jahr, wichtig für Bienen. Seine Streu versauert den Boden weiter.' },
    schafgarbe: { edible: [0, 1], ernteF: [1, 0.6, 0, 0], ernteHinweis: 'Würzig und etwas bitter, fein gehackt wie Petersilie.', z: { N: 5, R: 6, F: 4 }, zfit: 1, mown: 1, rain: 0.1, name: 'Schafgarbe', kind: 'herb', bs: [1, 2], flower: 0.7, col: '#f0ece0',
      info: 'Weiße Schirme bis in den Herbst, an Wegrändern und in Wiesen. Duftet würzig. Viele Käfer und Schwebfliegen sitzen auf ihren Blüten.' },
    schoellkraut: { z: { N: 8, R: 7, F: 5 }, zfit: 1, rain: 0.03, name: 'Schöllkraut', kind: 'herb', bs: [0, 1], flower: 0.5, col: '#f2c418',
      info: 'Gelbe Blüten und oranger Milchsaft, an Mauern, Hecken und am Hof, wo der Boden reich ist. Ameisen tragen seine Samen fort, weil daran ein kleines Fettpaket hängt.' },
    walderdbeere: { z: { N: 6, R: 6, F: 5 }, zfit: 1, rain: 0.02, name: 'Walderdbeere', kind: 'herb', bs: [0], edible: [1], flower: 0.4, col: '#f4f2ea',
      info: 'Winzige, süße Erdbeeren an Waldrändern und auf Lichtungen. Vögel, Mäuse und Ameisen tragen die Samen weiter.' },
    schachtelhalm: { z: { N: 3, R: 6, F: 7 }, zfit: 1, rain: 0.02, name: 'Acker-Schachtelhalm', kind: 'herb', bs: [], flower: 0, col: '#5a8a4a',
      info: 'Uralte Pflanze ohne Blüten, reich an Kieselsäure, also Silizium. Zeigt nasse, verdichtete Böden an.' },
    loewenzahn: { z: { N: 8, R: null, F: 5 }, zfit: 1, mown: 1, rain: 0.12, name: 'Löwenzahn', kind: 'herb', bs: [0], flower: 0.9, edible: [0, 1, 2, 3], ernteF: [1, 0.6, 0.6, 0.3], col: '#f2c014',
      info: 'Im April färbt er gedüngte Wiesen gelb, eine der wichtigsten frühen Bienenweiden. Die Pusteblume trägt die Samen mit dem Wind weit. Junge Blätter sind essbar, leicht bitter. Die Rosette bleibt den Winter über grün, dann gibt es wenige, kräftige Blätter.' },
    breitwegerich: { z: { N: 6, R: null, F: 5 }, zfit: 1, kurz: 1, rain: 0.08, name: 'Breitwegerich', kind: 'herb', bs: [1], flower: 0.1, edible: [0, 1, 2], ernteF: [1, 0.6, 0.5], col: '#6a7a3a',
      info: 'Wächst dort, wo getreten wird: auf Wegen, am Hof, auf Weiden. Die Blätter liegen flach, die Adern sind zäh. Frische Blätter wurden auf Wunden und Stiche gelegt.' },
    spitzwegerich: { z: { N: 5, R: 6, F: 5 }, zfit: 1, mown: 1, kurz: 0.5, rain: 0.1, name: 'Spitzwegerich', kind: 'herb', bs: [0, 1], flower: 0.2, edible: [0, 1, 2, 3], ernteF: [1, 0.7, 0.6, 0.3], col: '#5f7a44',
      info: 'In fast jeder Wiese und am Wegrand: schmale, längs gerippte Blätter und braune Ähren, um die weiße Staubbeutel hängen. Der Wind bestäubt ihn. Die Rosette bleibt den Winter über grün. Junge Blätter schmecken leicht nach Pilzen. Die Raupen des Wegerich-Scheckenfalters fressen an ihm.' },
    // Giftig ist eine Frage der Perspektive: für Weidetiere und Menschen bitter oder schädlich, für andere Futter oder Schutz
    hahnenfuss: { z: { N: 5, R: null, F: 6 }, zfit: 1, mown: 1, rain: 0.05, name: 'Scharfer Hahnenfuß', kind: 'herb', bs: [0, 1], flower: 0.6, gift: 'frisch', col: '#f4d010',
      info: 'Glänzend gelbe Blüten auf feuchten, gedüngten Wiesen und Weiden. Frisch enthält er einen scharfen Stoff, der im Maul brennt, deshalb lassen Kühe und Pferde ihn stehen und er nimmt auf Weiden zu. Beim Trocknen zerfällt der Stoff: Im Heu ist er harmlos.' },
    jakobskreuzkraut: { z: { N: 5, R: 7, F: 4 }, zfit: 1, rain: 0.06, halt: 0.95, luecke: 1, name: 'Jakobs-Kreuzkraut', kind: 'herb', bs: [1, 2], flower: 0.8, gift: 'leber', col: '#f0c020',
      info: 'Gelbe Schirme von Juli bis in den Herbst, auf Weiden, Brachen und an Wegrändern. Viele Insekten besuchen die Blüten. Die Pflanze enthält Stoffe, die die Leber langsam schädigen. Frisch schmeckt sie bitter, und Weidetiere lassen sie stehen, deshalb breitet sie sich auf Weiden aus. Im Heu oder im dürren Winterfutter können die Tiere sie nicht mehr aussortieren, dann trifft es vor allem Pferde und Rinder, Schafe und Ziegen vertragen mehr. Die Raupen des Blutbärs fressen sie und lagern das Gift ein. Die Samen fliegen weit und halten viele Jahre im Boden.' },
    herbstzeitlose: { z: { N: 5, R: 7, F: 6 }, zfit: 1, mown: 1, rain: 0.004, langsam: 1, halt: 0.95, name: 'Herbstzeitlose', kind: 'herb', bs: [2], flower: 0.4, gift: 'colchicin', col: '#c8a0d8',
      info: 'Im Herbst stehen blasslila Kelche ohne Blätter im Gras. Blätter und Samenkapseln kommen erst im Frühling. Alles an ihr ist giftig, auch getrocknet im Heu. Weidetiere meiden sie. Ein Schnitt im Mai nimmt ihr die Blätter, bevor sie Kraft in die Knolle gebracht hat. Spät gemähte, feuchte Wiesen lassen sie zunehmen. Im Frühling sehen ihre Blätter dem Bärlauch ähnlich.' },
    milchstern: { z: { N: 6, R: 7, F: 4 }, zfit: 1, mown: 1, kurz: 0.3, rain: 0.01, langsam: 1, name: 'Dolden-Milchstern', kind: 'herb', bs: [0], flower: 0.5, gift: 'herz', col: '#f8f8f0',
      info: 'Weiße Sterne im April und Mai, in Wiesen, Rasen und alten Gärten. Die Blüten öffnen sich erst am späten Vormittag. Kam vor Jahrhunderten mit Menschen und gehört längst dazu. Bildet viele Tochterzwiebeln und hält sich jahrzehntelang dort, wo einmal ein Garten war. Giftig für Menschen und Weidetiere. Wildbienen holen seinen Pollen. Im Juni ist er schon wieder eingezogen, spätere Schnitte stören ihn kaum.' },
    fingerhut: { ph: [3.5, 6.3], name: 'Roter Fingerhut', kind: 'herb', lichtung: 1, rain: 0.03, halt: 0.95, bs: [1], flower: 0.9, gift: 'herz', col: '#c0508a',
      fit: (t, m) => (t.t === 'brache' ? 1 : t.t === 'wald' ? 1 : t.t === 'hecke' ? 0.6 : t.t === 'wiese' && !m ? 0.2 : 0.05) * clamp(0.3 + 0.7 * clamp(t.n / 1.1)) * clamp((6.8 - (t.ph || 6.5)) / 1.2),   // auf Kalk fehlt er
      info: 'Purpurne Glockentürme im Sommer, auf Lichtungen und an Waldrändern über saurem Boden. Wo Bäume fallen oder geerntet werden, keimt er aus Samen, die jahrelang im Boden gewartet haben. Hummeln kriechen ganz in die Blüten hinein. Alles an ihm ist giftig, sein Wirkstoff stärkt in genauer Dosis kranke Herzen. Weidetiere und Rehe lassen ihn stehen. Im Jahr nach der Blüte stirbt er, seine Samen bleiben.' },
    gaensebluemchen: { z: { N: 6, R: null, F: 5 }, zfit: 1, kurz: 1, rain: 0.12, name: 'Gänseblümchen', kind: 'herb', bs: [0, 1], flower: 0.5, edible: [0, 1, 2, 3], ernteF: [1, 1, 0.7, 0.4], col: '#f6f2f0',
      info: 'Braucht kurzen Rasen: oft gemäht oder beweidet. In hohem Gras verschwindet es im Schatten. Blüht fast das ganze Jahr.' },
    wiesenschaumkraut: { edible: [0], bluete: 1, ernteHinweis: 'Blätter und Blüten schmecken scharf wie Kresse. An den Schoten leben die Raupen des Aurorafalters.', z: { N: 5, R: null, F: 7 }, zfit: 1, mown: 1, rain: 0.01, name: 'Wiesenschaumkraut', kind: 'herb', bs: [0], flower: 0.6, col: '#e6d6ee',
      info: 'Blasslila im April und Mai auf feuchten Wiesen. Die Raupen des Aurorafalters fressen an den Schoten. Wer erst nach der Samenreife mäht, lässt beiden Zeit.' },
    kuckuckslichtnelke: { z: { N: 4, R: null, F: 7 }, zfit: 1, mown: 1, lean: 1, name: 'Kuckucks-Lichtnelke', kind: 'herb', bs: [0, 1], flower: 0.7, col: '#e07aa0',
      info: 'Zerschlissene rosa Blüten auf feuchten, ungedüngten Wiesen, wenn der Kuckuck ruft. Verschwindet mit Dünger und mit zu frühem Schnitt.' },
    wiesenknopf_gross: { edible: [0], ernteHinweis: 'Mild, mit einem Hauch Gurke wie beim Kleinen Wiesenknopf.', z: { N: 5, R: null, F: 7 }, zfit: 1, mown: 1, name: 'Großer Wiesenknopf', kind: 'herb', bs: [1], flower: 0.6, col: '#7a1f2b',
      info: 'Weinrote Köpfchen im Hochsommer auf wechselfeuchten Wiesen. In den Köpfchen legt der Wiesenknopf-Ameisenbläuling seine Eier. Die Wiese darf zwischen Mitte Juni und September nicht gemäht werden.' },
    teufelsabbiss: { z: { N: 2, R: null, F: 7 }, zfit: 1, mown: 1, lean: 1, name: 'Teufelsabbiss', kind: 'herb', bs: [1, 2], flower: 0.7, col: '#6a5acd',
      info: 'Blauviolette Köpfchen im Spätsommer auf mageren, feuchten Wiesen. Die kurze Wurzel sieht aus wie abgebissen, daher der Name. Futterpflanze des Goldenen Scheckenfalters. Verträgt nur einen späten Schnitt.' },
    arnika: { z: { N: 2, R: 3, F: 5 }, zfit: 1, mown: 1, lean: 1, rain: 0.006, name: 'Arnika', kind: 'herb', bs: [1], flower: 0.8, col: '#f2a81a',   // v0.85
      info: 'Leuchtend gelborange Köpfe im Juni und Juli, auf mageren, sauren Wiesen und Weiden. Verträgt keinen Dünger und keinen Kalk und verschwindet schon bei wenig Düngung. Braucht einen Schnitt im Jahr oder leichte Beweidung, sonst wachsen höhere Gräser über sie. In Deutschland gefährdet und besonders geschützt.' },
    kohldistel: { z: { N: 6, R: 7, F: 7 }, zfit: 1, mown: 1, name: 'Kohldistel', kind: 'herb', bs: [1], flower: 0.8, edible: [0], col: '#e6e2a8',
      info: 'Blassgelbe Distel ohne harte Stacheln auf nassen, nährstoffreichen Wiesen. Hummeln lieben sie. Früher kochte man die jungen Blätter wie Kohl.' },
    wiesenknoeterich: { z: { N: 5, R: 5, F: 7 }, zfit: 1, mown: 1, name: 'Schlangen-Knöterich', kind: 'herb', bs: [0, 1], flower: 0.7, edible: [0], col: '#e8a0b8',
      info: 'Rosa Ähren im Mai und Juni auf feuchten Wiesen. Der Wurzelstock ist schlangenförmig gewunden. Junge Blätter sind essbar. Futterpflanze seltener Perlmutterfalter.' },
    // Ufer und Wasser (K4): Röhricht und Uferstauden stehen im nassen Rand, Wasserpflanzen nur in den Wasserzellen
    schilf: { edible: [0, 2, 3], teile: { 0: { label: 'Junge Sprosse ernten', text: 'junge Sprosse geerntet, bevor sie hart werden. Gekocht schmecken sie wie Spargel', kost: 'gemuese', menge: 0.6 }, 2: { label: 'Wurzelstock graben', text: 'Wurzelstock ausgegraben, süßlich und voller Stärke', kost: 'knolle', menge: 0.7, abtrag: 0.04, graben: 1 }, 3: { label: 'Wurzelstock graben', text: 'Wurzelstock aus dem Schlamm gegraben, süßlich und voller Stärke', kost: 'knolle', menge: 0.7, abtrag: 0.04, graben: 1 } }, ph: [5, 8.5], name: 'Schilf', kind: 'herb', bs: [2], wet: 1, ufer: 1, flower: 0.1, col: '#8a8a5a', rain: 0.03, fit: (t, m) => t.water > 0.8 ? clamp((t.water - 0.8) * 6) * (0.5 + 0.5 * clamp(t.n)) * (m ? 0.35 : 1) : 0,
      info: 'Das höchste Gras im Tal, bis vier Meter. Es wandert mit Ausläufern durch den Schlamm. Im Röhricht sinkt Nährstoff aus dem Wasser in den Grund, und der Teich verlandet langsam. Libellenlarven klettern an den Halmen aus dem Wasser.' },
    rohrkolben: { edible: [0, 1, 2, 3], teile: { 0: { label: 'Junge Sprosse ernten', text: 'junge Sprosse geerntet und geschält, innen weiß und zart, roh wie Gurke', kost: 'gemuese', menge: 1 }, 1: { label: 'Junge Kolben ernten', text: 'grüne Blütenkolben geerntet, bevor sie braun werden. Gekocht isst man sie wie kleine Maiskolben', kost: 'gemuese', menge: 0.8 }, 2: { label: 'Wurzelstock graben', text: 'Wurzelstock ausgegraben, voller Stärke. Getrocknet und gemahlen gibt er Mehl', kost: 'knolle', menge: 1, abtrag: 0.06, graben: 1 }, 3: { label: 'Wurzelstock graben', text: 'Wurzelstock aus dem kalten Schlamm gegraben, jetzt am meisten Stärke', kost: 'knolle', menge: 1.1, abtrag: 0.06, graben: 1 } }, ph: [5, 8.5], name: 'Rohrkolben', kind: 'herb', bs: [1], wet: 1, ufer: 1, flower: 0.05, col: '#6b4a2a', rain: 0.05, fit: (t, m) => t.water > 0.9 ? clamp((t.water - 0.88) * 10) * clamp(0.3 + t.n) * (t.pond ? 1.3 : 0.6) * (m ? 0.3 : 1) : 0,
      info: 'Braune Kolben im Sommer. Im Winter zerfallen sie zu Samenwolle, die der Wind weit trägt. Steht gern im flachen, nährstoffreichen Wasser.' },
    schwertlilie: { ph: [5, 8], name: 'Sumpf-Schwertlilie', kind: 'herb', bs: [0, 1], wet: 1, ufer: 1, flower: 0.8, col: '#f2cf1f', rain: 0.02, fit: (t, m) => t.water > 0.8 ? 0.55 * (m ? 0.5 : 1) : 0,
      info: 'Gelbe Blüten im Mai und Juni am Ufer. Hummeln kriechen tief hinein. Die Samen schwimmen und treiben zum nächsten Ufer.' },
    wasserminze: { ph: [5, 8.5], name: 'Wasserminze', kind: 'herb', bs: [1, 2], wet: 1, ufer: 1, flower: 0.8, edible: [0, 1, 2], ernteF: [0.6, 1, 0.8], col: '#b493c6', rain: 0.02, fit: (t, m) => t.water > 0.75 ? 0.6 * clamp(t.water) * (m ? 0.7 : 1) : 0,
      info: 'Lila Blütenköpfe im Spätsommer, voller Schwebfliegen und Falter. Duftet, wenn man auf sie tritt. Die Blätter geben einen frischen Tee.' },
    froschloeffel: { ph: [5.5, 8.5], name: 'Froschlöffel', kind: 'herb', bs: [1], wet: 1, ufer: 1, flower: 0.5, col: '#f1e4ee', rain: 0.03, fit: (t) => t.water > 0.9 ? 0.5 * (t.pond ? 1 : 0.5) * (t.age < 8 ? 1.5 : 1) : 0,
      info: 'Kleine weißrosa Blüten über löffelförmigen Blättern. Einer der Ersten am frischen Schlamm eines neuen Teichs.' },
    bachbunge: { ph: [5.5, 8.5], name: 'Bachbunge', kind: 'herb', bs: [0, 1], wet: 1, ufer: 1, flower: 0.6, edible: [0, 1, 2], ernteF: [1, 0.7, 0.5], col: '#3d6fd0', rain: 0.02, fit: (t, m) => t.water > 0.8 && t.amBach ? 0.6 * (m ? 0.7 : 1) : 0,
      info: 'Ein Ehrenpreis mit himmelblauen Blüten und fleischigen Blättern, an Quellen und Gräben am Bach. Die Blätter sind essbar und leicht bitter.' },
    brunnenkresse: { ph: [6, 8.5], name: 'Brunnenkresse', kind: 'herb', bs: [1], wet: 1, ufer: 1, flower: 0.4, edible: [0, 1, 2, 3], ernteF: [1, 0.8, 0.7, 0.4], col: '#f4f4ee', rain: 0.02, fit: (t, m) => t.water > 0.85 && t.amBach ? 0.6 * clamp(1.2 - (t.bachN || 0)) * (m ? 0.7 : 1) : 0,
      info: 'Wächst im kühlen, klaren Wasser von Quellen und Gräben am Bach. Trägt der Bach viel Nährstoff, wird sie seltener. Scharf und essbar, auch im Winter.' },
    seerose: { ph: [5, 8.5], name: 'Weiße Seerose', kind: 'herb', bs: [1], wasser: 1, langsam: 1, flower: 0.6, col: '#f7f7f2', rain: 0.005, fit: (t) => { const z = teichZ(t); return z ? z.ja * clamp((z.tiefe - 0.45) / 0.35) * (0.3 + 0.7 * z.klar) * 0.9 : 0; },
      info: 'Wurzelt einen bis zwei Meter tief im Schlamm, die Blätter schwimmen. Sie beschatten das Wasser, darunter wachsen weniger Algen. Kommt nur langsam von selbst in einen Teich.' },
    wasserlinse: { ph: [5, 9], name: 'Wasserlinse', kind: 'herb', bs: [], wasser: 1, flower: 0, col: '#7fb83a', rain: 0.3, fit: (t) => { const z = teichZ(t); return z ? z.ja * clamp(z.nutr * 1.5 - 0.15) : 0; },
      info: 'Winzige schwimmende Blättchen, oft als grüne Decke. Sie zeigt viel Nährstoff im Wasser und nimmt ihn auf. Unter einer dichten Decke wird es dunkel und der Sauerstoff knapp. Enten tragen sie von Teich zu Teich.' },
    laichkraut: { ph: [5.5, 8.5], name: 'Schwimmendes Laichkraut', kind: 'herb', bs: [1], wasser: 1, flower: 0.1, col: '#5f7a3a', rain: 0.12, fit: (t) => { const z = teichZ(t); return z ? z.ja * z.klar * clamp(z.tiefe / 0.5) * 0.8 : 0; },
      info: 'Wächst im klaren Wasser vom Grund bis an die Oberfläche. Zwischen den Blättern verstecken sich Wasserflöhe und Kaulquappen, Fische laichen daran.' },
    hornblatt: { ph: [6, 9], name: 'Raues Hornblatt', kind: 'herb', bs: [], wasser: 1, flower: 0, col: '#3f5f2f', rain: 0.18, fit: (t) => { const z = teichZ(t); return z ? z.ja * (0.3 + 0.5 * z.klar) * clamp(0.3 + z.nutr) * 0.7 : 0; },
      info: 'Schwebt ohne Wurzeln im Wasser und nimmt Nährstoff mit den Blättern auf. Hält auch trüberes Wasser aus und macht den Algen den Platz streitig. Stückchen reisen an Entenfüßen mit.' },
  };
  // Zeigerwerte der übrigen Pflanzen
  const ZV = { gras: [7, 7, 5], rotklee: [5, 6, 5], margerite: [3, 6, 4], moehre: [4, 7, 4], natternkopf: [4, 8, 4], maedesuess: [5, 6, 8], brennnessel: [9, 7, 6],
    klatschmohn: [6, 7, 5], kornblume: [5, 5, 5], kamille: [5, 5, 5], rittersporn: [4, 8, 4], kornrade: [5, 6, 5], rainfarn: [5, 8, 5], johanniskraut: [4, 6, 4], sumpfdotterblume: [6, 6, 9], blutweiderich: [5, 6, 8],
    buschwindroeschen: [5, 5, 5], baerlauch: [8, 7, 6], schlehe: [5, 7, 4], weissdorn: [4, 8, 5], hasel: [5, 6, 5], hundsrose: [4, 7, 4], holunder: [9, 6, 5], erle: [5, 6, 9], ginster: [3, 3, 4] };

  Object.assign(ZV, { schilf: [7, 7, 9], rohrkolben: [8, 7, 9], schwertlilie: [7, 7, 9], wasserminze: [5, 7, 9], froschloeffel: [8, 7, 9], bachbunge: [6, 7, 9], brunnenkresse: [7, 7, 9], seerose: [6, 7, 9], wasserlinse: [8, 7, 9], laichkraut: [5, 7, 9], hornblatt: [8, 8, 9] });
  for (const k in ZV) if (PLANTS[k]) PLANTS[k].z = { N: ZV[k][0], R: ZV[k][1], F: ZV[k][2] };
  // Lage einer Fläche auf der Zeigerskala 1 bis 9
  // Wie fett eine Fläche ist, aus dem Stickstoff, der im Jahr angeboten wird: gleich, ob er aus Gülle, Mineraldünger, Kompost oder Kot kommt
  const fettOf = t => clamp(((t.nIdx != null ? t.nIdx : t.n) - 0.43) / 0.11);
  const zOf = t => ({ N: 1 + 8 * clamp((t.n - 0.1) / 0.85), R: 1 + 8 * clamp(((t.ph || 6.5) - 3.8) / 4), F: 1 + 8 * clamp(t.water) });
  function zFit(p, t) { const s = zOf(t), q = (a, b, w) => b == null ? 0 : ((a - b) / w) ** 2, d = q(s.N, p.z.N, 2.4) + q(s.R, p.z.R, 2) + q(s.F, p.z.F, 1.8); return Math.exp(-d / 2); }  // null: indifferent
  for (const k in PLANTS) { const p = PLANTS[k]; if (p.zfit) { p.ph = [3, 9]; p.fit = (t, m) => zFit(p, t) * (p.mown ? (m ? 1 : 0.6) : (m ? 0.6 : 1)) * (t.t === 'wald' ? 0.3 : 1); } }
  const HERBS = Object.keys(PLANTS).filter(k => PLANTS[k].kind === 'herb');
  // Wie oft im Jahr eine Art gemäht werden kann, ohne zu verschwinden, und wie gut sie Tritt und Fraß verträgt (Weidetiere meiden Brennnessel und Rainfarn)
  const MAHD = { gras: 4, weissklee: 4, loewenzahn: 4, gaensebluemchen: 4, breitwegerich: 4, spitzwegerich: 3, hahnenfuss: 2, milchstern: 4, herbstzeitlose: 2, jakobskreuzkraut: 1, fingerhut: 0, schafgarbe: 3, luzerne: 3, rotklee: 2, margerite: 2, hornklee: 2, wiesensalbei: 2, wiesenknopf: 2, sauerampfer: 2, vogelwicke: 2,
    sumpfdotterblume: 2, schachtelhalm: 2, wiesenschaumkraut: 2, kuckuckslichtnelke: 2, wiesenknopf_gross: 2, kohldistel: 2, wiesenknoeterich: 2, teufelsabbiss: 1, arnika: 1, maedesuess: 0, brennnessel: 0, rainfarn: 0 };
  const TRITT = { arnika: 0.6, breitwegerich: 1, spitzwegerich: 0.7, hahnenfuss: 0.85, jakobskreuzkraut: 0.9, herbstzeitlose: 0.9, fingerhut: 0.9, milchstern: 0.75, weissklee: 0.9, gaensebluemchen: 0.9, gras: 0.8, loewenzahn: 0.7, schafgarbe: 0.6, brennnessel: 0.9, rainfarn: 0.7 };
  Object.assign(MAHD, { schilf: 1, rohrkolben: 1, schwertlilie: 1, wasserminze: 2, froschloeffel: 1, bachbunge: 2, brunnenkresse: 2, seerose: 9, wasserlinse: 9, laichkraut: 9, hornblatt: 9 });   // im Wasser mäht niemand
  Object.assign(TRITT, { seerose: 1, wasserlinse: 1, laichkraut: 1, hornblatt: 1, froschloeffel: 0.5, bachbunge: 0.5 });
  for (const k of HERBS) { PLANTS[k].mahd = MAHD[k] != null ? MAHD[k] : 1; PLANTS[k].tritt = TRITT[k] != null ? TRITT[k] : 0.3; }
  // Wie oft und wann eine Wiese gemäht wird. Gedüngte Wiesen werden ohne Plan früh und oft gemäht (Silage), magere zweimal ab Juni.
  // März: nur die alten Halme vom Vorjahr, im Sommer bleibt die Wiese stehen. September: ein einziger später Schnitt, wie auf alten Streuwiesen.
  const zeitOf = t => t.mahd || (t.dung ? 'mai' : 'juni'), cutsOf = t => ['maerz', 'september'].includes(zeitOf(t)) ? 1 : t.schnitt || (t.dung ? 3 : 2);
  const MAHDZEIT = { maerz: 'nur im März die alten Halme', mai: 'im Mai', juni: 'ab Mitte Juni', juli: 'erst im Juli', september: 'nur im September' };
  // Bei zwei Schnitten lässt sich der zweite wählen. Ohne Wahl folgt er nach Mai im Juli, sonst im September.
  const ZWEIT = { mai: ['juni', 'juli', 'august', 'september', 'oktober'], juni: ['juli', 'august', 'september', 'oktober'], juli: ['august', 'september', 'oktober'] };
  const zweitOf = t => { const z = zeitOf(t); if (cutsOf(t) !== 2 || !ZWEIT[z]) return null; return ZWEIT[z].includes(t.mahd2) ? t.mahd2 : z === 'mai' ? 'juli' : 'september'; };
  const Z2F = { mai: { juni: 0.8, juli: 1, august: 1.15, september: 1.3, oktober: 1.35 }, juni: { juli: 0.7, august: 0.85, september: 1, oktober: 1.05 }, juli: { august: 0.85, september: 1, oktober: 1.05 } };   // Samen und Blüten nach dem zweiten Schnitt, bezogen auf die Grundeinstellung
  const z2f = t => { const m2 = zweitOf(t); return m2 ? Z2F[zeitOf(t)][m2] : 1; };
  const ZWEITTEXT = { juni: 'im Juni', juli: 'im Juli', august: 'im August', september: 'im September', oktober: 'im Oktober' };
  // Mahdkalender: die Monate, in denen gemäht wird. Daraus folgen erster Schnitt, Zahl der Schnitte und zweiter Schnitt.
  const MONATE = ['maerz', 'mai', 'juni', 'juli', 'august', 'september', 'oktober'];
  const MONATNAME = { maerz: 'März', mai: 'Mai', juni: 'Juni', juli: 'Juli', august: 'August', september: 'September', oktober: 'Oktober' };
  const ERSTER = ['maerz', 'mai', 'juni', 'juli', 'september'];   // Monate, mit denen ein Mähjahr beginnen kann
  const monateOf = t => { if (Array.isArray(t.monate) && t.monate.length) return t.monate.slice();
    const z = zeitOf(t), c = cutsOf(t); if (c === 1) return [z]; if (c === 2) return [z, zweitOf(t) || (z === 'mai' ? 'juli' : 'september')];
    return z === 'mai' ? ['mai', 'juni', 'august', 'oktober'] : ['juni', 'juli', 'september']; };
  const heuFrac = t => zeitOf(t) === 'maerz' ? 0.15 : zeitOf(t) === 'september' ? 0.45 : HEU[cutsOf(t)] * (zweitOf(t) === 'september' && zeitOf(t) === 'mai' ? 0.94 : zweitOf(t) === 'august' && zeitOf(t) === 'juni' ? 1.03 : zweitOf(t) === 'august' ? 0.97 : 1);   // alte Halme sind ausgelaugt, spätes Heu ist Einstreu
  const SHRUBS = Object.keys(PLANTS).filter(k => PLANTS[k].kind === 'shrub');

  // ---------- Gehölze: Standort, Licht und wer die Samen trägt ----------
  for (const k of SHRUBS) { const p = PLANTS[k]; p.thorn = p.thorn || 0; p.early = p.early || 0; p.fruit = p.fruit || []; p.schatten = p.schatten != null ? p.schatten : 0.5; p.verbiss = p.verbiss != null ? p.verbiss : 0.4; p.bienen = p.bienen || 0; p.sauer = p.sauer || 0; p.wz = p.wz || {}; p.form = p.form || 'strauch'; }
  // Für Gehölze zählt die Fruchtbarkeit des Bodens (Humus) mehr als der freie Stickstoff des Augenblicks
  const zOfW = t => ({ N: 1 + 8 * clamp(0.4 * ((t.n || 0) - 0.1) / 0.85 + 0.6 * ((t.st ? t.st.hum.N : 4) - 1) / 7), R: 1 + 8 * clamp(((t.ph || 6.5) - 3.8) / 4), F: 2.5 + 6 * clamp(t.w0 != null ? t.w0 : t.water) + (t.t === 'wald' ? 0.5 : 0) }); // Gehölze wurzeln tiefer und halten das Wasser unter sich
  // nass: wie gut ein Gehölz nasse Füße verträgt (Erle und Weide ganz, Esche, Eiche, Ulme, Pappel halb)
  const NASSFEST = { erle: 1, weide: 1, esche: 0.6, eiche: 0.6, ulme: 0.6, pappel: 0.6, salweide: 0.6, johannisbeere: 0.8, stachelbeere: 0.4, holunder: 0.4, brombeere: 0.3, birke: 0.4 };
  function woodFit(k, t, wetNb) {
    const p = PLANTS[k], z = zOfW(t), SIG = { N: 2.4, R: 2, F: 1.8 }; let d = 0;
    if (wetNb) z.F += 1;                                                // neben Bach und Teich steht das Grundwasser höher
    for (const ax of ['N', 'R', 'F']) if (p.wz[ax] != null) d += ((z[ax] - p.wz[ax]) / SIG[ax]) ** 2;
    const nass = Math.max(0, z.F - 6.5) * 0.5 * (1 - (NASSFEST[k] || 0));  // Staunässe: wer sie nicht verträgt, erstickt an den Wurzeln
    return Math.exp(-d / 2) * (p.berg ? 0.55 : 1) * Math.max(0.1, 1 - nass);  // Bergbäume sind hier unten im Nachteil
  }
  // Was ohne Zutun auf einer Waldfläche stünde, je nach Gestein
  function startForest(i) {
    const g = geoOf(i);
    if (g === 'kalk') return { buche: 0.35, esche: 0.1, bergahorn: 0.1, kirsche: 0.05, eibe: 0.02, hasel: 0.14, weissdorn: 0.1, holunder: 0.08, waldrebe: 0.03, efeu: 0.03 };
    if (g === 'aue') return { erle: 0.3, esche: 0.2, weide: 0.08, ulme: 0.05, bergahorn: 0.05, holunder: 0.14, hasel: 0.08, johannisbeere: 0.05, stachelbeere: 0.03, efeu: 0.02 };
    return { eiche: 0.25, kiefer: 0.15, birke: 0.1, buche: 0.1, eberesche: 0.05, hasel: 0.15, holunder: 0.08, weissdorn: 0.05, ginster: 0.03, heidelbeere: 0.02, efeu: 0.02 };
  }
  const HOFGARTEN = { apfelbaum: 0.2, walnuss: 0.12, kirsche: 0.1, linde: 0.12, rosskastanie: 0.08, wein: 0.05, magnolie: 0.04, ginkgo: 0.03, hundsrose: 0.13, schlehe: 0.13 };
  // Ältere Spielstände bekommen Bäume in Wald und Hofgarten
  function woodInit(world) {
    if (world.woodV >= 1) return; world.woodV = 1;
    world.tiles.forEach((t, i) => {
      const trees = t.sh && Object.keys(t.sh).some(k => PLANTS[k] && PLANTS[k].form === 'baum' && k !== 'erle');
      if (t.t === 'wald' && !trees) { const f = startForest(i), o = t.sh || {}; t.sh = {}; for (const k in f) t.sh[k] = f[k] * 0.7; for (const k in o) t.sh[k] = (t.sh[k] || 0) + o[k] * 0.3; }
      if (t.t === 'hof' && !trees) t.sh = { ...HOFGARTEN };
    });
  }
  const woodCover = t => t.t === 'wald' ? 1 : t.t === 'hecke' || t.t === 'brache' ? (t.wood || 0) : t.t === 'hof' ? 0.5 : 0;
  // Wer Samen wohin trägt. O: was von außerhalb des Tals ankommt.
  const AUSSEN = { birke: 0.3, salweide: 0.2, pappel: 0.15, holunder: 0.2, brombeere: 0.2, weissdorn: 0.1, schlehe: 0.1, hundsrose: 0.1, eberesche: 0.1, eiche: 0.1, erle: 0.1, weide: 0.1,
    spitzahorn: 0.08, bergahorn: 0.08, esche: 0.08, kiefer: 0.05, fichte: 0.05, buche: 0.05, hasel: 0.05, kirsche: 0.05, himbeere: 0.05, efeu: 0.05, waldrebe: 0.03, linde: 0.02, ulme: 0.02,
    stachelbeere: 0.02, johannisbeere: 0.02, geissblatt: 0.02, wildapfel: 0.02, eibe: 0.01, tanne: 0.01, esskastanie: 0.01, heidelbeere: 0.01, mistel: 0.03, robinie: 0.004, douglasie: 0.003 };
  const WEIT = { birke: 5, salweide: 5, pappel: 5 };       // Flugsamen mit Wolle oder winzig: weit
  const DISPWHY = { vogel: 'Eine Amsel oder Drossel hat Beeren gefressen und die Samen hier fallen lassen.', haeher: 'Ein Eichelhäher hat hier im Herbst einen Vorrat versteckt und ihn nicht wiedergefunden.',
    kraehe: 'Eine Krähe hat eine Nuss vom Hof versteckt und vergessen.', wind: 'Der Wind hat Samen hergetragen.', wasser: 'Der Bach hat Samen oder einen Zweig angeschwemmt.',
    reh: 'Ein Reh hat Äpfel gefressen und die Kerne hier gelassen.', aussen: 'Aus einem Garten oder Forst außerhalb des Tals sind Samen hergelangt.', mistel: 'Eine Drossel hat Mistelsamen an einem Ast abgestreift.', nah: 'Sie hat sich von nebenan ausgebreitet.' };
  function woodSources(world) {
    const A = {}, T = world.tiles; let n = 0;
    T.forEach(t => { const c = woodCover(t); if (c <= 0 || !t.sh) return; n++; for (const k in t.sh) A[k] = (A[k] || 0) + t.sh[k] * c; });
    world.woodSeen = world.woodSeen || {}; for (const k in A) if (!world.woodSeen[k]) world.woodSeen[k] = world.year;   // was schon da ist, ist nicht neu
    const P = world.pops, D = { vogel: 0.1 + ((P.amsel || 0) + (P.singdrossel || 0) + (P.moenchsgrasmuecke || 0) + 0.5 * ((P.rotkehlchen || 0) + (P.star || 0)) + 0.3 * ((P.neuntoeter || 0) + (P.elster || 0))) / 25,
      haeher: 0.05 + (P.eichelhaeher || 0) / 4 + (P.eichhoernchen || 0) / 8, kraehe: ((P.rabenkraehe || 0) + 0.3 * (P.dohle || 0) + 0.2 * (P.elster || 0) + 0.5 * (P.eichhoernchen || 0)) / 5, reh: ((P.reh || 0) + 2 * (P.fuchs || 0) + (P.wildschwein || 0) + 2 * (P.rothirsch || 0)) / 20 };
    D.mistel = D.vogel;
    return { A, n: Math.max(1, n), D };
  }
  // Ein Jahr Gehölzleben auf einer Fläche: Ankunft, Ansiedlung, Konkurrenz
  // Unter einem geschlossenen Kronendach verlieren Sträucher, die Licht brauchen, Jahr für Jahr Anteile: Rosen, Schlehen, Weißdorn.
  // Am Waldrand bleiben sie, als Mantel.
  function schattenStrauch(world, i) {
    const t = world.tiles[i], T = world.tiles, sh = t.sh; if (!sh) return;
    let baum = 0, alle = 0; for (const k in sh) { const P = PLANTS[k]; if (!P) continue; alle += sh[k]; if (P.form === 'baum') baum += sh[k]; }
    const dach = t.lichtS != null && (t.t === 'wald' || t.t === 'brache') ? clamp(1 - t.lichtS) : t.t === 'wald' ? clamp(0.4 + baum / Math.max(alle, 0.01)) : clamp((t.wood - 0.6) / 0.4) * baum / Math.max(alle, 0.01);   // wie dunkel es unter den Bäumen ist
    const rand = NB[i].some(j => !['wald', 'bach'].includes(T[j].t)) ? 0.3 : 1;
    for (const k in sh) { const P = PLANTS[k]; if (P && P.form === 'strauch') sh[k] *= 1 - 0.1 * (1 - P.schatten) * dach * rand; }
  }
  function stepWoody(world, i, browse, src) {
    const t = world.tiles[i], T = world.tiles;
    if (!t.sh) t.sh = {};
    const fenced = t.fence ? 0 : 1, canopy = t.t === 'wald' ? 1 - (t.luecke || 0) : (t.wood || 0) * (t.t === 'brache' ? 0.7 : 1), lightG = (t.t === 'wald' || t.t === 'brache') && t.lichtS != null ? t.lichtS : clamp(1 - 0.85 * canopy); // was unter den Bäumen ankommt
    const perch = clamp(0.15 + (t.wood || 0)) + (t.benjes ? 0.4 : 0) + (t.nest ? 0.2 : 0);
    const nearBach = NB[i].some(j => T[j].t === 'bach' || T[j].t === 'feucht'), host = SHRUBS.reduce((a, k) => a + (PLANTS[k].wirt ? (t.sh[k] || 0) : 0), 0);
    const wetNb = NB[i].some(j => T[j].t === 'bach' || T[j].t === 'feucht');
    const dornSchutz = 1 - 0.7 * clamp(hedgeInfo(t).thorn * (t.t === 'wald' ? 0.5 : t.wood || 0) * 2.5);   // im Schutz der Dornen keimen Eichen und andere Bäume, die sonst abgebissen würden
    const est = k => { const p = PLANTS[k]; return woodFit(k, t, wetNb) * (p.schatten + (1 - p.schatten) * lightG) * clamp(1 - p.verbiss * browse * 1.5 * fenced * dornSchutz); };
    // Ankunft
    for (const k of SHRUBS) {
      const p = PLANTS[k]; if (p.garten || (t.sh[k] || 0) > 0.02) continue;
      const umS = world.umland ? ((world.umland.sh || {})[k] || 0) : 0;   // Vögel und Wind bringen Samen aus den Nachbartälern
      const a = (src.A[k] || 0) / src.n + (AUSSEN[k] || 0) + 0.03 * umS;
      let seed = 0;
      if (p.disp === 'wind') { seed = (AUSSEN[k] || 0) + 0.05 * umS; const lam = WEIT[k] || 2; T.forEach((u, j) => { if (u.sh && u.sh[k]) { const [x1, y1] = xyOf(i), [x2, y2] = xyOf(j); seed += u.sh[k] * woodCover(u) * Math.exp(-Math.hypot(x1 - x2, y1 - y2) / lam); } }); }
      else if (p.disp === 'vogel') seed = src.D.vogel * a * perch;
      else if (p.disp === 'haeher') seed = src.D.haeher * a * ({ brache: 1, hecke: 0.8, wald: 0.6 }[t.t] || 0.2) * (t.t === 'brache' ? 0.5 + 2 * clamp(t.wood * (1 - t.wood) * 4) : t.t === 'hecke' ? 1.5 : 1);   // Häher und Mäuse verstecken Eicheln und Nüsse am Rand von Gebüschen
      else if (p.disp === 'kraehe') seed = src.D.kraehe * (src.A[k] || 0) / src.n * 3;
      else if (p.disp === 'reh') seed = src.D.reh * a;
      else if (p.disp === 'wasser') seed = nearBach ? a * 2 : 0;
      else if (p.disp === 'nah') seed = NB[i].reduce((x, j) => x + ((T[j].sh && T[j].sh[k]) || 0), 0) * 0.5;
      else if (p.disp === 'aussen') seed = (AUSSEN[k] || 0) + (k === 'robinie' ? NB[i].reduce((x, j) => x + ((T[j].sh && T[j].sh[k]) || 0), 0) * 0.4 : 0);
      else if (p.disp === 'mistel') seed = src.D.mistel * a * host * 3;
      const pr = clamp(seed * est(k) * 0.6, 0, 0.5);
      if (pr > 1e-4 && rng(world) < pr) {
        t.sh[k] = (t.sh[k] || 0) + 0.03;
        if (!(world.woodSeen || {})[k]) { world.woodSeen = world.woodSeen || {}; world.woodSeen[k] = world.year; (world.woodNew = world.woodNew || []).push({ k, i }); }
      }
    }
    // Konkurrenz: Standort, Licht und Verbiss entscheiden, wer mehr Raum bekommt
    const ks = Object.keys(t.sh).filter(k => PLANTS[k] && PLANTS[k].form !== 'mistel');
    const tot = ks.reduce((a, k) => a + t.sh[k], 0);
    if (tot > 0 && t.t !== 'hof') {
      const f = {}; let fb = 0;
      for (const k of ks) {
        const p = PLANTS[k], tree = p.form === 'baum';
        const succ = t.t === 'wald' ? (tree ? 0.4 + p.schatten : 0.5 + 0.4 * p.schatten) : t.t === 'brache' ? 1.2 - 0.6 * p.schatten : (tree ? 0.7 : 1);
        f[k] = Math.max(0.02, woodFit(k, t, wetNb) * succ * (1 - p.verbiss * browse * 0.8 * fenced)); fb += t.sh[k] * f[k];
      }
      fb /= tot;
      for (const k of ks) t.sh[k] *= 1 + 0.06 * (f[k] / fb - 1);
      const t2 = ks.reduce((a, k) => a + t.sh[k], 0);
      for (const k of ks) { t.sh[k] *= tot / t2; if (t.sh[k] < 0.006) delete t.sh[k]; }
    }
    // Ranken leben an anderen Gehölzen: zusammen höchstens ein Achtel
    const ranken = Object.keys(t.sh).filter(k => PLANTS[k] && PLANTS[k].form === 'ranke'), rs = ranken.reduce((a, k) => a + t.sh[k], 0);
    if (rs > 0.12) { const tot0 = Object.values(t.sh).reduce((a, b) => a + b, 0), f = 0.12 / rs, freed = rs - 0.12; for (const k of ranken) t.sh[k] *= f;
      const others = Object.keys(t.sh).filter(k => !ranken.includes(k) && k !== 'mistel'), os = others.reduce((a, k) => a + t.sh[k], 0); if (os > 0) for (const k of others) t.sh[k] *= (os + freed) / os; }
    if (t.sh.mistel) t.sh.mistel = Math.min(t.sh.mistel * 1.05, 0.1 * host);
    if (t.sh.mistel != null && t.sh.mistel < 0.004) delete t.sh.mistel;
    // Tod und Verderben bei Bäumen: Borkenkäfer in trockenen Jahren, Ulmensterben
    const Wt = wetter(world);
    const durst = clamp((0.88 - Wt.regen) / 0.25);                         // je trockener, desto weniger Harz gegen die Borkenkäfer, und auf schlechtem Standort erst recht
    if ((t.sh.fichte || 0) > 0.05 && durst > 0 && rng(world) < 0.6 * durst) { const lost = t.sh.fichte * (0.1 + 0.3 * durst) * clamp(1.4 - woodFit('fichte', t, wetNb), 0.4, 1.3); t.sh.fichte -= lost; t.dead = clamp((t.dead || 0) + lost); (world.baumTod = world.baumTod || {}).fichte = 1; }
    if ((t.sh.ulme || 0) > 0.08 && rng(world) < 0.04) { const lost = t.sh.ulme * 0.7; t.sh.ulme -= lost; t.dead = clamp((t.dead || 0) + lost); (world.baumTod = world.baumTod || {}).ulme = 1; }
  }
  // Wie sehr Gehölze Bienen füttern und wie ihre Streu den Boden verändert
  const woodBees = t => Object.entries(t.sh || {}).reduce((a, [k, v]) => a + v * ((PLANTS[k] && PLANTS[k].bienen) || 0), 0);
  const woodLitter = t => Object.entries(t.sh || {}).reduce((a, [k, v]) => a + v * ((PLANTS[k] && PLANTS[k].sauer) || 0), 0);
  // Samen aus Korbblütlern, die verblüht stehen bleiben: Futter für Stieglitze. Früh gemähte Wiesen tragen kaum reife Samen.
  const korbSamen = t => { const p = t.pl || {}; return ((p.kornblume || 0) + (p.kamille || 0) + 0.8 * (p.kohldistel || 0) + 0.6 * (p.rainfarn || 0) + 0.4 * (p.loewenzahn || 0) + 0.3 * (p.schafgarbe || 0) + 0.2 * (p.margerite || 0))
    * (t.t === 'wiese' && !t.weide && ['mai', 'juni'].includes(zeitOf(t)) ? 0.4 * z2f(t) : 1) + (t.garten && t.garten.beete.includes('sonnenblume') ? 0.25 : 0); };
  const woodFruit = t => Object.entries(t.sh || {}).reduce((a, [k, v]) => a + v * (PLANTS[k] && PLANTS[k].fruit.length ? 1 : 0), 0) * woodCover(t);

  function hedgeInfo(t) {
    const sh = t.sh || {};
    let thorn = 0, early = 0, aph = 0, n = 0, fr = 0;
    for (const k in sh) { const p = PLANTS[k], s = sh[k]; if (s < 0.05) continue; n++; if (p.fruit.length) fr++; thorn += s * p.thorn; early += s * p.early; aph += s * (p.aphids || 0); }
    return { n, thorn, early, aph, fruitDiv: fr };
  }

  function stepHerbs(world, i) {
    const t = world.tiles[i], m = t.t === 'wiese';
    t.pl = t.pl || {}; t.pseed = t.pseed || {};
    if (t.pseed.kamille == null && (t.t === 'acker' || (t.pseed.klatschmohn || 0) > 0.05)) { t.pseed.kamille = 0.4 * (t.t === 'acker' ? 1 : t.pseed.klatschmohn); t.pseed.rittersporn = 0.5 * t.pseed.kamille; }   // ältere Spielstände
    if (t.pseed.hahnenfuss == null) { const of = ['wiese', 'brache', 'feucht'].includes(t.t);   // Samenbank der Giftpflanzen, auch für ältere Spielstände
      t.pseed.hahnenfuss = of ? 0.12 : 0.02; t.pseed.herbstzeitlose = of && (t.w0 || t.water || 0) > 0.55 ? 0.06 : 0; t.pseed.milchstern = t.t === 'hof' ? 0.3 : of ? 0.03 : 0;
      t.pseed.jakobskreuzkraut = t.t === 'brache' ? 0.08 : of ? 0.02 : 0; t.pseed.fingerhut = ['wald', 'brache', 'hecke'].includes(t.t) ? 0.06 : 0; }
    const licht = t.t === 'wald' ? clamp(0.1 + 1.5 * ((t.luecke || 0) + 0.5 * (t.dead || 0))) : 1;                         // Lichtungen: wo Bäume fallen, kommt Licht auf den Boden
    // Licht am Boden: Wo die Kohorten rechnen, bekommen die Kräuter das Licht, das unten ankommt (t.licht). Waldkräuter halten Schatten aus,
    // Lichtungskräuter brauchen mehr, Wiesenkräuter am meisten. Sonst wie bisher nach Lücken und Verholzung.
    const Lb0 = t.licht == null ? null : t.t === 'wald' || t.t === 'brache' ? t.licht : t.t === 'hecke' ? 0.45 + 0.55 * t.licht : t.t === 'hof' ? 0.6 + 0.4 * t.licht : null;   // in der Hecke ist fast die Hälfte offener Saum, am Hof der Hofplatz
    const rs = t.randSchatten || 0, shadeOf = p => Lb0 != null ? (p.forest ? 1 - 0.4 * clamp((Lb0 - 0.5) / 0.5) : p.lichtung ? clamp(0.15 + 1.5 * Lb0) : clamp(0.08 + Lb0))
      : (t.t === 'wiese' || t.t === 'feucht') && rs ? (p.forest ? 1 : 1 - 0.6 * rs) : t.t === 'wald' ? (p.forest ? 1 : p.lichtung ? licht : 0.15) : t.t === 'brache' ? (p.lichtung ? Math.max(0.5, 1 - t.wood) : 1 - t.wood) : 1;
    const jug = clamp(((t.sh && t.sh.walnuss) || 0) * 3 * (woodCover(t) || 0.3));                                         // Walnusslaub gibt Juglon ab, darunter keimt wenig
    const blutbaer = clamp((world.pops.blutbaer || 0) / 6);
    // Die Kräuter richten sich danach, wie viel Stickstoff im Jahr angeboten wird, nicht nach dem Rest im Herbst
    const tn = Object.create(t); tn.n = t.nIdx != null ? t.nIdx : t.n * 1.8; tn.amBach = NB[i].some(j => world.tiles[j].t === 'bach'); tn.bachN = world.downN || 0;
    let offenG = 0; if (t.garten) { const so = segOffen(world, t); tn.seg = so.seg; tn.segW = so.winter; offenG = so.offen; }
    // Licht zuerst: Hohe Pflanzen (Gras, Brennnessel, Mädesüß) nehmen sich ihren Platz, kleine Kräuter teilen sich, was übrig bleibt.
    // Auf gedüngtem Boden wächst das Gras hoch und dicht: Fettwiesen werden artenärmer.
    const hoch = { gras: 1, brennnessel: 1, maedesuess: 1, rainfarn: 1, blutweiderich: 1, schilf: 1, rohrkolben: 1 }, tg = {};
    soilInit(t, i);
    const pa = pAvail(t);
    // Mahd: Jeder Schnitt über das hinaus, was eine Art verträgt, schwächt sie. Zwischen den Schnitten schließt sich das Gras, je öfter gemäht wird, desto kürzer.
    // Weide: Tritt und Fraß; Tiere meiden manche Pflanzen. Kurzer Rasen lässt Rosetten wie Gänseblümchen und Wegerich zu.
    // Frei laufende Herden und Wildtiere grasen auch auf gemähten Wiesen und Brachen; Rehe zupfen Blüten; Wildschweine brechen die Grasnarbe auf
    const zeit0 = m && !t.weide ? zeitOf(t) : null, frueh = zeit0 === 'maerz', mown = m && !t.weide && !frueh, cuts = mown ? cutsOf(t) : 0, zeit = mown ? zeit0 : null;
    const druck = clamp((t.weide && !t.ruht ? 0.3 : 0) + (t.tritt || 0) + 3 * (t.wildGras || 0)), grazed = druck > 0.05, reh = clamp(2 * (t.wildReh || 0));
    if (['wiese', 'brache'].includes(t.t) && (world.pops.wildschwein || 0) >= 1 && ctxOf(world, i).woodNb > 0 && rng(world) < clamp((world.pops.wildschwein || 0) / 40 * ctxOf(world, i).woodNb)) { t.wuehl = clamp((t.wuehl || 0) + 0.4 + 0.4 * rng(world)); t.wuehlVon = 'wildschwein'; }
    if (['wiese', 'brache'].includes(t.t) && rng(world) < clamp((world.pops.maulwurf || 0) / 150)) { t.wuehl = clamp((t.wuehl || 0) + 0.12); if (t.wuehlVon !== 'wildschwein') t.wuehlVon = 'maulwurf'; }  // Maulwurfshügel: offene Erde
    if (['wiese', 'brache'].includes(t.t) && !t.dung && (t.wisS || 0) > 0.5 && rng(world) < clamp(t.wisS / 30 * (ctxOf(world, i).woodNb > 0 ? 1 : 0.5))) { t.wuehl = clamp((t.wuehl || 0) + 0.3); t.wuehlVon = 'wisent'; }   // Wälzplätze: kahle, staubige Mulden
    const wuehl = t.wuehl || 0;
    const kurzF = Math.max(grazed ? clamp(druck * 1.5) : 0, mown ? [0, 0.2, 0.45, 1][cuts] : t.t === 'hof' ? 0.8 : 0.1);
    for (const k of HERBS) {
      const p = PLANTS[k];
      let nb = 0; for (const j of NB[i]) nb += (world.tiles[j].pl && world.tiles[j].pl[k]) || 0; if (p.langsam) nb *= 0.15;   // Zwiebeln und Knollen wandern langsam
      const rand = world.umland && !p.saat && (i % W === 0 || i % W === W - 1) ? 0.1 * ((i % W === 0 ? world.umland.li : world.umland.re) || {})[k] || 0 : 0;   // am Rand wehen und wandern Samen aus dem Nachbartal herüber
      const avail = clamp(rand + (t.pseed[k] || 0) * 1.5 * (1 + wuehl) + (p.rain || 0) + nb / NB[i].length * (p.forest ? 0.06 : p.saat ? 0.05 : k === 'kornblume' ? 0.4 + 0.4 * clamp((world.pops.ameise || 0) / 400) : 0.4) + (p.wet && ctxOf(world, i).wet ? 0.1 : 0));   // Ameisen tragen Kornblumensamen; Kornradesamen wandern nur mit dem Saatgut  // offener Boden lässt Samen keimen; Waldkräuter wandern nur langsam, Ameisen tragen ihre Samen
      const pEff = k === 'gras' ? 0.55 + 0.6 * Math.min(pa, (t.K || 0.5)) : (p.lean ? 1 - 0.6 * Math.max(0, pa - 0.35) : 1) * (p.legume || k === 'rotklee' ? clamp(pa * 2.5) : 1);
      tg[k] = p.fit(tn, m && !frueh) * avail * shadeOf(p) * (1 - 0.3 * (t.spray || 0)) * phFit(p, t.ph) * pEff
        * (mown && cuts > p.mahd ? Math.pow(0.4, cuts - p.mahd) : 1) * (grazed ? 1 - (1 - p.tritt) * 0.7 * druck : 1) * (p.kurz ? Math.pow(kurzF, p.kurz) : 1)
        * (p.flower > 0.5 && !p.gift ? 1 - 0.3 * reh : 1) * (k === 'gras' ? 1 - 0.4 * wuehl : 1) * (offenG && !p.seg ? 1 - 0.5 * offenG : 1)
        * (jug ? 1 - jug * (k === 'gras' ? 0.3 : 0.6) : 1) * (k === 'jakobskreuzkraut' ? (1 - 0.35 * blutbaer) * (1 + 1.5 * clamp(wuehl + (grazed ? druck : 0))) : 1) * (k === 'herbstzeitlose' && zeit === 'mai' ? 0.45 : 1);   // Rehe zupfen keine giftigen Blüten; Blutbär-Raupen fressen das Kreuzkraut kahl; ein Mai-Schnitt nimmt der Herbstzeitlosen die Blätter   // umgegraben: Gras und Stauden fangen neu an
    }
    const hs = HERBS.reduce((a, k) => a + (hoch[k] ? tg[k] : 0), 0), hf = hs > 1 ? 1 / hs : 1;
    const shade = Math.min(mown ? [1, 1, 0.8, 0.65][cuts] : frueh ? 0.9 : 1, grazed ? 1 - 0.4 * druck : 1);
    const room = Math.max(0.05, 1 - hs * hf * shade), ks = HERBS.reduce((a, k) => a + (hoch[k] || PLANTS[k].wasser ? 0 : tg[k]), 0), kf = ks > room ? room / ks : 1;
    // Wasserpflanzen teilen sich nur die Wasserzellen, ein Teil bleibt offenes Wasser
    const wA = t.t === 'feucht' ? 0.25 : 0, ws = HERBS.reduce((a, k) => a + (PLANTS[k].wasser ? tg[k] * wA : 0), 0), wf = ws > 0.85 * wA ? 0.85 * wA / ws : 1;
    let sum = 0;
    for (const k of HERBS) {
      const target = PLANTS[k].wasser ? tg[k] * wA * wf : tg[k] * (hoch[k] ? hf : kf);
      t.pl[k] = clamp((t.pl[k] || 0) + (target - (t.pl[k] || 0)) * 0.5);
      // Samenbank: Wer erst nach der Samenreife mäht, füllt sie; frühe Silage-Schnitte lassen kaum Samen reifen
      const seedF = k === 'gras' ? 1 : (mown ? { mai: 0.35, juni: 1, juli: 1.6, september: 1.8 }[zeit] * (cuts >= 3 ? 0.6 : 1) * z2f(t) : frueh ? 1.6 : 1) * (grazed ? 1 - 0.3 * druck : 1);
      t.pseed[k] = clamp((t.pseed[k] || 0) * (PLANTS[k].halt || 0.92) + t.pl[k] * 0.4 * seedF * (PLANTS[k].seg ? 2.5 : 1));   // Einjährige Ackerbegleiter stecken alles in Samen   // manche Samen halten Jahrzehnte im Boden, andere nur wenige Jahre
      sum += t.pl[k];
    }
    if (sum > 1) for (const k of HERBS) t.pl[k] /= sum;
    if (t.garten) { const pf = t.garten.pflege || 'mulchen', f = { jaeten: 0.3, mulchen: 0.6, wild: 1 }[pf];   // gejätet oder gemulcht wächst weniger mit; zwischen den Halmen wird nicht gemulcht
      for (const k of HERBS) t.pl[k] *= PLANTS[k].seg && (tn.seg || 0) > 0 && pf !== 'jaeten' ? Math.max(f, 0.9) : f; }
    t.flMahd = (mown ? { mai: 0.8, juni: 1, juli: 1.1, september: 1.15 }[zeit] * (cuts >= 3 ? 0.8 : 1) : frueh ? 1.1 : 1) * (1 - 0.15 * reh);
    t.wuehl = wuehl * 0.4;                                                     // die Narbe schließt sich wieder
    t.fl = clamp((HERBS.reduce((a, k) => a + t.pl[k] * PLANTS[k].flower, 0) * 1.1 + 0.03) * t.flMahd);
  }

  // ---------- Boden: Untergrund, Körnung, pH, Phosphor, Kalium ----------
  // Der Untergrund ergibt sich aus der Lage: Talgrund mit Auelehm, Südhang über Kalkstein, Nordhang über Sandstein.
  const GEO = {
    aue: { name: 'Auelehm', sand: 0.25, ton: 0.3, schluff: 0.45, lime: 0.3, ph: 6.6, P: 0.5, K: 0.6, wP: 0.01, wK: 0.06, minP: 3, minK: 20, eros: 0.25 },
    kalk: { name: 'Kalkstein, flachgründig', sand: 0.2, ton: 0.35, schluff: 0.45, lime: 0.9, ph: 7.6, P: 0.32, K: 0.4, wP: 0.008, wK: 0.03, minP: 4, minK: 8, eros: 0.6 },
    sand: { name: 'Sandstein, sandig', sand: 0.7, ton: 0.08, schluff: 0.22, lime: 0.02, ph: 5.0, P: 0.22, K: 0.22, wP: 0.003, wK: 0.012, minP: 1.5, minK: 6, eros: 0.45 }
  };
  // Jedes Tal hat sein Gestein. In deinem liegt Kalk am Südhang und Sandstein am Nordhang. Nachbartäler können es gespiegelt haben, oder nur Kalk, nur Sand.
  let GEOV = 'normal';
  const geoOf = i => { const x = i % W, y = (i / W) | 0, d = x - bachX(y); if (Math.abs(d) <= 1) return 'aue'; const g = d > 1 ? 'kalk' : 'sand';
    return GEOV === 'normal' ? g : GEOV === 'spiegel' ? (g === 'kalk' ? 'sand' : 'kalk') : GEOV; };
  const hangOf = i => { const x = i % W, y = (i / W) | 0, d = x - bachX(y); return Math.abs(d) <= 1 ? 'aue' : d > 1 ? 'sued' : 'nord'; };   // der Osthang liegt nach Süden
  const mitTal = world => { GEOV = (world && world.geoV) || 'normal'; return world; };
  const texName = g => g.sand > 0.6 ? 'Sand' : g.ton > 0.32 ? 'toniger Lehm' : 'Lehm';
  function soilInit(t, i) {
    if (t.ph != null) return;
    const g = GEO[geoOf(i)];
    t.ph = g.ph; t.lime = g.lime; t.P = g.P; t.K = g.K;
    if (t.t === 'acker') { t.ph = Math.max(t.ph, 6.4); t.P = Math.min(1, g.P + 0.4); t.K = Math.min(1, g.K + 0.25); } // jahrzehntelang gedüngt und gekalkt
    if (t.t === 'wiese' && t.dung) { t.P = Math.min(1, g.P + 0.2); t.K = Math.min(1, g.K + 0.15); }
  }
  // Wie gut eine Pflanze mit dem pH zurechtkommt (1 = gut)
  const phFit = (p, ph) => { const [lo, hi] = p.ph || [4.5, 8]; return ph < lo ? clamp(1 - (lo - ph) * 0.45, 0.15, 1) : ph > hi ? clamp(1 - (ph - hi) * 0.45, 0.15, 1) : 1; };
  const pAvail = t => clamp((t.P || 0) * (1 - Math.abs((t.ph || 6.5) - 6.5) * 0.18)); // Phosphor ist bei fast neutralem Boden am besten verfügbar

  function soilYear(world, t, i, fert) { // nur noch der pH; Stoffe laufen über das Gerüst
    soilInit(t, i);
    const g = GEO[geoOf(i)];
    // pH: Regen und Stickstoffdünger versauern, Kalk puffert, der Landwirt kalkt seine Äcker
    t.ph -= 0.03 + fert * 0.12 + (t.n > 0.7 ? 0.02 : 0) + ((t.pl && t.pl.heidekraut) || 0) * 0.08;
    // Rückwege: Verwitterung, basenreiches Laub, Regenwürmer, Nitrat-Atmung, Staub, Hangwasser vom Kalk
    const lit = woodLitter(t), baseLeaf = Math.max(0, -lit) * 5;              // basenreiches Laub hebt, Nadeln und Heidelbeere senken den pH
    t.ph -= Math.max(0, lit) * 0.05;
    const wet = t.water > 0.7 ? 0.015 : 0, hang = geoOf(i) === 'aue' && NB[i].some(j => geoOf(j) === 'kalk') ? 0.012 : 0;
    t.ph += ({ aue: 0.02, kalk: 0.01, sand: 0.006 }[geoOf(i)] + baseLeaf * 0.025 + wormIdx(t) * 0.012 + wet + hang + 0.003) * clamp(8.3 - t.ph);   // nahe der Kalksättigung heben die Zuflüsse kaum noch
    if (geoOf(i) === 'kalk' && t.lime < g.lime) t.lime += (g.lime - t.lime) * 0.01;   // der Boden liegt flach auf dem Fels: Kalksteinbrocken verwittern und liefern Kalk nach
    if (t.lime > 0.01) { const buf = 0.35 * t.lime; t.ph += (7.6 - t.ph) * buf * 0.5; t.lime = clamp(t.lime - 0.002 * (1 + g.sand)); }
    if (t.t === 'acker' && t.ph < 6.3) t.ph = 6.3;
    t.ph = Math.max(3.5, Math.min(8.2, t.ph));
  }

  // ---------- Stoffe: das gemeinsame Gerüst ----------
  // Jeder Stoff (Stickstoff N, Phosphor P, Kalium K) liegt in Vorräten:
  //   auf jeder Fläche frei im Boden (was Pflanzen nehmen können) und gebunden (Streu, Humus, Wurzeln),
  //   und in den Lagern der Menschen (Kompost, Holz, Vorrat).
  // Jede Veränderung ist ein Fluss mit Herkunft, Ziel und Grund. Flüsse über die Grenze des Tals sind
  // Zuflüsse (Dünger, Luft, Gestein, Staub, Zukauf) oder Abflüsse (Ernte, Heu, Bach, Gas, Mensch).
  // Die Jahresbilanz geht immer auf: Vorrat am Ende − Vorrat am Anfang = Zuflüsse − Abflüsse.
  // Der Bach ist kein Vorrat, sondern der Weg hinaus: Was er mitnimmt, ist ein Abfluss.
  // Kohlenstoff (C) ist der vierte Stoff: Er kommt als Zucker aus Licht und CO₂ und geht als CO₂ (und etwas Methan) zurück in die Luft.
  // Er hat keinen freien Vorrat im Boden, nur Gebundenes in Streu, Humus, Holz, Totholz und Lebendem.
  const ELEMENTS = ['N', 'P', 'K', 'C'];
  const KEY = { N: { frei: 'n', geb: 'org' }, P: { frei: 'P', geb: 'Porg' }, K: { frei: 'K', geb: 'Korg' }, C: { frei: 'Cfrei', geb: 'Corg' } };
  const CN = { leb: 25, holz: 250, hum: 12 };   // Kohlenstoff je Teil Stickstoff, grob: Kraut, Holz, Humus
  // Weitere Vorräte je Fläche liegen in t.st: lebend (Pflanzen im Jahr), Humus, Holz, Totholz. 'geb' ist die Streu.
  // leb: Lebendes, hum: Humus, holz, tot: Totholz, pilz: Pilzgeflecht, min: im Gestein, fest: im Boden festgelegt (an Eisen, Aluminium, Kalk, Ton)
  // wasser: gelöst und in Algen im Teich, schlamm: am Teichgrund abgesetzt
  const BIO = ['leb', 'hum', 'holz', 'tot', 'pilz', 'min', 'fest', 'wasser', 'schlamm'];
  const RATIO = { N: 1, P: 0.13, K: 0.5 };   // grobes Verhältnis, in dem Pflanzen die Stoffe aufnehmen
  const LAGER = ['kompost', 'holz', 'vorrat', 'heu', 'urin', 'kloA', 'kloB'];
  const isStock = t => t.t !== 'bach';
  const addTo = (o, k, v) => { o[k] = (o[k] || 0) + v; };
  // Was ein Bündel Holz, eine Ladung Kompost, ein Korb Ernte etwa an Stoffen trägt (grob geschätzt)
  const CONTENT = { holz: { N: 0.01, P: 0.003, K: 0.03, C: 2.5 }, kompost: { N: 0.04, P: 0.005, K: 0.02, C: 0.6 }, vorrat: { N: 0.01, P: 0.002, K: 0.006, C: 0.25 }, heu: { N: 0.02, P: 0.0025, K: 0.015, C: 0.5 }, urin: { N: 1, P: 0.1, K: 0.3, C: 0.05 }, kloA: { N: 0.15, P: 0.04, K: 0.03, C: 0.4 }, kloB: { N: 0.15, P: 0.04, K: 0.03, C: 0.4 } };

  function lager(world) {
    if (!world.lager) { // ältere Spielstände: Lager mit dem füllen, was sie schon zählen
      const L = {}; for (const s of LAGER) L[s] = { N: 0, P: 0, K: 0, C: 0 };
      for (const e of ELEMENTS) { L.kompost[e] = (world.kompost || 0) * CONTENT.kompost[e]; L.holz[e] = (world.holz || 0) * CONTENT.holz[e]; L.vorrat[e] = (world.vorrat || 0) * CONTENT.vorrat[e]; }
      world.lager = L;
    }
    for (const s of LAGER) if (!world.lager[s]) world.lager[s] = { N: 0, P: 0, K: 0, C: 0 };   // neue Lager beginnen leer
    for (const s of LAGER) if (world.lager[s].C == null) world.lager[s].C = world.lager[s].N / Math.max(1e-9, CONTENT[s].N) * CONTENT[s].C || 0;
    return world.lager;
  }
  function stockOf(world) {
    const S = { N: 0, P: 0, K: 0, C: 0 }, L = lager(world);
    for (const t of world.tiles) if (isStock(t)) for (const e of ELEMENTS) { S[e] += (t[KEY[e].frei] || 0) + (t[KEY[e].geb] || 0); if (t.st) for (const p of BIO) S[e] += t.st[p] ? t.st[p][e] || 0 : 0; }
    for (const s of LAGER) for (const e of ELEMENTS) S[e] += L[s][e];
    const Ti = tiere(world); for (const id in Ti) for (const e of ELEMENTS) S[e] += Ti[id][e];
    return S;
  }
  const checkedLedgers = new WeakSet();   // einmal je geladenem Kassenbuch prüfen, ob es zur Fassung passt
  function ledger(world) { // die Bilanz des laufenden Jahres
    if (!world.ledger) {
      world.tiles.forEach((t, i) => { if (!isStock(t)) return; soilInit(t, i); if (t.org == null) t.org = { acker: 0.7, wiese: 1.2, wald: 1.6, hof: 0.6 }[t.t] || 1; bioInit(t, i); carbonInit(t); soilPools(t, i); }); // ältere Spielstände vollständig machen, bevor gezählt wird
      world.ledger = { start: stockOf(world) }; for (const e of ELEMENTS) world.ledger[e] = { zu: {}, ab: {}, intern: {} }; }
    // Ein Spielstand, der mitten im Jahr aus einer älteren Fassung kommt, kennt neue Stoffe noch nicht:
    // sie bekommen ihre Vorräte und ein eigenes Kassenbuch ab jetzt
    if (checkedLedgers.has(world.ledger)) return world.ledger;
    checkedLedgers.add(world.ledger);
    const fresh = world.tiles.some(t => isStock(t) && (!t.st || t.st.hum.C == null || !t.st.min || !t.st.wasser));
    if (fresh || ELEMENTS.some(e => !world.ledger[e])) {
      const before = fresh ? stockOf(world) : null;
      world.tiles.forEach((t, i) => { if (!isStock(t)) return; soilInit(t, i); if (t.org == null) t.org = 1; bioInit(t, i); carbonInit(t); soilPools(t, i); for (const p of BIO) for (const e of ELEMENTS) if (t.st[p][e] == null) t.st[p][e] = 0; });
      const now = stockOf(world);
      for (const e of ELEMENTS) {
        if (!world.ledger[e]) { world.ledger[e] = { zu: {}, ab: {}, intern: {} }; world.ledger.start[e] = now[e]; }
        else if (before && isFinite(before[e])) world.ledger.start[e] += now[e] - before[e];   // neu angelegte Vorräte zählen als Anfang
      }
    }
    return world.ledger;
  }
  // Endpunkte: eine Fläche mit Vorrat ({ t, pool: 'frei' | 'geb' }) oder ein Lager ({ lager: 'kompost' | 'holz' | 'vorrat' })
  const amount = (world, ep, e) => ep.tier ? tiere(world)[ep.tier][e] : ep.lager ? lager(world)[ep.lager][e] : BIO.includes(ep.pool) ? ep.t.st[ep.pool][e] : (ep.t[KEY[e][ep.pool]] || 0);
  function change(world, ep, e, d) { if (ep.tier) tiere(world)[ep.tier][e] += d; else if (ep.lager) lager(world)[ep.lager][e] += d; else if (BIO.includes(ep.pool)) ep.t.st[ep.pool][e] += d; else { const k = KEY[e][ep.pool]; ep.t[k] = (ep.t[k] || 0) + d; } }
  // Biomasse-Vorräte anlegen: Humus je nach Untergrund groß und träge, Holz und Totholz in Gehölzen
  function bioInit(t, i) {
    if (t.st || !isStock(t)) return;
    const z = () => ({ N: 0, P: 0, K: 0, C: 0 }); t.st = { leb: z(), hum: z(), holz: z(), tot: z() };
    const humN = { aue: 6, kalk: 4, sand: 2.5 }[geoOf(i)] * (t.t === 'acker' ? 0.8 : t.t === 'wald' ? 1.2 : 1);
    t.st.hum = { N: humN, P: humN * 0.12, K: humN * 0.05 };
    const holzN = t.t === 'wald' ? 1.5 * clamp(koMasse(Math.min(t.age || 80, 160)) / koKrone(koMasse(Math.min(t.age || 80, 160))) / 1.31, 0.25, 1.1) : (t.t === 'hecke' || t.t === 'brache') ? (t.wood || 0) * 0.8 : 0; // ein junger Wald hat weniger Holz als ein alter
    t.st.holz = { N: holzN, P: holzN * 0.1, K: holzN * 0.35 };
    const totN = (t.dead || 0) * 0.8; t.st.tot = { N: totN, P: totN * 0.06, K: totN * 0.15 };
    // Früher war 'org' Streu und Humus zusammen: was über eine normale Streuschicht hinausgeht, gehört zum Humus
    const ex = Math.max(0, (t.org || 0) - 0.5); t.org = (t.org || 0) - ex; t.st.hum.N += ex;
    if (t.Porg == null) t.Porg = (t.org || 0) * 0.12; if (t.Korg == null) t.Korg = (t.org || 0) * 0.3;
    carbonInit(t); soilPools(t, i);
  }
  // Kohlenstoff in bestehenden Vorräten anlegen, nach ihrem typischen Verhältnis zu Stickstoff
  // Gestein, Festgelegtes und Pilzgeflecht anlegen; Festgelegtes im Gleichgewicht mit dem freien Vorrat
  const sorbP = ph => 0.03 + 0.04 * Math.abs(ph - 6.5), sorbK = g => 0.01 + 0.04 * g.ton;
  function soilPools(t, i) {
    if (t.st && !t.st.wasser) { t.st.wasser = { N: 0, P: 0, K: 0, C: 0 }; t.st.schlamm = { N: 0, P: 0, K: 0, C: 0 }; }
    if (!t.st || t.st.min) return;
    const g = GEO[geoOf(i)], z = () => ({ N: 0, P: 0, K: 0, C: 0 });
    t.st.min = { N: 0, P: g.minP, K: g.minK, C: 0 };
    t.st.fest = { N: 0, P: (t.P || 0) * sorbP(t.ph || g.ph) / 0.02, K: (t.K || 0) * sorbK(g) / 0.02, C: 0 };
    const n = (t.fungi != null ? t.fungi : 0.3) * 0.04; t.st.pilz = { N: n, P: n * 0.1, K: n * 0.1, C: n * 10 };
    if (!t.st.leb) t.st.leb = z();
  }
  function carbonInit(t) {
    if (!t.st || t.st.hum.C) return;
    t.st.leb.C = 0; t.st.hum.C = t.st.hum.N * CN.hum; t.st.holz.C = t.st.holz.N * CN.holz; t.st.tot.C = t.st.tot.N * CN.holz;
    t.Corg = (t.org || 0) * CN.leb; t.Cfrei = 0;
  }
  function zufluss(world, to, e, amt, why) { if (!(amt > 0)) return 0; change(world, to, e, amt); addTo(ledger(world)[e].zu, why, amt); return amt; }
  function abfluss(world, from, e, amt, why) { amt = Math.min(amt, Math.max(0, amount(world, from, e))); if (!(amt > 0)) return 0; change(world, from, e, -amt); addTo(ledger(world)[e].ab, why, amt); return amt; }
  function fluss(world, from, to, e, amt, why) { amt = Math.min(amt, Math.max(0, amount(world, from, e))); if (!(amt > 0)) return 0; change(world, from, e, -amt); change(world, to, e, amt); addTo(ledger(world)[e].intern, why, amt); return amt; }
  // Von einer Fläche nehmen: erst aus dem Gebundenen, dann aus dem Freien
  function fromTile(world, t, to, e, amt, why) { if (!isStock(t)) { const j = NB[world.tiles.indexOf(t)].find(q => isStock(world.tiles[q])); if (j == null) return 0; t = world.tiles[j]; }   // am Bach: das Ufer gehört zum Boden daneben
    const a = fluss(world, { t, pool: 'geb' }, to, e, amt, why); return a + fluss(world, { t, pool: 'frei' }, to, e, amt - a, why); }
  function takeToStore(world, t, store, units, why) { for (const e of ELEMENTS) fromTile(world, t, { lager: store }, e, CONTENT[store][e] * units, why); }
  function storeShare(world, store, frac) { const L = lager(world)[store], o = {}; for (const e of ELEMENTS) o[e] = L[e] * clamp(frac); return o; }

  // Jahresabschluss: Bilanz prüfen, für den Rückblick zusammenfassen, neues Jahr beginnen
  function closeLedger(world) {
    const L = ledger(world), end = stockOf(world), out = { err: {}, delta: {} };
    for (const e of ELEMENTS) {
      const zu = Object.values(L[e].zu).reduce((a, b) => a + b, 0), ab = Object.values(L[e].ab).reduce((a, b) => a + b, 0);
      out.delta[e] = end[e] - L.start[e];
      out.err[e] = out.delta[e] - (zu - ab); // sollte immer fast null sein
    }
    const z = e => L[e].zu, a = e => L[e].ab, g = (o, ...k) => k.reduce((s, x) => s + (o[x] || 0), 0);
    const nb = {
      duenger: g(z('N'), 'duenger'), luft: g(z('N'), 'luft'), fix: g(z('N'), 'fixierung'), zukauf: g(z('N'), 'zukauf'),
      ernte: g(a('N'), 'ernte', 'heu', 'mensch'), heu: g(a('N'), 'heu'), mensch: g(a('N'), 'mensch'), bach: g(a('N'), 'bach', 'grundwasser'), gas: g(a('N'), 'gas'),
      P: { duenger: g(z('P'), 'duenger'), gestein: g(z('P'), 'gestein'), staub: g(z('P'), 'staub'), ernte: g(a('P'), 'ernte', 'heu', 'mensch'), bach: g(a('P'), 'bach') },
      K: { duenger: g(z('K'), 'duenger'), gestein: g(z('K'), 'gestein'), staub: g(z('K'), 'staub'), ernte: g(a('K'), 'ernte', 'heu', 'mensch'), aus: g(a('K'), 'auswaschung') },
      delta: out.delta, err: out.err, detail: { N: L.N, P: L.P, K: L.K, C: L.C }
    };
    world.nBudget = nb;
    world.ledger = null; ledger(world); // das nächste Jahr beginnt mit dem jetzigen Vorrat
    return nb;
  }

  // ---------- Stickstoffkreislauf ----------
  // Zwei Formen: frei im Boden (n, was Pflanzen nehmen können) und gebunden in Streu, Humus und Wurzeln (org).
  // Zuflüsse: Dünger, Luft, Knöllchenbakterien (Klee, Erle), Kot. Umwandlung: Pilze und Würmer machen Gebundenes wieder frei.
  // Lecks: Auswaschung in den Bach, Nitrat-Atmung der Bakterien (Denitrifikation) und Ammoniak in die Luft, Ernte und Mahd.
  const LEACH = { acker: 0.2, wiese: 0.06, brache: 0.05, hecke: 0.045, wald: 0.04, feucht: 0.06, hof: 0.12, bach: 0 };
  const DENIT = { feucht: 0.3, acker: 0.05 };
  const UPT = { acker: 0.415, wiese: 0.336, brache: 0.31, hecke: 0.26, wald: 0.26, feucht: 0.29, hof: 0.1, bach: 0 }; // im Mittel über gute und schlechte Jahre
  const RETAIN = { feucht: 0.5, hecke: 0.35, wald: 0.35, brache: 0.25, wiese: 0.1, acker: 0, hof: 0, bach: 0 };
  const FERT = t => t.t === 'acker' ? 0.55 : t.t === 'wiese' && t.dung ? 0.11 : 0;
  const FERT_P = t => t.t === 'acker' ? 0.045 : t.t === 'wiese' && t.dung ? 0.025 : 0;
  const FERT_K = t => t.t === 'acker' ? 0.22 : t.t === 'wiese' && t.dung ? 0.04 : 0;
  const wormIdx = t => (t.t === 'acker' ? 0.15 : t.t === 'bach' ? 0 : clamp(((t.org || 0) * 0.8 + ((t.st && t.st.hum.N) || 0) * 0.08) * 0.5)) * clamp(((t.ph || 6.5) - 3.8) / 1.6); // Regenwürmer meiden sauren Boden
  function fungiTarget(t) {
    const base = t.garten && !['hecke', 'wald'].includes(t.t) ? { jaeten: 0.1, mulchen: 0.35, wild: 0.3 }[t.garten.pflege || 'mulchen'] : { acker: 0.05, wiese: 0.4 * (1 - 0.5 * fettOf(t)), brache: Math.min(0.7, 0.2 + 0.08 * t.age), hecke: Math.min(0.85, 0.3 + 0.08 * t.age), wald: 0.9, feucht: 0.3, hof: 0.2, bach: 0 }[t.t];
    return base * (1 - 0.5 * Math.max(0, t.n - 0.5)) * (1 - 0.4 * Math.max(0, (t.P || 0) - 0.6)) * ((t.ph || 6.5) < 5.5 ? 1.1 : 1);  // auch viel Phosphor macht die Pilze überflüssig // viel Dünger schwächt die Mykorrhiza, in saurem Boden übernehmen Pilze mehr
  }
  const HEU = [0, 0.5, 0.62, 0.66];               // Anteil des Aufwuchses, der als Heu die Wiese verlässt, nach Zahl der Schnitte
  function exportFrac(t, world) {
    if (t.t === 'acker') return 0.8;            // Ernte verlässt das Tal
    if (t.t === 'wiese') return 0.4;            // Heu wird abgefahren
    return 0; // Was du selbst erntest, wird beim Ernten gebucht (ins Lager Vorrat)
  }

  // Sickerwasser und abgeschwemmte Erde fließen quer durch den Hang zum Bach. Was dazwischen wächst, hält einen Teil zurück.
  // live = false: nur Anzeige (nach einem Eingriff), nichts wird verändert. live = true: im Jahresschritt, mit Bilanz.
  // ---------- Wetter ----------
  // Jedes Jahr hat sein eigenes Wetter. Regen und Licht kommen von außen, aus Luftmassen weit über dem Tal.
  // Das Tal selbst macht nur sein Kleinklima. Hier ist das Wetter eine Statistik: meist gewöhnlich, manchmal extrem.
  const NORMAL_WETTER = { regen: 1, licht: 1, art: null };
  function gauss(world) { const u = Math.max(1e-9, rng(world)), v = rng(world); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function drawWetter(world) {
    const gw = world.gast && world.gast.wetterJ && world.gast.wetterJ[world.year];   // ein Gast-Tal bekommt das Wetter, das der Nachbar in diesem Jahr hatte
    if (gw) { world.wetter = { ...gw, year: world.year }; return world.wetter; }
    let regen = clamp(1 + 0.15 * gauss(world), 0.62, 1.4), licht = clamp(1 - 0.35 * (regen - 1) + 0.05 * gauss(world), 0.78, 1.22), art = null;
    const x = rng(world);
    if (x < 0.05) { regen = 0.56 + rng(world) * 0.08; licht = 1.15 + rng(world) * 0.06; art = 'duerre'; }
    else if (x < 0.09) { regen = 1.4 + rng(world) * 0.1; licht = 0.8 + rng(world) * 0.05; art = 'nass'; }
    else if (x < 0.15) art = 'starkregen';
    else if (x < 0.23) art = 'sturm';                                        // Winterstürme
    world.wetter = { regen, licht, art, year: world.year };
    return world.wetter;
  }
  const wetter = world => world.wetter || NORMAL_WETTER;
  function wetterName(W) {
    if (!W) return 'Ein gewöhnliches Jahr';
    if (W.art === 'duerre') return 'Ein Dürrejahr';
    if (W.art === 'nass') return 'Ein sehr nasses Jahr';
    if (W.art === 'sturm') return 'Ein Jahr mit schweren Winterstürmen';
    const a = [W.regen < 0.87 ? 'trockenes' : W.regen > 1.13 ? 'nasses' : '', W.licht > 1.07 ? 'sonniges' : W.licht < 0.93 ? 'trübes' : ''].filter(Boolean);
    return (a.length ? 'Ein ' + a.join(', ') + ' Jahr' : 'Ein gewöhnliches Jahr') + (W.art === 'starkregen' ? ' mit Starkregen im Sommer' : '');
  }
  function wetterKurz(W) {
    if (!W) return '';
    if (W.art === 'duerre') return 'Dürre'; if (W.art === 'nass') return 'sehr nass';
    const a = [W.regen < 0.87 ? 'trocken' : W.regen > 1.13 ? 'nass' : '', W.licht > 1.07 ? 'sonnig' : W.licht < 0.93 ? 'trüb' : '', W.art === 'starkregen' ? 'Gewitter' : '', W.art === 'sturm' ? 'Sturm' : ''].filter(Boolean);
    return a.join(', ');
  }
  // Wie nass ein Boden in diesem Jahr ist: Sand und flachgründiger Kalk trocknen schneller aus als Auelehm
  const dryness = i => { const g = GEO[geoOf(i)]; return 0.25 + 0.3 * g.sand - 0.2 * g.ton + (geoOf(i) === 'kalk' ? 0.12 : 0); };
  function applyWetter(world) {
    const W = wetter(world);
    world.tiles.forEach((t, i) => { if (t.t === 'bach') return; if (t.w0 == null) t.w0 = t.water; t.water = clamp(t.w0 + (W.regen - 1) * dryness(i)); });
  }
  // ---------- Wasser (K6a) ----------
  // Ein eigener Kreislauf mit Bilanz, gerechnet in Millimetern Wasser je Fläche und Jahr.
  // Regen fällt; ein Teil bleibt an den Blättern hängen und verdunstet. Was durchkommt, versickert oder fließt ab.
  // Der Boden hält Wasser, Ton und vor allem Humus wie ein Schwamm. Pflanzen ziehen es heraus und geben es über die Blätter ab;
  // ist der Boden trocken, schließen sie ihre Spaltöffnungen. Was der Boden nicht halten kann, sickert ins Grundwasser,
  // und aus dem Grundwasser speisen Quellen den Bach und die nassen Senken. Pflanzen und Tiere sind Puffer, durch die viel Wasser fließt.
  const W_REGEN = 800, TEICH_A = 0.3, K_BASIS = 0.35, K_TIER = 0.3, TIER_UMSATZ = 30;
  const W_INT = { wald: 0.25, hecke: 0.18, brache: 0.12, wiese: 0.1, feucht: 0.1, acker: 0.05, hof: 0.05 };   // was an den Blättern hängen bleibt
  const W_ET = { wald: 1, hecke: 1, brache: 1, wiese: 1, feucht: 1.1, acker: 0.95, hof: 0.7 };    // wie viel die Pflanzen im Sommer abgeben könnten
  const W_AB = { acker: 0.12, hof: 0.3, wiese: 0.03, brache: 0.02, feucht: 0.02, hecke: 0.01, wald: 0.01 };   // was auf der Oberfläche abfließt
  const cOf = (t, p) => (t.st && t.st[p] && t.st[p].C) || 0;
  const bodenKap = (t, i) => { const g = GEO[geoOf(i)]; return Math.max(40, 120 + 150 * g.ton - 60 * g.sand + 0.6 * cOf(t, 'hum') + (t.t === 'wald' ? 60 : t.t === 'hecke' ? 35 : 0) - (geoOf(i) === 'kalk' ? 30 : 0)) + 10 * (t.moos || 0); };   // v0.82: Moospolster halten Wasser   // tiefe Wurzeln reichen weiter
  const lebWasser = t => 0.087 * cOf(t, 'holz') + 0.5 * cOf(t, 'leb');   // Wasser in Holz, Blättern und Wurzeln
  const teichWasser = t => t.pond && t.teich ? (t.teich.fuell == null ? 1 : t.teich.fuell) * 1000 * TEICH_A : 0;
  function wasserVorrat(world) { const WS = world.wasser || {}; return world.tiles.reduce((a, t) => a + (t.bw || 0) + (t.lw || 0) + teichWasser(t), 0) + (WS.gw || 0) + (WS.tiere || 0); }
  function wasserJahr(world, events, silent) {
    const W = wetter(world), T = world.tiles, WS = world.wasser || (world.wasser = {});
    const P = W_REGEN * W.regen, sonne = W.licht, stark = W.art === 'starkregen' ? 2 : 1;
    const tierC = Object.values(world.tiere || {}).reduce((a, b) => a + Math.max(0, b.C || 0), 0);
    // Fehlt etwas (ein neues Tal, ein älterer Spielstand), beginnt es so, wie es in einem gewöhnlichen Jahr wäre
    T.forEach((t, i) => { if (t.t === 'bach') return; if (t.w0 == null) t.w0 = t.water; if (t.bw == null) t.bw = 0.65 * bodenKap(t, i); if (t.lw == null) t.lw = lebWasser(t); if (t.pond && t.teich && t.teich.fuell == null) t.teich.fuell = 1; });
    if (WS.gw == null) { WS.gw = T.length * 70 / K_BASIS; WS.tiere = K_TIER * tierC; }
    const v0 = wasserVorrat(world), B = { regen: 0, blaetter: 0, verdunstung: 0, teich: 0, bach: 0, tiere: 0, versickert: 0, quellen: 0, trinken: 0 };
    const Rv = T.map(() => 0); let zumBach = 0, gwNeu = 0;
    T.forEach((t, i) => {
      B.regen += P;
      if (t.t === 'bach') { zumBach += P; return; }   // auf den Bach fällt der Regen gleich ins Wasser
      const teich = t.pond && t.teich, fl = teich ? 1 - TEICH_A : 1, S = bodenKap(t, i);
      // Der Winter in einem Schritt, der Sommer Monat für Monat: Winterregen füllt den Boden, im Sommer zehren die Pflanzen daran
      const etp = 550 * sonne * (W_ET[t.t] || 0.9) * fl, ab = Math.min(0.6, ((W_AB[t.t] || 0.03) + 0.3 * (t.weg || 0)) * stark);   // auf Wegen und kahlem Boden fließt mehr ab
      let bw = t.bw, R = 0, I = 0, et = 0, perc = 0, etS = 0, etpS = 0;
      for (let m = 0; m < 7; m++) {
        const pm = P * fl * (m === 0 ? 0.45 : 0.55 / 6), em = etp * (m === 0 ? 0.15 : 0.85 / 6);
        const Im = pm * (W_INT[t.t] || 0.1) * (m === 0 && t.t !== 'wald' && t.t !== 'hecke' ? 0.5 : 1), Th = pm - Im, Rm = Th * ab;   // Blätter halten einen Teil, er verdunstet gleich wieder
        bw += Th - Rm; I += Im; R += Rm;
        const e = Math.min(bw, em * clamp(bw / (0.65 * S))); bw -= e; et += e; if (m > 0) { etS += e; etpS += em; }   // trockener Boden: die Spaltöffnungen schließen
        if (t.t === 'feucht' && bw < S) { const q = Math.min(S - bw, Math.max(0, WS.gw) * 0.002); bw += q; WS.gw -= q; B.quellen += q; }   // in nassen Senken steht das Grundwasser bis oben
        const pc = Math.max(0, bw - S) + (m === 0 ? 0.05 : 0.01) * Math.max(0, bw - 0.5 * S); bw -= pc; perc += pc;
      }
      gwNeu += perc;
      const dl = Math.min(lebWasser(t) - t.lw, bw); bw -= dl; t.lw += dl;   // wächst das Leben, hält es mehr Wasser; stirbt es, kommt es in den Boden zurück
      t.bw = bw; t.ts = +(etpS > 0 ? etS / etpS : 1).toFixed(3); Rv[i] = R; t.wFluss = { regen: P * fl, blaetter: I, pflanzen: et, ab: R, sicker: perc };   // zum Anschauen
      B.blaetter += I; B.verdunstung += et; B.versickert += perc;
      const th = clamp(bw / S); if (t.wq == null) t.wq = th;
      t.water = clamp(t.w0 + 0.5 * (th - t.wq)); t.wq += 0.1 * (th - t.wq);   // nasser oder trockener als sonst
    });
    // Teiche: Regen und Zulauf von den Nachbarflächen hinein; Verdunstung, Versickern und Überlauf hinaus
    T.forEach((t, i) => {
      if (!(t.pond && t.teich)) return;
      const K = t.teich, voll = 1000 * TEICH_A, am = NB[i].some(j => T[j].t === 'bach');
      let st = K.fuell * voll + P * TEICH_A;
      for (const j of NB[i]) if (T[j].t !== 'bach') { const z = Rv[j] * 0.25; st += z; Rv[j] -= z; }
      if (am && st < voll) { const z = Math.min(voll - st, zumBach * 0.05); st += z; zumBach -= z; }   // am Bach füllt er sich nach
      const ev = Math.min(st, 650 * sonne * TEICH_A), sick = Math.min(st - ev, 60 * TEICH_A); st -= ev + sick; gwNeu += sick; B.teich += ev;
      const ueber = Math.max(0, st - 1.1 * voll); st -= ueber; zumBach += ueber;
      K.fuell = st / voll;
    });
    zumBach += Rv.reduce((a, b) => a + b, 0);
    WS.gw += gwNeu; gwNeu = 0; { const basis = K_BASIS * Math.max(0, WS.gw); WS.gw -= basis; zumBach += basis; }   // die Quellen speisen den Bach
    // Tiere: sie trinken aus Quellen und Bach, und fast alles geht über Atem, Haut und Harn wieder hinaus
    const insC = Object.keys(world.tiere || {}).reduce((a, id) => a + (TIER[id] && TIER[id].body === 'insekt' ? Math.max(0, world.tiere[id].C || 0) : 0), 0);
    const tw = K_TIER * tierC, bedarf = TIER_UMSATZ * tw + Math.max(0, tw - WS.tiere);
    const vomBlatt = Math.min(B.blaetter * 0.5, TIER_UMSATZ * K_TIER * insC * 0.6); B.blaetter -= vomBlatt;   // Insekten trinken Tau und Tropfen von den Blättern, und wie alle anderen aus Bach und Teich
    let rest = bedarf - vomBlatt, ausTeich = 0;
    // ein Teich verliert viel mehr durch Verdunstung als durch Trinken: höchstens zwei Hundertstel im Jahr
    const teiche = T.filter(t => t.pond && t.teich && t.teich.fuell > 0.05);
    for (const t of teiche) { const voll = 1000 * TEICH_A, z = Math.min(rest * 0.3 / teiche.length, t.teich.fuell * voll * 0.02); t.teich.fuell -= z / voll; ausTeich += z; }
    rest -= ausTeich;
    const ausBach = Math.min(Math.max(0, zumBach), rest); zumBach -= ausBach; rest -= ausBach;
    const ausGw = Math.min(Math.max(0, WS.gw), rest); WS.gw -= ausGw;   // ist der Bach trocken, bleiben die Quellen
    const trinken = vomBlatt + ausTeich + ausBach + ausGw, dT = Math.min(tw - WS.tiere, trinken), abgabe = trinken - dT; WS.tiere += dT;
    const harn = abgabe * 0.4, nB = T.filter(t => t.t !== 'bach').length; T.forEach(t => { if (t.t !== 'bach') t.bw += harn / nB; });   // über Atem und Haut verdunstet es, mit dem Harn geht es in den Boden
    B.trinken = trinken; B.vomBlatt = vomBlatt; B.ausBach = ausBach; B.ausTeich = ausTeich; B.harn = harn; B.tiere = abgabe - harn;
    // Grundwasser: was versickert, füllt es; die Quellen geben langsam ab
    B.bach = zumBach; WS.Q = zumBach; WS.Qm = WS.Qm == null ? zumBach : WS.Qm + 0.15 * (zumBach - WS.Qm);
    world.bachPegel = +(zumBach / Math.max(1, WS.Qm)).toFixed(3);
    const v1 = wasserVorrat(world); WS.bilanz = B; WS.fehler = (v1 - v0) - (B.regen - B.blaetter - B.verdunstung - B.teich - B.bach - B.tiere);
    WS.jahr = world.year; WS.regen = W.regen;
    if (!silent && world.bachPegel < 0.6) events.push({ kind: 'loss', id: 'bachforelle', title: 'Der Bach führt wenig Wasser', cause: 'Nach dem trockenen Jahr ist das Grundwasser gesunken, die Quellen geben weniger. Die Forellen stehen dicht in den tiefen Stellen.', mag: 5 });
    if (!silent) for (const t of T) if (t.pond && t.teich && t.teich.fuell < 0.5 && !(WS.teichMeldung === world.year)) { WS.teichMeldung = world.year; events.push({ kind: 'loss', title: 'Der Teich ist geschrumpft', cause: 'Im heißen Sommer verdunstet mehr, als Regen und Zulauf bringen. Am Rand liegt Schlamm frei.', mag: 4 }); }
  }
  function wasserBericht(world) {
    const WS = world.wasser; if (!WS || !WS.bilanz) return null; const B = WS.bilanz, n = world.tiles.length;
    const boden = world.tiles.reduce((a, t, i) => t.t === 'bach' ? a : [a[0] + (t.bw || 0), a[1] + bodenKap(t, i)], [0, 0]);
    return { regen: B.regen / n, blaetter: B.blaetter / B.regen, verdunstung: B.verdunstung / B.regen, teich: B.teich / B.regen, bach: B.bach / B.regen, versickert: B.versickert / n,
      grundwasser: WS.gw / n, bodenFuelle: boden[1] > 0 ? boden[0] / boden[1] : 0, leben: world.tiles.reduce((a, t) => a + (t.lw || 0), 0) / n, tiere: WS.tiere / n, trinken: B.trinken / n, vomBlatt: (B.vomBlatt || 0) / n, ausBach: ((B.ausBach || 0) + (B.ausTeich || 0)) / n, tierAtem: B.tiere / n, harn: (B.harn || 0) / n, bachPegel: world.bachPegel, fehler: WS.fehler };
  }
  // Wachstum unter dem Wetter: Licht treibt die Photosynthese, Trockenheit und Staunässe bremsen sie
  function wachsF(world, t, i) {
    const W = wetter(world);
    const duerre = (1 - 0.2 * (t.fungi || 0)) * (t.ts != null ? clamp((0.95 - t.ts) * 1.2) : Math.pow(Math.max(0, 0.95 - W.regen), 1.3) * Math.max(0, 1.25 - (t.w0 != null ? t.w0 : t.water)) * (0.5 + 1.2 * dryness(i)) * 1.2);   // gibt der Boden nicht genug her, schließen die Pflanzen die Spaltöffnungen; Pilzgeflecht hilft
    const nass = t.t === 'feucht' ? 0 : Math.max(0, W.regen - 1.15) * Math.max(0, (t.w0 != null ? t.w0 : t.water) - 0.65) * 2.5;
    return clamp(Math.pow(W.licht, 0.7) * (1 - duerre - nass), 0.3, 1.3);
  }
 const leachF = world => Math.pow(wetter(world).regen, 1.3);                                   // Sickerwasser wächst schneller als der Regen
  const eroF = world => Math.pow(wetter(world).regen, 2) * (wetter(world).art === 'starkregen' ? 3 : 1); // Starkregen reißt Erde mit
  // Wie Tiergruppen auf das Wetter reagieren, sanft
  const WETTER_TIER = { Insekt: W => 1 + 0.35 * (W.licht - 1) - 0.15 * Math.max(0, W.regen - 1.15), Vogel: W => 1 + 0.2 * (W.licht - 1), Amphibie: W => 1 + 0.25 * (W.regen - 1), Weichtier: W => 1 + 0.4 * (W.regen - 1), Pilz: W => 1 + 0.4 * (W.regen - 1), Bodentier: W => 1 - 0.4 * Math.max(0, 0.9 - W.regen), Spinnentier: W => 1 + 0.15 * (W.licht - 1), Reptil: W => 1 + 0.3 * (W.licht - 1), Fisch: W => 1 - 0.5 * Math.max(0, 0.9 - W.regen) };

  const COVER = { acker: 1, wiese: 0.08, brache: 0.06, hecke: 0.04, wald: 0.03, feucht: 0.05, hof: 0.3 };
  const eroRate = (t, i) => 0.03 * GEO[geoOf(i)].eros * (COVER[t.t] || 0) * (1 + 2 * (t.weg || 0));   // auf verdichteten Wegen läuft Regen ab und nimmt Erde mit
  function take(t, e, amt) { const k = KEY[e].frei, a = Math.max(0, Math.min(amt, t[k] || 0)); t[k] = (t[k] || 0) - a; return a; }
  function routeLeach(world, live) {
    const T = world.tiles, Lg = live ? ledger(world) : null;
    let c = 0.35, cP = 0.3; // Zufluss von oben: recht sauber
    for (let y = 0; y < H; y++) {
      const bx = bachX(y);
      let load = 0, loadP = 0;
      for (let x = 0; x < W; x++) {
        if (x === bx) continue;
        const i = idx(x, y), t = T[i];
        let L = live ? take(t, 'N', t._leachN || 0) : t.n * LEACH[t.t] * leachF(world);
        let E = live ? take(t, 'P', (t.P || 0) * eroRate(t, i) * eroF(world)) : (t.P || 0) * eroRate(t, i) * eroF(world);
        const step = x < bx ? 1 : -1;
        for (let xx = x + step; xx !== bx; xx += step) {
          const u = T[idx(xx, y)], rt = u.garten && u.garten.pflege === 'jaeten' && ['brache', 'hof'].includes(u.t) ? 0.05 : RETAIN[u.t], ret = L * rt, retP = E * Math.min(0.8, rt * 1.6 + (u.t === 'wiese' ? 0.25 : 0)); // Grünstreifen fangen abgeschwemmte Erde
          if (live) { if (u.pond && u.st && u.st.wasser) { u.st.wasser.N += ret; u.st.wasser.P += retP; if (u.teich) { u.teich.zuP = (u.teich.zuP || 0) + retP; u.teich.mineral = (u.teich.mineral || 0) + retP * 0.5; } addTo(Lg.N.intern, 'teich-zulauf', ret); addTo(Lg.P.intern, 'teich-zulauf', retP); }
                      else { u.n += ret; u.P = (u.P || 0) + retP; addTo(Lg.N.intern, 'puffer', ret); addTo(Lg.P.intern, 'puffer', retP); } }
          L -= ret; E -= retP;
        }
        if (Math.abs(x - bx) > 3) { if (live) addTo(Lg.N.ab, 'grundwasser', L * 0.4); L *= 0.6; } // weit entfernt versickert ein Teil ins tiefe Grundwasser
        load += L; loadP += E;
      }
      if (T[idx(bx, y)].damm) {                                               // hinter dem Biberdamm setzen sich Schlamm und Nährstoffe im Teich ab
        const nb2 = [-1, 1].map(dx => bx + dx).filter(x => x >= 0 && x < W).map(x => idx(x, y)), pi = nb2.find(j => T[j].pond) ?? nb2.find(j => T[j].t === 'feucht');
        if (pi != null) { const u = T[pi], rN = load * 0.3, rP = loadP * 0.45, wq = u.pond && u.st && u.st.wasser;
          if (live) { if (wq) { u.st.wasser.N += rN; u.st.wasser.P += rP; if (u.teich) u.teich.zuP = (u.teich.zuP || 0) + rP; } else { u.n += rN; u.P = (u.P || 0) + rP; } addTo(Lg.N.intern, 'biberteich', rN); addTo(Lg.P.intern, 'biberteich', rP); }
          load -= rN; loadP -= rP; c *= 0.85; cP *= 0.8; }
      }
      let gas = 0;
      for (const dx of [-1, 1]) { const x = bx + dx; if (x >= 0 && x < W && T[idx(x, y)].t === 'feucht') { const r = Math.min(load, 0.08); load -= r; gas += r; } } // Ufer-Feuchtflächen veratmen Nitrat
      if (live) { addTo(Lg.N.ab, 'bach', load); addTo(Lg.N.ab, 'gas', gas); addTo(Lg.P.ab, 'bach', loadP); }
      const dil = Math.sqrt(wetter(world).regen);                       // mehr Regen, mehr Wasser im Bach: verdünnt
      let ausN = 0, ausP = 0; for (let x = 0; x < W; x++) { const u = T[idx(x, y)]; if (u.pond && u.teich) { ausN += u.teich.ausN || 0; ausP += u.teich.ausP || 0; } }   // was Teiche in den Bach abgeben (schon gebucht)
      c = clamp(c * 0.85 + (load + ausN) * 0.12 / dil, 0.1, 1);
      cP = clamp(cP * 0.85 + (loadP + ausP) * 3 / dil, 0.05, 1);
      T[idx(bx, y)].n = c; T[idx(bx, y)].P = cP; // am Bach nur Anzeige der Konzentration, kein Vorrat
    }
    world.bachN = c; world.bachP = cP;
    world.downN = clamp(0.45 * c + 0.55 * cP); // Algen wachsen mit Stickstoff und vor allem mit Phosphor
  }

  // ---------- Tiere als Träger von Stoffen ----------
  // Jede Art hat einen Körpervorrat. Sie frisst an einer Stelle und lässt Kot, Harn und am Ende ihren Körper an einer anderen.
  // Große Tiere tragen wenige große Lasten (Eimer), Insekten unzählige winzige (Tropfen). Was stirbt, frisst ein anderer oder es wird Streu.
  // mN: Stickstoff je Bestandseinheit, eat: Futter je Körper und Jahr, a: verdauter Anteil,
  // m: was im Jahr stirbt, gemessen am Körper. Blattläuse und Mücken haben mehrere Generationen im Jahr, bei ihnen stirbt ein Vielfaches.
  const BODY = { insekt: { N: 1, P: 0.09, K: 0.06, C: 5.5 }, wirbel: { N: 1, P: 0.25, K: 0.07, C: 4.5 }, wurm: { N: 1, P: 0.08, K: 0.06, C: 4.5 } };
  const BACHKOST = { N: 1, P: 0.12, K: 0.3, C: 10 };                                   // Algen und Detritus im Bach
  const TIER = {
    regenwurm: { mN: 1e-3, body: 'wurm', eat: 3, a: 0.2, m: 0.5, food: ['streu'], lvl: 1, move: 'lokal', casts: 0.5 },
    schnecke: { mN: 3e-4, body: 'wurm', eat: 8, a: 0.4, m: 1, food: ['kraut'], lvl: 1, pilz: 0.15, move: 'lokal' },
    feldmaus: { mN: 1.5e-4, body: 'wirbel', eat: 25, a: 0.5, m: 2, food: ['kraut'], lvl: 1, move: 'lokal' },
    reh: { mN: 3e-3, body: 'wirbel', eat: 12, a: 0.55, m: 0.2, food: ['kraut'], lvl: 1, pilz: 0.05, move: 'reh' },
    blattlaus: { mN: 1.3e-4, body: 'insekt', eat: 10, a: 0.4, m: 3, food: ['kraut'], lvl: 1, move: 'lokal' },
    wildbiene: { mN: 1.5e-4, body: 'insekt', eat: 6, a: 0.8, m: 0.9, food: ['bluete'], lvl: 1, move: 'nest' },
    hummel: { mN: 1.5e-4, body: 'insekt', eat: 6, a: 0.8, m: 0.9, food: ['bluete'], lvl: 1, move: 'nest' },
    schwebfliege: { mN: 1.2e-4, body: 'insekt', eat: 10, a: 0.8, m: 2, food: ['bluete'], lvl: 1, move: 'weit' },
    muecke: { mN: 1e-4, body: 'insekt', eat: 6, a: 0.5, m: 2.5, food: ['bach'], lvl: 1, move: 'ufer' },
    laufkaefer: { mN: 1e-4, body: 'insekt', eat: 6, a: 0.8, m: 1.2, food: ['schnecke', 'regenwurm', 'blattlaus', 'springschwanz'], lvl: 2, move: 'lokal' },
    springschwanz: { mN: 1.5e-5, body: 'insekt', eat: 6, a: 0.3, m: 1.5, food: ['streu'], lvl: 1, move: 'lokal' },   // v0.82: Springschwänze und Hornmilben in Moos und Streu
    marienkaefer: { mN: 1.4e-4, body: 'insekt', eat: 8, a: 0.8, m: 0.9, food: ['blattlaus'], lvl: 2, move: 'nachbar' },
    kreuzspinne: { mN: 1.6e-4, body: 'insekt', eat: 6, a: 0.8, m: 0.9, food: ['muecke', 'schwebfliege', 'wildbiene', 'blattlaus'], lvl: 2, move: 'lokal' },
    // Ameisen leben vom Honigtau der Läuse (also vom Saft der Pflanzen), von Samen und Resten
    ameise: { mN: 5e-4, body: 'insekt', eat: 5, a: 0.7, m: 0.6, food: ['kraut', 'streu'], lvl: 1, move: 'nest' },
    libelle: { mN: 3e-4, body: 'insekt', eat: 8, a: 0.8, m: 0.9, food: ['muecke'], lvl: 2, move: 'weit' },
    grasfrosch: { mN: 2e-3, body: 'wirbel', eat: 6, a: 0.8, m: 0.4, food: ['muecke', 'laufkaefer', 'schnecke', 'regenwurm'], lvl: 3, move: 'frosch' },
    feldlerche: { mN: 1e-5, body: 'wirbel', eat: 20, a: 0.7, m: 0.4, food: ['laufkaefer', 'blattlaus', 'kraut'], lvl: 3, move: 'lokal' },
    neuntoeter: { mN: 1e-5, body: 'wirbel', eat: 20, a: 0.8, m: 0.4, food: ['feldgrille', 'heupferd', 'laufkaefer', 'hummel', 'wildbiene', 'feldmaus'], lvl: 3, move: 'warte' },
    rotkehlchen: { mN: 1e-5, body: 'wirbel', eat: 20, a: 0.8, m: 0.4, food: ['regenwurm', 'laufkaefer', 'ameise'], lvl: 3, move: 'warte' },
    zaunkoenig: { mN: 5e-6, body: 'wirbel', eat: 20, a: 0.8, m: 0.45, food: ['springschwanz', 'laufkaefer', 'blattlaus', 'kreuzspinne'], lvl: 3, move: 'warte' },   // v0.82
    turmfalke: { mN: 3e-5, body: 'wirbel', eat: 15, a: 0.8, m: 0.3, food: ['feldgrille', 'heupferd', 'feldmaus'], lvl: 3, move: 'horst' },
    amsel: { mN: 1.2e-5, body: 'wirbel', eat: 20, a: 0.7, m: 0.5, food: ['regenwurm', 'laufkaefer', 'schnecke', 'frucht'], lvl: 3, move: 'warte' },
    eichelhaeher: { mN: 7e-5, body: 'wirbel', eat: 15, a: 0.7, m: 0.35, food: ['laufkaefer', 'frucht'], lvl: 3, move: 'warte' },
    // Krähen fressen auch Aas: tote Rehe, Mäuse, Frösche, und manchmal ein Lerchengelege
    rabenkraehe: { mN: 6e-5, body: 'wirbel', eat: 15, a: 0.75, m: 0.25, food: ['maikaefer', 'reh', 'feldmaus', 'regenwurm', 'laufkaefer', 'grasfrosch', 'feldlerche', 'kraut'], lvl: 4, move: 'horst' },
    ringelnatter: { mN: 2e-5, body: 'wirbel', eat: 5, a: 0.8, m: 0.2, food: ['grasfrosch', 'feldmaus'], lvl: 4, move: 'frosch' },
    haussperling: { mN: 1e-5, body: 'wirbel', eat: 20, a: 0.6, m: 0.5, food: ['blattlaus', 'laufkaefer', 'kraut'], lvl: 3, move: 'horst' },
    hausrotschwanz: { mN: 1e-5, body: 'wirbel', eat: 20, a: 0.8, m: 0.5, food: ['laufkaefer', 'muecke', 'schwebfliege'], lvl: 3, move: 'horst' },
    mauersegler: { mN: 1.5e-5, body: 'wirbel', eat: 20, a: 0.8, m: 0.3, food: ['muecke', 'blattlaus', 'schwebfliege'], lvl: 2, move: 'horst' },
    star: { mN: 1.5e-5, body: 'wirbel', eat: 20, a: 0.7, m: 0.5, food: ['maikaefer', 'feldgrille', 'regenwurm', 'laufkaefer', 'frucht'], lvl: 3, move: 'horst' },
    dohle: { mN: 4e-5, body: 'wirbel', eat: 15, a: 0.7, m: 0.3, food: ['maikaefer', 'laufkaefer', 'regenwurm', 'kraut'], lvl: 3, move: 'horst' },
    elster: { mN: 4e-5, body: 'wirbel', eat: 15, a: 0.75, m: 0.35, food: ['laufkaefer', 'regenwurm', 'amsel', 'haussperling', 'frucht'], lvl: 4, move: 'warte' },
    ringeltaube: { mN: 4e-5, body: 'wirbel', eat: 15, a: 0.6, m: 0.4, food: ['kraut', 'frucht'], lvl: 1, move: 'warte' },
    lachmoewe: { mN: 3e-5, body: 'wirbel', eat: 15, a: 0.75, m: 0.3, food: ['regenwurm', 'laufkaefer', 'feldmaus', 'bach'], lvl: 3, move: 'ufer' },
    moenchsgrasmuecke: { mN: 1e-5, body: 'wirbel', eat: 20, a: 0.7, m: 0.5, food: ['blattlaus', 'laufkaefer', 'frucht'], lvl: 3, move: 'warte' },
    singdrossel: { mN: 1.5e-5, body: 'wirbel', eat: 20, a: 0.7, m: 0.5, food: ['schnecke', 'regenwurm', 'frucht'], lvl: 2, move: 'warte' },
    buchfink: { mN: 1e-5, body: 'wirbel', eat: 20, a: 0.6, m: 0.5, food: ['blattlaus', 'laufkaefer', 'frucht'], lvl: 3, move: 'warte' },
    kuckuck: { mN: 2.5e-5, body: 'wirbel', eat: 15, a: 0.8, m: 0.3, food: ['heupferd', 'feldgrille', 'laufkaefer', 'maikaefer', 'blattlaus'], lvl: 3, move: 'weit' },   // Raupen der Falter haben im Modell keine eigene Masse
    stockente: { mN: 1e-4, body: 'wirbel', eat: 12, a: 0.6, m: 0.35, food: ['schnecke', 'muecke', 'kraut', 'bach'], lvl: 2, move: 'ufer' },
    graugans: { mN: 3e-4, body: 'wirbel', eat: 12, a: 0.35, m: 0.2, food: ['kraut'], lvl: 1, move: 'ufer' },
    graureiher: { mN: 1.5e-4, body: 'wirbel', eat: 10, a: 0.8, m: 0.25, food: ['bachforelle', 'rotfeder', 'grasfrosch', 'feldmaus', 'bach'], lvl: 4, move: 'frosch' },
    storch: { mN: 4e-4, body: 'wirbel', eat: 10, a: 0.8, m: 0.2, food: ['grasfrosch', 'feldmaus', 'regenwurm', 'laufkaefer'], lvl: 4, move: 'horst' },
    maeusebussard: { mN: 8e-5, body: 'wirbel', eat: 12, a: 0.8, m: 0.2, food: ['feldmaus', 'regenwurm', 'laufkaefer', 'grasfrosch', 'reh'], lvl: 4, move: 'horst' },
    baumfalke: { mN: 2.5e-5, body: 'wirbel', eat: 15, a: 0.8, m: 0.25, food: ['libelle', 'mauersegler', 'feldlerche'], lvl: 4, move: 'horst' },
    uhu: { mN: 2e-4, body: 'wirbel', eat: 10, a: 0.8, m: 0.15, food: ['feldmaus', 'igel', 'rabenkraehe', 'stockente', 'ringeltaube'], lvl: 5, move: 'horst' },
    igel: { mN: 8e-5, body: 'wirbel', eat: 15, a: 0.75, m: 0.4, food: ['feldgrille', 'maikaefer', 'laufkaefer', 'regenwurm', 'schnecke'], lvl: 3, move: 'nachbar' },
    fuchs: { mN: 6e-4, body: 'wirbel', eat: 10, a: 0.8, m: 0.3, food: ['feldmaus', 'feldhase', 'regenwurm', 'laufkaefer', 'igel', 'feldlerche', 'reh', 'frucht'], lvl: 4, move: 'warte' },
    steinmarder: { mN: 1.5e-4, body: 'wirbel', eat: 12, a: 0.8, m: 0.3, food: ['feldmaus', 'haussperling', 'amsel', 'eichhoernchen', 'frucht'], lvl: 4, move: 'horst' },
    wildschwein: { mN: 6e-3, body: 'wirbel', eat: 10, a: 0.5, m: 0.35, food: ['maikaefer', 'regenwurm', 'feldmaus', 'kraut', 'frucht'], lvl: 2, pilz: 0.1, move: 'reh' },
    rothirsch: { mN: 1.2e-2, body: 'wirbel', eat: 10, a: 0.55, m: 0.15, food: ['kraut'], lvl: 1, pilz: 0.03, move: 'reh' },
    wisent: { mN: 5e-2, body: 'wirbel', eat: 9, a: 0.55, m: 0.08, food: ['kraut'], lvl: 1, pilz: 0.03, move: 'reh' },
    wolf: { mN: 1.4e-3, body: 'wirbel', eat: 10, a: 0.8, m: 0.2, food: ['reh', 'wildschwein', 'rothirsch', 'ziege', 'schaf', 'schwein', 'kuh', 'pferd'], lvl: 4, move: 'weit' },
    ziege: { mN: 6e-3, body: 'wirbel', eat: 9, a: 0.6, m: 0.1, food: ['kraut', 'futter'], lvl: 1, move: 'herde', herde: 1 },
    schaf: { mN: 7e-3, body: 'wirbel', eat: 9, a: 0.6, m: 0.1, food: ['kraut', 'futter'], lvl: 1, move: 'herde', herde: 1 },
    schwein: { mN: 1.2e-2, body: 'wirbel', eat: 8, a: 0.75, m: 0.15, food: ['regenwurm', 'kraut', 'frucht', 'futter'], lvl: 2, move: 'herde', herde: 1 },
    kuh: { mN: 7e-2, body: 'wirbel', eat: 6, a: 0.6, m: 0.08, food: ['kraut', 'futter'], lvl: 1, move: 'herde', herde: 1 },
    pferd: { mN: 5e-2, body: 'wirbel', eat: 7, a: 0.5, m: 0.08, food: ['kraut', 'futter'], lvl: 1, move: 'herde', herde: 1 },
    gans: { mN: 7e-4, body: 'wirbel', eat: 12, a: 0.6, m: 0.12, food: ['kraut', 'futter'], lvl: 1, move: 'herde', herde: 1 },
    // Hühner: scharren im Auslauf, bekommen auf Wunsch Körner, legen Eier, ihr Mist geht halb in den Kompost
    huhn: { mN: 2.4e-4, body: 'wirbel', eat: 16, a: 0.5, m: 0.15, food: ['laufkaefer', 'regenwurm', 'schnecke', 'kraut', 'futter'], lvl: 3, move: 'hof', hof: 1 },
    bachforelle: { mN: 5e-5, body: 'wirbel', eat: 8, a: 0.8, m: 0.35, food: ['muecke', 'bach'], lvl: 2, move: 'bach' },
    feldhase: { mN: 5e-4, body: 'wirbel', eat: 10, a: 0.5, m: 0.5, food: ['kraut'], lvl: 1, move: 'lokal' },
    rotfeder: { mN: 3e-5, body: 'wirbel', eat: 8, a: 0.7, m: 0.4, food: ['muecke', 'teich', 'kraut'], lvl: 2, move: 'lokal', wasser: true },
    schleie: { mN: 6e-5, body: 'wirbel', eat: 8, a: 0.7, m: 0.3, food: ['schnecke', 'muecke', 'schlamm'], lvl: 2, move: 'lokal', wasser: true },
    hecht: { mN: 3e-4, body: 'wirbel', eat: 6, a: 0.8, m: 0.25, food: ['rotfeder', 'schleie', 'barsch', 'grasfrosch'], lvl: 4, move: 'lokal', wasser: true },
    barsch: { mN: 1e-4, body: 'wirbel', eat: 7, a: 0.75, m: 0.3, food: ['muecke', 'teich', 'rotfeder'], lvl: 3, move: 'lokal', wasser: true },
    maulwurf: { mN: 1.5e-5, body: 'wirbel', eat: 25, a: 0.8, m: 0.5, food: ['maikaefer', 'regenwurm', 'laufkaefer'], lvl: 3, move: 'lokal' },
    eichhoernchen: { mN: 3e-5, body: 'wirbel', eat: 15, a: 0.7, m: 0.4, food: ['frucht', 'kraut'], lvl: 1, pilz: 0.25, move: 'warte' },
    // K5: Maikäfer (die Zahl zählt Engerlinge und Käfer), Feldgrille und Grünes Heupferd
    maikaefer: { mN: 2e-4, body: 'insekt', eat: 4, a: 0.4, m: 0.5, food: ['kraut'], lvl: 1, move: 'lokal' },
    feldgrille: { mN: 1.5e-4, body: 'insekt', eat: 6, a: 0.6, m: 1, food: ['kraut', 'blattlaus'], lvl: 2, move: 'lokal' },
    heupferd: { mN: 2.5e-4, body: 'insekt', eat: 6, a: 0.75, m: 1, food: ['blattlaus', 'muecke', 'schwebfliege', 'kraut'], lvl: 2, move: 'lokal' },
    // K5b: weitere Räuber. Der Luchs jagt auch Füchse, darum steht er eine Stufe höher; der Habicht schlägt auch Krähen und Elstern
    luchs: { mN: 2e-3, body: 'wirbel', eat: 10, a: 0.8, m: 0.15, food: ['reh', 'feldhase', 'fuchs', 'wildschwein', 'rothirsch', 'eichhoernchen'], lvl: 5, move: 'weit' },
    baummarder: { mN: 1.4e-4, body: 'wirbel', eat: 12, a: 0.8, m: 0.3, food: ['eichhoernchen', 'feldmaus', 'amsel', 'buchfink', 'singdrossel', 'frucht', 'laufkaefer'], lvl: 4, move: 'horst' },
    wildkatze: { mN: 4.5e-4, body: 'wirbel', eat: 12, a: 0.8, m: 0.25, food: ['feldmaus', 'feldhase', 'amsel', 'grasfrosch', 'eichhoernchen'], lvl: 4, move: 'warte' },
    dachs: { mN: 1.2e-3, body: 'wirbel', eat: 10, a: 0.6, m: 0.2, food: ['regenwurm', 'maikaefer', 'feldmaus', 'laufkaefer', 'frucht', 'kraut'], lvl: 3, pilz: 0.05, move: 'nachbar' },
    habicht: { mN: 1e-4, body: 'wirbel', eat: 12, a: 0.8, m: 0.2, food: ['ringeltaube', 'eichelhaeher', 'rabenkraehe', 'elster', 'amsel', 'star', 'singdrossel', 'eichhoernchen', 'feldhase'], lvl: 5, move: 'horst' },
    sperber: { mN: 2e-5, body: 'wirbel', eat: 15, a: 0.8, m: 0.3, food: ['haussperling', 'buchfink', 'amsel', 'feldlerche', 'rotkehlchen', 'zaunkoenig', 'moenchsgrasmuecke', 'star', 'singdrossel'], lvl: 4, move: 'warte' },
    rotmilan: { mN: 1e-4, body: 'wirbel', eat: 12, a: 0.8, m: 0.2, food: ['feldmaus', 'regenwurm', 'grasfrosch', 'reh', 'maikaefer', 'laufkaefer', 'feldhase'], lvl: 4, move: 'horst' },
    waldkauz: { mN: 5e-5, body: 'wirbel', eat: 15, a: 0.8, m: 0.25, food: ['feldmaus', 'amsel', 'buchfink', 'grasfrosch', 'laufkaefer', 'maikaefer', 'regenwurm'], lvl: 4, move: 'horst' },
  };
  const TIERGRUPPEN = [['Regenwürmer und Schnecken', ['regenwurm', 'schnecke']], ['Springschwänze und Milben', ['springschwanz']], ['Insekten und Spinnen', ['blattlaus', 'wildbiene', 'hummel', 'schwebfliege', 'laufkaefer', 'marienkaefer', 'kreuzspinne', 'ameise', 'feldgrille', 'heupferd', 'maikaefer']], ['Mücken und Libellen', ['muecke', 'libelle']], ['Mäuse', ['feldmaus']], ['Rehe, Hirsche, Wisente und Wildschweine', ['reh', 'rothirsch', 'wisent', 'wildschwein']], ['Igel, Maulwürfe und Eichhörnchen', ['igel', 'maulwurf', 'eichhoernchen']], ['Füchse, Marder, Katzen, Dachse, Luchse und Wölfe', ['fuchs', 'steinmarder', 'baummarder', 'wildkatze', 'dachs', 'luchs', 'wolf']], ['Hühner', ['huhn']], ['Ziegen, Schafe und Gänse', ['ziege', 'schaf', 'gans']], ['Schweine und Kühe', ['schwein', 'kuh']], ['Frösche, Schlangen und Fische', ['grasfrosch', 'ringelnatter', 'bachforelle', 'rotfeder', 'schleie', 'hecht']], ['Feldhasen', ['feldhase']],
    ['Singvögel und Tauben', ['feldlerche', 'neuntoeter', 'rotkehlchen', 'zaunkoenig', 'amsel', 'haussperling', 'hausrotschwanz', 'mauersegler', 'star', 'moenchsgrasmuecke', 'singdrossel', 'buchfink', 'kuckuck', 'ringeltaube']],
    ['Rabenvögel', ['eichelhaeher', 'rabenkraehe', 'elster', 'dohle']], ['Wasservögel', ['stockente', 'graugans', 'graureiher', 'storch', 'lachmoewe']], ['Greifvögel und Eulen', ['turmfalke', 'maeusebussard', 'baumfalke', 'uhu', 'habicht', 'sperber', 'rotmilan', 'waldkauz']]];
  // Tod und Verderben: Wird eine Art sehr dicht, springen Parasiten, Pilze und Krankheiten leicht von einem zum nächsten.
  // [wie stark der Einbruch ist, was geschieht]
  const SEUCHE = {
    blattlaus: [0.7, 'Ein Pilz geht durch die Kolonien. Danach sitzen die Läuse weiß und starr an den Blättern.'],
    feldmaus: [0.6, 'Nach dem Gipfel kommt der Einbruch: Hunger, Enge und Krankheit in den Bauen.'],
    reh: [0.4, 'Zu viele Rehe auf zu wenig Fläche. Parasiten und Krankheit dünnen den Bestand aus.'],
    schnecke: [0.5, 'Ein winziger Fadenwurm befällt die Schnecken und tötet viele.'],
    laufkaefer: [0.3, 'Ein Pilz befällt die Käfer im Boden.'],
    marienkaefer: [0.4, 'Eine Schlupfwespe legt ihre Eier in die Käfer.'],
    kreuzspinne: [0.3, 'Wegwespen und Schlupfwespen legen ihre Eier in die Spinnen.'],
    wildbiene: [0.35, 'Kuckucksbienen und Milben in den Nestern. Viele Brutzellen bleiben leer.'],
    hummel: [0.35, 'Kuckuckshummeln übernehmen Nester, Parasiten breiten sich aus.'],
    schwebfliege: [0.4, 'Schlupfwespen befallen die Larven.'],
    muecke: [0.4, 'Krankheit in den Larven im Bach.'],
    grasfrosch: [0.4, 'Viele Frösche auf engem Raum: Pilze und Viren breiten sich aus.'],
    feldlerche: [0.3, 'Viele Vögel auf engem Raum: Parasiten breiten sich aus.'],
    neuntoeter: [0.3, 'Viele Vögel auf engem Raum: Parasiten breiten sich aus.'],
    rotkehlchen: [0.3, 'Viele Vögel auf engem Raum: Parasiten breiten sich aus.'],
    amsel: [0.35, 'Das Usutu-Virus, von Stechmücken übertragen, geht durch die Amseln. In warmen Sommern sterben viele.'],
    wildschwein: [0.4, 'Viele Wildschweine auf engem Raum: Parasiten und Krankheit breiten sich aus.'],
    fuchs: [0.5, 'Die Räude, eine Milbe, geht durch die Füchse. Viele verlieren ihr Fell und sterben im Winter.'],
    haussperling: [0.3, 'Viele Spatzen auf engem Raum: Parasiten und Krankheit breiten sich aus.'],
    star: [0.3, 'Viele Stare auf engem Raum: Parasiten breiten sich aus.'],
    igel: [0.3, 'Lungenwürmer und Hunger nach einem trockenen Sommer.']
  };
  // ---------- Altersklassen (K5) ----------
  // Säugetiere, Vögel, Amphibien und Reptilien: Junge (in diesem Jahr geboren), Erwachsene und Alte, als Anteile am Bestand.
  // Junge und Alte sterben eher; wo Räuber jagen, trifft es sie noch öfter. Nur Erwachsene bekommen Junge. Viele Alte machen es Krankheiten leichter.
  // Der Bestand selbst bleibt eine Zahl, die Körper der Tiere im Stoffkreislauf ändern sich dadurch nicht.
  const ALTER_GR = { 'Säugetier': 1, Vogel: 1, Amphibie: 1, Reptil: 1 };
  const REIFE = { luchs: 2, dachs: 2, habicht: 2, rotmilan: 2, baummarder: 2, wolf: 2, rothirsch: 2, uhu: 2, storch: 3, graureiher: 2, biber: 2, graugans: 2, maeusebussard: 2, ringelnatter: 3, grasfrosch: 2 };   // Jahre bis zum ersten Nachwuchs
  const ALTER_L = { luchs: 8, wildkatze: 5, baummarder: 4, dachs: 6, habicht: 6, sperber: 3, rotmilan: 8, waldkauz: 5, feldmaus: 0.8, maulwurf: 2, igel: 3, feldhase: 3, eichhoernchen: 3, uhu: 12, storch: 10, biber: 8, graugans: 8, graureiher: 8, maeusebussard: 8, grasfrosch: 3, ringelnatter: 6, abendsegler: 4 };   // Jahre als Erwachsene
  const alterL = id => ALTER_L[id] || (TIER[id] ? clamp(1.5 + 2.2 * Math.log10(TIER[id].mN / 1e-5), 1, 10) : 2.5);   // größere Tiere leben länger
  const hatAlter = s => !!(s && ALTER_GR[s.group]) && s.id !== 'wisent' && !['rotfeder', 'schleie', 'barsch', 'hecht'].includes(s.id);
  const alterVon = (world, id) => (world.alter && world.alter[id]) || [0.25, 0.6, 0.15];
  const alterF = (world, s) => hatAlter(s) ? 0.7 + 0.3 * clamp(alterVon(world, s.id)[1] / 0.55, 0, 1.4) : 1;   // nur Erwachsene bekommen Junge
  const altAnteil = (world, s) => hatAlter(s) ? alterVon(world, s.id)[2] : 0;
  function alterJahr(world, s, P0, P1) {
    if (!hatAlter(s)) return;
    const AL = world.alter || (world.alter = {});
    if (P1 < 0.5) { delete AL[s.id]; return; }
    if (P0 < 0.5 || !AL[s.id]) { AL[s.id] = P0 < 0.5 ? [0.3, 0.6, 0.1] : [0.25, 0.6, 0.15]; return; }   // wer zuwandert, ist meist jung
    const A = AL[s.id], d = clamp(TIER[s.id] ? TIER[s.id].m : 0.35, 0.05, 0.85), dr = clamp((world.druck && world.druck[s.id]) || 0);
    const wv = [1.6 + 1.5 * dr, 0.6 - 0.4 * dr, 2.2 + 2 * dr], sw = A[0] * wv[0] + A[1] * wv[1] + A[2] * wv[2];   // Räuber nehmen die Leichten: Junge und Alte
    const S = A.map((a, k) => a * (1 - Math.min(0.95, d * wv[k] / Math.max(sw, 1e-9)))), rf = 1 / (REIFE[s.id] || 1), g = Math.min(0.9, 1 / alterL(s.id));
    const j1 = S[0] * (1 - rf), e1 = S[1] * (1 - g) + S[0] * rf, a1 = S[2] + S[1] * g, sur = (j1 + e1 + a1) * P0;
    const f = P1 >= sur ? 1 : P1 / Math.max(sur, 1e-9), J = j1 * P0 * f + Math.max(0, P1 - sur), E = e1 * P0 * f, Al = a1 * P0 * f, sm = J + E + Al;
    AL[s.id] = [J / sm, E / sm, Al / sm].map(v => +v.toFixed(4));
  }
  function alterZahl(world, id) { const P = world.pops[id] || 0, s = SP[id]; if (!hatAlter(s) || P < 0.5) return null; const A = alterVon(world, id); return { jung: P * A[0], erwachsen: P * A[1], alt: P * A[2] }; }

  // ---------- Maikäfer (K5) ----------
  // Die Engerlinge leben vier Jahre im Boden und fressen Wurzeln. Große Engerlinge fressen den kleinen die Wurzeln weg, darum bleibt ein Jahrgang stark,
  // und alle vier Jahre kommt ein Flugjahr. Pflug, Maulwurf, Wildschwein, Igel, Stare und Krähen und in nassen Jahren ein Pilz halten sie knapp.
  function maikaeferJahr(world, k, events, silent, hab) {
    if (!world.mk) { const p = world.pops.maikaefer || 0, ph = Math.abs((world.seed || 1) | 0) % 4; world.mk = { c: [0, 1, 2, 3].map(q => q === ph ? p * 0.8 : p * 0.2 / 3), flug: 0 }; }
    const M = world.mk, c = M.c, P0 = c.reduce((a, b) => a + b, 0), T = world.tiles;
    if (P0 < 0.5) {   // ein Flugjahr von nebenan legt Eier in die Wiesen
      M.c = c.map(() => 0); M.flug = 0; M.fj = 0;
      const umF = world.umland ? 0.05 + 0.95 * ((world.umland.t || {}).maikaefer || 0) : 1;
      if (k >= 1.5 && rng(world) < 0.35 * umF) M.c[0] = Math.min(k, 1.5 + k * 0.3);
      world.pops.maikaefer = M.c[0]; T.forEach(t => { t.enger = 0; t.mkFrass = 0; }); return;
    }
    const satt = world.satt && world.satt.maikaefer != null ? world.satt.maikaefer : 1, dr = clamp((world.druck && world.druck.maikaefer) || 0);
    const nass = wetter(world).regen > 1.2, pilz = nass ? 0.35 : 0;
    const hs = hab.reduce((a, b) => a + b, 0), acker = hs > 0 ? hab.reduce((a, v, i) => a + (T[i].t === 'acker' ? v : 0), 0) / hs : 0;   // auf Äckern trifft sie der Pflug
    const kk = Math.max(k, 0.5), sL = 0.62 * (0.6 + 0.4 * satt) * (1 - 0.35 * dr * clamp(P0 / kk)) * (1 - pilz) * (1 - 0.6 * acker);   // sind sie selten, suchen die Fressfeinde anderes
    const A = c[3] * 0.85 * (1 - 0.5 * pilz);   // die Ältesten schlüpfen im Frühling und fliegen im Mai
    const eier = A * 12 * Math.max(0, 1 - P0 / (2 * kk)) / (1 + (c[0] + c[1] + c[2]) / kk);
    M.c = [eier, c[0] * sL, c[1] * sL, c[2] * sL].map(v => +v.toFixed(4)); M.flug = +A.toFixed(3); M.fj = A >= Math.max(2, 0.3 * P0) ? 1 : 0;   // ein Flugjahr: viele Käfer auf einmal
    let P1 = M.c.reduce((a, b) => a + b, 0); if (P1 < 0.5) { M.c = [0, 0, 0, 0]; P1 = 0; }
    world.pops.maikaefer = P1;
    // Viele Engerlinge lassen eine Wiese schwächer wachsen; im Flugjahr fressen die Käfer an den Bäumen am Waldrand
    const fD = clamp(A / kk);
    T.forEach((t, i) => { t.enger = hab[i] > 0.02 ? +(clamp(P1 / (2 * kk)) * clamp(hab[i])).toFixed(3) : 0;
      const rand = t.t === 'hecke' ? 1 : t.t === 'wald' && t.rand ? Math.max(...t.rand) : 0; t.mkFrass = +(fD * rand).toFixed(3); });
    if (!silent && M.fj) events.push({ kind: 'gain', id: 'maikaefer', title: 'Ein Maikäferjahr', cause: 'Im Mai schwärmen in der Dämmerung Maikäfer um die Eichen und Buchen am Waldrand. Stare, Krähen und Igel werden satt. Die Weibchen legen ihre Eier in die Wiesen, dort fressen die Engerlinge vier Jahre lang Wurzeln.', mag: 5 });
    if (!silent && nass && P0 > 2) events.push({ kind: 'loss', id: 'maikaefer', title: 'Maikäfer: ein Pilz im Boden', cause: 'Im nassen Jahr wächst ein Pilz durch die Engerlinge. Sie werden weiß und hart. Die Toten werden Futter und Humus.', mag: 3 });
  }
  const bodyTarget = (world, id) => { const T = TIER[id], n = (id === 'maikaefer' && world.mk ? world.mk.c[0] * 0.15 + world.mk.c[1] * 0.5 + world.mk.c[2] + world.mk.c[3] * 1.2 : world.pops[id] || 0) * T.mN, o = {}; for (const e of ELEMENTS) o[e] = n * BODY[T.body][e]; return o; };
  function tiere(world) {
    const P = world.tiere || (world.tiere = {});
    if (Object.keys(P).length < Object.keys(TIER).length) {        // neue Arten (oder ein älterer Spielstand) bekommen ihren Körper
      const made = { N: 0, P: 0, K: 0, C: 0 };
      for (const id in TIER) if (!P[id]) { P[id] = bodyTarget(world, id); for (const e of ELEMENTS) made[e] += P[id][e]; }
      if (world.ledger && world.ledger.start) for (const e of ELEMENTS) world.ledger.start[e] = (world.ledger.start[e] || 0) + made[e]; // ein laufendes Jahr bekommt sie als Anfangsvorrat
    }
    return P;
  }
  const xyOf = i => [i % W, Math.floor(i / W)];
  const norm = a => { const s = a.reduce((x, y) => x + y, 0); return s > 0 ? a.map(v => v / s) : null; };
  // Wohin ein Tier trägt: Gewichte über die Kacheln
  function depositWeights(world, id, hab, ctx) {
    const T = world.tiles, mv = TIER[id].move, land = T.map(t => isStock(t) ? 1 : 0);
    const near = i => { const [x, y] = xyOf(i); return Math.abs(x - bachX(y)); };
    let d;
    if (mv === 'lokal') d = hab;
    else if (mv === 'nachbar') d = hab.map((v, i) => 0.4 * v + 0.6 * NB[i].reduce((a, j) => a + hab[j], 0) / NB[i].length);
    else if (mv === 'weit') { const s = hab.reduce((a, b) => a + b, 0) || 1, L = land.reduce((a, b) => a + b, 0); d = hab.map((v, i) => 0.5 * v / s + 0.5 * land[i] / L); }
    else if (mv === 'nest') d = T.map(t => ({ brache: 1, hecke: 0.8, hof: 0.8, wald: 0.5, wiese: 0.5 - 0.35 * fettOf(t), feucht: 0.2, acker: 0.05 }[t.t] || 0) * (0.5 + (t.dead || 0)));
    else if (mv === 'warte') d = T.map((t, i) => t.t === 'hecke' ? 1 : t.t === 'wald' && ctx[i].open >= 1 ? 0.8 : t.t === 'hof' ? 0.6 : t.t === 'brache' && t.wood > 0.3 ? 0.5 : 0);
    else if (mv === 'horst') d = T.map(t => t.t === 'hof' ? 1 : t.t === 'wald' ? 0.4 : 0);
    else if (mv === 'bach') return norm(T.map(t => t.t === 'bach' ? 1 : 0));
    else if (mv === 'hof') return norm(hofTiles(world));
    else if (mv === 'herde') {
      const Hf = (world.herden || {})[id];
      if (Hf && Hf.frei) { const eat = norm(herdTiles(world, id)), rest = norm(T.map((t, i) => (t.t === 'wald' || t.t === 'hecke' || (t.t === 'brache' && t.wood > 0.4)) && ctx[i].open >= 1 ? 1 : 0));   // halbwilde Herden ruhen am Waldrand: dort sammeln sich Nährstoffe
        if (eat && rest) return norm(eat.map((v, i) => 0.6 * v + 0.4 * rest[i])); }
      const base = norm(herdTiles(world, id)) || norm(hofTiles(world)), p = world.pferch;
      if (base && p != null && T[p] && T[p].pferch && !(Hf && Hf.frei)) return base.map((v, i) => 0.7 * v + (i === p ? 0.3 : 0));   // übers Jahr gerechnet: drei Jahreszeiten lang jede Nacht   // tagsüber auf der Weide, nachts im Pferch: so wandern Nährstoffe von der Weide auf die Pferchfläche
      return base;
    }            // Fische lassen alles im Wasser
    else if (mv === 'ufer') d = T.map((t, i) => { if (!isStock(t)) return 0; const k = near(i); return k > 3 ? 0 : (t.t === 'feucht' ? 2 : 1) / (k * k); });
    else if (mv === 'frosch') { const wet = T.map(t => t.t === 'feucht' ? 1 : 0), wood = T.map(t => t.t === 'wald' || t.t === 'hecke' ? 1 : 0); const a = norm(wet) || wet, b = norm(wood) || wood; d = a.map((v, i) => 0.5 * v + 0.5 * b[i]); }
    else if (mv === 'reh') { // Rehe lassen etwa die Hälfte dort, wo sie fressen, den Rest an Gehölzrändern, wo sie ruhen; in trockenen Jahren öfter am Wasser
      const dry = Math.max(0, 1 - wetter(world).regen);
      const rest = norm(T.map((t, i) => ((t.t === 'hecke' || t.t === 'wald' || (t.t === 'brache' && t.wood > 0.4)) && ctx[i].open >= 2 ? (t.t === 'wald' ? 1 : 0.8) : 0)
        + (isStock(t) && (near(i) === 1 || NB[i].some(j => T[j].pond)) ? dry * 3 : 0)));
      const feed = eatWeights(world, 'reh', hab, ctx);
      d = rest && feed ? rest.map((v, i) => 0.5 * v + 0.5 * feed[i]) : rest || feed || land;
    }
    return norm(d.map((v, i) => land[i] ? v : 0)) || norm(land);
  }
  const hofTiles = world => world.tiles.map(t => t.t === 'hof' ? 1 : t.auslauf ? 2 : 0);   // wo die Hühner scharren
  const KORN = { N: 1, P: 0.15, K: 0.2, C: 22 };
  function eatWeights(world, id, hab, ctx) {
    const T = world.tiles;
    if (TIER[id] && TIER[id].hof) return norm(hofTiles(world));
    if (TIER[id] && TIER[id].herde) return norm(herdTiles(world, id));
    if (id === 'reh') return norm(T.map((t, i) => ['wiese', 'brache', 'acker'].includes(t.t) ? (ctx[i].woodNb > 0.4 ? 1 : 0.35) : t.t === 'hecke' ? 0.5 : 0));
    return norm(hab.map((v, i) => isStock(T[i]) ? v : 0));
  }
  // ---------- Herden: Ziegen, Schafe, Schweine, Kühe ----------
  // flaeche: Weide je Tier in Flächen. geburt: Junge je Tier und Jahr mit Zucht. milch, fleisch: Nahrung. wolf: wie leicht der Wolf sie holt.
  const HERDE = {
    ziege: { name: 'Ziegen', eins: 'Ziege', jung: 'Böckchen', flaeche: 0.15, geburt: 1.2, milch: 0.15, fleisch: 0.6, wolf: 1, wurm: 1,
      info: 'Ziegen klettern, sind neugierig und fressen am liebsten Blätter und Zweige. Sie halten Hecken und Brachen offen und verbeißen junge Bäume.' },
    schaf: { name: 'Schafe', eins: 'Schaf', jung: 'Böcke', flaeche: 0.15, geburt: 1.1, milch: 0.08, fleisch: 0.7, wolf: 1, wurm: 1.2,
      info: 'Schafe grasen kurz und gleichmäßig und tragen Samen im Fell von Weide zu Weide. Allein sind sie unglücklich, sie brauchen die Herde.' },
    schwein: { name: 'Schweine', eins: 'Schwein', jung: 'Eber', flaeche: 0.3, geburt: 3, milch: 0, fleisch: 1.5, wolf: 0.3, wurm: 0.5,
      info: 'Schweine wühlen nach Wurzeln, Würmern und Eicheln. Früher wurden sie im Herbst in den Eichenwald getrieben. Wo sie wühlen, entsteht offener Boden.' },
    gans: { name: 'Gänse', eins: 'Gans', jung: 'Ganter', flaeche: 0.05, geburt: 2.5, milch: 0, fleisch: 0.4, wolf: 0.3, wurm: 0.6,
      info: 'Gänse grasen sehr kurz, am liebsten junges Gras und Klee, und brauchen Wasser in der Nähe. Sie sind wachsam und schnattern laut, wenn ein Fuchs kommt, aber der Fuchs holt sich trotzdem manche.' },
    kuh: { name: 'Kühe', eins: 'Kuh', jung: 'Jungstiere', flaeche: 1, geburt: 0.45, milch: 0.6, fleisch: 4, wolf: 0.2, wurm: 0.8,
      info: 'Kühe brauchen viel Weide und im Winter viel Heu. Ihre Fladen ernähren Dungkäfer und Fliegen. Eine Kuh allein ruft nach den anderen.' },
    pferd: { name: 'Pferde', eins: 'Pferd', jung: 'Junghengste', flaeche: 1, geburt: 0.35, milch: 0, fleisch: 3, wolf: 0.15, wurm: 0.8,
      info: 'Pferde grasen kurz und lange und fressen im Winter auch dürres Gras und Rinde. Wo sie ihre Äpfel ablegen, fressen sie nicht: Hohes Gras wächst neben kurzem, ein Mosaik im Kleinen. Sie wälzen sich und hinterlassen offene Stellen. Robuste Rassen wie Koniks leben das ganze Jahr draußen. Pferde sind Herdentiere und Fluchttiere, ein Pferd allein ist unruhig.' }
  };
  const nearHof = (world, i) => { const T = world.tiles, [x, y] = xyOf(i); return T.some((u, j) => u.t === 'hof' && Math.max(Math.abs(j % W - x), Math.abs(Math.floor(j / W) - y)) <= 2); };
  // Wo eine Herde frisst: auf den Weiden, und im freien Lauf auch rund um den Hof
  // Halbwild: Herden, die das ganze Jahr im ganzen Tal leben. Wo sie gern fressen und wie stark sie Gehölze verbeißen.
  const FREIW = { pferd: { wiese: 1, brache: 0.9, feucht: 0.7, wald: 0.2, hecke: 0.2, acker: 0.15 }, kuh: { wiese: 1, brache: 0.9, feucht: 0.8, wald: 0.3, hecke: 0.2, acker: 0.15 }, schaf: { wiese: 1, brache: 0.8, feucht: 0.3, hecke: 0.2, wald: 0.1, acker: 0.1 },
    ziege: { hecke: 1, brache: 0.9, wald: 0.5, wiese: 0.4, feucht: 0.2, acker: 0.05 }, schwein: { wald: 1, feucht: 0.8, brache: 0.5, wiese: 0.4, acker: 0.3, hecke: 0.3 },
    gans: { wiese: 1, feucht: 1, brache: 0.3, acker: 0.2 } };
  const BISS = { ziege: 0.6, kuh: 0.3, pferd: 0.2, schaf: 0.25, schwein: 0.1, gans: 0.02 };
  const freiH = world => Object.entries(world.herden || {}).filter(([, h]) => h.frei && h.n + h.jung > 0);
  const hatHerde = world => Object.values(world.herden || {}).some(H => H && !H.frei && (H.n || 0) + (H.jung || 0) > 0);   // eine Herde, die man nachts in den Pferch treiben kann
  function herdTiles(world, art) {
    const Hf = (world.herden || {})[art];
    if (Hf && Hf.frei) return world.tiles.map((t, i) => {
      if (t.fence && !t.weide) return 0;
      let v = (FREIW[art] || {})[t.t] || 0; if (t.garten) v = Math.min(v, 0.1);
      if (!v) return 0;
      const wasser = t.pond || NB[i].some(j => world.tiles[j].t === 'bach' || world.tiles[j].pond);
      if (art === 'gans' && !wasser) v *= 0.2;                                // Gänse bleiben nah am Wasser
      else if (!wasser) v *= 0.75;                                            // zum Trinken geht es täglich ans Wasser
      v *= 0.3 + 0.7 * clamp((t.growth || 0) / 0.3);                          // wo viel wächst, fressen sie am liebsten
      if (art !== 'ziege') v *= 1 - 0.8 * clamp(hedgeInfo(t).thorn * woodCover(t) * 2.5);   // dichte Dornen meiden alle, außer Ziegen
      return v;
    });
    return world.tiles.map((t, i) => {
      if (t.weide && !t.ruht) return 1;
      if (!world.freilauf || !nearHof(world, i)) return 0;
      if (t.t === 'wiese' || t.t === 'brache') return 0.6;
      if (t.t === 'hecke') return art === 'ziege' ? 0.8 : art === 'schwein' ? 0.3 : 0.1;
      if (t.t === 'wald') return art === 'schwein' ? 0.6 : art === 'ziege' ? 0.3 : 0;
      return 0;
    });
  }
  const TRITTW = { kuh: 1, pferd: 0.9, schwein: 0.8, schaf: 0.6, ziege: 0.5, gans: 0.4 };
  function stepHerden(world, events, silent) {
    const imPferch = hatHerde(world);
    for (const t of world.tiles) { t.tritt = (t.weg || 0) * 0.6 + (t.pferch && imPferch ? 0.5 : 0); t.biss = 0; t.hd = null; }   // Wege sind getretener Boden, im Pferch treten die Tiere jede Nacht
    const Hs = world.herden || (world.herden = {}), say = (kind, title, cause) => { if (!silent) events.push({ kind, title, cause, mag: 6 }); };
    for (const art in HERDE) {
      const H = Hs[art], D = HERDE[art]; if (!H || H.n + H.jung < 1) continue;
      const satt = world.satt && world.satt[art] != null ? world.satt[art] : 1, w0 = herdTiles(world, art);
      if (H.neu) { H.neu = false; say('gain', `${D.name} am Hof`, `${H.n} ${H.n === 1 ? D.eins : D.name} sind bei dir angekommen. ${D.info}`); }
      // Nachwuchs, wenn ein männliches Tier dabei ist; mit den Jungen kommt die Milch
      H.milch = 0;
      const fit = clamp((satt - 0.5) / 0.5);                                  // nur satte Tiere bekommen viele Junge
      if ((world.zucht || H.frei) && H.n >= 2 && fit > 0.1) { let b = Math.max(1, Math.round(H.n * D.geburt * fit * (0.6 + rng(world) * 0.6)));
        if (H.frei) b = Math.round(b * 0.6);                                       // draußen trägt nicht jedes Tier, und manche Junge überleben die ersten Wochen nicht
        const tot0 = H.frei && art === 'kuh' ? Math.round(b * 0.15) : 0; b -= tot0;   // Hausrinder brauchen beim Kalben manchmal Hilfe, draußen fehlt sie
        const f = Math.ceil(b / 2); H.n += f; H.jung += b - f;
        if (art === 'schaf' || art === 'ziege') world.lammzeit = (world.lammzeit || 0) + b;
        if (H.frei) { if (b >= 2 && !(world.year - (H.geburtJ != null ? H.geburtJ : -9) < 6) && (H.geburtJ = world.year) != null) say('gain', `${D.name}: Nachwuchs im Tal`, `${b} Junge sind draußen geboren${tot0 ? `, ${tot0} Kälber haben die Geburt nicht überlebt. Hausrinder sind auf große Kälber gezüchtet und brauchen oft Hilfe` : ''}. Gemolken wird niemand, die Milch trinken die Jungen.`); }
        else { const wsum = w0.reduce((a, b) => a + b, 0), fern = wsum > 0 ? w0.reduce((a, v, i) => a + (world.tiles[i].fern ? v : 0), 0) / wsum : 0;   // auf fernen Koppeln melkt niemand
          H.milch = D.milch * H.n * satt * (1 - fern); if (H.milch > 0) addFood(world, 'milch', H.milch); say('gain', `${D.name}: Nachwuchs`, `${b} Junge sind geboren, ${f} weibliche und ${b - f} männliche. Mit den Jungen gibt es Milch.`); } }
      // Alter
      let alt = 0; for (let k = 0; k < H.n; k++) if (rng(world) < 0.08) alt++; H.n -= alt;
      if (H.frei) {                                                           // draußen altern auch die jungen Männchen, und zu viele vertragen sich nicht: Kämpfe, Abwandern
        let j = 0; for (let k = 0; k < H.jung; k++) if (rng(world) < 0.08) j++; H.jung -= j;
        const zuviel = Math.max(0, H.jung - Math.ceil(H.n * 0.4)); H.jung -= Math.round(zuviel * 0.4);
      }
      // Räuber: im freien Lauf leichter
      if (H.frei) {                                                           // im ganzen Tal: Wölfe holen mehr, aber scheue Tiere sind wachsamer
        const klein = art === 'gans' ? clamp((world.pops.fuchs || 0) * 0.04 + (world.pops.uhu || 0) * 0.02, 0, 0.4) : art === 'schaf' || art === 'ziege' ? clamp((world.pops.fuchs || 0) * 0.008, 0, 0.1) : 0;   // Füchse holen Gänse, Gelege und Lämmer, je mehr es gibt, desto mehr
        const vomWolf = (world.pops.wolf || 0) * D.wolf * 2 * (1 - 0.5 * (H.wild || 0)) * (0.5 + rng(world)), vomFuchs = (H.n + H.jung) * klein * (1 - 0.3 * (H.wild || 0)) * (0.6 + 0.8 * rng(world));
        const riss = Math.round(vomWolf + vomFuchs);
        for (let k = 0; k < riss; k++) { if (H.jung > 0) H.jung--; else if (H.n > 0) H.n--; }
        if (riss > 0 && !(world.year - (H.rissJ != null ? H.rissJ : -9) < 4) && (H.rissJ = world.year) != null) {   // die Meldung nennt, wer es war
          const wolfT = 'Wölfe jagen, was sie überwältigen können, zuerst Junge, Alte und Schwache.', fuchsT = art === 'gans' ? 'Füchse holen Gänse, die nachts nicht im Stall sind.' : `Füchse holen ${art === 'ziege' ? 'Kitze' : 'Lämmer'}, solange sie klein sind.`;
          const wer = vomWolf >= 0.5 && vomFuchs >= 0.5 ? `Wölfe und Füchse waren es. ${wolfT} ${fuchsT}` : vomWolf > vomFuchs ? wolfT : fuchsT;
          say('loss', `${D.name}: Risse im Tal`, `${riss === 1 ? 'Ein Tier wurde' : riss + ' Tiere wurden'} gerissen. ${wer}${art === 'gans' ? '' : ' Herden, die lange draußen leben, werden wachsamer.'}`); }
      }
      const wolf = H.frei ? 0 : (world.pops.wolf || 0) * D.wolf * (world.freilauf ? 0.6 : 0.25), fuchs = H.frei ? 0 : art === 'gans' ? (world.pops.fuchs || 0) * (world.freilauf ? 0.08 : 0.03) : (art === 'schaf' || art === 'ziege') && world.freilauf ? (world.pops.fuchs || 0) * 0.05 : 0;
      if (rng(world) < clamp(wolf + fuchs)) { if (H.jung > 0) H.jung--; else if (H.n > 0) H.n--;
        say('loss', `${D.name}: eines fehlt`, wolf > fuchs ? `Ein Wolf hat ${world.freilauf ? 'die frei laufende Herde' : 'die Weide'} gefunden. ${world.freilauf ? 'Hinter einem Zaun, mit einem Hund oder nachts im Stall wären sie sicherer.' : 'Ein höherer Zaun oder ein Hund würden helfen.'}` : 'Ein Fuchs hat ein Junges geholt.'); }
      // Würmer: wer immer auf derselben Weide steht, frisst die Larven der eigenen Würmer wieder mit
      const tiles = w0.map((v, i) => v > 0 ? i : -1).filter(i => i >= 0), area = Math.max(0.5, w0.reduce((a, b) => a + b, 0)), dichte = (H.n + H.jung) * D.flaeche / area;
      for (const i of tiles) { const t = world.tiles[i]; t.wurm = (t.wurm || 0) * 0.7 + dichte * 0.2 * D.wurm * w0[i]; t.wurmJ = world.year; t.tritt = (t.tritt || 0) + dichte * w0[i] * TRITTW[art];
        t.biss = (t.biss || 0) + dichte * w0[i] * BISS[art] * 1.5;              // Verbiss an Gehölzen
        if (H.frei && w0[i] >= 0.3) (t.hd = t.hd || []).push(art); }
      const wurm = tiles.length ? tiles.reduce((a, i) => a + (world.tiles[i].wurm || 0), 0) / tiles.length : 0;
      if (wurm > 0.8 && rng(world) < 0.6) { const tot = Math.max(1, Math.round((H.n + H.jung) * clamp(0.12 * wurm, 0, 0.5))); for (let k = 0; k < tot; k++) { if (H.jung > 0) H.jung--; else if (H.n > 0) H.n--; }
        say('loss', `${D.name}: Tod und Verderben`, 'Magen-Darm-Würmer haben sich auf den Weiden angesammelt, einige Tiere sind abgemagert und gestorben. Eine Weide ruhen lassen unterbricht den Kreislauf der Larven.'); }
      // Gift im Futter: Frisch lassen die Tiere Kreuzkraut und Herbstzeitlose stehen. Im Heu und im dürren Winterfutter schmecken sie es nicht mehr heraus.
      { const q = j => world.tiles[j].pl || {}, empf = { pferd: 1, kuh: 0.8, schwein: 0.6, gans: 0.4, schaf: 0.25, ziege: 0.25 }[art] || 0.5;
        const ausHeu = (!H.frei || world.freiHeu) && (world.heuVorrat || 0) > 0.01 ? (world.heuGift || 0) : 0; // was im Heulager steckt, fressen sie im Winter mit
        const kk = H.frei && !world.freiHeu ? tiles.reduce((a, j) => a + w0[j] * (q(j).jakobskreuzkraut || 0), 0) / area * 0.5 : 0, hz = H.frei && !world.freiHeu ? tiles.reduce((a, j) => a + w0[j] * 1.5 * (q(j).herbstzeitlose || 0), 0) / area * 0.5 : 0;
        const giftR = clamp((ausHeu + kk + hz) * empf * 3, 0, 0.5);
        if (giftR > 0.01 && H.n + H.jung > 0 && rng(world) < giftR) { if (H.n > 0) H.n--; else H.jung--;
          if (!(world.year - (H.giftJ != null ? H.giftJ : -9) < 3)) { H.giftJ = world.year; const wer = ausHeu > 0 ? 'Im eigenen Heu steckten Jakobs-Kreuzkraut oder Herbstzeitlose' : kk >= hz ? 'Im dürren Winterfutter stand Jakobs-Kreuzkraut' : 'Im dürren Winterfutter standen Reste von Herbstzeitlosen';
            say('loss', `${D.name}: ein Tier vergiftet`, `${wer}. Frisch hätten die Tiere sie stehen lassen, getrocknet schmecken sie sie nicht mehr heraus. ${['Kuh', 'Ziege', 'Gans'].includes(D.eins) ? 'Eine' : 'Ein'} ${D.eins} ist daran gestorben. ${art === 'schaf' || art === 'ziege' ? 'Schafe und Ziegen vertragen mehr als Pferde und Rinder, ganz sicher sind sie nicht.' : 'Pferde und Rinder trifft es am stärksten, Schafe und Ziegen vertragen mehr.'}`); } } }
      let hungerTot = 0, eff = satt;
      if (H.frei) { const nimm = Math.min(H.reserve || 0, Math.max(0, 0.55 - satt)); eff = satt + nimm; H.reserve = clamp((H.reserve || 0) - nimm + Math.max(0, satt - 0.7) * 0.5, 0, 0.15); }   // in guten Jahren Fett für schlechte
      if (eff < 0.55) { hungerTot = Math.round((H.n + H.jung) * (0.55 - eff) * 1.2); for (let k = 0; k < hungerTot; k++) { if (H.jung > 0) H.jung--; else if (H.n > 0) H.n--; } }   // Hunger
      if (H.frei && hungerTot >= Math.max(2, (H.n + H.jung + hungerTot) * 0.1) && !(world.year - (H.hungerJ != null ? H.hungerJ : -9) < 4) && (H.hungerJ = world.year) != null) say('loss', `${D.name}: Hunger im Spätwinter`, `${hungerTot === 1 ? 'Ein Tier ist' : hungerTot + ' Tiere sind'} im Spätwinter verhungert. Im Sommer wächst genug für viele, im Winter steht nur trockenes Gras und Gezweig. Der Winter bestimmt, wie viele das Tal trägt${world.freiHeu ? ', auch mit dem Heu, das du bringst' : '. Heu im Winter hilft den Tieren und lässt die Herde weiter wachsen'}.`);
      else if (satt < 0.5) say('loss', `${D.name}: zu wenig Futter`, `Die Weide reicht nicht, und im Winter fehlt Heu. ${D.eins === 'Kuh' ? 'Eine Kuh braucht etwa eine ganze Fläche.' : 'Mehr Weide, Heu im Lager oder weniger Tiere helfen.'}`);
      if (H.frei && H.n + H.jung > 0) {                                        // Würmer treffen vor allem die Mageren, und dichte Herden stecken sich leichter an
        const p = clamp((wurm + dichte * 0.6) * Math.max(0, 0.72 - eff) * 1.5, 0, 0.3), tot = Math.round((H.n + H.jung) * p * (0.6 + 0.8 * rng(world)));
        for (let k = 0; k < tot; k++) { if (H.jung > 0) H.jung--; else if (H.n > 0) H.n--; }
        if (tot >= Math.max(2, (H.n + H.jung + tot) * 0.08) && !(world.year - (H.wurmJ != null ? H.wurmJ : -9) < 5) && (H.wurmJ = world.year) != null)
          say('loss', `${D.name}: Würmer und Hunger`, `${tot} Tiere sind abgemagert und voller Magen-Darm-Würmer gestorben. Satte Tiere werden mit den Würmern fertig, hungrige nicht. Je dichter die Herde, desto mehr Larven im Gras.`);
      }
      if (H.frei) {
        H.wild = clamp((H.wild || 0) + 0.07);                                   // wer selten Menschen sieht, wird scheu
        if (art === 'schwein') for (const i of tiles) { const t = world.tiles[i]; if (['wiese', 'brache', 'wald', 'feucht'].includes(t.t) && rng(world) < clamp(dichte * w0[i] * 0.8)) { t.wuehl = clamp((t.wuehl || 0) + 0.3); t.wuehlVon = 'schwein'; } }
        if (tiles.some(i => world.tiles[i].t === 'acker') && dichte > 0.15 && rng(world) < 0.3 && !(world.year - (H.ackerJ != null ? H.ackerJ : -9) < 5) && (H.ackerJ = world.year) != null) say('loss', `${D.name} im Acker`, `Die halbwilden ${D.name} waren nachts auf dem Acker und haben einen Teil der Ernte gefressen und zertreten. Ein Zaun um den Acker würde sie fernhalten.`);
      }
      if (art === 'schaf' && H.n + H.jung > 0 && H.schur !== world.year) {   // Hausschafe werfen ihre Wolle nicht ab
        const Wt = wetter(world), warm = Wt.licht > 1.04 || Wt.regen < 0.9, lang = world.year - (H.schur != null ? H.schur : world.year - 1) >= 2;
        if (warm || lang) { const tot = Math.max(1, Math.round((H.n + H.jung) * (warm ? 0.15 : 0) + (H.n + H.jung) * (lang ? 0.1 : 0))); for (let k = 0; k < tot; k++) { if (H.n > 0) H.n--; else if (H.jung > 0) H.jung--; }
          say('loss', 'Schafe: zu viel Wolle', `${tot === 1 ? 'Ein Schaf ist' : tot + ' Schafe sind'} gestorben. Ungeschoren staut sich unter der Wolle die Hitze, Fliegen legen ihre Eier hinein, die Maden fressen sich in die Haut. Wildschafe werfen ihr Fell im Frühjahr ab, Hausschafe nicht mehr. Sie brauchen die Schur.`); }
      }
      // Ziegen verbeißen Gehölze, Schweine wühlen
      for (const i of tiles) { const t = world.tiles[i];
        if (art === 'ziege' && (t.t === 'hecke' || t.t === 'brache') && !t.fence) t.wood = Math.max(0, (t.wood || 0) - 0.05 * dichte * w0[i]);
        if (art === 'schwein' && t.pl && t.pl.gras) t.pl.gras *= 1 - 0.1 * Math.min(1, dichte);
        if (art === 'pferd' && ['wiese', 'brache'].includes(t.t) && rng(world) < clamp(dichte * w0[i] * 0.5)) { t.wuehl = clamp((t.wuehl || 0) + 0.15); if (t.wuehlVon !== 'wildschwein') t.wuehlVon = 'pferd'; } }   // Wälzstellen
      H.wurm = wurm;
      world.pops[art] = H.n + H.jung;
    }
    for (const t of world.tiles) if (t.wurm && t.wurmJ !== world.year) t.wurm *= 0.3;   // ohne Wirt sterben die Larven im Gras
    // Wer verbissen wird, verliert Anteile: Dornen und bittere Sträucher bleiben stehen, Bäume wachsen in ihrem Schutz auf
    for (const t of world.tiles) if ((t.biss || 0) > 0.05 && t.sh && (t.t === 'brache' || t.t === 'hecke') && !t.fence)
      { const schutz = 1 - 0.7 * clamp(hedgeInfo(t).thorn * (t.wood || 0) * 2.5); for (const k in t.sh) { const P = PLANTS[k]; if (P) t.sh[k] *= 1 - clamp(0.2 * t.biss * (P.verbiss != null ? P.verbiss : 0.5)) * (1 - (P.thorn || 0)) * schutz; } }
    // Altes Heu verdirbt: ein Viertel wird jedes Jahr zu Kompost
    const Lh = lager(world).heu; if (Lh.N > 0) { for (const e of ELEMENTS) fluss(world, { lager: 'heu' }, { lager: 'kompost' }, e, Lh[e] * 0.25, 'heu-kompost'); world.kompost += (world.heuVorrat || 0) * 0.25 * CONTENT.heu.N / CONTENT.kompost.N; world.heuVorrat = (world.heuVorrat || 0) * 0.75; }
    // Anfragen: andere Höfe geben Tiere ab, die sie nicht mehr halten können
    // Hennen werden auch angeboten, öfter, wenn am Hof kaum noch welche leben: Nachbarn sehen, wenn ein Hahn allein über den Hof läuft
    const wenigHennen = world.hof && world.hof.hennen <= 2;
    if (!silent && (!world.anfrage || world.anfrage.jahr < world.year) && rng(world) < (wenigHennen ? 0.55 : 0.35) && world.year >= 2) {
      const arten = Object.keys(HERDE), huhn = world.hof && rng(world) < (wenigHennen ? 0.6 : 1 / (arten.length + 1));
      const art = huhn ? 'huhn' : arten[(rng(world) * arten.length) | 0], n = huhn ? 3 + ((rng(world) * 3) | 0) : art === 'kuh' || art === 'pferd' ? 2 : art === 'gans' ? 3 + ((rng(world) * 3) | 0) : 2 + ((rng(world) * 2) | 0);
      world.anfrage = { art, n, jahr: world.year + 1 };
      if (huhn) say('gain', 'Eine Anfrage', `Ein Hof hinterm Hügel kann ${n} Hennen nicht mehr halten. Sie brauchen nur einen Platz im Stall und im Auslauf, du kannst sie am Hof aufnehmen.${world.hof.hahn && !world.hof.hennen ? ' Dein Hahn ist allein, die Nachbarn haben ihn rufen hören.' : ''} Die Anfrage gilt bis zum Ende von Jahr ${world.year + 1}.`);
      else say('gain', 'Eine Anfrage', `Ein Hof hinterm Hügel kann ${n} ${HERDE[art].name} nicht mehr halten. Wenn du ihnen Platz geben kannst, auf einer Weide oder im freien Lauf, kannst du sie am Hof aufnehmen. ${HERDE[art].info} Die Anfrage gilt bis zum Ende von Jahr ${world.year + 1}.`);
    }
  }
  function herdeWeg(world, art, wie, gefangen) {
    if (wie === 'abgeben') world.nachbarDank = Math.min(3, (world.nachbarDank || 0) + 1);
    const H = (world.herden || {})[art], D = HERDE[art], Ti = tiere(world), P = world.pops[art] || 0; if (!H || P < 1) return '';
    if (H.frei && !gefangen && rng(world) < 0.6 * (H.wild || 0)) { H.wild = clamp((H.wild || 0) + 0.05); return `Die halbwilden ${D.name} halten Abstand. Du kommst nicht nah genug heran.`; }
    const share = 1 / P, B = Ti[art], jung = H.jung > 0;
    if (jung) H.jung--; else H.n--;
    for (const e of ELEMENTS) { const a = B[e] * share;
      if (wie === 'schlachten') { fluss(world, { tier: art }, { lager: 'vorrat' }, e, a * 0.6, 'jagd'); fluss(world, { tier: art }, { lager: 'kompost' }, e, a * 0.4, 'mist'); }
      else abfluss(world, { tier: art }, e, a, 'abgegeben'); }
    world.pops[art] = H.n + H.jung;
    if (wie === 'schlachten') { addFood(world, 'fleisch', D.fleisch); return `Du hast ${jung ? 'ein junges männliches Tier' : 'ein altes Tier'} geschlachtet. Das Fleisch reicht lange, Haut, Knochen und Reste kommen auf den Kompost.`; }
    return `Ein anderer Hof nimmt ${jung ? 'ein junges männliches Tier' : 'ein Tier'} auf.`;
  }

  // ---------- Hühner: Erbe, Brut, Enge, Füchse ----------
  function hofInit(world) {
    if (world.hof) return;
    world.hof = { hennen: 5, hahn: 1, jung: 0, brut: false, futter: 'selbst', eier: 0, neu: true };
    world.pops.huhn = 6;
  }
  function stepHof(world, events, silent) {
    const H = world.hof; if (!H) return;
    const satt = world.satt && world.satt.huhn != null ? world.satt.huhn : 1;
    const say = (kind, title, cause) => { if (!silent) events.push({ kind, title, cause, mag: 6 }); };
    if (H.neu) { H.neu = false; say('gain', 'Dein Erbe am Hof', 'Im Stall leben fünf Hennen und ein Hahn. Sie scharren auf dem Hof nach Würmern, Käfern und Schnecken.'); }
    const cap = 6 + 8 * world.tiles.filter(t => t.auslauf).length;
    // Eier: je satter, desto mehr
    H.eier = Math.round(H.hennen * 160 * clamp(satt)); addFood(world, 'eier', H.hennen * 0.12 * clamp(satt));
    // Alter: jedes Jahr stirbt etwa jede zehnte Henne
    let alt = 0; for (let k = 0; k < H.hennen; k++) if (rng(world) < 0.1) alt++; H.hennen -= alt;
    // Füchse, Marder und Uhus holen sich, was ungeschützt ist
    const fs = (world.pops.fuchs || 0) * 0.04 + (world.pops.steinmarder || 0) * 0.06 + (world.pops.uhu || 0) * 0.03 + (world.pops.habicht || 0) * 0.05, schutz = world.tiles.some(t => t.auslauf) ? 0.5 : 1;
    if (H.hennen + H.jung > 0 && rng(world) < clamp(fs * schutz)) {
      const habicht = (world.pops.habicht || 0) >= 1 && rng(world) < (world.pops.habicht || 0) * 0.05 / Math.max(fs, 1e-9);
      const wer = (world.pops.steinmarder || 0) >= 1 && rng(world) < 0.5 ? 'Ein Marder' : (world.pops.fuchs || 0) >= 1 ? 'Ein Fuchs' : 'Ein Uhu';
      if (H.jung > 0) H.jung--; else H.hennen--;
      if (habicht) say('loss', 'Hühner: eines fehlt', 'Ein Habicht hat am hellen Tag ein Huhn vom Auslauf geschlagen. Unter Büschen und einem Netz über dem Auslauf sind sie sicherer.');
      else say('loss', 'Hühner: eines fehlt', `${wer} hat sich in der Dämmerung ein Huhn geholt. Ein höherer Zaun um den Auslauf hilft, ganz sicher ist er nie.`);
    }
    // Brut: mit Hahn und wenn du die Eier liegen lässt, brütet eine Glucke. Die Hälfte der Küken sind Hähne.
    if (H.brut && H.hahn && satt >= 0.6 && H.hennen > 0) {
      const k = Math.max(1, Math.round(H.hennen * 0.5 * satt * (0.6 + rng(world) * 0.6))), hn = Math.ceil(k / 2);
      H.hennen += hn; H.jung += k - hn;
      const junge = [hn === 1 ? 'eine junge Henne' : hn > 1 ? `${hn} junge Hennen` : '', k - hn === 1 ? 'ein junger Hahn' : k - hn > 1 ? `${k - hn} junge Hähne` : ''].filter(Boolean).join(' und ');
      say('gain', 'Küken', `Eine Glucke hat ${k === 1 ? 'ein Küken' : k + ' Küken'} ausgebrütet und geführt: ${junge}.${k - hn > 0 ? ' Mehrere Hähne vertragen sich schlecht.' : ''}`);
    }
    if (H.jung >= 2 && !silent && !(world.year - (H.streitJ || -9) < 3) && (H.streitJ = world.year)) say('loss', 'Die jungen Hähne streiten', 'Mehrere Hähne kämpfen um die Hennen. Du kannst sie schlachten oder einem anderen Hof geben.');
    // Enge: zu viele auf zu wenig Platz, dann kommen Milben und Würmer
    const m = H.hennen + H.hahn + H.jung;
    if (m > cap * 1.3 && rng(world) < 0.5) { const tot = Math.round(m * 0.3); for (let k = 0; k < tot; k++) { if (H.jung > 0) H.jung--; else if (H.hennen > 0) H.hennen--; }
      say('loss', 'Hühner: Tod und Verderben', 'Zu viele Hühner auf zu wenig Platz. Milben und Würmer breiten sich im Stall aus, einige sterben. Ein größerer Auslauf oder weniger Tiere helfen.'); }
    if (satt < 0.5 && m > 0 && !silent) say('loss', 'Hühner: zu wenig Futter', 'Im Auslauf finden sie nicht genug. Zufüttern aus dem Vorrat oder mit Körnern hilft, oder ein größerer Auslauf.');
    world.pops.huhn = H.hennen + H.hahn + H.jung;
  }
  // Ein Huhn schlachten oder abgeben: Körper anteilig aus dem Bestand
  // v0.76: eine ganze Herde an einen Hof in der Gegend abgeben, eine Kraft für alle. Halbwilde Tiere lassen sich nicht alle einfangen;
  // mit Helfern gelingt es öfter als allein (je Tier 1 - 0,4 x Scheu statt 1 - 0,6 x Scheu).
  function herdeAbgeben(world, art) {
    const H = (world.herden || {})[art], D = HERDE[art], Ti = tiere(world), P = world.pops[art] || 0; if (!H || P < 1 || !D) return '';
    const alle = H.n + H.jung, wild = H.frei ? clamp(H.wild || 0) : 0;
    const k = Math.max(1, Math.min(alle, Math.round(alle * (1 - 0.4 * wild)))), share = Math.min(1, k / P), B = Ti[art];
    const jungWeg = Math.min(H.jung, k); H.jung -= jungWeg; H.n -= k - jungWeg;
    for (const e of ELEMENTS) abfluss(world, { tier: art }, e, B[e] * share, 'abgegeben');
    world.pops[art] = H.n + H.jung; world.nachbarDank = Math.min(3, (world.nachbarDank || 0) + 1);
    const rest = H.n + H.jung;
    if (!rest) return `Ein Hof in der Gegend nimmt deine ganze Herde auf, ${k} ${k === 1 ? D.eins : D.name}. Auf deinem Hof wird es still.`;
    H.wild = clamp((H.wild || 0) + 0.05);
    return `Ein Hof in der Gegend kommt mit Helfern und nimmt deine ${D.name} auf. ${k} lassen sich einfangen. ${rest} sind zu scheu geworden und bleiben frei im Tal. Du kannst es in einer anderen Jahreszeit noch einmal versuchen.`;
  }
  function huehnerAbgeben(world) {
    const H = world.hof, Ti = tiere(world), P = world.pops.huhn || 0; if (!H || P < 1) return '';
    for (const e of ELEMENTS) abfluss(world, { tier: 'huhn' }, e, Ti.huhn[e], 'abgegeben');
    H.hennen = 0; H.hahn = 0; H.jung = 0; H.brut = false; world.pops.huhn = 0; world.nachbarDank = Math.min(3, (world.nachbarDank || 0) + 1);
    return `Ein Hof in der Gegend nimmt alle ${Math.round(P)} Hühner auf. Der Stall bleibt stehen, falls wieder einmal Hühner kommen.`;
  }
  function huhnWeg(world, t, wie) {
    const H = world.hof, Ti = tiere(world), P = world.pops.huhn || 0; if (!H || P < 1) return '';
    const share = 1 / P, B = Ti.huhn, jung = H.jung > 0;
    if (jung) H.jung--; else if (H.hennen > 0) H.hennen--; else { H.hahn = 0; H.brut = false; }
    for (const e of ELEMENTS) { const a = B[e] * share;
      if (wie === 'schlachten') { fluss(world, { tier: 'huhn' }, { lager: 'vorrat' }, e, a * 0.7, 'jagd'); fluss(world, { tier: 'huhn' }, { lager: 'kompost' }, e, a * 0.3, 'mist'); }
      else abfluss(world, { tier: 'huhn' }, e, a, 'abgegeben'); }
    world.pops.huhn = H.hennen + H.hahn + H.jung;
    if (wie === 'schlachten') { addFood(world, 'fleisch', 0.4); return jung ? 'Du hast einen jungen Hahn geschlachtet. Er reicht für zwei, drei Mahlzeiten. Federn und Reste kommen auf den Kompost.' : 'Du hast eine alte Henne geschlachtet. Sie gibt eine kräftige Suppe. Federn und Reste kommen auf den Kompost.'; }
    return jung ? 'Ein Nachbarhof nimmt einen jungen Hahn, dort fehlt einer.' : 'Ein Nachbarhof nimmt eine Henne auf.';
  }
  function tierStep(world) {
    const T = world.tiles, Ti = tiere(world), { m: SM, ctx } = suitMap(world), L = ledger(world);
    const dead = {}, flow = {}, satt = world.satt = {};
    const ids = Object.keys(TIER).sort((a, b) => TIER[a].lvl - TIER[b].lvl);
    const X = T.map((_, i) => i % W), Y = T.map((_, i) => Math.floor(i / W));
    const dist = (ea, de) => { let s = 0; const dj = []; for (let j = 0; j < de.length; j++) if (de[j] > 1e-4) dj.push(j);
      for (let i = 0; i < ea.length; i++) if (ea[i] > 1e-4) for (const j of dj) s += ea[i] * de[j] * Math.hypot(X[i] - X[j], Y[i] - Y[j]); return s; };
    // Ablegen über viele Flächen: ein Eintrag ins Kassenbuch, Gewichte summieren sich zu eins
    const toTiles = (id, w, e, amt, pool, why) => {
      amt = Math.min(amt, Math.max(0, Ti[id][e])); if (!(amt > 0)) return;
      Ti[id][e] -= amt; let out = 0;
      for (let i = 0; i < w.length; i++) if (w[i] > 0) { if (isStock(T[i])) change(world, { t: T[i], pool }, e, amt * w[i]); else out += amt * w[i]; }
      addTo(L[e].intern, why, amt - out); if (out > 0) addTo(L[e].ab, 'bach', out);   // was im Bach bleibt, fließt fort
    };
    const bachTiles = T.map(t => t.t === 'bach' ? 1 : 0), hw = hofTiles(world);
    // Räuber derselben Stufe teilen sich die Beute nach ihrem Bedarf: wer zuerst kommt, frisst nicht alles weg
    const preyShare = {};
    const planLevel = lvl => {
      const dem = {}; // Beute -> Bedarf aller Räuber dieser Stufe
      for (const id of ids) { const S = TIER[id]; if (S.lvl !== lvl) continue; const prey = S.food.filter(f => TIER[f]); if (!prey.length) continue;
        const want = bodyTarget(world, id).N * S.eat * (prey.length < S.food.length ? 0.5 : 1), av = prey.reduce((a, p) => a + (dead[p] ? dead[p].N : 0), 0);
        if (av <= 0) continue; for (const p of prey) dem[p] = (dem[p] || 0) + want * (dead[p] ? dead[p].N : 0) / av; }
      for (const p in dem) preyShare[p] = dem[p] > 0 ? Math.min(1, 0.6 * (dead[p] ? dead[p].N : 0) / dem[p]) : 0;
    };
    let lvlDone = 0;
    for (const id of ids) {
      if (TIER[id].lvl > lvlDone) { lvlDone = TIER[id].lvl; if (lvlDone > 1) planLevel(lvlDone); }
      const S = TIER[id], B = { ...Ti[id] }, tgt = bodyTarget(world, id), body = BODY[S.body];   // B: Körper zu Jahresbeginn
      const hab = SM[id] || T.map(() => 0), eatW = eatWeights(world, id, hab, ctx), depW = depositWeights(world, id, hab, ctx);
      // Sterben: ein Teil des Körpers stirbt; ist der Bestand geschrumpft, stirbt mehr
      const dd = {}; for (const e of ELEMENTS) dd[e] = B[e] * S.m;
      const surv = B.N - dd.N;
      if (surv > tgt.N && surv > 0) { const f = 1 - tgt.N / surv; for (const e of ELEMENTS) dd[e] += (B[e] - dd[e]) * f; }
      dead[id] = { ...dd, w: eatW || depW, n0: dd.N };
      // Fressen
      const want = tgt.N * S.eat, I = { N: 0, P: 0, K: 0, C: 0 }, eatAt = T.map(() => 0);
      const prey = S.food.filter(f => TIER[f]), plant = S.food.filter(f => !TIER[f]);
      let rest = want;
      if (prey.length) { // Beute: aus dem, was bei anderen Arten gestorben ist
        const share = plant.length ? 0.5 : 1;
        const avail = prey.reduce((a, p) => a + (dead[p] ? dead[p].N : 0), 0);
        let took = 0;
        if (avail > 0) for (const p of prey) { const D = dead[p]; if (!D || D.N <= 0) continue;
          const locF = S.hof ? D.w.reduce((a, v, j) => a + (hw[j] ? v : 0), 0) : 1;   // Hühner finden nur, was in ihrem Auslauf stirbt
          const takeN = Math.min(D.N * locF * 0.6, want * share * D.N / avail * (preyShare[p] != null ? preyShare[p] : 0.6)), f = takeN / D.N;
          for (const e of ELEMENTS) { const a = fluss(world, { tier: p }, { tier: id }, e, D[e] * f, 'beute'); I[e] += a; D[e] -= a; }
          if (D.w) D.w.forEach((v, i) => { eatAt[i] += takeN * v; }); took += takeN; }
        rest = plant.length ? want - took : 0;
      }
      if (S.pilz && eatW) { // Fruchtkörper: ein kleiner Teil des Futters, im Herbst
        const wantP = rest * S.pilz, w = norm(eatW.map((v, i) => v * (T[i].fungi || 0)));
        if (w) for (let i = 0; i < w.length; i++) { if (w[i] < 1e-6) continue; const ep = { t: T[i], pool: 'pilz' }, have = amount(world, ep, 'N'); if (have <= 1e-9) continue;
          const take = Math.min(wantP * w[i], have * 0.15), fr = take / have; for (const e of ELEMENTS) I[e] += fluss(world, ep, { tier: id }, e, amount(world, ep, e) * fr, 'gefressen'); eatAt[i] += take; rest -= take; }
      }
      for (const f of plant) {
        if (f === 'futter') continue;
        const part = rest / plant.filter(x => x !== 'futter').length * (S.herde ? 0.65 : 1);   // Herden: Weide nur im Sommer
        if (f === 'bach') { for (const e of ELEMENTS) { zufluss(world, { tier: id }, e, part * BACHKOST[e], 'schlupf'); I[e] += part * BACHKOST[e]; } bachTiles.forEach((v, i) => { eatAt[i] += v * part / H; }); continue; }
        if (!eatW) continue;
        const pool = { streu: 'geb', teich: 'wasser', schlamm: 'schlamm' }[f] || 'leb';   // Fische fressen Algen im Wasser und Larven im Schlamm
        const w = f === 'bluete' ? norm(eatW.map((v, i) => v * (T[i].fl || 0))) : f === 'frucht' ? norm(eatW.map((v, i) => v * woodFruit(T[i]))) : eatW;   // ohne Blüten kein Nektar, ohne Gehölze keine Beeren
        if (!w) continue;
        for (let i = 0; i < w.length; i++) {
          if (w[i] < 1e-6) continue;
          const cap = f === 'bluete' ? 0.15 * (T[i].fl || 0) : f === 'frucht' ? 0.15 * woodFruit(T[i]) : f === 'streu' ? 0.3 : S.herde ? 0.6 : 0.25;   // Weidetiere fressen viel vom Gras
          if (BIO.includes(pool) && !(T[i].st && T[i].st[pool])) continue;
          const ep = { t: T[i], pool }, have = amount(world, ep, 'N'); if (have <= 1e-9) continue;
          const take = Math.min(part * w[i], have * cap), fr = take / have;
          for (const e of ELEMENTS) { const a = fluss(world, ep, { tier: id }, e, amount(world, ep, e) * fr, 'gefressen'); I[e] += a; }
          eatAt[i] += take;
        }
      }
      // Zufüttern: was Scharren nicht bringt, kommt aus dem Vorrat oder als Körner von außen
      if (plant.includes('futter') && I.N < want && (world.hof || S.herde)) {
        const gap = want - I.N;
        const Hf = S.herde && (world.herden || {})[id];
        if (Hf && Hf.frei && !world.freiHeu) {                                // halbwild ohne Heu: im Winter nur trockenes Gras, Laub und Zweige, die stehen geblieben sind
          let got = 0; const w = eatW;
          if (w) for (let i = 0; i < w.length && got < gap * 0.6; i++) { if (w[i] < 1e-6) continue; const ep = { t: T[i], pool: 'geb' }, have = amount(world, ep, 'N'); if (have <= 1e-9) continue;
            const take = Math.min(gap * 0.6 * w[i], have * 0.06), fr = take / have; for (const e of ELEMENTS) I[e] += fluss(world, ep, { tier: id }, e, amount(world, ep, e) * fr, 'gefressen'); eatAt[i] += take; got += take; }
        } else if (S.herde) { const Lh = lager(world).heu, fr = clamp(Math.min(gap, want * 0.45) / Math.max(1e-9, Lh.N), 0, 1); let got = 0;   // Winterfutter aus dem Heulager, eine fehlende Sommerweide ersetzt es nicht
          for (const e of ELEMENTS) { const a = fluss(world, { lager: 'heu' }, { tier: id }, e, Lh[e] * fr, 'heu-futter'); I[e] += a; if (e === 'N') got = a; }
          world.heuVorrat = Math.max(0, (world.heuVorrat || 0) - got / CONTENT.heu.N);
          const left = Math.min(want - I.N, want * 0.45 - got); if (left > 0 && world.winterfutter === 'zukauf') { for (const e of ELEMENTS) { zufluss(world, { tier: id }, e, left * KORN[e], 'zukauf'); I[e] += left * KORN[e]; } const sack = Math.round(left * 250) / 10; world.aussen += sack; world.aussenYear = (world.aussenYear || 0) + sack; } }
        const how = S.herde ? 'nichts' : world.hof.futter || 'selbst';
        if (how === 'vorrat') { const L0 = lager(world).vorrat, fr = clamp(gap / Math.max(1e-9, L0.N), 0, 0.5); for (const e of ELEMENTS) I[e] += fluss(world, { lager: 'vorrat' }, { tier: id }, e, L0[e] * fr, 'futter'); world.vorrat = Math.max(0, world.vorrat * (1 - fr)); }
        else if (how === 'zukauf') { for (const e of ELEMENTS) { zufluss(world, { tier: id }, e, gap * KORN[e], 'zukauf'); I[e] += gap * KORN[e]; } const sack = Math.round(gap * 250) / 10; world.aussen += sack; world.aussenYear = (world.aussenYear || 0) + sack; }
      }
      // Wachsen, Kot und Harn, Atmen
      const needN = Math.max(0, tgt.N - (B.N - dd.N));
      const gN = Math.min(needN, I.N * S.a, I.C * S.a / body.C);
      // Fehlen Phosphor oder Kalium im Futter, holen Tiere sie aus dem Boden: Regenwürmer fressen Erde, Rehe lecken an Mineralien
      const where = norm(eatAt) || depW;
      for (const e of ['P', 'K']) {
        const lack = gN * body[e] - I[e]; if (lack <= 0) continue;
        for (let i = 0; i < where.length; i++) if (where[i] > 1e-6) I[e] += fluss(world, { t: T[i], pool: 'frei' }, { tier: id }, e, lack * where[i], 'gefressen');
      }
      const kotAt = T.map(() => 0);
      for (const e of ELEMENTS) {
        const grow = Math.min(gN * body[e], I[e]), feces = Math.max(0, Math.min(I[e] - grow, I[e] * (1 - S.a))), rem = Math.max(0, I[e] - grow - feces);
        if (S.hof) { // Eier in den Vorrat, Mist aus dem Stall in den Kompost, der Rest bleibt im Auslauf
          const ei = Math.min(rem, I[e] * 0.12); fluss(world, { tier: id }, { lager: 'vorrat' }, e, ei, 'eier');
          const mist = feces * 0.5; fluss(world, { tier: id }, { lager: 'kompost' }, e, mist, 'mist'); toTiles(id, depW, e, feces - mist, 'geb', 'kot');
          if (e === 'C') abfluss(world, { tier: id }, 'C', rem - ei, 'atmung-tiere'); else toTiles(id, depW, e, rem - ei, 'frei', 'kot');
          if (e === 'N') { world.kompost += mist / CONTENT.kompost.N; depW.forEach((v, i) => { kotAt[i] += v * (feces - mist + rem - ei); }); }
          continue;
        }
        if (S.herde) { // Mist aus dem Winterstall in den Kompost, Milch in den Vorrat, der Rest bleibt auf der Weide
          const mist = feces * 0.3, milk = HERDE[id].milch && ((world.herden || {})[id] || {}).milch ? Math.min(rem, I[e] * 0.08) : 0;
          fluss(world, { tier: id }, { lager: 'kompost' }, e, mist, 'mist'); if (milk > 0) fluss(world, { tier: id }, { lager: 'vorrat' }, e, milk, 'milch');
          toTiles(id, depW, e, feces - mist, 'geb', 'kot');
          if (e === 'C') abfluss(world, { tier: id }, 'C', rem - milk, 'atmung-tiere'); else toTiles(id, depW, e, rem - milk, 'frei', 'kot');
          if (e === 'N') { world.kompost += mist / CONTENT.kompost.N; depW.forEach((v, i) => { kotAt[i] += v * (feces - mist + rem - milk); }); }
          continue;
        }
        if (S.wasser) { toTiles(id, depW, e, feces, 'schlamm', 'kot'); if (e === 'C') abfluss(world, { tier: id }, 'C', rem, 'atmung-tiere'); else toTiles(id, depW, e, rem, 'wasser', 'kot'); }   // Fische lassen alles im Teich: Kot sinkt in den Schlamm, Harn löst sich im Wasser
        else {
        if (S.casts && e !== 'K') { toTiles(id, depW, e, feces * S.casts, 'hum', 'kot'); toTiles(id, depW, e, feces * (1 - S.casts), 'geb', 'kot'); }
        else toTiles(id, depW, e, feces, 'geb', 'kot');
        if (e === 'C') abfluss(world, { tier: id }, 'C', rem, 'atmung-tiere'); else toTiles(id, depW, e, rem, 'frei', 'kot');
        }
        if (e === 'N') depW.forEach((v, i) => { kotAt[i] += v * (feces + rem); });
      }
      const moved = kotAt.reduce((a, v, i) => a + Math.max(0, v - eatAt[i]), 0);
      satt[id] = want > 1e-9 ? clamp(I.N / want) : 1;
      flow[id] = { want, eat: I.N, kot: kotAt.reduce((a, b) => a + b, 0), moved, weg: I.N > 1e-9 ? dist(norm(eatAt) || eatAt, depW) : 0, eatAt, kotAt };
    }
    // Was gestorben ist und nicht gefressen wurde, wird an Ort und Stelle Streu
    const aasAt = T.map(() => 0);
    world.druck = {}; for (const id of ids) { const D = dead[id]; world.druck[id] = D && D.n0 > 1e-9 ? clamp(1 - D.N / D.n0) : 0; } // wie viel der Toten Räuber geholt haben
    for (const id of ids) { const D = dead[id]; if (!D || !D.w) continue; for (const e of ELEMENTS) if (D[e] > 0) toTiles(id, D.w, e, Math.min(D[e], Ti[id][e]), TIER[id].wasser ? 'schlamm' : 'geb', 'aas'); D.w.forEach((v, i) => { aasAt[i] += v * Math.max(0, D.N); }); }
    for (const id in Ti) for (const e of ELEMENTS) if (Ti[id][e] < 0 && Ti[id][e] > -1e-9) Ti[id][e] = 0;
    T.forEach((t, i) => { if (!isStock(t)) return; t.tkot = 0; t.tfrass = 0; for (const id in flow) { t.tkot += flow[id].kotAt[i]; t.tfrass += flow[id].eatAt[i]; } t.taas = aasAt[i];
      // Wildtiere auf Wiesen und Brachen: Hirsche und Gänse grasen, Rehe zupfen Blüten und Knospen
      const ea = id => (flow[id] ? flow[id].eatAt[i] : 0), G0 = Math.max(0.02, (t.growth || 0) * RATIO.N || 0.02);
      t.wildGras = (ea('rothirsch') + ea('graugans') + ea('feldhase')) / G0; t.wildReh = ea('reh') / G0; });
    world.tierFluss = TIERGRUPPEN.map(([name, list]) => { const f = list.map(id => flow[id]).filter(Boolean), eat = f.reduce((a, x) => a + x.eat, 0), moved = f.reduce((a, x) => a + x.moved, 0);
      const want = f.reduce((a, x) => a + (x.want || 0), 0);
      return { name, eat, moved, satt: want > 1e-9 ? eat / want : 1, weg: moved > 1e-9 ? f.reduce((a, x) => a + x.weg * x.moved, 0) / moved : 0, koerper: list.reduce((a, id) => a + (Ti[id] ? Ti[id].N : 0), 0) }; });
  }

  // ---------- Das Pilznetz ----------
  // Pilzfäden verbinden benachbarte Gehölzflächen. Wie viel wirklich von Baum zu Baum fließt, ist umstritten.
  // Darum fließt hier nur wenig, und nur vom Reichen zum Armen. Die Pilze behalten ein Fünftel als eigenen Körper.
  function pilzNetz(world) {
    const T = world.tiles, ok = t => (t.t === 'wald' || t.t === 'hecke' || (t.t === 'brache' && t.wood > 0.5)) && (t.fungi || 0) >= 0.4;
    const comp = T.map(() => -1); let c = 0;
    T.forEach((t, i) => { if (!ok(t) || comp[i] >= 0) return; const st = [i]; comp[i] = c; while (st.length) { const j = st.pop(); for (const k of NB[j]) if (comp[k] < 0 && ok(T[k])) { comp[k] = c; st.push(k); } } c++; });
    const size = {}; comp.forEach(x => { if (x >= 0) size[x] = (size[x] || 0) + 1; });
    T.forEach((t, i) => { t.netz = comp[i] >= 0 ? size[comp[i]] : 0; t.netzP = 0; t.netzN = 0; });
    T.forEach((a, i) => {
      if (comp[i] < 0) return;
      for (const j of NB[i]) {
        if (j <= i || comp[j] !== comp[i]) continue;
        const b = T[j], f = Math.min(a.fungi, b.fungi);
        for (const [e, key, k] of [['P', 'P', 0.03], ['N', 'n', 0.015]]) {
          const diff = (a[key] || 0) - (b[key] || 0); if (Math.abs(diff) < 1e-4) continue;
          const [from, to, fi, ti] = diff > 0 ? [a, b, i, j] : [b, a, j, i], amt = Math.abs(diff) * k * f;
          const moved = fluss(world, { t: from, pool: 'frei' }, { t: to, pool: 'frei' }, e, amt * 0.8, 'pilznetz');
          fluss(world, { t: from, pool: 'frei' }, { t: from, pool: 'hum' }, e, amt * 0.2, 'pilzmaut');
          if (e === 'P') { T[ti].netzP += moved; T[fi].netzP -= moved; } else { T[ti].netzN += moved; T[fi].netzN -= moved; }
        }
      }
    });
  }
  // ---------- Kohorten: wie viele Bäume wie groß auf einer Fläche stehen ----------
  // Eine Kohorte ist eine Gruppe ungefähr gleich alter Bäume einer Artgruppe: Stammzahl n, Holz b (Stickstoff im Holz), Alter al, Gruppe g.
  //   p: Pioniere (Birke, Salweide, Kiefer, Pappel, Robinie): schießen im Licht hoch, sterben im Schatten, werden nicht alt.
  //   m: Mittlere (Eiche, Esche, Ahorn, Linde, Kirsche, Fichte, Erle …): wachsen im Licht gut, halten Halbschatten eine Weile aus.
  //   s: Schattenbaumarten (Buche, Tanne, Eibe): wachsen jung langsam, warten aber Jahrzehnte im Schatten und werden alt.
  // Die Kohorten teilen nur das Holz der Fläche auf, das der Kern ohnehin führt (t.st.holz). Was stirbt, wird Totholz, wie bisher.
  // Licht fällt von oben durch die Schichten: Jede Krone nimmt sich ihren Teil, darunter kommt es abgeschwächt und gestreut an.
  const KO = { m0: 0.24, ca0: 0.17, h0: 33, mSaat: 2e-6 };   // ein großer Baum: Holz (N), Anteil seiner Krone an der Fläche (24 × 24 m), Höhe in m; ein Sämling: etwa 30 cm
  const koKrone = m => Math.min(0.35, KO.ca0 * Math.pow(Math.max(m, 1e-7) / KO.m0, 0.6));
  const koHoehe = m => m >= 2e-4 ? KO.h0 * Math.pow(m / KO.m0, 0.33) : 3.2 * Math.pow(Math.max(m, 1e-8) / 2e-4, 0.5);   // Sämlinge und Jungwuchs strecken sich anders als große Bäume
  const koMasse = al => KO.m0 * Math.pow(1 - Math.exp(-Math.max(al, 0.5) / 55), 3); // ein mittlerer Baum dieses Alters, wenn er im Bestand aufwächst
  const KO_TYP = t => t.t === 'wald' || t.t === 'hecke' || t.t === 'brache' || t.t === 'hof';
  // Je Art: wie hoch sie höchstens wird (m), wie schnell sie jung im Licht wächst (1 = mittel) und wie alt sie wird (Jahre)
  const KO_HMAX = { eiche: 32, buche: 35, kiefer: 30, fichte: 38, tanne: 40, douglasie: 45, birke: 24, bergahorn: 30, spitzahorn: 26, esche: 33, linde: 30, erle: 22, eberesche: 12, kirsche: 20, wildapfel: 9, apfelbaum: 8, salweide: 10, weide: 16, pappel: 32, eibe: 14, ulme: 30, esskastanie: 26, walnuss: 22, robinie: 24, rosskastanie: 25, ginkgo: 22 };
  const KO_RGR = { birke: 1.8, salweide: 1.8, pappel: 2, weide: 1.8, kiefer: 1.4, robinie: 1.8, erle: 1.6, eberesche: 1.4, eiche: 0.9, esche: 1.2, bergahorn: 1.2, spitzahorn: 1.2, linde: 1, ulme: 1.1, kirsche: 1.3, walnuss: 1, wildapfel: 0.9, apfelbaum: 0.9, esskastanie: 1.1, rosskastanie: 1, ginkgo: 0.8, fichte: 1.1, douglasie: 1.4, buche: 0.7, tanne: 0.6, eibe: 0.4 };
  const KO_LEBEN = { birke: 100, salweide: 60, pappel: 120, weide: 100, kiefer: 250, robinie: 100, erle: 120, eberesche: 100, eiche: 600, esche: 250, bergahorn: 400, spitzahorn: 200, linde: 800, ulme: 400, kirsche: 150, walnuss: 200, wildapfel: 100, apfelbaum: 80, esskastanie: 500, rosskastanie: 250, ginkgo: 1000, fichte: 300, douglasie: 500, buche: 300, tanne: 500, eibe: 1500 };
  const koGruppe = k => { const v = PLANTS[k] && PLANTS[k].schatten != null ? PLANTS[k].schatten : 0.5; return v <= 0.2 ? 'p' : v >= 0.9 ? 's' : 'm'; };
  const KO_LAGE = { p: 'luecke', m: 'oben', s: 'unten' };   // wo eine Gruppe am liebsten steht: Pioniere in Lücken, Schattenbaumarten unter den Alten
  function baumAnteil(t) { const sh = t.sh || {}; let b = 0, a = 0; for (const k in sh) { const p = PLANTS[k]; if (!p || !(sh[k] > 0)) continue; if (p.form === 'baum') b += sh[k]; if (p.form === 'baum' || p.form === 'strauch' || p.form === 'zwerg') a += sh[k]; } return a > 0 ? b / a : 0; }
  // welche Baumarten in einer Gruppe stehen, nach ihren Anteilen auf der Fläche
  function koArten(t, g) { const sh = t.sh || {}, out = [];
    for (const k of Object.keys(sh).sort()) { const p = PLANTS[k]; if (!p || p.form !== 'baum' || !(sh[k] > 0.002)) continue; if (g === 'p' || g === 'm' || g === 's' ? koGruppe(k) === g : true) out.push([k, sh[k]]); }
    if (!out.length && (g === 'p' || g === 'm' || g === 's')) { const d = { p: 'birke', m: 'eiche', s: 'buche' }[g]; out.push([d, 1]); }   // eine Gruppe ohne Art auf der Fläche: die häufigste ihrer Art
    return out; }
  const koMittel = (t, g, T, d) => { const A = koArten(t, g), sum = A.reduce((a, [, v]) => a + v, 0); return sum ? A.reduce((a, [k, v]) => a + v * (T[k] != null ? T[k] : d), 0) / sum : d; };
  const koTol = (t, g) => koMittel(t, g, Object.fromEntries(Object.keys(PLANTS).filter(k => PLANTS[k].form === 'baum').map(k => [k, PLANTS[k].schatten])), 0.5);
  const koHmax = (t, g) => koMittel(t, g, KO_HMAX, 25), koRgr = (t, g) => koMittel(t, g, KO_RGR, 1), koLeben = (t, g) => koMittel(t, g, KO_LEBEN, 200);
  const koMcap = hm => 2 * KO.m0 * Math.pow(hm / KO.h0, 3.03);
  // Anteile der Gruppen an den Bäumen der Fläche
  function koGruppen(t) { const o = { p: 0, m: 0, s: 0 }, sh = t.sh || {}; for (const k in sh) { const p = PLANTS[k]; if (p && p.form === 'baum' && sh[k] > 0) o[koGruppe(k)] += sh[k]; } const s = o.p + o.m + o.s; if (s > 0) for (const g in o) o[g] /= s; return o; }
  // Ältere Spielstände: eine gemischte Kohorte teilt sich nach den Gruppen auf
  function koTeilen(t) { if (!t.ko || t.ko.every(c => c.g)) return; const G = koGruppen(t), neu = [];
    for (const c of t.ko) { if (c.g) { neu.push(c); continue; } let erst = true;
      for (const g of ['p', 'm', 's']) { if (!(G[g] > 0.01)) continue; neu.push({ id: erst ? c.id : ++t.koId, al: c.al, n: c.n * G[g], b: c.b * G[g], g, h: c.h }); erst = false; } }
    t.ko = neu; }
  function koInit(world, t, i) {
    t.ko = []; t.koId = t.koId || 0;
    const pool = (t.st && t.st.holz ? t.st.holz.N : 0) * baumAnteil(t); if (!(pool > 1e-6)) return;
    const alt = t.t === 'brache' && t.lichtung && t.lichtung.grund !== 'ernte';   // nach Sturm, Käfern oder Verbiss stehen noch alte Bäume
    const al = t.t === 'hof' ? 60 : t.t === 'wald' ? Math.min(t.age || 60, 160) : alt ? 80 : Math.min(t.age || 10, 6 + (t.wood || 0) * 40);
    // so viele Stämme, dass ihre Kronen die Fläche so weit schließen wie heute (Lücken, Verholzung); das Holz, das da ist, verteilt sich auf sie
    const ziel = Math.max(0.05, t.t === 'wald' ? clamp(1 - (t.luecke || 0)) : clamp((t.wood || 0) * baumAnteil(t) * 1.1));
    const n = clamp(Math.pow(ziel / (KO.ca0 * Math.pow(pool / KO.m0, 0.6)), 2.5), 1, pool / 2e-4);
    t.ko.push({ id: ++t.koId, al, n, b: pool }); koTeilen(t);
  }
  // Am Hof wachsen ein paar Bäume, auch wenn der Kern dort bisher kein Holz führte: sie bekommen es einmalig aus dem Humus der Fläche (die Bilanz bleibt)
  function koHof(world, t, i) {
    if (t.ko && t.ko.length) return; const hum = { t, pool: 'hum' }, ho = { t, pool: 'holz' }, n = hofGebaeude(world).includes(i) ? 4 : 6, m = koMasse(60);
    const ant = Math.min(n * m, amount(world, hum, 'N') * 0.1); if (!(ant > 0)) return;
    for (const e of ELEMENTS) fluss(world, hum, ho, e, ant * (e === 'N' ? 1 : e === 'C' ? CN.holz : e === 'P' ? 0.1 : 0.35), 'hofbaeume');
    t.koId = (t.koId || 0) + 1; t.ko = [{ id: t.koId, al: 60, n: ant / m, b: ant, g: 'm' }];
  }
  // Ränder: Wo eine Gehölzfläche an Offenes grenzt, kommt Licht von der Seite. Die Randbäume bleiben breit und tief beastet, unten wächst mehr.
  // Die Sonne steht im Süden: hohe Bäume beschatten den südlichen Streifen der Fläche nördlich von ihnen.
  const offenFl = u => !u || u.t === 'wiese' || u.t === 'acker' || u.t === 'feucht' || u.t === 'bach' || u.t === 'hof' || (u.t === 'brache' && (u.wood || 0) < 0.4) ? 1 : u.t === 'hecke' ? 0.5 : 0;
  function raender(world) {
    const T = world.tiles;
    T.forEach((t, i) => { const x = i % W, y = (i / W) | 0, nb = [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]].map(([a, b]) => a < 0 || b < 0 || a >= W || b >= H ? null : T[b * W + a]);
      if (KO_TYP(t) && t.t !== 'hof') { const o = nb.map(u => u ? offenFl(u) : 0); t.rand = o.some(v => v > 0) ? o : undefined; } else delete t.rand;   // [Nord, Ost, Süd, West]; der Rand des Tals ist Wald
      const sued = nb[2]; let sch = 0;
      if (sued && sued.ko && sued.ko.length) { const top = Math.max(...sued.ko.map(c => c.h || 0)), cov = sued.ko.filter(c => (c.h || 0) >= 0.6 * top).reduce((a, c) => a + Math.min(1, c.n * koKrone(c.b / Math.max(c.n, 1e-9))), 0);
        sch = clamp(top / 30) * clamp(cov) * 0.3; }
      if (sch > 0.01 && offenFl(t) > 0) t.randSchatten = +(sch * offenFl(t)).toFixed(3); else delete t.randSchatten; });   // nur Offenes liegt im Schatten des Waldrands; im Wald selbst zählt das eigene Kronendach
  }
  // Ein Jahr der Bäume einer Fläche. Gibt zurück, welcher Teil des Lebenden ins Holz geht (wf) und welcher Teil des Holzes stirbt (mort).
  function koJahr(world, t, i, lebN) {
    if (t.t === 'hof') koHof(world, t, i);
    const H = t.st.holz.N, af = t.t === 'hof' ? 1 : baumAnteil(t), pool = H * af, sPool = H - pool;
    if (!t.ko) koInit(world, t, i); else koTeilen(t);
    const K = t.ko;
    // 1. Was andere bewegt haben: Ernte, Fällen, Sturm nehmen zuerst die Großen. Danach teilen sich die Kohorten das Holz, das da ist.
    const hoe = c => koHoehe(c.b / Math.max(c.n, 1e-9));
    if (t.koErw != null && H < t.koErw - 1e-6 && K.length) { let rest = (t.koErw - H) * af;
      for (const c of K.slice().sort((x, y) => hoe(y) - hoe(x))) { const m = c.b / Math.max(c.n, 1e-9), nimm = Math.min(c.b, rest); c.n = Math.max(0, c.n - nimm / Math.max(m, 1e-9)); c.b -= nimm; rest -= nimm; if (rest <= 1e-12) break; } }
    { const sum = K.reduce((a, c) => a + c.b, 0); if (sum > 0) K.forEach(c => c.b *= pool / sum); else if (pool > 1e-6) { koInit(world, t, i); } }
    for (let k = K.length - 1; k >= 0; k--) if (K[k].n < 0.3 || K[k].b <= 1e-9) K.splice(k, 1);
    // 2. Licht: von oben durch die Schichten
    const P = c => ({ tol: koTol(t, c.g), hm: koHmax(t, c.g), rgr: koRgr(t, c.g), leben: koLeben(t, c.g) });
    K.forEach(c => { c.P = P(c); c.m = c.b / Math.max(c.n, 1e-9); c.h = Math.min(c.P.hm, koHoehe(c.m)); c.ca = koKrone(c.m); });
    K.sort((x, y) => y.h - x.h);
    let L = 1; const ab = [];
    const offen = t.rand ? t.rand.reduce((a, v) => a + v, 0) / 4 : 0, top0 = K.length ? K[0].h : 0, sei = Lx => Lx + 0.3 * offen * (1 - Lx);   // Licht von der Seite am Rand
    L *= 1 - (t.randSchatten || 0);
    for (const c of K) { const cov = Math.min(1, c.n * c.ca), a = L * cov * 0.88; c.L = c.h < 0.8 * top0 ? sei(L) : L; ab.push(a); L = L - a * 0.95; }    // ein Zwanzigstel wird gestreut und kommt doch noch hinunter
    L = sei(L); t.lichtS = +clamp(L).toFixed(3);   // was unter den Bäumen bei den Sträuchern ankommt
    const sCov = t.t === 'hof' ? 0 : clamp((1 - af) * (t.t === 'wald' ? 0.6 : (t.wood || 0)) * 1.2), aS = L * sCov * 0.8; L -= aS * 0.95;
    t.licht = +clamp(L).toFixed(3);    // was am Boden ankommt
    // 3. Wachstum: so viel, wie die Kronen an Licht fangen
    const absT = ab.reduce((a, b) => a + b, 0), wf = 0.3 * clamp(absT + aS), W = lebN * wf, Wt = absT + aS > 0 ? W * absT / (absT + aS) : 0;
    // 4. Junge kommen, wo Licht hinunterkommt und nichts sie abfrisst; welche Gruppe keimt, hängt am Licht: Pioniere brauchen viel, Schattenbaumarten wenig
    const ziel = t.t === 'wald' ? clamp(1 - (t.luecke || 0)) : t.t === 'hof' ? 1 : clamp((t.wood || 0) * af * 1.1);
    const aktT = K.reduce((a, c) => a + Math.min(1, c.n * c.ca), 0), biss = clamp(t.koBiss || 0);
    let neu = 0;
    if (t.t === 'wald') neu = t.licht > 0.02 ? 60 * clamp(t.licht / 0.3) * clamp(t.regen != null ? t.regen : 1) * clamp(af * 2) : 0;
    if (t.t === 'wald' && neu > 0) neu *= keimbett(world, i);   // v0.82: auf bemoostem, morschem Holz keimen junge Bäume leichter
    else if (t.t === 'brache' || t.t === 'hecke') neu = Math.min(400, Math.max(0, ziel - aktT) / koKrone(2e-4) * (1 - 0.7 * biss));
    let bNeu = 0;
    if (neu > 0.5 && af > 0) { const G = koGruppen(t), Lg = t.licht, est = { p: clamp((Lg - 0.15) / 0.35), m: clamp((Lg - 0.04) / 0.2), s: clamp(Lg / 0.02) * (Lg > 0.8 ? 0.7 : 1) };
      const w = {}; let ws = 0; for (const g of ['p', 'm', 's']) { w[g] = G[g] * est[g]; ws += w[g]; }
      if (ws > 0) for (const g of ['p', 'm', 's']) { const ng = neu * w[g] / ws; if (ng < 0.3) continue; const bg = Math.min(ng * KO.mSaat, Wt * 0.3 * w[g] / ws);
        let j = K.find(c => c.g === g && c.al < 6); if (!j) { j = { id: ++t.koId, al: 0, n: 0, b: 0, g, h: 0, ca: 0, L: Lg, P: P({ g }) }; K.push(j); ab.push(0); }
        j.n += ng; j.b += bg; bNeu += bg; } }
    // die Großen bekommen das meiste Licht; Pioniere wandeln Licht schneller in Höhe, Schattenbaumarten nutzen das wenige unten besser
    const eff = c => c.P.rgr * (c.L >= 0.3 ? 1 : c.P.tol + (1 - c.P.tol) * c.L / 0.3) * (c.L < 0.3 ? 0.5 + c.P.tol : 1);
    const ws = K.reduce((a, c, k) => a + ab[k] * eff(c), 0); let genutzt = bNeu;
    if (ws > 0) K.forEach((c, k) => { const platz = Math.max(0, c.n * koMcap(c.P.hm) - c.b), dazu = Math.min(platz, (Wt - bNeu) * ab[k] * eff(c) / ws); c.b += dazu; genutzt += dazu; });   // ausgewachsene Bäume legen kaum noch zu
    const Wneu = W - Wt + genutzt, wfNeu = lebN > 0 ? Wneu / lebN : 0;
    // 5. Sterben: Alter, Schatten, Verbiss der Jungen, Enge. Was stirbt, wird Totholz.
    let D = 0; const stirb = (c, dn, f = 1) => { dn = clamp(dn, 0, c.n); if (!(dn > 0)) return; const db = Math.min(c.b, dn * c.b / Math.max(c.n, 1e-9) * f); c.n -= dn; c.b -= db; D += db; };
    for (const c of K) { if (!(c.n > 0)) continue; c.m = c.b / c.n; c.h = Math.min(c.P.hm, koHoehe(c.m)); c.ca = koKrone(c.m); const tol = c.P.tol, le = c.P.leben;
      stirb(c, c.n * (0.003 + 0.05 * clamp((c.al - 0.6 * le) / (0.4 * le))));     // Alter: jede Art nach ihrer Lebensdauer
      stirb(c, c.n * (1 - tol) * clamp((0.2 - c.L) / 0.2) * 0.3, 0.7);           // im tiefen Schatten kümmern die Lichtbedürftigen
      if (c.h < 1.5 && t.t !== 'hof') stirb(c, c.n * biss * 0.5, 1);               // Rehe, Hirsche und Weidetiere beißen die Jungen ab
      const ueber = c.n * c.ca - 1; if (ueber > 0) stirb(c, Math.min(c.n * 0.12, ueber / c.ca), 0.6);   // mehr Kronen als Platz: die Schwächsten sterben
    }
    { const top = K.reduce((a, c) => Math.max(a, c.h || 0), 0), oben = K.filter(c => c.n > 0 && c.h >= 0.6 * top), cov = oben.reduce((a, c) => a + Math.min(1, c.n * c.ca), 0);
      if (cov > 1.02) { const f = clamp((cov - 1) / cov, 0, 0.12); oben.forEach(c => stirb(c, c.n * f, 0.6)); }       // auch verschiedene Gruppen im Kronendach drängen sich
      if (cov > Math.max(ziel, 0.05) + 0.02) { const f = clamp((cov - ziel) / cov, 0, 0.15); oben.forEach(c => stirb(c, c.n * f, 0.8)); } }   // Lücken im Kronendach: hier sterben Bäume
    const mortS = t.t === 'wald' ? 0.03 : t.t === 'hecke' ? 0.015 : 0.01, mort = H + Wneu > 0 ? clamp((D + mortS * sPool) / (H + Wneu), 0, 0.5) : 0; // das Sterben trifft das Holz nach dem Zuwachs
    K.forEach(c => c.al++);
    // gleich alte Junge derselben Gruppe zusammenlegen; höchstens neun Kohorten; kleine Reste fallen weg
    K.sort((x, y) => y.al - x.al);
    for (let k = K.length - 1; k > 0; k--) { const b = K[k], a = K.slice(0, k).reverse().find(x => x.g === b.g); if (a && b.al < 15 && a.al - b.al < 6) { a.n += b.n; a.b += b.b; a.al = Math.round((a.al * a.n + b.al * b.n) / Math.max(1e-9, a.n + b.n)); K.splice(k, 1); } }
    while (K.length > 9) { let k = K.length - 1; const b = K[k], a = K.slice(0, k).reverse().find(x => x.g === b.g) || K[k - 1]; a.n += b.n; a.b += b.b; K.splice(k, 1); }
    for (let k = K.length - 1; k >= 0; k--) if (K[k].n < 0.3 && K.length > 1) { K[k === 0 ? 1 : k - 1].b += K[k].b; K.splice(k, 1); }
    K.forEach(c => { c.h = +Math.min(c.P ? c.P.hm : koHmax(t, c.g), koHoehe(c.b / Math.max(c.n, 1e-9))).toFixed(2); delete c.P; delete c.m; delete c.ca; delete c.L; delete c.s; c.n = +c.n.toFixed(3); c.b = +c.b.toFixed(6); });
    t.koErw = (H + Wneu) * (1 - mort);   // so viel Holz sollte nächstes Jahr da sein, wenn niemand eingreift
    return { wf: wfNeu, mort };
  }
  function nCycle(world) {
    const T = world.tiles, wsum = { G: 0, G0: 0 }, pend = [];
    ledger(world);
    for (const t of T) t.amm = 0;   // wie viel Ammoniak in diesem Jahr an einer Fläche vorbeiweht (für die Flechten)
    T.forEach((t, i) => {
      if (!isStock(t)) return;
      if (t.fungi == null) t.fungi = fungiTarget(t);
      t.fungi += (fungiTarget(t) - t.fungi) * 0.25;
      soilInit(t, i); bioInit(t, i);
      const F = { t, pool: 'frei' }, S = { t, pool: 'geb' }, Hm = { t, pool: 'hum' }, Lb = { t, pool: 'leb' }, Hz = { t, pool: 'holz' }, Tt = { t, pool: 'tot' };
      const g = GEO[geoOf(i)];
      // alle Raten aus dem Zustand zu Jahresbeginn
      const n0 = t.n, fert = FERT(t), vol = fert * 0.12;
      const leg = HERBS.reduce((a, k) => a + (PLANTS[k].legume || k === 'rotklee' ? (t.pl && t.pl[k]) || 0 : 0), 0);
      const fix = leg * 0.08 * clamp((t.ph - 4.5) / 1.5) * clamp(pAvail(t) * 2.5) + ((t.sh && t.sh.erle) || 0) * 0.12 + ((t.sh && t.sh.ginster) || 0) * 0.1 + ((t.sh && t.sh.robinie) || 0) * 0.12 + 0.003; // Knöllchenbakterien mögen neutralen Boden und brauchen Phosphor
      const life = 0.3 + 0.4 * t.fungi + 0.3 * wormIdx(t), moist = 0.6 + 0.4 * Math.min(1, t.water * 1.3);
      const D = n0 * (DENIT[t.t] != null ? DENIT[t.t] : t.water > 0.7 ? 0.08 : 0.02);
      const kS = (t.t === 'acker' ? 0.7 : 0.55) * life * moist;                       // Streu zersetzt sich schnell
      const kH = (t.t === 'acker' ? 0.03 : t.t === 'wald' ? 0.02 : 0.025) * life * moist; // Humus langsam, der Pflug beschleunigt
      const kT = 0.06 * (0.4 + t.fungi);                                                // Totholz braucht Pilze
      // 1. Zuflüsse von außerhalb
      zufluss(world, F, 'N', fert, 'duenger');
      if (vol) { // Ammoniak: die Hälfte geht in die Luft, die andere weht auf die Nachbarflächen
        abfluss(world, F, 'N', vol * 0.5, 'gas'); world.nh3 = (world.nh3 || 0) + vol * 0.5;   // was in die Luft geht, regnet in der Gegend zum Teil wieder herunter
        t.amm = (t.amm || 0) + vol;
        for (const j of NB[i]) { const part = vol * 0.5 / NB[i].length; T[j].amm = (T[j].amm || 0) + part; if (isStock(T[j])) fluss(world, F, { t: T[j], pool: 'frei' }, 'N', part, 'ammoniak'); else { abfluss(world, F, 'N', part, 'gas'); world.nh3 += part; } }
      }
      zufluss(world, F, 'N', 0.012 + (world.depo || 0), 'luft');            // Stickstoff aus der Luft: eine Spur von weit her, dazu Ammoniak aus der Gegend
      zufluss(world, F, 'N', fix, 'fixierung');
      const pollen = (t.t === 'wald' || t.t === 'hecke') ? 0.002 : 0;
      // Verwitterung: aus dem Gestein der Fläche, in saurem Boden etwas schneller
      const Mi = { t, pool: 'min' }, Fe = { t, pool: 'fest' }, Pz = { t, pool: 'pilz' }, phF = clamp(1 + 0.2 * (g.ph - (t.ph || g.ph)), 0.6, 1.6);
      fluss(world, Mi, F, 'P', amount(world, Mi, 'P') * (g.wP / g.minP) * phF, 'verwitterung'); zufluss(world, F, 'P', 0.0015 + pollen, 'staub'); zufluss(world, F, 'P', FERT_P(t), 'duenger');
      fluss(world, Mi, F, 'K', amount(world, Mi, 'K') * (g.wK / g.minK) * phF, 'verwitterung'); zufluss(world, F, 'K', 0.002 + pollen, 'staub'); zufluss(world, F, 'K', FERT_K(t), 'duenger');
      // Festlegung: Phosphor bindet an Eisen und Aluminium (sauer) oder Kalk (basisch), Kalium in Tonschichten; langsam wird es wieder frei
      fluss(world, F, Fe, 'P', (t.P || 0) * sorbP(t.ph || g.ph), 'festlegung'); fluss(world, Fe, F, 'P', amount(world, Fe, 'P') * 0.02, 'freisetzung');
      fluss(world, F, Fe, 'K', (t.K || 0) * sorbK(g), 'festlegung'); fluss(world, Fe, F, 'K', amount(world, Fe, 'K') * 0.02, 'freisetzung');
      // Reiche und arme Wälder: Auf phosphorreichem Gestein holen Wurzeln und Pilze Phosphor aus Mineralen.
      // Auf armem Gestein halten Wälder den Kreislauf eng: Die Streu zerfällt langsamer, Pilze holen Phosphor direkt aus ihr.
      const woody = t.t === 'wald' || t.t === 'hecke' || (t.t === 'brache' && t.wood > 0.4);
      const pReich = clamp((amount(world, Mi, 'P') + amount(world, Fe, 'P') + amount(world, Hm, 'P') + (t.P || 0) - 2) / 5);
      t.pArm = woody ? 1 - pReich : 0;
      // 2. Zersetzung: Totholz wird Streu. Bodenleben veratmet den Zucker der Streu zu CO₂, ein Teil wird Humus.
      //    Humus braucht etwa 12 Teile Kohlenstoff auf 1 Teil Stickstoff. Ist die Streu kohlenstoffreich (Holz, Stroh),
      //    holt sich das Bodenleben den fehlenden Stickstoff aus dem Boden: er ist dann eine Weile gebunden.
      const methanShare = t.t === 'feucht' ? 0.08 : t.water > 0.85 ? 0.04 : 0;     // in nassem Boden ohne Luft entsteht Methan
      for (const e of ELEMENTS) fluss(world, Tt, S, e, amount(world, Tt, e) * kT, 'totholz');
      const sC = amount(world, S, 'C'), sN = Math.max(1e-6, amount(world, S, 'N')), cn = sC / sN;
      const kSe = kS * clamp(Math.sqrt(30 / Math.max(cn, 1)), 0.3, 1.2) * (woody ? 0.25 + 0.75 * pReich : 1);  // kohlenstoffreiche und phosphorarme Streu zersetzt sich langsamer
      const dC = sC * kSe, humC = dC * 0.2, needN = humC / CN.hum, dN = sN * kSe;
      fluss(world, S, Hm, 'C', humC, 'humus');
      const respC = dC - humC;
      abfluss(world, S, 'C', respC * (1 - methanShare), 'atmung-boden'); abfluss(world, S, 'C', respC * methanShare, 'methan');
      if (dN >= needN) { fluss(world, S, Hm, 'N', needN, 'humus'); fluss(world, S, F, 'N', dN - needN, 'zersetzung'); }
      else { fluss(world, S, Hm, 'N', dN, 'humus'); fluss(world, F, Hm, 'N', needN - dN, 'immobilisierung'); }
      const dP = amount(world, S, 'P') * kSe; fluss(world, S, Hm, 'P', dP * 0.3, 'humus'); fluss(world, S, F, 'P', dP * 0.7, 'zersetzung');
      fluss(world, S, F, 'K', amount(world, S, 'K') * 0.85, 'zersetzung');              // Kalium ist nicht fest gebunden und wird schnell frei
      // Humus gibt langsam frei; Zucker an den Wurzeln regt das Bodenleben an, mehr Humus abzubauen (Priming)
      const prime = 1 + 0.15 * clamp((t.growth || 0) / Math.max(0.01, UPT[t.t] || 0.01));
      for (const e of ['N', 'P', 'K']) fluss(world, Hm, F, e, amount(world, Hm, e) * kH * prime, 'mineralisierung');
      abfluss(world, Hm, 'C', amount(world, Hm, 'C') * kH * prime, 'atmung-boden');
      // 2b. Der Pilzmarkt: Pflanzen bezahlen Pilze mit Zucker, Pilze holen Phosphor (im Gehölz auch Stickstoff) aus Humus und engen Poren.
      //     Je knapper der Nährstoff, desto mehr zahlen die Pflanzen; bei viel Dünger lohnt sich der Handel nicht.
      {
        const G0 = (UPT[t.t] || 0) * wachsF(world, t, i), fz = t.fungi || 0;
        const mP = clamp(1 - (t.P || 0) / 0.5), dP = fz * 0.03 * amount(world, Hm, 'P') * mP;
        const mN = woody ? clamp(1 - t.n / (G0 * 0.6 + 1e-9)) : 0, dN = fz * 0.004 * amount(world, Hm, 'N') * mN;
        // was die Pilze holen, geht durch ihr Geflecht: vier Fünftel geben sie weiter, ein Fünftel bauen sie ein
        const dPf = fz * 0.02 * amount(world, Fe, 'P') * mP;                 // auch festgelegter Phosphor wird mit Säuren gelöst
        const dPs = fz * 0.15 * amount(world, S, 'P') * mP * t.pArm;         // in armen Wäldern direkt aus der Streu, bevor er frei wird
        let inP = fluss(world, Hm, Pz, 'P', dP, 'pilze-P') + fluss(world, Fe, Pz, 'P', dPf, 'pilze-fest') + fluss(world, S, Pz, 'P', dPs, 'pilze-streu'), inK = 0;
        if (woody) {                                                          // Pilzsäuren lösen Phosphor und Kalium aus Gesteinskörnern, wenn die Bäume dafür zahlen
          const mK = clamp(1 - (t.K || 0) / 0.6);
          inP += fluss(world, Mi, Pz, 'P', amount(world, Mi, 'P') * (g.wP / g.minP) * fz * mP, 'verwitterung-pilze');
          inK = fluss(world, Mi, Pz, 'K', amount(world, Mi, 'K') * (g.wK / g.minK) * fz * mK, 'verwitterung-pilze');
        }
        const inN = fluss(world, Hm, Pz, 'N', dN, 'pilze-N');
        const gotP = fluss(world, Pz, F, 'P', inP * 0.8, 'pilzgabe'), gotN = fluss(world, Pz, F, 'N', inN * 0.8, 'pilzgabe'), gotK = fluss(world, Pz, F, 'K', inK * 0.8, 'pilzgabe');
        const pay = gotP * 250 + gotN * 25 + gotK * 10;                       // Zucker als Lohn: Phosphor ist teurer
        if (pay > 0) { zufluss(world, Lb, 'C', pay, 'photosynthese'); fluss(world, Lb, Pz, 'C', pay, 'pilze'); abfluss(world, Pz, 'C', pay * 0.8, 'pilzlohn'); }
        t.pilzP = gotP; t.pilzN = gotN;
      }
      t.nIdx = t.nIdx == null ? t.n : t.nIdx * 0.6 + t.n * 0.4;               // wie viel Stickstoff im Jahr angeboten wird, bevor die Pflanzen ihn holen
      // 3. Wachstum: Pflanzen nehmen im Verhältnis auf; der knappste Stoff begrenzt (Liebig)
      const wF = wachsF(world, t, i), nutr = Math.min(t.n * 0.6, (t.P || 0) * 0.6 / RATIO.P, (t.K || 0) * 0.6 / RATIO.K);
      const G = Math.max(0, Math.min((UPT[t.t] || 0) * wF * (1 - 0.6 * (t.randSchatten || 0)) * (1 - 0.3 * Math.max(0, (t.enger || 0) - 0.3)) * (1 - 0.2 * (t.mkFrass || 0)), nutr));   // viele Engerlinge an den Wurzeln, Maikäfer an den Blättern   // im Schatten eines Waldrands im Süden wächst weniger, auf Äckern wie auf Wiesen
      wsum.G += G; wsum.G0 += Math.max(0, Math.min(UPT[t.t] || 0, nutr));
      for (const e of ['N', 'P', 'K']) fluss(world, F, Lb, e, G * RATIO[e], 'aufnahme');
      // Zucker: Licht und CO₂ werden zu Zucker. Die Hälfte verbrennen die Pflanzen selbst, um zu leben.
      // Ein Teil geht über die Wurzeln an Pilze und Bodenleben, die ihn veratmen; Pilzmasse (mit Chitin) wird zu Humus.
      const npp = G * CN.leb, ra = npp, exud = npp * (0.08 + 0.12 * t.fungi);
      zufluss(world, Lb, 'C', npp + ra + exud, 'photosynthese');
      abfluss(world, Lb, 'C', ra, 'atmung-pflanzen');
      const toPz = exud * 0.3 * t.fungi;                                     // ein Teil des Wurzelzuckers wird Pilzgeflecht
      fluss(world, Lb, Pz, 'C', toPz, 'pilze'); abfluss(world, Lb, 'C', exud - toPz, 'atmung-boden');
      const nPz = Math.min(toPz / 10, (t.n || 0) * 0.2);                     // Pilze bauen mit C:N um 10
      fluss(world, F, Pz, 'N', nPz, 'pilzwachstum'); fluss(world, F, Pz, 'P', Math.min(nPz * 0.1, (t.P || 0) * 0.2), 'pilzwachstum'); fluss(world, F, Pz, 'K', Math.min(nPz * 0.1, (t.K || 0) * 0.2), 'pilzwachstum');
      for (const e of ELEMENTS) fluss(world, Pz, Hm, e, amount(world, Pz, e) * 0.35, 'pilzstreu');   // Geflecht stirbt und wird Humus
      t.growth = G; t.limit = G < (UPT[t.t] || 0) * wF - 1e-9 ? ['N', 'P', 'K'].reduce((a, e) => ((e === 'N' ? t.n : t[e] / RATIO[e]) < (a === 'N' ? t.n : t[a] / RATIO[a]) ? e : a), 'N') : null;
      // 4. Holz wächst, altes Holz stirbt zu Totholz
      let wf = t.t === 'wald' ? 0.3 : t.t === 'hecke' ? 0.3 * t.wood : t.t === 'brache' ? 0.3 * t.wood : 0;
      let mort = t.t === 'wald' ? 0.03 : t.t === 'hecke' ? 0.015 : 0.01;
      if (KO_TYP(t)) { const k = koJahr(world, t, i, amount(world, Lb, 'N')); wf = k.wf; mort = k.mort; }   // die Bäume der Fläche: Licht, Wachstum, Sterben nach Kohorten
      else if (t.ko) { delete t.ko; delete t.koErw; delete t.licht; }
      const toWoodN = amount(world, Lb, 'N') * wf;
      for (const e of ELEMENTS) { fluss(world, Lb, Hz, e, amount(world, Lb, e) * wf, 'holzwachstum'); fluss(world, Hz, Tt, e, amount(world, Hz, e) * mort, 'absterben'); }
      // Holz braucht viel mehr Zucker pro Stickstoff als Blätter: der Rest kommt aus zusätzlicher Photosynthese
      if (toWoodN > 0) { zufluss(world, Hz, 'C', toWoodN * (CN.holz - CN.leb) * 2, 'photosynthese'); abfluss(world, Hz, 'C', toWoodN * (CN.holz - CN.leb), 'atmung-pflanzen'); }
      pend.push({ t, i, F, S, Lb, Tt, n0, fert, D, g });
    });
    pilzNetz(world);
    // Tiere fressen, was gewachsen ist, und tragen es weiter, bevor geerntet wird und Streu fällt
    tierStep(world);
    let heuS = 0, heuG = 0;                                                    // wie viel Kreuzkraut und Herbstzeitlose im eigenen Heu stecken
    for (const { t, i, F, S, Lb, Tt, n0, fert, D, g } of pend) {
      // 5. Ernte und Heu
      if (t.t === 'acker') for (const e of ELEMENTS) abfluss(world, Lb, e, amount(world, Lb, e) * 0.8, 'ernte');
      if (t.t === 'wiese') {
        const how = t.heu || world.heu || 'abgeben';                         // jede Wiese kann ihr Heu woanders hinschicken
        if (t.weide) { /* auf der Weide fressen die Tiere, hier wird nicht gemäht */ }
        else if (how === 'verfuettern') { let n = 0; for (const e of ELEMENTS) { const a = fluss(world, Lb, { lager: 'heu' }, e, amount(world, Lb, e) * heuFrac(t), 'heu-lager'); if (e === 'N') n = a; } world.heuVorrat = (world.heuVorrat || 0) + n / CONTENT.heu.N; heuS += n; heuG += n * (((t.pl || {}).jakobskreuzkraut || 0) + 1.5 * ((t.pl || {}).herbstzeitlose || 0)); }
        else if (how === 'abgeben') for (const e of ELEMENTS) abfluss(world, Lb, e, amount(world, Lb, e) * heuFrac(t), 'heu');
        else if (how === 'kompost') { let n = 0; for (const e of ELEMENTS) { const a = fluss(world, Lb, { lager: 'kompost' }, e, amount(world, Lb, e) * heuFrac(t), 'heu-kompost'); if (e === 'N') n = a; } world.kompost = (world.kompost || 0) + n / CONTENT.kompost.N; }
        // 'liegen': das Heu bleibt als Mulch und wird Streu
      }
      if (heuS > 0) world.heuGift = heuG / heuS; else if (world.heuGift) world.heuGift *= 0.5; // altes Heu wird weniger
      // 6. Was nicht geerntet wurde, fällt als Streu zurück
      for (const e of ELEMENTS) fluss(world, Lb, S, e, amount(world, Lb, e), 'streufall');
      // 7. Verluste aus dem Freien
      abfluss(world, F, 'N', D, 'gas');                                     // Nitrat-Atmung der Bakterien
      abfluss(world, F, 'K', (t.K || 0) * 0.04 * (0.3 + g.sand) * leachF(world), 'auswaschung'); // Kalium wäscht auf Sand leichter aus
      t._leachN = n0 * (LEACH[t.t] || 0) * leachF(world);
      t.dead = clamp(amount(world, Tt, 'N') / 0.8);                         // sichtbares Totholz folgt dem Vorrat
      soilYear(world, t, i, fert);
      if (t.pond) teichJahr(world, t, i);
    }
    world.wetterWirkung = { wachs: wsum.G0 > 0 ? wsum.G / wsum.G0 : 1, leach: leachF(world), ero: eroF(world) };
    routeLeach(world, true);
    T.forEach(t => { delete t._leachN; });
  }

  // ---------- Teiche: eigenes Wasser, eigener Schlamm ----------
  // Im Wasser sind gelöste Stoffe und Algen, im Schlamm liegt, was abgesunken ist: tote Algen, Wasserpflanzen, Laub.
  // Ein flacher Teich kennt zwei Zustände, die sich selbst halten: klar mit Wasserpflanzen, oder grün und trüb mit Algen.
  // Er kippt, wenn viel Phosphor hineinkommt, im heißen Sommer, oder wenn viele Fische die Wasserflöhe fressen und im Schlamm wühlen.
  // Zurück geht es erst bei deutlich weniger Phosphor. Sauerstoffarmer Schlamm gibt Phosphor zurück ins Wasser: der Teich erinnert sich.
  function teichInit(t, tiefe0) {
    if (!t.teich) t.teich = { tiefe0: tiefe0 || 1, tiefe: tiefe0 || 1, klar: 0.8, trueb: 0.1, o2: 1, blau: 0 };
    if (t.st && !t.st.wasser) { t.st.wasser = { N: 0, P: 0, K: 0, C: 0 }; t.st.schlamm = { N: 0, P: 0, K: 0, C: 0 }; }
    return t.teich;
  }
  // Was das Wasser einer Fläche den Wasserpflanzen bietet: im Teich sein eigener Zustand, in der nassen Senke einer Feuchtfläche ein flacher Tümpel
  function teichZ(t) {
    if (t.pond && t.teich) { const K = t.teich; return { ja: 1, klar: K.klar, nutr: clamp((K.Pc == null ? 0.05 : K.Pc) / 0.1), tiefe: K.tiefe }; }
    if (t.t === 'feucht' && (t.water || 0) >= 0.9) return { ja: 0.6, klar: 0.6, nutr: fettOf(t), tiefe: 0.3 };
    return null;
  }
  // Wie dicht Seerosen, Wasserlinsen, Unterwasserpflanzen und Röhricht stehen (Anteil an der Wasserfläche, Röhricht am Rand)
  function wPfl(t) { const p = t.pl || {}, d = k => clamp((p[k] || 0) / 0.25); return { see: d('seerose'), lin: d('wasserlinse'), sub: clamp(d('laichkraut') + d('hornblatt')), roeh: clamp(((p.schilf || 0) + (p.rohrkolben || 0)) / 0.3) }; }
  const wasserQ = (t, w) => t.pond && t.teich ? t.teich.trueb : w.downN;      // wie grün das Wasser ist: im Teich sein eigenes, sonst das des Baches
  function teichJahr(world, t, i) {
    const T = world.tiles, Wt = wetter(world), K = teichInit(t), Wa = { t, pool: 'wasser' }, Sc = { t, pool: 'schlamm' }, F = { t, pool: 'frei' }, P0 = world.pops;
    const warm = clamp((Wt.licht - 0.8) / 0.4), am = NB[i].some(j => T[j].t === 'bach'), klar0 = K.klar, wp = wPfl(t);
    // 1. Hinein: der Rand läuft ins Wasser, Laub der Gehölze ringsum fällt hinein
    let zuP = K.zuP || 0;                                                       // was im letzten Jahr von außen hineinkam (Zulauf, Biberstau)
    for (const e of ['N', 'P', 'K']) { const a = fluss(world, F, Wa, e, amount(world, F, e) * 0.04, 'teich-rand'); if (e === 'P') zuP += a; }
    let schatten = 0;
    for (const j of NB[i]) { const u = T[j], laub = woodCover(u) * 0.015; schatten += woodCover(u) * 0.1; if (!isStock(u) || laub <= 0) continue; for (const e of ELEMENTS) { const a = fluss(world, { t: u, pool: 'geb' }, Sc, e, amount(world, { t: u, pool: 'geb' }, e) * laub, 'laub-teich'); if (e === 'P') zuP += a; } }
    K.inP = zuP; K.zuP = 0;
    // 2. Der Zustand: Algen gegen Wasserpflanzen. Pflanzen halten das Wasser klar, im trüben Wasser fehlt ihnen das Licht.
    const vol = (0.25 + 0.75 * K.tiefe) * (0.3 + 0.7 * clamp(K.fuell == null ? 1 : K.fuell, 0, 1.1));           // im Dürrejahr wird der Teich kleiner, die Stoffe dichter
    const Pc = amount(world, Wa, 'P') / vol, Nc = amount(world, Wa, 'N') / vol, nutr = Math.min(3, Pc / 0.05) * (1 - Math.min(0.6, schatten)) * (1 - Math.min(0.5, 0.35 * wp.see + 0.3 * wp.lin));   // Schwimmblätter beschatten die Algen   // im Schatten der Bäume wachsen weniger Algen
    K.Pc = Pc;
    if (K.fisch == null) K.fisch = !!world.fischeDa || am;                     // Fische kommen nur hinein, wenn der Bach nah ist, ein Hochwasser sie bringt oder jemand sie einsetzt
    if (am) K.fisch = true;
    const f = K.f || (K.f = { rotfeder: 0, schleie: 0, hecht: 0 });            // jeder Teich hat seine eigenen Fische
    const plank = clamp((f.rotfeder || 0) / 6 + (f.barsch || 0) / 2 * 0.5), benth = clamp((f.schleie || 0) / 3);   // junge Barsche fressen Wasserflöhe wie Rotfedern
    // Wasserflöhe weiden die Algen ab. Zwischen Wasserpflanzen finden sie Verstecke, kleine Fische fressen sie. Hechte helfen ihnen, indem sie die kleinen Fische knapp halten.
    const flohZiel = clamp((0.35 + 0.45 * K.klar + 0.2 * clamp(nutr)) * (1 - 0.8 * plank * (1 - 0.5 * K.klar)) * (1 + 0.15 * wp.sub));
    K.floh = K.floh == null ? flohZiel : K.floh + (flohZiel - K.floh) * 0.7;
    K.trueb = clamp(nutr * (1 - 0.35 * K.klar) * (1 - 0.6 * K.floh) * (1 - 0.15 * wp.sub) * (0.75 + 0.5 * warm) + 0.12 * benth * (1 - K.klar));
    K.klar = clamp(K.klar + (1 / (1 + Math.exp((K.trueb - 0.45) * 12)) - K.klar) * 0.6);
    // Blaualgen holen Stickstoff aus der Luft, wenn er im grünen Wasser knapp wird
    if (Nc < 7 * Pc && K.trueb > 0.4) zufluss(world, Wa, 'N', Math.min((7 * Pc - Nc) * vol * 0.5, 0.06) * K.trueb, 'fixierung');
    K.blau = clamp((K.trueb - 0.5) * 2) * clamp(0.3 + warm) * (Nc < 10 * Pc ? 1 : 0.5);
    // 3. Algen und Pflanzen binden Kohlenstoff, sterben und sinken in den Schlamm, mit ihnen Stickstoff und Phosphor
    const cZiel = 7 * amount(world, Wa, 'N'), cHat = amount(world, Wa, 'C');
    if (cZiel > cHat) zufluss(world, Wa, 'C', cZiel - cHat, 'photosynthese'); else abfluss(world, Wa, 'C', cHat - cZiel, 'atmung-wasser');
    const sink = 0.3 + 0.3 * K.klar;
    zufluss(world, Sc, 'C', K.klar * 1.5 * (0.7 + 0.6 * warm) * (1 - Math.min(0.6, schatten)), 'photosynthese');   // Wasserpflanzen wurzeln im Schlamm, ihre Reste bleiben dort
    if (wp.roeh > 0) for (const e of ['N', 'P']) fluss(world, Wa, Sc, e, amount(world, Wa, e) * (e === 'N' ? 0.12 : 0.08) * wp.roeh, 'roehricht');   // im Röhricht beruhigt sich das Wasser, Halme und Wurzeln halten Nährstoff fest
    for (const e of ELEMENTS) fluss(world, Wa, Sc, e, amount(world, Wa, e) * sink * (e === 'K' ? 0.3 : 1), 'absinken');
    // 4. Im Schlamm: Bakterien zehren am Abgesunkenen und verbrauchen Sauerstoff. Ohne Sauerstoff geht es langsamer,
    //    es entsteht Methan, und Phosphor löst sich vom Eisen und steigt zurück ins Wasser.
    const atmen = amount(world, Sc, 'C') * 0.1 * (0.7 + 0.6 * warm);
    K.o2 = clamp(1.25 - atmen / (vol * 6) + 0.15 * K.klar - 0.2 * K.trueb - 0.25 * wp.lin);   // unter einer Decke aus Wasserlinsen wird es dunkel
    const anox = 1 - K.o2, kD = 0.1 * (0.7 + 0.6 * warm) * (1 - 0.5 * anox);
    const respC = amount(world, Sc, 'C') * kD;
    abfluss(world, Sc, 'C', respC * (1 - 0.3 * anox), 'atmung-boden'); abfluss(world, Sc, 'C', respC * 0.3 * anox, 'methan');
    fluss(world, Sc, Wa, 'N', amount(world, Sc, 'N') * kD, 'schlamm-abbau');
    fluss(world, Sc, Wa, 'P', amount(world, Sc, 'P') * kD * (0.25 + 1.5 * anox * (1 - 0.4 * wp.roeh)), 'rueckloesung');   // Schilfwurzeln leiten Luft in den Schlamm, dort bleibt Phosphor am Eisen
    fluss(world, Sc, Wa, 'K', amount(world, Sc, 'K') * 0.3, 'schlamm-abbau');
    abfluss(world, Wa, 'N', amount(world, Wa, 'N') * (0.2 + 0.3 * anox + 0.1 * wp.roeh), 'gas');         // Bakterien veratmen Nitrat zu Stickstoffgas
    // Tief im Schlamm wird ein Teil dauerhaft eingelagert: Phosphor an Eisen und Kalk gebunden, Reste als Torf
    for (const e of ELEMENTS) fluss(world, Sc, { t, pool: e === 'P' || e === 'K' ? 'fest' : 'hum' }, e, amount(world, Sc, e) * 0.04, 'einlagerung');
    // 5. Hinaus: am Bach fließt der Teich über, sonst versickert ein wenig
    const aus = (am ? 0.3 : 0.06) * clamp(Wt.regen, 0.6, 1.4);
    const aN = abfluss(world, Wa, 'N', amount(world, Wa, 'N') * aus, am ? 'bach' : 'grundwasser'), aP = abfluss(world, Wa, 'P', amount(world, Wa, 'P') * aus, am ? 'bach' : 'grundwasser');
    abfluss(world, Wa, 'K', amount(world, Wa, 'K') * aus, am ? 'bach' : 'grundwasser'); abfluss(world, Wa, 'C', amount(world, Wa, 'C') * aus, am ? 'bach' : 'grundwasser');
    K.ausN = am ? aN : 0; K.ausP = am ? aP : 0;
    // 6. Schlamm füllt den Teich langsam auf
    K.mineral = (K.mineral || 0) + 0.002 * (1 + wp.roeh);                                       // Staub, Erde vom Rand, Röhricht wächst hinein
    K.tiefe = clamp(K.tiefe0 - amount(world, Sc, 'C') / 120 - K.mineral);
    // Folgen für die Fische und was zu erzählen ist
    const ev = world.teichEv || (world.teichEv = []), fische = (f.rotfeder || 0) + (f.schleie || 0) + (f.barsch || 0) + (f.hecht || 0);
    if (K.o2 < 0.3 && warm > 0.5 && fische >= 1) { const tot = world.teichTot || (world.teichTot = []); for (const id of ['rotfeder', 'barsch', 'hecht', 'schleie']) if ((f[id] || 0) >= 0.1 && !tot.includes(id)) tot.push(id);   // wer in diesem Teich lebte, für den Rückblick
      f.rotfeder = (f.rotfeder || 0) * 0.4; f.hecht = (f.hecht || 0) * 0.5; f.barsch = (f.barsch || 0) * 0.5; f.schleie = (f.schleie || 0) * 0.85; ev.push('fischsterben'); }
    if (klar0 >= 0.5 && K.klar < 0.5) ev.push('trueb'); else if (klar0 < 0.5 && K.klar >= 0.5) ev.push('klar');
    if (K.blau > 0.5 && !(world.year - (world.blauJ != null ? world.blauJ : -9) < 4)) { world.blauJ = world.year; ev.push('blau'); }   // nicht jedes Jahr erzählen
    if (K.tiefe < 0.1) { teichEnde(world, t); ev.push('verlandet'); }
  }
  // Fische in jedem Teich für sich: Sie wachsen, wo Wasser und Futter passen, Hechte fressen die kleinen. Das Tal zählt die Summe.
  const TEICHFISCH = ['rotfeder', 'schleie', 'barsch', 'hecht'], FISCHCAP = { rotfeder: 6, schleie: 3, barsch: 2, hecht: 0.6 };
  const fischRaum = (id, K) => id === 'rotfeder' ? (0.5 + 0.5 * K.klar) * (0.3 + 0.7 * K.o2) : id === 'schleie' ? 0.6 + 0.4 * clamp(K.tiefe * 2) : id === 'barsch' ? (0.6 + 0.4 * K.klar) * (0.4 + 0.6 * K.o2) : (0.2 + 0.8 * K.klar) * clamp(((K.f.rotfeder || 0) + (K.f.schleie || 0) + (K.f.barsch || 0)) / 6);
  const fischLast = t => t.pond && t.teich && t.teich.f ? clamp((t.teich.f.rotfeder || 0) / 6 + (t.teich.f.barsch || 0) / 2 * 0.5 + (t.teich.f.hecht || 0) / 0.6 * 0.5 + (t.teich.f.schleie || 0) / 3 * 0.3) : 0;
  // Was der Rückblick über ein Fischsterben erzählt: nur die Fische, die in den Teichen lebten, und nur die Tiere, die im Tal sind
  const FISCH_PL = { rotfeder: 'Rotfedern', barsch: 'Barsche', hecht: 'Hechte', schleie: 'Schleien' };
  function fischTotText(world, tot) {
    const und = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1] : a[0];
    let s = 'Im warmen Sommer haben Bakterien im Schlamm den Sauerstoff aufgezehrt. ';
    if (!tot || !tot.length) s += 'Fische trieben an der Oberfläche.';                 // ältere Spielstände wissen nicht, wer im Teich lebte
    else {
      const empf = tot.filter(id => id !== 'schleie').map(id => FISCH_PL[id]);
      s += empf.length ? `${und(empf)} trieben an der Oberfläche${tot.includes('schleie') ? ', Schleien halten mehr aus' : ''}.` : 'Selbst einige Schleien trieben an der Oberfläche, obwohl sie mit wenig Sauerstoff auskommen.';
    }
    const fresser = [['graureiher', 'Reiher'], ['fuchs', 'Füchse']].filter(([id]) => (world.pops[id] || 0) >= 1).map(([, n]) => n).concat(['Aaskäfer']);
    return s + ` Die toten Fische werden Futter für ${und(fresser)}.`;
  }
  function teichFische(world) {
    const T = world.tiles, teiche = T.map((t, i) => [t, i]).filter(([t]) => t.pond && t.teich);
    if (!world.fischJe) {                                                     // ältere Spielstände: die Fische des Tals auf die Teiche verteilen, die sie erreichen
      world.fischJe = true; const mit = teiche.filter(([t]) => t.teich.fisch);
      for (const [t] of teiche) { t.teich.f = t.teich.f || { rotfeder: 0, schleie: 0, hecht: 0 }; if (mit.length && t.teich.fisch) for (const id of TEICHFISCH) t.teich.f[id] = (world.pops[id] || 0) / mit.length; }
    }
    const satt = world.satt || {};
    for (const [t, i] of teiche) {
      const K = t.teich, f = K.f || (K.f = { rotfeder: 0, schleie: 0, hecht: 0 }), am = NB[i].some(j => T[j].t === 'bach'), gross = 0.4 + 0.6 * K.tiefe;
      if (!K.fisch) { for (const id of TEICHFISCH) f[id] = 0; continue; }
      const hechtF = clamp((f.hecht || 0) / 0.6);
      for (const id of TEICHFISCH) {
        let P = f[id] || 0; const k = FISCHCAP[id] * fischRaum(id, K) * gross, r = SP[id].r * (satt[id] != null ? satt[id] : 1);
        if (P > 0) { if (P <= k) P += r * P * (1 - P / Math.max(k, 0.01)); else P -= (P - k) * 0.6; P *= 1 + (rng(world) - 0.5) * 0.12; }
        if (id !== 'hecht') P -= P * 0.45 * hechtF * ({ rotfeder: 1, barsch: 0.6 }[id] || 0.35);   // was der Hecht frisst
        if (id === 'rotfeder') P -= P * 0.2 * clamp((f.barsch || 0) / 2);           // große Barsche jagen junge Rotfedern
        if (am && P < 0.5 && k >= 0.5 && rng(world) < ({ hecht: 0.1, barsch: 0.1 }[id] || 0.3)) P = id === 'hecht' ? 0.4 : 1;   // aus dem Bach eingewandert
        f[id] = P < (id === 'hecht' ? 0.15 : 0.3) ? 0 : P;
      }
    }
    for (const id of TEICHFISCH) world.pops[id] = teiche.reduce((a, [t]) => a + ((t.teich.f && t.teich.f[id]) || 0), 0);
  }
  // Ein verlandeter oder umgenutzter Teich: Wasser und Schlamm werden Boden
  const fischSumme = world => { for (const id of TEICHFISCH) world.pops[id] = world.tiles.reduce((a, t) => a + (t.pond && t.teich && t.teich.f ? t.teich.f[id] || 0 : 0), 0); };
  function teichEnde(world, t) {
    if (!t.st || !t.st.wasser) return;
    for (const e of ELEMENTS) { fluss(world, { t, pool: 'wasser' }, { t, pool: 'frei' }, e, amount(world, { t, pool: 'wasser' }, e), 'verlandung'); fluss(world, { t, pool: 'schlamm' }, { t, pool: 'hum' }, e, amount(world, { t, pool: 'schlamm' }, e), 'verlandung'); }
    if (t.pond) { t.pond = false; t.biberTeich = false; }
    t.teich = null;
  }

  // Spritzmittel: auf dem Acker voll, am Rand durch Abdrift. Hecken fangen einen Teil ab.
  function sprayMap(world) {
    const T = world.tiles;
    T.forEach((t, i) => {
      if (t.t === 'acker') { t.spray = 1; return; }
      let s = 0; for (const j of NB[i]) if (T[j].t === 'acker') s = 0.5;
      if (s && (t.t === 'hecke' || t.t === 'wald')) s = 0.3;
      t.spray = s;
    });
  }

  // ---------- Arten ----------
  // suit(t, c, w): Eignung einer Kachel 0..1.  cap: Bestandseinheiten je Eignung.
  const S = (o) => o;
  // Moose und Flechten (v0.81): wie feucht die Luft an einer Stelle bleibt, welcher Anteil der Bäume Nadelbäume sind, wie viel Stickstoff aus der Luft ankommt
  const NADEL = ['fichte', 'kiefer', 'tanne', 'douglasie', 'laerche', 'eibe'];
  const nadelAnteil = t => { const sh = t.sh || {}; let n = 0, a = 0; for (const k in sh) { const p = PLANTS[k]; if (!p || p.form !== 'baum') continue; a += sh[k]; if (NADEL.includes(k)) n += sh[k]; } return a > 0 ? n / a : 0; };
  const luftFeuchte = (t, c) => clamp(0.15 + 0.4 * woodCover(t) + (c.wet || t.t === 'bach' || t.t === 'feucht' ? 0.3 : 0) + ((t.water || 0) > 0.7 ? 0.1 : 0) + 0.15 * clamp(((c.woodNb || 0) - 0.4) / 0.6));
  const stickLast = (t, w) => 0.012 + (w.depo || 0) + (t.amm || 0);   // eine Spur von weit her, Ammoniak aus der Gegend und von gedüngten Flächen nebenan
  const trockenJahr = w => { const W = wetter(w); return W.regen < 0.85 ? 0.7 : 1; };
  const alteB = t => t.ko ? (t.ko.some(k => k.al >= 80) ? 1 : t.ko.some(k => k.al >= 40) ? 0.5 : 0.15) : (t.age > 60 ? 0.6 : 0.2);   // alte Bäume mit Höhlen
  const SPECIES = [
    S({ id: 'feldlerche', name: 'Feldlerche', group: 'Vogel', cap: 1.5, r: 0.4, mobile: true,
      unknown: 'Hoch über dem Feld ein trillernder Gesang, der einfach nicht aufhört.',
      known: 'Die Feldlerche steigt singend auf, ein Punkt im Himmel.',
      info: 'Brütet am Boden auf offenen Flächen. Meidet Gehölzkanten, von denen aus Greifvögel und Krähen jagen. Ein Schnitt im Mai zerstört die Nester, die zweite Brut ist erst im Juli flügge.',
      suit: (t, c) => {
        const base = { acker: 0.3, wiese: t.weide ? 0.4 : 0.55 * (zeitOf(t) === 'mai' || cutsOf(t) >= 3 ? 0.35 : ['juli', 'september', 'maerz'].includes(zeitOf(t)) ? 1.2 : 1), brache: t.age < 3 ? 0.8 : 0.4 }[t.t] || 0;  // früher Schnitt zerstört die Nester
        return t.wood > 0.2 ? 0 : base * (c.woodNb > 0.4 ? 0.25 : 1);
      },
      kmod: (w) => clamp(0.45 + ((w.pops.laufkaefer || 0) + (w.pops.schwebfliege || 0) + (w.pops.blattlaus || 0)) / 1400, 0.45, 1.2),
      gain: 'Offene, lückige Flächen ohne nahe Gehölze: Platz für Bodennester, und genug Insekten für die Küken.',
      loss: 'Neue Gehölze stehen nah an den offenen Flächen, oder den Küken fehlen Insekten. Die Lerche meidet Kanten, von denen aus gejagt wird.' }),
    S({ id: 'kiebitz', name: 'Kiebitz', group: 'Vogel', cap: 0.6, r: 0.35, mobile: true, selten: true,
      unknown: 'Im März ein heiseres „kie-wit“ über der nassen Wiese, dazu ein Wummern von Flügeln.',
      known: 'Ein Kiebitz taumelt im Balzflug über die Fläche, stürzt fast, fängt sich und ruft. Am Hinterkopf steht ihm eine lange Federholle.',
      info: 'Brütet in einer Mulde am Boden, auf offenen, feuchten Flächen mit kurzem, lückigem Bewuchs und ohne Gehölze in der Nähe, von denen aus Krähen und Füchse lauern. Die Küken suchen sich vom ersten Tag an selbst Insekten, Spinnen und Würmer im feuchten Boden. Kurz gefressene, nasse Weiden und Senken passen ihm, frühe Mahd und Umbruch zur Brutzeit kosten Gelege. Wer im Frühling hört, wo er brütet, kann das Gelege suchen und markieren. Dann bleibt beim Mähen und Pflügen eine Insel stehen.',
      suit: (t, c) => {
        if (woodCover(t) > 0.1 || t.garten) return 0;
        const graz = clamp((t.weide && !t.ruht ? 0.3 : 0) + (t.tritt || 0) + 3 * (t.wildGras || 0));                     // was Weidetiere kurz halten
        const kurz = Math.max(t.t === 'wiese' ? (t.weide ? 1 : zeitOf(t) === 'maerz' ? 0.5 : t.mahd2 === 'september' && zweitOf(t) === 'september' ? 0.85 : 0.7) : t.t === 'feucht' ? 0.7 : t.t === 'acker' ? 0.6 : t.t === 'brache' ? clamp(1 - (t.age || 0) / 4) : 0,
          ['wiese', 'brache', 'feucht'].includes(t.t) ? clamp(graz * 2.5) : 0) * (1 - (t.wood || 0));
        const ruhe = t.t === 'wiese' && !t.weide ? (zeitOf(t) === 'mai' || cutsOf(t) >= 3 ? (t.insel ? 0.55 : 0.2) : (t.insel ? 0.9 : 0.8)) : t.t === 'acker' ? (t.insel ? 0.55 : 0.2) : 1 - 0.35 * clamp(graz);   // Mahd, Bodenbearbeitung und viele Hufe zur Brutzeit; ein markiertes Gelege bleibt als Insel stehen, die Küken laufen danach trotzdem durchs Mähgut
        const nass = clamp(0.1 + ((t.w0 != null ? t.w0 : t.water) - 0.4) * 2 + (c && c.wet ? 0.25 : 0));
        return kurz * ruhe * nass * clamp(1 - 1.6 * (c ? c.woodNb : 0));
      },
      kmod: (w) => clamp(0.35 + ((w.pops.regenwurm || 0) + (w.pops.laufkaefer || 0)) / 3000, 0.35, 1.1) * (1 - clamp((w.pops.fuchs || 0) / 16 + (w.pops.rabenkraehe || 0) / 30, 0, 0.7)),
      gain: 'Offene, nasse Flächen mit kurzem Bewuchs, weit weg von Gehölzen, und Ruhe zur Brutzeit.', loss: 'Gehölze rücken heran, der Boden ist zu trocken oder der Bewuchs zu hoch, oder zur Brutzeit wird gemäht oder umgebrochen. Füchse und Krähen holen Gelege.' }),
    // v0.85: gefährdete Arten des offenen Landes (Rote Listen Deutschlands: Braunkehlchen und Rebhuhn stark gefährdet, Wendehals gefährdet, Feldhamster vom Aussterben bedroht)
    S({ id: 'braunkehlchen', name: 'Braunkehlchen', group: 'Vogel', cap: 0.5, r: 0.4, mobile: true, selten: true,
      unknown: 'Auf einer hohen Staude am Wiesenrand sitzt ein kleiner Vogel und ruft ein kurzes „jü-teck-teck“. Dann fliegt er auf, schnappt etwas aus der Luft und landet wieder.',
      known: 'Ein Braunkehlchen auf seiner Sitzwarte, mit hellem Streif über dem Auge und orange Kehle.',
      info: 'Kommt im April aus Afrika südlich der Sahara zurück. Brütet am Boden in Wiesen und Brachen, von Ende April bis in den Juli. Jagt von Sitzwarten aus Insekten und Spinnen: hohe Stauden, alte Stängel vom Vorjahr, Zaunpfähle, einzelne Büsche. Wird vor Mitte Juli gemäht, gehen Gelege und Junge verloren. In Deutschland stark gefährdet.',
      suit: (t, c) => {
        if (woodCover(t) > 0.3 || t.garten) return 0;
        let s;
        if (t.t === 'wiese') { const z = zeitOf(t);
          s = (t.weide ? 0.4 : ['juli', 'september', 'maerz'].includes(z) ? 1 : z === 'juni' ? 0.25 : 0.08) * (cutsOf(t) >= 3 ? 0.3 : 1) * (1 - 0.6 * fettOf(t)); }   // Brutzeit bis Mitte Juli
        else if (t.t === 'brache') s = (t.age || 0) >= 1 ? clamp(1 - Math.max(0, (t.age || 0) - 6) / 6) : 0.3;   // Stauden vom Vorjahr; verbuscht die Brache, geht er
        else if (t.t === 'feucht') s = 0.8;
        else return 0;
        const warte = clamp(0.4 + (t.fence ? 0.4 : 0) + (t.t === 'brache' && (t.age || 0) >= 1 ? 0.4 : 0) + (c && c.woodNb > 0 && c.woodNb < 0.5 ? 0.3 : 0));   // Sitzwarten
        return clamp(s * warte * (1 - 1.2 * (c ? Math.max(0, c.woodNb - 0.4) : 0)));
      },
      kmod: (w) => { const P = w.pops; return clamp(0.4 + ((P.feldgrille || 0) + (P.heupferd || 0) + (P.sumpfschrecke || 0) + (P.laufkaefer || 0)) / 1500, 0.4, 1.1) * (1 - clamp((P.fuchs || 0) / 25 + (P.rabenkraehe || 0) / 50, 0, 0.5)); },
      gain: 'Wiesen, die erst ab Mitte Juli gemäht werden, Brachen mit alten Stängeln, Sitzwarten und viele Insekten.', loss: 'Frühe oder häufige Mahd, Dünger, fehlende Sitzwarten, oder alles wächst zu.' }),
    S({ id: 'rebhuhn', name: 'Rebhuhn', group: 'Vogel', cap: 0.3, r: 0.5, selten: true,
      unknown: 'In der Dämmerung ein raues, knarrendes „girrhäk“ vom Feldrand. Dann schwirrt eine kleine Gruppe rundlicher Vögel dicht über dem Boden davon.',
      known: 'Rebhühner, grau mit orange Gesicht und einem dunklen Fleck auf dem Bauch. Die Familie bleibt bis zum Winter zusammen.',
      info: 'Ein Hühnervogel, der ursprünglich aus Steppen kommt. Brütet am Boden in Brachen, Säumen und Hecken, die weder gepflügt noch gespritzt werden, und legt bis zu 20 Eier. Die Küken fressen in den ersten Wochen fast nur Insekten, Spinnen und andere Kleintiere. Im Winter braucht die Familie Deckung in altem Bewuchs. Füchse und Marder holen viele Hennen und Gelege, in schmalen Streifen mehr als in breiten Flächen. In Deutschland stark gefährdet.',
      suit: (t, c) => {
        if (woodCover(t) > 0.35) return 0;
        const z = t.t === 'wiese' ? zeitOf(t) : null;
        const brut = t.t === 'brache' ? ((t.age || 0) >= 1 ? 1 : 0.5) : t.t === 'hecke' ? 0.7 : t.t === 'wiese' ? (t.weide ? 0.2 : ['juli', 'september', 'maerz'].includes(z) ? 0.6 : 0.15) : t.garten ? 0.4 : t.t === 'acker' ? 0.15 : 0;
        const deckung = clamp(0.3 + (t.t === 'brache' && (t.age || 0) >= 1 ? 0.5 : 0) + (t.t === 'hecke' ? 0.5 : 0) + (c ? 0.6 * Math.min(c.woodNb, 0.5) : 0));   // Winterdeckung in altem Bewuchs und Hecken
        return clamp(brut * deckung * (c ? clamp(1.2 - c.woodNb) : 1) * (1 - 0.5 * (t.spray || 0)));
      },
      kmod: (w) => { const P = w.pops; return clamp(0.35 + ((P.feldgrille || 0) + (P.heupferd || 0) + (P.ameise || 0) / 4 + (P.laufkaefer || 0) + (P.blattlaus || 0) / 10) / 1500, 0.35, 1.1) * (1 - clamp((P.fuchs || 0) / 12 + (P.steinmarder || 0) / 20, 0, 0.75)); },
      gain: 'Mehrjährige Brachen und Hecken als Deckung, Insekten für die Küken, kein Gift auf dem Feld.', loss: 'Kein alter Bewuchs, keine Insekten, viele Füchse und Marder.' }),
    S({ id: 'wendehals', name: 'Wendehals', group: 'Vogel', cap: 0.1, r: 0.4, mobile: true, selten: true,
      unknown: 'Aus einem alten Baum ein lautes, abfallendes „gjä-gjä-gjä-gjä“, fast wie ein Falke. Zu sehen ist nichts, nur rindenfarbenes Gefieder, das sich kaum vom Stamm abhebt.',
      known: 'Ein Wendehals, ein Specht, der nicht hämmert. Bei Gefahr dreht und windet er den Kopf wie eine Schlange.',
      info: 'Der einzige Zugvogel unter den Spechten, von Mitte April bis September hier. Er baut keine Höhle selbst, sondern brütet in alten Spechthöhlen. Er frisst fast nur Ameisen und ihre Brut, die er mit seiner langen, klebrigen Zunge vom Boden holt. Dafür braucht er kurzen, lückigen Bewuchs nahe bei alten Bäumen. In Deutschland gefährdet.',
      suit: (t, c) => {
        const hoehle = t.t === 'wald' ? 0.6 * clamp(((t.age || 0) - 60) / 60) : t.t === 'hecke' ? clamp(((t.age || 0) - 15) / 30) : t.t === 'hof' ? 0.3 : 0;   // alte Bäume mit Spechthöhlen
        const kurz = t.weide ? 1 : t.t === 'wiese' ? (fettOf(t) < 0.4 ? 0.7 : 0.3) : t.t === 'brache' && (t.age || 0) < 3 ? 0.6 : 0;   // kurzer, lückiger Bewuchs mit Ameisen
        const offen = c ? clamp(c.open / 4) : 0, baeume = c ? clamp(c.woodNb * 2) : 0;
        return clamp(Math.max(hoehle * offen, kurz * baeume) * (0.5 + 0.5 * (t.sun == null ? 1 : t.sun)));
      },
      kmod: (w) => clamp((w.pops.ameise || 0) / 300) * clamp(0.3 + (w.pops.buntspecht || 0) / 4, 0.3, 1),
      gain: 'Alte Bäume mit Spechthöhlen neben kurzem, sonnigem Rasen voller Ameisen.', loss: 'Keine alten Bäume, keine Ameisen, oder alles ist hoch und dicht bewachsen.' }),
    S({ id: 'feldhamster', name: 'Feldhamster', group: 'Säugetier', cap: 1.5, r: 0.6, selten: true,
      unknown: 'Im Getreide ein senkrechtes Erdloch, daneben frisch ausgeworfene, helle Erde aus der Tiefe. In der Dämmerung huscht etwas Rundliches mit vollen Backen vorbei.',
      known: 'Ein Feldhamster, rotbraun mit schwarzem Bauch und weißen Flecken an den Seiten. Er stopft Körner in seine Backentaschen.',
      info: 'Gräbt Baue bis zwei Meter tief, dafür braucht er tiefgründigen Lehm oder Löss über trockenem Grund. Im Spätsommer sammelt er Körner in seinen Backentaschen, rund zwei Kilo reichen ihm für den Winter, den er von Oktober bis März im Bau verschläft. Früh geerntete, tief gepflügte Felder ohne Stoppeln und liegengebliebene Körner nehmen ihm Deckung und Vorrat. Wo er fast nur Mais findet, fehlt ihm Vitamin B3, und Mütter fressen ihre Jungen. Füchse und Milane jagen ihn, deshalb kommt er meist erst in der Dämmerung heraus. In Deutschland vom Aussterben bedroht.',
      suit: (t, c) => {
        const boden = !c || !c.geo ? 0.5 : c.geo === 'aue' ? (t.water > 0.6 ? 0 : 0.7) : c.geo === 'kalk' ? 0.45 : 0.1;   // Sand trägt keine Gänge, nasser Grund läuft voll, über Kalkstein ist der Boden flach
        const B = t.garten && t.garten.beete;
        const korn = B ? (B.some(k => GARTEN[k] && GARTEN[k].getreide) ? 1 : B.some(k => GARTEN[k] && (GARTEN[k].fix || k === 'kartoffel')) ? 0.5 : 0.2)   // eigene Körner, spät geerntet, Stoppeln bleiben
          : t.t === 'acker' ? 0.08 : t.t === 'brache' && (t.age || 0) <= 3 ? 0.3 : t.t === 'wiese' && !t.weide && ((t.pl || {}).luzerne || 0) > 0.1 ? 0.35 : 0;   // draußen wird früh geerntet und tief gepflügt
        return clamp(boden * korn * (c && c.woodNb > 0.5 ? 0.5 : 1));
      },
      kmod: (w) => 1 - clamp((w.pops.fuchs || 0) / 20 + (w.pops.rotmilan || 0) / 6 + (w.pops.uhu || 0) / 4, 0, 0.6),
      gain: 'Eigenes Getreide auf tiefgründigem, trockenem Lehm, spät geerntet, mit Stoppeln und ein paar Körnern auf dem Feld.', loss: 'Sand oder nasser Grund, kein Getreide, oder alles früh geerntet und umgepflügt.' }),
    S({ id: 'wildbiene', name: 'Wildbienen', group: 'Insekt', cap: 25, r: 0.8,
      unknown: 'Ein feines, eiliges Summen an den Blüten, kleiner als eine Honigbiene.',
      known: 'Wildbienen tragen gelben Pollen an den Beinen.',
      info: 'Viele Arten nisten in hohlen Stängeln, Totholz oder offenem Boden. Sie brauchen Blüten und Nistplätze nah beieinander.',
      suit: (t, c) => {
        const nest = (t.t === 'brache' || t.dead > 0.1 || c.hecke) ? 1 : Math.min(1, 0.35 + (t.weg || 0) * 3);   // auch in festgetretener Erde am Wegrand
        return clamp(t.fl * (0.5 + 0.5 * t.sun) * nest * 1.2);
      },
      gain: 'Ungemähte Flächen blühen, und in alten Stängeln und Totholz finden die Bienen Nistplätze.',
      loss: 'Es fehlen Blüten oder Nistplätze in der Nähe.' }),
    S({ id: 'hummel', name: 'Hummeln', group: 'Insekt', cap: 15, r: 0.7,
      unknown: 'Ein tiefes, brummendes Summen, das von Blüte zu Blüte wandert.',
      known: 'Eine Hummel arbeitet sich schwer und pelzig durch die Blüten.',
      info: 'Fliegen schon bei Kälte und brauchen früh im Jahr Blüten, etwa Weide, Schlehe und Weißdorn.',
      suit: (t) => clamp(Math.max(t.fl + ((t.pl && t.pl.rotklee) || 0) * 0.3, t.t === 'hecke' && t.age >= 2 ? 0.45 * (0.3 + hedgeInfo(t).early) : 0) * 0.9),
      gain: 'Blühende Hecken im Frühjahr und Blüten bis in den Sommer geben den Völkern Nahrung.',
      loss: 'Zu wenig Blüten über das Jahr verteilt.' }),
    S({ id: 'schwebfliege', name: 'Schwebfliegen', group: 'Insekt', cap: 20, r: 0.9,
      unknown: 'Ein hohes Sirren, das mitten in der Luft stehen bleibt.',
      known: 'Eine Schwebfliege steht still in der Luft, gelb-schwarz wie eine Wespe.',
      info: 'Die Erwachsenen bestäuben, ihre Larven fressen Blattläuse. Ein stiller Teil des Gleichgewichts in Hecken und Säumen.',
      suit: (t) => clamp(t.fl * 0.6 + (t.t === 'hecke' ? 0.3 : 0)),
      kmod: (w) => clamp(0.45 + (w.pops.blattlaus || 0) / 700, 0.45, 1.5),
      gain: 'Blüten für die Fliegen und Blattläuse an jungen Gehölzen für ihre Larven.',
      loss: 'Weniger Blüten und Säume.' }),
    S({ id: 'laufkaefer', name: 'Laufkäfer', group: 'Insekt', cap: 30, r: 0.6,
      unknown: 'Nachts ein Rascheln in der Streu, schnell und dicht am Boden.',
      known: 'Ein schwarz glänzender Laufkäfer verschwindet unter einem Halm.',
      info: 'Jagen am Boden nach Schnecken und Larven. Überwintern gern in Hecken, Säumen und Totholz.',
      suit: (t) => clamp(({ acker: 0.15, wiese: 0.45, brache: 0.8, hecke: 0.9, wald: 0.6, feucht: 0.4 }[t.t] || 0) * (1 + t.dead * 0.5)),
      gain: 'Dauerhafte Deckung und Streu: Hecken und Brachen sind Winterquartiere.',
      loss: 'Es fehlt Deckung, in der sie überwintern können.' }),
    S({ id: 'grasfrosch', name: 'Grasfrosch', group: 'Amphibie', cap: 12, r: 0.5,
      unknown: 'Im Frühjahr ein leises, knurrendes Murmeln aus dem Wasser.',
      known: 'Grasfrösche murmeln im flachen Wasser, Laichballen schwimmen am Rand.',
      info: 'Laicht in flachen, besonnten Gewässern, die bis in den Frühsommer Wasser führen. Lebt sonst in feuchten Wiesen und Gehölzen.',
      suit: (t, c, w) => {
        const base = t.t === 'feucht' ? 1 : (c.wet && (t.t === 'hecke' || t.t === 'wald' || t.t === 'brache')) ? 0.3 : 0;
        return base * (t.t === 'feucht' ? 0.85 + 0.3 * wPfl(t).sub : 1) * (1 - Math.max(0, wasserQ(t, w) - 0.55)) * (1 - 0.6 * fischLast(t));   // zwischen Wasserpflanzen verstecken sich die Kaulquappen   // Fische fressen Laich und Kaulquappen: fischfreie Teiche sind die Kinderstuben
      },
      kmod: (w) => 1 / (1 + (w.pops.ringelnatter || 0) / 8),
      gain: 'Die vernässte Fläche bleibt bis in den Frühsommer nass: genug Zeit für den Laich.',
      loss: 'Zu wenig flaches, stehendes Wasser zum Laichen.' }),
    S({ id: 'libelle', name: 'Libellen', group: 'Insekt', cap: 8, r: 0.6,
      unknown: 'Ein knisterndes Flügelschwirren dicht über dem Wasser.',
      known: 'Eine Libelle patrouilliert am Ufer, hin und zurück.',
      info: 'Ihre Larven leben im Wasser und brauchen klares, sauerstoffreiches Wasser. Sie fressen auch Mückenlarven.',
      suit: (t, c, w) => clamp((t.t === 'feucht' ? 0.9 * (0.8 + 0.4 * Math.max(wPfl(t).roeh, wPfl(t).sub)) : t.t === 'bach' ? 0.35 : 0) * (1.15 - wasserQ(t, w)) * (t.pond && t.teich ? (0.5 + 0.5 * t.teich.o2) * (1 - 0.35 * fischLast(t)) : 1)),
      gain: 'Klareres Wasser und flache Ufer: Die Larven finden Lebensraum.',
      loss: 'Dünger aus den Äckern lässt Algen wachsen, die Larven finden weniger klares Wasser.' }),
    S({ id: 'muecke', name: 'Stechmücken', group: 'Insekt', cap: 120, r: 1.0,
      unknown: 'Ein dünnes Sirren direkt am Ohr.',
      known: 'Stechmücken. Sie gehören dazu, auch wenn sie stechen.',
      info: 'Larven gedeihen in warmem, nährstoffreichem Wasser. Frösche und Libellenlarven halten sie in Grenzen.',
      suit: (t, c, w) => (t.t === 'feucht' ? 0.6 : t.t === 'bach' ? 0.5 : 0) * (0.4 + wasserQ(t, w)),
      kmod: (w) => 1 / (1 + (w.pops.grasfrosch || 0) / 40 + (w.pops.libelle || 0) / 25),
      gain: 'Warmes, nährstoffreiches Wasser und zu wenige Fressfeinde für die Larven.',
      loss: 'Frösche und Libellenlarven fressen die Mückenlarven, das Wasser ist nährstoffärmer.' }),
    S({ id: 'neuntoeter', name: 'Neuntöter', group: 'Vogel', cap: 1, r: 0.4, mobile: true,
      unknown: 'Ein kratziges, schwätzendes Rufen aus der Hecke.',
      known: 'Der Neuntöter sitzt auf der Heckenspitze und späht nach Käfern.',
      info: 'Braucht dornige Hecken neben offenen, insektenreichen Flächen. Spießt Beute auf Dornen auf.',
      suit: (t, c) => {
        const b = t.t === 'hecke' && t.wood >= 0.25 ? 0.3 + 0.7 * hedgeInfo(t).thorn : (t.t === 'brache' && t.wood > 0.3 ? 0.5 : 0);
        return b * (c.open >= 3 ? 1 : 0.4);
      },
      kmod: (w) => clamp((w.pops.laufkaefer || 0) / 500 + (w.pops.hummel || 0) / 300),
      gain: 'Dornige Hecken mit Blick auf offene, insektenreiche Flächen: Ansitz und Jagdrevier zugleich.',
      loss: 'Zu wenig Insekten oder keine dornigen Ansitzwarten mehr.' }),
    S({ id: 'rotkehlchen', name: 'Rotkehlchen', group: 'Vogel', cap: 1.5, r: 0.4, mobile: true,
      unknown: 'In der Dämmerung ein perlender, etwas wehmütiger Gesang.',
      known: 'Das Rotkehlchen singt aus dem Gebüsch und schaut neugierig herüber.',
      info: 'Lebt in Gehölzen mit Unterwuchs und sucht am Boden nach Futter. Folgt gern grabenden Tieren und Menschen.',
      suit: (t) => clamp((t.t === 'wald' ? 1 : t.t === 'hecke' && t.wood > 0.3 ? 0.8 * (0.6 + 0.12 * hedgeInfo(t).fruitDiv) : t.t === 'brache' && t.wood > 0.4 ? 0.4 : 0) + (t.nest ? 0.3 : 0)),
      kmod: (w) => 1 / (1 + (w.pops.kuckuck || 0) / 10),
      gain: 'Hecken sind dicht genug geworden für Nester und Deckung.',
      loss: 'Gehölze wurden entnommen, Deckung fehlt.' }),
    S({ id: 'amsel', name: 'Amsel', group: 'Vogel', cap: 2, r: 0.5, mobile: true,
      unknown: 'Abends vom höchsten Punkt ein flötender, ruhiger Gesang, als würde jemand nachdenken.',
      known: 'Die Amsel singt vom Dachfirst. Am Boden wirft sie Laub zur Seite und horcht nach Würmern.',
      info: 'Ursprünglich ein scheuer Waldvogel, heute auch in Gärten zu Hause. Sucht im Laub nach Würmern und frisst im Herbst Beeren. Mit ihrem Kot verteilt sie die Samen von Holunder, Eberesche, Kirsche, Eibe und Efeu.',
      suit: (t, c) => clamp((t.t === 'hof' ? 0.9 : t.t === 'hecke' && t.wood > 0.2 ? 0.6 + 0.08 * hedgeInfo(t).fruitDiv : t.t === 'wald' ? 0.6 : t.t === 'brache' && t.wood > 0.3 ? 0.4 : 0) + (['wiese', 'brache'].includes(t.t) && c.woodNb > 0.4 ? 0.15 : 0)),
      kmod: (w) => clamp(0.4 + (w.pops.regenwurm || 0) / 2500 + w.tiles.reduce((a, t) => a + woodFruit(t), 0) / 20, 0.4, 1.4),
      gain: 'Gehölze mit Beeren und Böden voller Würmer.', loss: 'Weniger Gehölze mit Früchten, oder weniger Würmer im Boden.' }),
    S({ id: 'eichelhaeher', name: 'Eichelhäher', group: 'Vogel', cap: 0.8, r: 0.4, mobile: true, shy: true,
      unknown: 'Ein rätschender Warnschrei fährt durch den Wald, als hätte jemand Alarm gegeben.',
      known: 'Der Eichelhäher warnt den Wald vor dir. Im Flug blitzen blaue Federn.',
      info: 'Versteckt im Herbst Tausende Eicheln, Bucheckern und Nüsse im Boden, als Vorrat für den Winter. Viele findet er nicht wieder. So pflanzt er Wälder, oft weit weg von den alten Bäumen. Der Wächter des Waldes.',
      suit: (t) => t.t === 'wald' ? clamp(0.3 + ((t.sh || {}).eiche || 0) + ((t.sh || {}).buche || 0) + ((t.sh || {}).hasel || 0) * 0.5 + ((t.sh || {}).esskastanie || 0)) : t.t === 'hecke' && t.wood > 0.5 ? 0.2 : 0,
      gain: 'Wald mit Eichen, Buchen und Haseln: Vorrat für den Winter.', loss: 'Zu wenig Wald mit Nussbäumen.' }),
    S({ id: 'rabenkraehe', name: 'Rabenkrähe', group: 'Vogel', cap: 0.5, r: 0.3, mobile: true,
      unknown: 'Ein heiseres „krah krah“ von der höchsten Baumspitze.',
      known: 'Zwei Rabenkrähen schreiten über die gemähte Wiese und drehen alles um, was sich bewegt.',
      info: 'Klug, neugierig, frisst fast alles: Aas, Mäuse, Würmer, Käfer, Körner und manchmal ein Gelege. Räumt tote Tiere weg. Versteckt Walnüsse und vergisst manche, so wachsen junge Nussbäume weit weg vom Hof.',
      suit: (t, c) => (['acker', 'wiese', 'brache'].includes(t.t) && c.woodNb > 0 ? 0.3 : 0) + (t.t === 'hof' ? 0.6 : 0) + (t.t === 'wald' && c.open >= 1 ? 0.3 : 0),
      gain: 'Offenes Land mit hohen Bäumen zum Nisten.', loss: 'Zu wenig offenes Land oder keine hohen Bäume.' }),
    S({ id: 'ringelnatter', name: 'Ringelnatter', group: 'Reptil', cap: 0.6, r: 0.3, shy: true,
      unknown: 'Ein leises Rascheln im Ufergras, dann ein Zischen.',
      known: 'Eine Ringelnatter schwimmt mit erhobenem Kopf durchs Wasser, die gelben Flecken am Hals leuchten.',
      info: 'Ungiftig und scheu. Jagt vor allem Frösche im und am Wasser. Legt ihre Eier gern in Kompost- und Misthaufen oder morsches Holz, deren Wärme sie ausbrütet. Stellt sich bei Gefahr tot.',
      suit: (t, c) => t.t === 'feucht' ? 1 : (c.wet && ['hecke', 'brache', 'wald', 'wiese'].includes(t.t)) ? 0.35 : 0,
      kmod: (w) => clamp((w.pops.grasfrosch || 0) / 25) * ((w.kompost || 0) >= 1 || w.tiles.some(t => t.benjes || (t.dead || 0) > 0.5) ? 1 : 0.3),
      gain: 'Frösche zum Jagen und ein warmer Haufen aus Kompost oder morschem Holz für die Eier.', loss: 'Zu wenig Frösche, oder kein warmer Platz für die Eier.' }),
    // ---------- Vögel am Hof und im Offenen ----------
    S({ id: 'haussperling', name: 'Haussperling', group: 'Vogel', cap: 4, r: 0.5, mobile: true,
      unknown: 'Ein vielstimmiges Tschilpen aus der Hecke am Hof, wie ein Stammtisch.',
      known: 'Spatzen baden im Staub vor der Scheune und streiten um einen Krümel.',
      info: 'Lebt seit Jahrtausenden neben Menschen. Nistet in Mauerlöchern und unter Dachziegeln, braucht Samen und für die Jungen Insekten. Ist vielerorts seltener geworden, weil Nischen an Gebäuden und Insekten fehlen.',
      suit: (t) => t.t === 'hof' ? 1 : 0,
      kmod: (w) => clamp(0.4 + w.tiles.filter(t => t.t === 'brache').length / 15 + (w.pops.blattlaus || 0) / 600, 0.4, 1.3) + clamp(w.tiles.reduce((a, t) => a + (t.kornFeld || 0), 0) / 1.5) * 0.5,   // Hirse, Hafer und Korn in den Pflanzungen
      gain: 'Samen auf Brachen und Insekten für die Jungen.', loss: 'Zu wenig Samen und Insekten rund um den Hof.' }),
    S({ id: 'hausrotschwanz', name: 'Hausrotschwanz', group: 'Vogel', cap: 0.6, r: 0.4, mobile: true,
      unknown: 'Frühmorgens, noch vor der Amsel, ein kratzendes, knirschendes Liedchen vom Dach.',
      known: 'Der Hausrotschwanz knickst auf dem Dachfirst und zittert mit dem roten Schwanz.',
      info: 'Ursprünglich ein Vogel der Felsen, heute an Häusern. Fängt Insekten im Flug und am Boden. Zieht im Winter in den Süden.',
      suit: (t) => t.t === 'hof' ? 1 : 0,
      kmod: (w) => clamp(0.3 + ((w.pops.laufkaefer || 0) + (w.pops.muecke || 0)) / 900) / (1 + (w.pops.kuckuck || 0) / 8),
      gain: 'Insekten rund um den Hof.', loss: 'Zu wenig Insekten.' }),
    S({ id: 'mauersegler', name: 'Mauersegler', group: 'Vogel', cap: 1.5, r: 0.3, mobile: true,
      unknown: 'Hoch oben schrille „srieh“-Rufe, ganze Gruppen jagen um die Dächer.',
      known: 'Mauersegler jagen schreiend um den Hof. Sie landen fast nie, sie schlafen sogar im Flug.',
      info: 'Verbringt fast sein ganzes Leben in der Luft, frisst und schläft im Flug. Kommt nur zum Brüten in Mauerlöcher unter Dächern. Ist nur von Mai bis August hier.',
      suit: (t) => t.t === 'hof' ? 1 : 0,
      kmod: (w) => clamp(0.3 + ((w.pops.muecke || 0) + (w.pops.blattlaus || 0) + (w.pops.schwebfliege || 0)) / 1200),
      gain: 'Viele fliegende Insekten über dem Tal.', loss: 'Zu wenig Insekten in der Luft.' }),
    S({ id: 'star', name: 'Star', group: 'Vogel', cap: 2, r: 0.5, mobile: true,
      unknown: 'Ein Gewirr aus Pfiffen, Schnalzen und nachgeahmten Stimmen, sogar etwas wie ein Klingeln.',
      known: 'Ein Schwarm Stare stochert auf der gemähten Wiese, dann heben alle zugleich ab.',
      info: 'Ein Meister im Nachahmen. Sucht auf kurzen Wiesen nach Larven und Würmern und nistet in Höhlen alter Bäume und in Nistkästen. Im Herbst ziehen Schwärme, die fliegen wie ein einziges Wesen.',
      suit: (t, c) => t.t === 'hof' ? 0.8 : t.nest ? 0.8 : t.t === 'wald' && c.open >= 1 ? 0.3 : t.t === 'wiese' && c.woodNb > 0.2 ? 0.2 : 0,
      kmod: (w) => clamp(0.4 + (w.pops.regenwurm || 0) / 2500 + w.tiles.filter(t => t.t === 'wiese').length / 60, 0.4, 1.3),
      gain: 'Kurze Wiesen voller Larven und Höhlen zum Brüten.', loss: 'Zu wenig kurze Wiesen oder Bruthöhlen.' }),
    S({ id: 'dohle', name: 'Dohle', group: 'Vogel', cap: 0.8, r: 0.3, mobile: true,
      unknown: 'Ein helles, kurzes „kja“ aus einer Gruppe, die sich zu unterhalten scheint.',
      known: 'Dohlen sitzen auf dem Dach, immer zu zweit.',
      info: 'Der kleinste Rabenvogel hier, mit hellen Augen. Paare bleiben ein Leben lang zusammen und brüten in Kolonien, in Gemäuer, Kaminen und alten Baumhöhlen. Sucht auf Wiesen und Feldern nach Insekten und Körnern.',
      suit: (t, c) => t.t === 'hof' ? 1 : t.t === 'wald' && c.open >= 1 ? 0.2 : 0,
      kmod: (w) => clamp(0.3 + w.tiles.filter(t => t.t === 'wiese' || t.t === 'acker').length / 60),
      gain: 'Nischen am Hof und offenes Land zum Suchen.', loss: 'Zu wenig offenes Land oder Brutnischen.' }),
    S({ id: 'elster', name: 'Elster', group: 'Vogel', cap: 0.5, r: 0.3, mobile: true,
      unknown: 'Ein ratterndes „schak-schak-schak“ aus der Hecke.',
      known: 'Eine Elster stolziert mit langem Schwanz über den Hof und mustert dich.',
      info: 'Klug wie die Krähe, sie erkennt sich sogar im Spiegel. Frisst fast alles, Insekten, Würmer, Früchte, Aas und manchmal ein Nest voller Junger. Baut überdachte Nester in dornigen Hecken.',
      suit: (t, c) => t.t === 'hof' ? 0.6 : t.t === 'hecke' && t.wood > 0.3 ? 0.4 + 0.4 * hedgeInfo(t).thorn : t.t === 'wiese' && c.woodNb > 0.3 ? 0.1 : 0,
      gain: 'Dornige Hecken nahe am offenen Land.', loss: 'Zu wenig Hecken.' }),
    S({ id: 'ringeltaube', name: 'Ringeltaube', group: 'Vogel', cap: 1.2, r: 0.4, mobile: true,
      unknown: 'Ein dumpfes, mehrsilbiges Gurren aus dem Wald, immer im selben Takt.',
      known: 'Eine Ringeltaube fliegt auf und klatscht dabei laut mit den Flügeln.',
      info: 'Die größte Taube hier, mit weißem Fleck am Hals. Frisst Samen, Klee, Bucheckern und Eicheln. Füttert ihre Jungen wie alle Tauben mit Kropfmilch.',
      suit: (t) => ({ wald: 0.7, hecke: 0.4, hof: 0.4, acker: 0.15 }[t.t] || 0) + clamp((t.kornSt || 0) * 1.5) * 0.4,
      gain: 'Bäume zum Brüten und Samen auf den Feldern.', loss: 'Weniger Gehölze.' }),
    S({ id: 'lachmoewe', name: 'Lachmöwe', group: 'Vogel', cap: 0.12, r: 0.4, mobile: true,
      unknown: 'Ein schnarrendes, lachendes „kriäh“ über dem frisch gepflügten Acker.',
      known: 'Lachmöwen folgen dem Traktor und picken Würmer aus der frischen Furche.',
      info: 'Brütet in Kolonien an Seen und Teichen, kommt aber weit ins Land. Folgt dem Pflug, weil er Würmer und Larven freilegt. Ihr Kopf ist nur im Sommer dunkelbraun.',
      suit: (t, c, w) => t.t === 'acker' ? 0.3 : t.t === 'feucht' && w.tiles.filter(u => u.t === 'feucht').length >= 4 ? 3 : 0,
      gain: 'Gepflügte Äcker voller Würmer, und Teiche zum Brüten.', loss: 'Weniger gepflügte Äcker.' }),
    // ---------- Vögel in Hecken und Wäldern ----------
    S({ id: 'moenchsgrasmuecke', name: 'Mönchsgrasmücke', group: 'Vogel', cap: 1.2, r: 0.5, mobile: true,
      unknown: 'Aus dem Gebüsch ein leises Schwätzen, das plötzlich in klare, laute Flötentöne überschlägt.',
      known: 'Die Mönchsgrasmücke mit ihrer schwarzen Kappe frisst Holunderbeeren, eine nach der anderen.',
      info: 'Singt im Frühling aus dichten Hecken. Frisst im Sommer Insekten und im Herbst Beeren und verbreitet so Holunder, Efeu und sogar Misteln. Manche aus Mitteleuropa überwintern inzwischen in England statt im Süden.',
      suit: (t) => t.t === 'hecke' && t.wood > 0.3 ? 0.8 : t.t === 'wald' ? 0.6 : t.t === 'brache' && t.wood > 0.3 ? 0.5 : t.t === 'hof' ? 0.3 : 0,
      kmod: (w) => 1 / (1 + (w.pops.kuckuck || 0) / 10),
      gain: 'Dichte Hecken mit Beeren.', loss: 'Zu wenig dichtes Gebüsch.' }),
    S({ id: 'singdrossel', name: 'Singdrossel', group: 'Vogel', cap: 0.8, r: 0.4, mobile: true,
      unknown: 'Laute Strophen, jede zwei- oder dreimal wiederholt, als wolle sie sichergehen, dass man zuhört.',
      known: 'Eine Singdrossel schlägt ein Schneckenhaus auf einem Stein auf. Um den Stein liegen Scherben.',
      info: 'Frisst Schnecken und schlägt die Häuser an einem Stein auf, der Drosselschmiede. Im Herbst frisst sie Beeren und verbreitet Eberesche, Holunder und Eibe.',
      suit: (t) => t.t === 'wald' ? 0.8 : t.t === 'hecke' && t.wood > 0.4 ? 0.6 : 0,
      kmod: (w) => clamp(0.4 + (w.pops.schnecke || 0) / 300 + (w.pops.regenwurm || 0) / 3000, 0.4, 1.3),
      gain: 'Wald und Hecken mit Schnecken und Beeren.', loss: 'Zu wenig Gehölz, Schnecken oder Beeren.' }),
    S({ id: 'stieglitz', name: 'Stieglitz', group: 'Vogel', cap: 0.8, r: 0.5, mobile: true,
      unknown: 'Ein perlendes, klirrendes Zwitschern, dann stiebt ein Trupp kleiner Vögel von den verblühten Stängeln auf.',
      known: 'Stieglitze hängen kopfüber an den Samenständen: rotes Gesicht, goldgelbe Binde im schwarzen Flügel.',
      info: 'Pickt mit spitzem Schnabel Samen aus verblühten Korbblütlern: Disteln, Kornblumen, Kamille, Löwenzahn, Rainfarn, Sonnenblumen. Brütet in Baumkronen und Obstbäumen am Rand des Offenen. Wo Verblühtes bis in den Winter stehen bleibt, findet er Futter.',
      suit: (t, c) => (['brache', 'hof', 'wiese', 'hecke'].includes(t.t) ? 1 : 0) * clamp(korbSamen(t) * 3) * clamp(0.3 + (c ? c.woodNb : 0.5) + (t.t === 'hof' ? 0.4 : 0)),
      gain: 'Verblühte Korbblütler, deren Samen stehen bleiben, und Bäume am Rand.', loss: 'Was verblüht, wird gemäht oder aufgeräumt, bevor die Samen reif sind.' }),
    S({ id: 'buchfink', name: 'Buchfink', group: 'Vogel', cap: 2, r: 0.5, mobile: true,
      unknown: 'Eine schmetternde, abfallende Strophe mit einem Schnörkel am Ende, immer wieder.',
      known: 'Ein Buchfink sitzt im Wipfel und schmettert, die Brust rosa.',
      info: 'Einer der häufigsten Vögel in Wäldern und Gärten. Frisst Samen, besonders Bucheckern, und füttert die Jungen mit Raupen.',
      suit: (t) => t.t === 'wald' ? clamp(0.6 + ((t.sh || {}).buche || 0)) : t.t === 'hof' ? 0.5 : t.t === 'hecke' && t.wood > 0.5 ? 0.4 : 0,
      gain: 'Wald mit Bäumen, die Samen tragen.', loss: 'Weniger Wald.' }),
    S({ id: 'kuckuck', name: 'Kuckuck', group: 'Vogel', cap: 0.3, r: 0.3, mobile: true, selten: true,
      unknown: 'Aus der Ferne ein „Kuckuck“, das jedes Kind kennt.',
      known: 'Der Kuckuck ruft vom Waldrand. Irgendwo brütet ein kleiner Vogel gerade ein fremdes Ei aus.',
      info: 'Legt seine Eier in die Nester anderer Vögel, hier bei Rotkehlchen, Hausrotschwanz und Grasmücken. Lebt vor allem von Schmetterlingsraupen, auch von behaarten und giftigen, die andere Vögel meiden, wie denen des Blutbärs. Dazu frisst er Heuschrecken und Käfer. Kommt erst im April aus Afrika zurück.',
      suit: (t, c) => (t.t === 'hecke' || t.t === 'brache' || (t.t === 'wald' && c.open >= 1)) ? 0.5 : t.t === 'feucht' ? 0.5 : 0,
      // v0.77: Futter aus Raupen (die Falter des Tals stehen für ihre Raupen), Heuschrecken und Käfern, nicht mehr nur aus Laufkäfern
      kmod: (w) => { const P = w.pops, raupen = (P.blutbaer || 0) + (P.aurorafalter || 0) + (P.scheckenfalter || 0) + (P.ameisenblaeuling || 0) + (P.flechtenbaer || 0) + (P.schwalbenschwanz || 0),   // v0.82: auch die behaarten Raupen der Flechtenbären
        schrecken = (P.heupferd || 0) + (P.feldgrille || 0) + (P.sumpfschrecke || 0), kaefer = (P.laufkaefer || 0) + (w.mk ? w.mk.flug || 0 : 0);
        const futter = clamp(0.4 * clamp(raupen / 60) + 0.3 * clamp(schrecken / 600) + 0.3 * clamp(kaefer / 600));
        return clamp(((P.rotkehlchen || 0) + (P.hausrotschwanz || 0) + (P.moenchsgrasmuecke || 0) + (P.zaunkoenig || 0)) / 30) * futter; },
      gain: 'Genug kleine Vögel, die ihm fremde Eier ausbrüten, und große Insekten: Raupen, Heuschrecken, Käfer.', loss: 'Zu wenig Wirtsvögel oder zu wenig große Insekten.' }),
    // ---------- Vögel am Wasser ----------
    S({ id: 'stockente', name: 'Stockente', group: 'Vogel', cap: 1.5, r: 0.5, mobile: true,
      unknown: 'Ein lautes „Quak quak quak“, das immer leiser wird, wie ein Lachen.',
      known: 'Stockenten gründeln, nur die Schwänze ragen aus dem Wasser.',
      info: 'Frisst Wasserpflanzen, Samen, Schnecken und Mückenlarven. Kleine Tiere und Samen, die an ihren Füßen und in ihrem Darm reisen, kommen so von Teich zu Teich.',
      suit: (t) => t.t === 'feucht' ? 1 : t.t === 'bach' ? 0.3 : 0,
      gain: 'Offenes, flaches Wasser.', loss: 'Kein offenes Wasser mehr.' }),
    S({ id: 'graugans', name: 'Graugans', group: 'Vogel', cap: 0.25, r: 0.4, mobile: true, selten: true,
      unknown: 'Ein lautes, nasales Schnattern im Chor, aus der Luft.',
      known: 'Graugänse weiden auf der Wiese, eine hält den Kopf hoch und wacht.',
      info: 'Weidet auf Wiesen und Feldern und ruht auf dem Wasser. Verdaut schlecht und frisst darum viel, und mit ihrem Kot trägt sie Nährstoffe vom Land ins Wasser.',
      suit: (t, c, w) => w.tiles.filter(u => u.t === 'feucht').length < 2 ? 0 : t.t === 'feucht' ? 1 : (t.t === 'wiese' || t.t === 'acker') && c.wet ? 0.5 : 0,
      gain: 'Teiche zum Ruhen und Wiesen zum Weiden.', loss: 'Zu wenig offenes Wasser.' }),
    S({ id: 'graureiher', name: 'Graureiher', group: 'Vogel', cap: 0.25, r: 0.3, mobile: true, selten: true,
      unknown: 'Ein heiseres, urtümliches „kraik“ über dem Wasser.',
      known: 'Ein Graureiher steht reglos am Ufer, dann schnellt der Hals vor.',
      info: 'Jagt Fische, Frösche und Mäuse, am Wasser und auf Wiesen. Brütet in Kolonien hoch in Bäumen.',
      suit: (t) => t.t === 'feucht' ? 1 : t.t === 'bach' ? 0.6 : 0,
      kmod: (w) => clamp(0.4 + (w.pops.grasfrosch || 0) / 30 + (w.pops.feldmaus || 0) / 1000),
      gain: 'Frösche und klares Wasser.', loss: 'Zu wenig Beute am Wasser.' }),
    S({ id: 'storch', name: 'Weißstorch', group: 'Vogel', cap: 0.12, r: 0.25, mobile: true, selten: true,
      unknown: 'Ein hölzernes Klappern vom Dach, wie Kastagnetten.',
      known: 'Ein Storch schreitet bedächtig durch die nasse Wiese.',
      info: 'Braucht nasse Wiesen voller Frösche, Mäuse, Würmer und großer Insekten. Brütet auf Dächern und Masten und klappert, statt zu singen. Zieht im Herbst bis nach Afrika.',
      suit: (t, c) => t.t === 'feucht' ? 1 : t.t === 'wiese' && c.wet ? 0.5 : 0,
      kmod: (w) => clamp((w.pops.grasfrosch || 0) / 15 + (w.pops.feldmaus || 0) / 600) * (w.tiles.some(t => t.t === 'hof') ? 1 : 0),
      gain: 'Nasse Wiesen voller Frösche und Mäuse, und ein Dach für das Nest.', loss: 'Zu wenig nasse Wiesen oder Beute.' }),
    // ---------- Greifvögel und Eulen ----------
    S({ id: 'maeusebussard', name: 'Mäusebussard', group: 'Vogel', cap: 0.3, r: 0.3, mobile: true, selten: true,
      unknown: 'Ein miauendes „hiääh“ hoch über dem Tal.',
      known: 'Ein Mäusebussard sitzt auf einem Pfahl am Feld und wartet.',
      info: 'Der häufigste Greifvogel hier. Jagt Mäuse vom Ansitz aus und frisst auch Würmer, Käfer, Frösche und Aas. Brütet am liebsten am Waldrand, aber auch tiefer im Wald, und jagt dann auf Lichtungen und über das Tal hinaus.',
      suit: (t, c) => (['acker', 'wiese', 'brache'].includes(t.t) && c.woodNb > 0) ? 0.3 : t.t === 'wald' ? (c.open >= 1 ? 0.4 : 0.05) : 0,   // v0.75: brütet auch tiefer im Wald und jagt über das Tal hinaus
      kmod: (w) => clamp(0.25 + 0.75 * clamp((w.pops.feldmaus || 0) / 250)),   // dazu Maulwürfe, Würmer, Frösche und Aas
      gain: 'Mäuse im offenen Land und ein Waldrand zum Brüten.', loss: 'Zu wenig Mäuse.' }),
    S({ id: 'baumfalke', name: 'Baumfalke', group: 'Vogel', cap: 0.15, r: 0.3, mobile: true, selten: true,
      unknown: 'Ein helles, schnelles „kjü kjü kjü“ hoch über dem Teich.',
      known: 'Ein Baumfalke fängt im Flug eine Libelle und frisst sie in der Luft.',
      info: 'Jagt im Flug, Libellen, Mauersegler und Lerchen. Brütet in alten Krähennestern. Kommt erst im Mai aus Afrika.',
      suit: (t, c) => t.t === 'wald' && c.open >= 1 ? 0.6 : t.t === 'feucht' ? 0.6 : 0,
      kmod: (w) => clamp(((w.pops.libelle || 0) + (w.pops.mauersegler || 0) + (w.pops.feldlerche || 0) / 4) / 15) * clamp((w.pops.rabenkraehe || 0) / 2),
      gain: 'Libellen, Mauersegler und alte Krähennester.', loss: 'Zu wenig fliegende Beute oder keine Krähennester.' }),
    S({ id: 'uhu', name: 'Uhu', group: 'Vogel', cap: 0.06, r: 0.2, mobile: true, shy: true, selten: true,
      unknown: 'Nachts ein tiefes, weit tragendes „buho“, fast mehr gefühlt als gehört.',
      known: 'Am Waldrand sitzt ein Uhu, die Federohren aufgestellt, und sieht dich mit orangen Augen an.',
      info: 'Die größte Eule hier. Jagt nachts Mäuse, Igel, Krähen und Enten. Brütet an Felsen, in Steinbrüchen oder alten Bäumen. War fast ausgerottet und ist zurückgekehrt.',
      suit: (t, c, w) => t.t === 'wald' ? (geoOf(w.tiles.indexOf(t)) === 'kalk' ? 1.5 : 1) : 0,
      kmod: (w) => clamp(((w.pops.feldmaus || 0) / 300 + (w.pops.igel || 0) / 8 + (w.pops.rabenkraehe || 0) / 6)),
      gain: 'Großer, ruhiger Wald mit Beute ringsum.', loss: 'Zu wenig Wald oder Beute.' }),
    // ---------- Säugetiere ----------
    S({ id: 'igel', name: 'Igel', group: 'Säugetier', cap: 0.5, r: 0.4, shy: true,
      unknown: 'Nachts ein lautes Schnaufen und Schmatzen im Laub unter der Hecke.', winter: 'Unter dem Reisighaufen ist es still. Vielleicht schläft dort jemand.',
      known: 'Ein Igel trippelt durch den Garten und schnüffelt unter jedem Blatt.',
      info: 'Frisst Käfer, Raupen, Würmer und Schnecken. Schläft den Winter über in Laub- und Reisighaufen. Wandert nachts weit und braucht Durchlässe zwischen Gärten und Hecken.',
      suit: (t, c) => t.t === 'hof' ? 0.8 : t.t === 'hecke' ? 0.7 : t.t === 'brache' ? 0.5 : (t.t === 'wiese' && c.woodNb > 0.3) ? 0.2 : t.t === 'wald' ? 0.3 : 0,
      kmod: (w) => clamp(0.3 + w.tiles.filter(t => t.benjes || (t.dead || 0) > 0.4 || t.t === 'hecke').length / 12) / (1 + (w.pops.uhu || 0) + (w.pops.fuchs || 0) / 8),
      gain: 'Hecken, Laub- und Reisighaufen zum Überwintern, und viele Käfer.', loss: 'Zu wenig Verstecke zum Überwintern.' }),
    S({ id: 'fuchs', name: 'Fuchs', group: 'Säugetier', cap: 0.2, r: 0.4, mobile: true, shy: true,
      unknown: 'Nachts ein heiseres Bellen, fast ein Schrei, vom Waldrand.', winter: 'Eine Spur im Schnee, schnurgerade, Pfote vor Pfote.',
      known: 'Ein Fuchs springt mit allen vieren in die Wiese und landet auf einer Maus.',
      info: 'Jagt vor allem Mäuse, frisst aber auch Würmer, Käfer, Obst und Aas. Lebt in Bauen am Waldrand und in Hecken und ist das häufigste Raubtier im Land. Hält Mäuse und Bodenbrüter in Schach.',
      suit: (t, c) => (t.t === 'wald' && c.open >= 1) || t.t === 'hecke' ? 0.6 : ['acker', 'wiese', 'brache'].includes(t.t) ? 0.3 : t.t === 'wald' ? 0.2 : 0,   // auch im geschlossenen Wald, nur dünner
      kmod: (w) => clamp(0.3 + 0.7 * clamp((w.pops.feldmaus || 0) / 250)) * (1 - 0.15 * Math.min(3, w.pops.wolf || 0)),   // ohne Feldmäuse bleiben Würmer, Käfer, Obst, Aas und Waldmäuse   // Wölfe drängen Füchse etwas zurück, verdrängen sie aber nicht
      gain: 'Mäuse und Deckung am Waldrand.', loss: 'Zu wenig Mäuse.' }),
    S({ id: 'steinmarder', name: 'Steinmarder', group: 'Säugetier', cap: 0.4, r: 0.4, mobile: true, shy: true, selten: true,
      unknown: 'Nachts auf dem Dachboden ein Poltern und Fauchen.',
      known: 'Ein Steinmarder huscht über die Mauer, weißer Kehlfleck, buschiger Schwanz.',
      info: 'Lebt gern in Scheunen und auf Dachböden. Frisst Mäuse, Vögel, Eier und im Sommer viel Obst. Beißt manchmal in Kabel unter Autos.',
      suit: (t) => t.t === 'hof' ? 1 : t.t === 'hecke' ? 0.2 : 0,
      kmod: (w) => clamp(((w.pops.feldmaus || 0) / 300 + (w.pops.haussperling || 0) / 20)),
      gain: 'Ein Hof mit Verstecken und Beute ringsum.', loss: 'Zu wenig Beute.' }),
    S({ id: 'wildschwein', name: 'Wildschwein', group: 'Säugetier', cap: 0.25, r: 0.5, mobile: true, shy: true, selten: true,
      unknown: 'Nachts ein Grunzen und Knacken im Unterholz, dann Stille.', winter: 'Am Waldrand ist der Boden aufgewühlt, als hätte jemand gepflügt.',
      known: 'Eine Bache mit gestreiften Frischlingen wühlt am Waldrand im Boden.',
      info: 'Lebt in Familiengruppen und wühlt nach Wurzeln, Würmern, Mäusen und Eicheln. Suhlt sich im Schlamm gegen Parasiten. Wo sie wühlen, entsteht offener Boden, auf dem Neues keimt. Viele Eicheln und Bucheckern lassen den Bestand wachsen.',
      suit: (t, c) => t.t === 'wald' ? 1 : t.t === 'feucht' && c.woodNb > 0 ? 0.6 : t.t === 'acker' && c.woodNb > 0.3 ? 0.3 : 0,
      kmod: (w) => clamp(0.3 + w.tiles.reduce((a, t) => a + (t.t === 'wald' ? ((t.sh || {}).eiche || 0) + ((t.sh || {}).buche || 0) : 0), 0) / 3) / (1 + (w.pops.wolf || 0) * 0.5),
      gain: 'Wald mit Eichen und Buchen, Deckung und Schlamm.', loss: 'Zu wenig Wald.' }),
    S({ id: 'rothirsch', name: 'Rothirsch', group: 'Säugetier', cap: 0.04, r: 0.25, mobile: true, shy: true, selten: true,
      unknown: 'Im Herbst ein tiefes, röhrendes Brüllen aus dem Wald, das durch das ganze Tal hallt.', winter: 'An jungen Bäumen ist die Rinde in langen Streifen abgeschält.',
      known: 'Ein Rothirsch steht am Waldrand, das Geweih wie ein kahler Baum.',
      info: 'Von Natur aus ein Tier halboffener Landschaften: Wiesen mit Wäldern, Dickichten und Baumgruppen. Erst Jagd und Siedlungen haben ihn in die großen Wälder gedrängt. Tagsüber ruht er in der Deckung, in der Dämmerung und nachts äst er auf Wiesen nah am Waldrand, vor allem Gräser und Kräuter. Wandert weit, in einem kleinen Tal ist er nur zu Gast. Wo er gejagt wird, bleibt er länger im Wald. Schält im Winter Rinde von jungen Bäumen.',
      // v0.75: Einstand (Wald, Dickichte, Hecken) und Äsung (Wiesen, Brachen, Feuchtwiesen, Äcker nah an Deckung). Waldrand ist am besten, geschlossener Wald und Flächen fern der Deckung weniger.
      suit: (t, c) => t.t === 'wald' ? (c.open >= 1 ? 1 : 0.7) : t.t === 'brache' && t.wood > 0.4 ? 0.8 : t.t === 'hecke' ? 0.4
        : ['wiese', 'brache', 'feucht'].includes(t.t) ? (c.woodNb > 0.4 ? 0.5 : 0.25) : t.t === 'acker' ? (c.woodNb > 0.4 ? 0.25 : 0.12) : 0,
      kmod: (w) => { const einstand = w.tiles.reduce((a, t) => a + (t.t === 'wald' ? 1 : t.t === 'brache' && t.wood > 0.4 ? 0.8 : t.t === 'hecke' ? 0.5 : 0), 0);
        return (0.2 + 0.8 * clamp((einstand - 8) / 8)) * (1 - 0.3 * clamp(w.angst || 0)); },   // ohne genug Deckung zum Ruhen bleibt er fern, und Jagd macht ihn scheu
      gain: 'Deckung zum Ruhen, Wiesen am Waldrand zum Äsen und Ruhe.', loss: 'Zu wenig Deckung zum Ruhen, zu wenig Äsung oder zu viel Unruhe.' }),
    S({ id: 'wisent', name: 'Wisent', group: 'Säugetier', cap: 0, r: 0, mobile: true, selten: true,
      unknown: 'Im Boden breite, tiefe Trittsiegel, größer als von Kühen, und an einer Esche ist die Rinde in breiten Streifen abgeschält.', winter: 'An Eschen und Hainbuchen ist die Rinde in breiten Streifen abgeschält, der Schnee ringsum zertreten.',
      known: 'Ein Wisent steht am Waldrand, dunkel und massig, der Atem dampft.',
      info: 'Das schwerste Landtier Europas, ein Wildrind. Im Sommer frisst es vor allem Gras und Kräuter, im Winter Zweige, Knospen und Rinde, deshalb braucht es kein Heu. Es wälzt sich im Staub, dort entsteht offener Boden. Die Herden führen erfahrene Kühe, Bullen ziehen oft allein. Wisente sind friedlich, wenn man ihnen Raum lässt. Eine Kuh mit Kalb oder ein Bulle in der Brunft kann angreifen, wenn man zu nahe kommt. Die Herde gehört keinem Tal, sie zieht dorthin, wo Wald und offene Flächen nebeneinander liegen.',
      suit: (t) => ['wald', 'hecke', 'brache', 'feucht'].includes(t.t) || (t.t === 'wiese' && !t.dung) ? 1 : 0,
      gain: 'Die Wisente sind ins Tal gezogen: Hier liegen Wald und offene Flächen nebeneinander.', loss: 'Die Wisente sind weitergezogen.' }),
    S({ id: 'wolf', name: 'Wolf', group: 'Säugetier', cap: 0.018, r: 0.3, mobile: true, shy: true, selten: true,
      unknown: 'In einer klaren Winternacht ein langes Heulen, weit weg, dann ein zweites.', winter: 'Spuren im Schnee, in gerader Linie, Pfote vor Pfote, größer als ein Hund.',
      known: 'Ein Wolf trabt am Waldrand entlang, ohne innezuhalten, und ist verschwunden.',
      info: 'Ein Wolfsrudel braucht ein Revier von 150 bis 350 Quadratkilometern, viel größer als dieses Tal. Wölfe brauchen keine Wildnis, nur genug Beute und ein paar ruhige Rückzugsorte für die Jungen, oft Wald oder Dickicht. Gejagt wird auch auf Wiesen und Feldern. Ab und zu zieht einer durch. Wo Wölfe jagen, bleiben Rehe und Wildschweine nicht lange an einer Stelle.',
      // v0.78: ein Habitatgeneralist. Rückzugsorte (Wald, Dickicht, Hecke, Röhricht) und Jagdgebiet auf offenem Land; keine harte Grenze bei 20 Deckungsflächen mehr
      suit: (t) => t.t === 'wald' ? 1 : t.t === 'brache' && t.wood > 0.4 ? 0.8 : t.t === 'hecke' ? 0.5 : ['wiese', 'brache', 'feucht'].includes(t.t) ? 0.4 : t.t === 'acker' ? 0.3 : 0,
      kmod: (w) => { const ruhe = w.tiles.reduce((a, t) => a + (t.t === 'wald' ? 1 : t.t === 'brache' && t.wood > 0.4 ? 0.8 : t.t === 'hecke' ? 0.3 : t.t === 'feucht' ? 0.3 : 0), 0);
        const beute = (w.pops.reh || 0) + (w.pops.wildschwein || 0) * 2 + (w.pops.rothirsch || 0) * 4 + freiH(w).reduce((a, [k, h]) => a + (h.n + h.jung) * ({ kuh: 2, pferd: 2, schwein: 1.5 }[k] || (k === 'gans' ? 0 : 1)), 0);
        return (0.2 + 0.8 * clamp((ruhe - 6) / 14)) * clamp(beute / 25); },
      gain: 'Genug Wild und ruhige Rückzugsorte.', loss: 'Zu wenig Wild oder kein ruhiger Rückzugsort. Er ist weitergezogen.' }),
    S({ id: 'luchs', name: 'Luchs', group: 'Säugetier', cap: 0.04, r: 0.25, mobile: true, shy: true, selten: true,
      unknown: 'Im Spätwinter nachts ein heiseres, klagendes Rufen aus dem Wald.', winter: 'Runde Pfotenabdrücke im Schnee, ohne Krallen, so groß wie ein Handteller.',
      known: 'Ein Luchs mit Pinselohren und kurzem Schwanz liegt reglos auf einem umgestürzten Stamm und schaut dich an.',
      info: 'Braucht ein Revier, das viel größer ist als dieses Tal, und ruhigen Wald mit Deckung. Pirscht sich an Rehe an. Wo er jagt, sind die Rehe vorsichtiger und die Füchse seltener.',
      suit: (t, c) => t.t === 'wald' ? clamp(0.5 + clamp((t.dead || 0) * 2) * 0.5) * (c.open >= 4 ? 0.5 : 1) : t.t === 'hecke' ? 0.15 : 0,
      kmod: (w) => (w.tiles.filter(t => t.t === 'wald').length >= 25 ? 1 : 0) * clamp((w.pops.reh || 0) / 12),
      gain: 'Großer, ruhiger Wald mit Rehen.', loss: 'Zu wenig Wald oder zu wenig Rehe. Er ist weitergezogen.' }),
    S({ id: 'baummarder', name: 'Baummarder', group: 'Säugetier', cap: 0.15, r: 0.35, mobile: true, shy: true, selten: true,
      unknown: 'Nachts ein Poltern in den Kronen, dann ein keckerndes Fauchen.',
      known: 'Ein Baummarder mit gelbem Kehlfleck springt von Ast zu Ast.',
      info: 'Lebt im Wald mit alten Bäumen und schläft in Baumhöhlen und Eichhörnchenkobeln. Jagt Eichhörnchen und Mäuse und frisst Vögel, Eier, Beeren und Insekten. Anders als der Steinmarder meidet er Häuser.',
      suit: (t) => t.t === 'wald' ? clamp(0.35 + 0.65 * alteB(t)) : t.t === 'hecke' ? 0.2 : t.t === 'brache' && t.wood > 0.5 ? 0.15 : 0,
      gain: 'Wald mit alten Bäumen und Höhlen.', loss: 'Es fehlen alte Bäume mit Höhlen.' }),
    S({ id: 'wildkatze', name: 'Wildkatze', group: 'Säugetier', cap: 0.08, r: 0.3, mobile: true, shy: true, selten: true,
      unknown: 'In der Dämmerung am Waldrand ein Rascheln im hohen Gras, dann Stille. Etwas lauert.',
      known: 'Eine Wildkatze, grau getigert, mit buschigem Schwanz und dunklen Ringen, sitzt am Waldrand vor einer Wiese.',
      info: 'Lebt in Wäldern mit Lichtungen, Säumen und Hecken. Jagt vor allem Mäuse auf Wiesen und Brachen in Waldnähe. Meidet offene Äcker und die Nähe der Höfe.',
      suit: (t, c) => t.t === 'wald' ? (c.open > 0 ? 0.6 : 0.25) : t.t === 'hecke' ? 0.9 : t.t === 'brache' ? (t.wood > 0.2 ? 0.9 : 0.6) : t.t === 'wiese' && c.woodNb > 0.4 ? 0.45 : 0,
      gain: 'Waldränder, Hecken und Brachen mit vielen Mäusen.', loss: 'Es fehlen Säume und Deckung zwischen Wald und Wiese.' }),
    S({ id: 'dachs', name: 'Dachs', group: 'Säugetier', cap: 0.12, r: 0.3, mobile: true, shy: true, selten: true,
      unknown: 'Nachts ein Schnaufen und Grunzen am Waldrand, dann das Kratzen von Krallen in der Erde.', winter: 'Vor einem großen Erdloch am Hang liegt frisches Laub, das hineingezogen wurde.',
      known: 'Ein Dachs mit schwarz-weiß gestreiftem Kopf trottet aus einem Erdloch am Hang.',
      info: 'Gräbt große Baue am Waldrand, die über Generationen bewohnt werden. Frisst vor allem Regenwürmer, gräbt nach Engerlingen und Mäusenestern und frisst Beeren und Wurzeln. Morgens sieht man auf Wiesen kleine Gruben, wo er gegraben hat.',
      suit: (t, c) => (t.t === 'wald' ? (c.open > 0 ? 0.9 : 0.3) : t.t === 'hecke' ? 1 : t.t === 'brache' && t.wood > 0.3 ? 0.6 : t.t === 'wiese' && c.woodNb > 0.4 ? 0.3 : 0) * clamp(1.3 - (t.water || 0)),
      gain: 'Waldränder und Hecken neben Wiesen mit vielen Regenwürmern.', loss: 'Es fehlen Waldränder neben Wiesen.' }),
    S({ id: 'habicht', name: 'Habicht', group: 'Vogel', cap: 0.04, r: 0.25, mobile: true, shy: true, selten: true,
      unknown: 'Ein scharfes, schnell wiederholtes „kjak-kjak-kjak“ aus dem Wald.',
      known: 'Ein Habicht mit gebänderter Brust jagt dicht über dem Boden an der Hecke entlang.',
      info: 'Jagt im Überraschungsflug Tauben, Häher, Krähen und Eichhörnchen und schlägt auch ein Huhn vom Auslauf. Brütet hoch in alten Bäumen im Wald.',
      suit: (t) => t.t === 'wald' ? clamp(0.4 + 0.6 * alteB(t)) : t.t === 'hecke' ? 0.3 : 0,
      gain: 'Alter Wald zum Brüten und viele Tauben und Krähen.', loss: 'Es fehlt alter Wald zum Brüten oder Beute.' }),
    S({ id: 'sperber', name: 'Sperber', group: 'Vogel', cap: 0.06, r: 0.3, mobile: true, selten: true,
      unknown: 'Plötzlich verstummen die Spatzen in der Hecke, alle auf einmal.',
      known: 'Ein kleiner Greifvogel mit langem Schwanz schießt um die Hecke: ein Sperber.',
      info: 'Jagt kleine Vögel in Hecken, Gärten und am Waldrand. Wo viele Singvögel leben, ist er nicht weit. Brütet in dichtem, jungem Wald.',
      suit: (t, c) => t.t === 'hecke' ? 1 : t.t === 'hof' ? 0.6 : t.t === 'wald' ? (c.open > 0 ? 0.6 : 0.2) : t.t === 'brache' && t.wood > 0.2 ? 0.5 : 0,
      gain: 'Hecken und Waldränder mit vielen kleinen Vögeln.', loss: 'Zu wenig kleine Vögel und Hecken.' }),
    S({ id: 'rotmilan', name: 'Rotmilan', group: 'Vogel', cap: 0.03, r: 0.25, mobile: true, selten: true,
      unknown: 'Hoch über den Wiesen ein wiehernder, langgezogener Ruf.',
      known: 'Ein Rotmilan mit rostrotem, tief gegabeltem Schwanz kreist über der frisch gemähten Wiese.',
      info: 'Sucht im Gleitflug offene Wiesen und Felder nach Mäusen, Würmern und Aas ab. Nach der Mahd kommt er oft gleich, weil dann alles offen liegt. Brütet am Waldrand in alten Bäumen. Mehr als die Hälfte aller Rotmilane der Welt brütet in Deutschland.',
      suit: (t, c) => (t.t === 'wiese' ? (t.weide ? 0.8 : 1) : t.t === 'acker' ? 0.7 : t.t === 'brache' ? 0.4 : t.t === 'wald' && c.open > 0 ? 0.3 : 0) * (c.woodNb > 0.3 || t.t === 'wald' ? 1 : 0.5),
      kmod: (w) => w.tiles.filter(t => t.t === 'wald').length >= 3 ? 1 : 0,
      gain: 'Offene, gemähte Wiesen und Felder mit Waldrändern zum Brüten.', loss: 'Es fehlen offene Wiesen oder Waldränder zum Brüten.' }),
    S({ id: 'waldkauz', name: 'Waldkauz', group: 'Vogel', cap: 0.12, r: 0.3, shy: true,
      unknown: 'Nachts ein langes, bebendes „huuu … hu-huhuhuhu“, und von weiter weg antwortet ein „kuwitt“.',
      known: 'Ein Waldkauz sitzt tagsüber dicht am Stamm einer alten Eiche, die Augen halb geschlossen.',
      info: 'Brütet in Höhlen alter Bäume, im Wald, in Parks und an Höfen. Jagt nachts Mäuse, kleine Vögel, Frösche und Käfer. Sitzt er tagsüber in einem Baum, schimpfen die Amseln.',
      suit: (t) => t.t === 'wald' ? clamp(0.4 + 0.6 * alteB(t)) : t.t === 'hof' ? 0.5 : t.t === 'hecke' ? 0.4 : 0,
      gain: 'Alte Bäume mit Höhlen und Mäuse in der Nähe.', loss: 'Es fehlen alte Höhlenbäume.' }),
    S({ id: 'bachforelle', name: 'Bachforelle', group: 'Fisch', cap: 3, r: 0.4,
      unknown: 'Im klaren Wasser ein Schatten, der gegen die Strömung steht, dann ist er weg.', winter: 'Im kalten Bach ein Schatten über dem Kies, ganz still.',
      known: 'Eine Bachforelle steht im Strömungsschatten eines Steins, rote Punkte an der Seite.',
      info: 'Braucht kühles, klares, sauerstoffreiches Wasser und Kies zum Laichen. Frisst Insektenlarven und Insekten, die aufs Wasser fallen. Erlen am Ufer beschatten den Bach und halten ihn kühl.',
      suit: (t, c, w) => t.t === 'bach' ? clamp(1.15 - w.downN) * (0.6 + 0.4 * clamp(((t.sh || {}).erle || 0) + NB[w.tiles.indexOf(t)].reduce((a, j) => a + (w.tiles[j].t === 'wald' || w.tiles[j].t === 'hecke' ? 0.25 : 0), 0))) : 0,
      kmod: (w) => clamp(0.4 + (w.pops.muecke || 0) / 800, 0.4, 1.2) / (1 + (w.angelDruck || 0)),
      gain: 'Klares, kühles Wasser und beschattete Ufer.', loss: 'Das Wasser ist zu nährstoffreich, zu warm oder es wird viel geangelt.' }),
    S({ id: 'feldhase', name: 'Feldhase', group: 'Säugetier', cap: 0.4, r: 0.5, mobile: true, shy: true,
      unknown: 'Im Morgengrauen sitzt etwas reglos in der Ackerfurche, nur zwei lange Ohren verraten es.', winter: 'Im Schnee eine Spur aus vier Abdrücken, die großen vorn.',
      known: 'Ein Feldhase schlägt Haken über das Feld, so schnell, dass der Fuchs abdreht.',
      info: 'Braucht vielfältige Felder mit Rainen, Brachen und Kräutern. In großen, einheitlichen Äckern findet er kaum Futter und Deckung. Seine Jungen liegen offen im Feld, ganz ohne Bau.',
      suit: (t) => ({ brache: 1, wiese: (0.8 - 0.4 * fettOf(t)) * (zeitOf(t) === 'mai' && !t.weide ? 0.6 : 1), acker: 0.4, hecke: 0.4 }[t.t] || 0),
      kmod: (w) => clamp(0.4 + w.tiles.filter(t => t.t === 'brache' || t.t === 'hecke').length / 15) / (1 + (w.pops.fuchs || 0) / 6),   // Füchse holen junge Hasen
      gain: 'Raine, Brachen und Hecken zwischen den Feldern.', loss: 'Zu wenig Deckung und Kräuter, oder viele Füchse.' }),
    S({ id: 'rotfeder', name: 'Rotfeder', group: 'Fisch', cap: 6, r: 0.5, selten: true,
      unknown: 'An der Oberfläche des Teichs kleine Ringe, dann ein Silberblitz.', known: 'Ein Schwarm Rotfedern zieht dicht unter der Oberfläche, die Flossen leuchten rot.',
      info: 'Lebt in pflanzenreichen, stillen Teichen und frisst Wasserpflanzen, Algen, Wasserflöhe und Mückenlarven. Wo viele sind, fehlen die Wasserflöhe, die die Algen abweiden. Kommt nur in einen Teich, wenn ein Hochwasser sie aus dem Bach bringt oder jemand sie einsetzt. Fische fressen auch Laich und Kaulquappen.',
      suit: (t) => t.pond && t.teich && t.teich.f ? clamp((t.teich.f.rotfeder || 0) / 6) : 0,   // wo sie tatsächlich schwimmen; wie gut ein Teich passt, steht in fischRaum
      gain: 'Ein Teich mit Pflanzen, und ein Weg hinein.', loss: 'Kein Teich, oder kein Weg hinein.' }),
    S({ id: 'schleie', name: 'Schleie', group: 'Fisch', cap: 3, r: 0.4, selten: true,
      unknown: 'Am schlammigen Grund des Teichs steigen Bläschen auf.', known: 'Eine Schleie gleitet olivgrün durch das trübe Wasser am Grund.',
      info: 'Sucht am schlammigen Teichgrund zwischen Wasserpflanzen nach Schnecken und Larven und verträgt wenig Sauerstoff. Sie wühlt dabei ein wenig Schlamm auf, viel weniger als Karpfen. Kommt nur mit Hochwasser oder Menschen in den Teich.',
      suit: (t) => t.pond && t.teich && t.teich.f ? clamp((t.teich.f.schleie || 0) / 3) : 0,
      gain: 'Ein Teich mit schlammigem Grund.', loss: 'Kein Teich.' }),
    S({ id: 'hecht', name: 'Hecht', group: 'Fisch', cap: 0.6, r: 0.3, selten: true,
      unknown: 'Im Schilf ein plötzlicher Schwall, als hätte etwas zugeschlagen.', known: 'Ein Hecht steht reglos zwischen den Pflanzen, gezeichnet wie Licht im Wasser.',
      info: 'Lauert zwischen Wasserpflanzen auf Fische und Frösche und jagt mit den Augen. Hält die anderen Fische im Teich in Schach und damit das Wasser klar. Im trüben Wasser sieht er schlecht.',
      suit: (t) => t.pond && t.teich && t.teich.f ? clamp((t.teich.f.hecht || 0) / 0.6) : 0,
      gain: 'Ein Teich voller Fische.', loss: 'Zu wenig Beutefische.' }),
    S({ id: 'buntspecht', name: 'Buntspecht', group: 'Vogel', cap: 0.8, r: 0.4,
      unknown: 'Im Spätwinter ein schnelles Trommeln am Holz, wie ein kurzer Wirbel, dann Stille.', known: 'Ein Buntspecht hämmert an einem toten Ast, schwarz-weiß, mit rotem Fleck unter dem Schwanz.',
      info: 'Hackt Käferlarven aus totem und kranken Holz, im Winter auch Samen aus Zapfen. Zimmert jedes Jahr eine neue Bruthöhle. Die alten ziehen Kleiber, Meisen, Fledermäuse und Hornissen ein: der Anfang einer Kette.',
      suit: (t) => woodCover(t) * clamp(0.3 + 0.5 * (t.st && t.st.tot ? clamp(t.st.tot.N / 0.8) : t.dead || 0) + (t.t === 'wald' ? 0.3 * clamp(((t.age || 0) - 60) / 80) : 0) + (t.altbaum ? 0.4 : 0)),
      gain: 'Totholz und alte Bäume.', loss: 'Kaum Totholz, junge Bäume, alles aufgeräumt.' }),
    S({ id: 'kleiber', name: 'Kleiber', group: 'Vogel', cap: 0.9, r: 0.4,
      unknown: 'Ein lautes, klares „twit twit twit“ von oben, dann klettert etwas kopfüber den Stamm hinab.', known: 'Ein Kleiber läuft kopfüber den Stamm hinunter, blaugrau, mit schwarzem Augenstreif.',
      info: 'Brütet in alten Spechthöhlen und mauert den Eingang mit Lehm so eng, dass nur er hindurchpasst. Klemmt Nüsse in Rindenspalten und hackt sie auf. Braucht Höhlen, die andere gebaut haben.',
      suit: (t) => woodCover(t) * clamp((t.hoehlen || 0) * 1.6),
      gain: 'Alte Bäume mit Spechthöhlen.', loss: 'Keine Höhlen mehr.' }),
    S({ id: 'abendsegler', name: 'Großer Abendsegler', group: 'Säugetier', cap: 1, r: 0.3, mobile: true,
      unknown: 'In der Dämmerung schießen große, schmale Flügel hoch über die Baumkronen, schneller als jede Schwalbe.', known: 'Abendsegler jagen über dem Teich und der Wiese, hoch und in schnellen Bögen.',
      info: 'Eine der größten Fledermäuse hier. Schläft tagsüber und im Winter in Baumhöhlen, oft in alten Spechthöhlen, und jagt abends Käfer, Mücken und Nachtfalter über offenen Flächen und Wasser.',
      suit: (t) => (t.t === 'wald' || t.t === 'hof' || t.t === 'hecke') ? clamp((t.hoehlen || 0) * 1.5) : 0,
      kmod: (w) => clamp(0.3 + (w.pops.muecke || 0) / 150),
      gain: 'Höhlenbäume zum Schlafen, Insekten über Wasser und Wiese.', loss: 'Keine Höhlenbäume, oder zu wenig Insekten.' }),
    // v0.86: gefährdete Arten in Wald und Wasser (Rote Listen Deutschlands: Laubfrosch gefährdet, Mopsfledermaus stark gefährdet, Lungenflechte vom Aussterben bedroht)
    S({ id: 'mopsfledermaus', name: 'Mopsfledermaus', group: 'Säugetier', cap: 0.6, r: 0.3, mobile: true, selten: true,
      unknown: 'In der Dämmerung jagt etwas Dunkles schnell und wendig dicht über den Baumkronen und am Waldrand entlang.',
      known: 'Eine Mopsfledermaus, fast schwarz, mit kurzer Schnauze wie ein Mops und Ohren, die über der Stirn zusammenstoßen.',
      info: 'Wohnt im Sommer hinter abstehender Rinde toter und absterbender Bäume und wechselt ihr Versteck fast jeden Tag, deshalb braucht eine Kolonie viele solcher Bäume. Jagt fast nur kleine Nachtfalter, dicht über den Kronen und an Waldrändern. Zieht erst bei Frost in Höhlen, Stollen und Keller. In Deutschland stark gefährdet und sehr selten.',
      suit: (t, c) => {
        if (t.t !== 'wald' && t.t !== 'hecke') return 0;
        const tot = clamp((t.st && t.st.tot ? t.st.tot.N / 0.8 : t.dead || 0) * 1.5), alt = clamp(((t.age || 0) - 60) / 80), rand = c ? 0.5 + 0.5 * clamp(c.open / 3) : 1;   // abstehende Rinde an totem Holz, alte Bäume, Ränder zum Jagen
        return clamp(tot * (0.4 + 0.6 * alt) * rand * (t.t === 'hecke' ? 0.4 : 1));
      },
      kmod: (w) => { const P = w.pops; return clamp(0.2 + ((P.flechtenbaer || 0) + (P.blutbaer || 0) + (P.maikaefer || 0) / 4) / 200, 0.2, 1); },
      gain: 'Viel stehendes und liegendes Totholz mit abstehender Rinde, alte Bäume, Waldränder und viele Nachtfalter.', loss: 'Totes Holz wird geräumt, es gibt keine alten Bäume oder kaum Nachtfalter.' }),
    S({ id: 'laubfrosch', name: 'Laubfrosch', group: 'Amphibie', cap: 4, r: 0.4, selten: true,
      unknown: 'Nach Sonnenuntergang aus dem Tümpel ein lautes, schnelles „äpp-äpp-äpp“, viele Stimmen durcheinander.',
      known: 'Ein Laubfrosch, blattgrün und kaum daumengroß, mit Haftscheiben an den Zehen. Er sonnt sich auf einem Brombeerblatt.',
      info: 'Der einzige Frosch hier, der klettert. Laicht in fischfreien, besonnten Kleingewässern mit flachem Ufer. Den Sommer verbringt er in Hecken, Gebüsch und Hochstauden in der Nähe, gern auf breiten Blättern wie denen der Brombeere. Den Winter übersteht er unter Laub, Wurzeln und Reisig. In Deutschland gefährdet.',
      suit: (t, c) => {
        if (t.t === 'feucht') return clamp((0.4 + 0.6 * (t.sun == null ? 1 : t.sun)) * (1 - 0.8 * fischLast(t)) * (c && (c.hecke || c.woodNb > 0.2) ? 1 : 0.3));   // Laichgewässer: sonnig, ohne Fische, Gebüsch daneben
        if ((t.t === 'hecke' || (t.t === 'brache' && (t.wood || 0) > 0.2)) && c && c.feucht) return 0.5;   // Sommer in Hecken und Gebüsch nahe am Laichgewässer
        return 0;
      },
      kmod: (w) => clamp(0.4 + ((w.pops.muecke || 0) + (w.pops.schwebfliege || 0)) / 400, 0.4, 1) / (1 + (w.pops.ringelnatter || 0) / 12),
      gain: 'Sonnige, fischfreie Tümpel mit Hecken und Gebüsch daneben.', loss: 'Fische im Laichgewässer, Schatten, oder kein Gebüsch in der Nähe.' }),
    S({ id: 'lungenflechte', name: 'Lungenflechte', group: 'Pilz', cap: 2, r: 0.08, plant: true, selten: true,
      unknown: 'Am Stamm einer alten Buche hängen große, lappige Blätter, oben grün und netzartig gerippt wie ein Stück Lunge.',
      known: 'Die Lungenflechte, eine große Blattflechte. Nass leuchtet sie grün, trocken wird sie braun und ledrig.',
      info: 'Eine Gemeinschaft aus einem Pilz, einer Grünalge und Blaualgen, die Stickstoff aus der Luft binden. Wächst in regenreichen Wäldern auf der Rinde alter Laubbäume, vor allem Buche und Bergahorn, und braucht reine, feuchte Luft. Breitet sich nur sehr langsam aus und braucht Wälder, in denen über lange Zeit alte Bäume stehen. In Deutschland vom Aussterben bedroht.',
      suit: (t, c, w) => {
        if (t.t !== 'wald' && t.t !== 'hecke') return 0;
        const sh = t.sh || {}, laub = clamp((sh.buche || 0) + (sh.bergahorn || 0) + 0.6 * (sh.eiche || 0) + 0.6 * (sh.esche || 0)), alt = clamp(((t.age || 0) - 100) / 80);
        const rein = clamp(1 - (stickLast(t, w) - 0.014) / 0.012), lf = luftFeuchte(t, c);   // empfindlicher als die Bartflechten
        return clamp(laub * alt * rein * clamp((lf - 0.3) / 0.5) * (t.t === 'hecke' ? 0.3 : 1));
      },
      gain: 'Alte Buchen und Ahorne in feuchtem Wald mit reiner Luft, über viele Jahrzehnte.', loss: 'Stickstoff in der Luft, trockene Luft, oder die alten Bäume fehlen.' }),
    S({ id: 'hirschkaefer', name: 'Hirschkäfer', group: 'Insekt', cap: 2, r: 0.3, selten: true,
      unknown: 'An einem warmen Juniabend brummt etwas Schweres, Ungelenkes durch die Luft und landet am Stamm.', known: 'Ein Hirschkäfer-Männchen hebt sein Geweih, die Oberkiefer, an einem alten Eichenstumpf.',
      info: 'Die Larven leben fünf bis acht Jahre im morschen Holz alter Eichenstümpfe und -wurzeln, an warmen Stellen. Die Käfer leben nur wenige Wochen und trinken Baumsaft. Wo Eichen gefällt und die Stümpfe gerodet werden, fehlt ihnen die Kinderstube.',
      suit: (t) => (t.t === 'wald' || t.t === 'hof' || t.t === 'brache' || t.t === 'hecke') ? clamp(((t.sh && t.sh.eiche) || 0) * 3) * clamp((t.st && t.st.tot ? t.st.tot.N / 0.8 : t.dead || 0) * 2) * (0.5 + 0.5 * clamp(Math.max(t.sun || 0.5, t.rand ? t.rand.reduce((a, v) => a + v, 0) / 2 : 0)))   // warm: sonnige Ränder
        * (t.ko ? (t.ko.some(c => c.g === 'm' && c.al >= 80) ? 1.25 : 0.85) : 1) : 0,   // alte Eichen: eine alte Kohorte der Mittleren
      gain: 'Alte Eichen und ihr morsches Holz an warmen Stellen.', loss: 'Keine alten Eichen oder kein morsches Holz.' }),
    S({ id: 'eremit', name: 'Eremit', group: 'Insekt', cap: 1, r: 0.2, selten: true,
      unknown: 'An einem heißen Sommertag riecht es an der alten Linde plötzlich nach Aprikosen.', known: 'Im Mulm der hohlen Linde sitzt ein dunkler, glänzender Käfer: ein Eremit. Er duftet nach Aprikose.',
      info: 'Lebt sein ganzes Leben im Mulm hohler alter Bäume, Linden, Eichen, Weiden. Die Larven brauchen drei bis vier Jahre. Er fliegt kaum, oft bleibt eine Familie über Generationen im selben Baum. Wo alte hohle Bäume fehlen, verschwindet er und kommt kaum wieder.',
      suit: (t) => t.altbaum ? 1 : t.t === 'wald' && (t.age || 0) > 160 && (t.hoehlen || 0) > 0.5 ? 0.4 : 0,
      gain: 'Alte, hohle Bäume mit Mulm.', loss: 'Der alte Baum ist gefallen.' }),
    S({ id: 'barsch', name: 'Flussbarsch', group: 'Fisch', cap: 2, r: 0.35, selten: true,
      unknown: 'Im Teich spritzt das Wasser in einem Halbkreis auf, kleine Fische springen davon.', known: 'Ein Barsch steht zwischen den Pflanzen, die stachelige Rückenflosse aufgestellt, dunkle Streifen auf grünem Grund.',
      info: 'Jung frisst er Wasserflöhe wie die Rotfedern, älter jagt er kleine Fische, auch die eigenen Jungen. Kommt mit nicht ganz klarem Wasser zurecht und ist in vielen Angelteichen zu Hause. Wo viele junge Barsche sind, fehlen die Wasserflöhe.',
      suit: (t) => t.pond && t.teich && t.teich.f ? clamp((t.teich.f.barsch || 0) / 2) : 0,
      gain: 'Ein Teich mit Fischen und Pflanzen, und ein Weg hinein.', loss: 'Kein Weg hinein, oder zu wenig Sauerstoff.' }),
    S({ id: 'maulwurf', name: 'Maulwurf', group: 'Säugetier', cap: 0.5, r: 0.4, shy: true,
      unknown: 'Frische Erdhaufen auf der Wiese, über Nacht, in einer Reihe.', winter: 'Selbst im Frost wachsen neue Hügel. Der Maulwurf hält keinen Winterschlaf.',
      known: 'Ein Maulwurfshügel bewegt sich, dann schiebt sich frische Erde nach oben.',
      info: 'Gräbt lange Gänge und frisst vor allem Regenwürmer, die er mit einem Biss lähmt und in Vorratskammern sammelt. Seine Hügel lockern den Boden und sind offene Stellen, auf denen Samen keimen.',
      suit: (t) => ({ wiese: 1, brache: 0.6, hof: 0.4, acker: 0.3, wald: 0.3, hecke: 0.4 }[t.t] || 0) * (t.water > 0.9 ? 0 : 1),
      kmod: (w) => clamp((w.pops.regenwurm || 0) / 1000, 0.2, 1.3),
      gain: 'Lockerer Boden voller Würmer.', loss: 'Zu wenig Würmer, oder der Boden ist zu nass.' }),
    S({ id: 'eichhoernchen', name: 'Eichhörnchen', group: 'Säugetier', cap: 0.6, r: 0.4, mobile: true,
      unknown: 'Ein schimpfendes Keckern aus der Baumkrone, dazu fallen Schalen herunter.', winter: 'Im Schnee kleine Spuren, die an einem Baum enden.',
      known: 'Ein Eichhörnchen vergräbt eine Haselnuss, klopft die Erde fest und schaut sich um.',
      info: 'Vergräbt im Herbst Nüsse, Eicheln und Bucheckern an vielen Stellen und findet viele nicht wieder. So pflanzt es wie der Eichelhäher neue Bäume. Pilze hängt es zum Trocknen in Astgabeln, als Wintervorrat. Hält keinen echten Winterschlaf, nur eine Winterruhe.',
      suit: (t) => t.t === 'wald' ? clamp(0.3 + ((t.sh || {}).hasel || 0) + ((t.sh || {}).buche || 0) + ((t.sh || {}).eiche || 0) + ((t.sh || {}).kiefer || 0) + ((t.sh || {}).fichte || 0)) : t.t === 'hof' ? 0.4 : t.t === 'hecke' && ((t.sh || {}).hasel || 0) > 0.2 ? 0.3 : 0,
      gain: 'Bäume mit Nüssen, Eicheln, Bucheckern und Zapfen.', loss: 'Zu wenig Bäume mit Samen.' }),
    S({ id: 'feldmaus', name: 'Feldmaus', group: 'Säugetier', cap: 6, r: 0.9, shy: true,
      unknown: 'Kleine Löcher im Boden, dazwischen schmale Laufgänge im Gras.', winter: 'Im Schnee feine Spuren, die in Löchern verschwinden.',
      known: 'Feldmäuse: Laufgänge, Löcher, ein kurzes Huschen.',
      info: 'Lebt in offenem Grünland und auf Äckern. Wichtige Beute für Turmfalke, Fuchs und Eule.',
      suit: (t) => ({ acker: 0.45, wiese: 0.6, brache: t.wood < 0.5 ? 0.9 : 0.3, hecke: 0.25 }[t.t] || 0) + clamp((t.kornSt || 0) * 2) * 0.4,   // stehen gelassenes Korn
      gain: 'Dichte, ungestörte Grasflächen bieten Nahrung und Schutz.',
      loss: 'Weniger offene Grasflächen.' }),
    S({ id: 'turmfalke', name: 'Turmfalke', group: 'Vogel', cap: 1, r: 0.4, mobile: true, special: true,
      unknown: 'Ein helles, schnelles „kikiki“ über den Feldern.',
      known: 'Der Turmfalke rüttelt still in der Luft über der Wiese.',
      info: 'Jagt Mäuse im offenen Land. Wie viele Falken ein Tal trägt, hängt an den Mäusen.',
      suit: (t) => (t.wood < 0.2 && t.t !== 'bach' && t.t !== 'hof') ? 0.6 : 0,
      gain: 'Genug Mäuse im offenen Land.',
      loss: 'Zu wenig Mäuse oder zu wenig offenes Jagdgebiet.' }),
    S({ id: 'reh', name: 'Reh', group: 'Säugetier', cap: 0.35, r: 0.35, mobile: true, shy: true,
      unknown: 'Ein raues, kurzes Bellen vom Waldrand.', winter: 'Im Schnee stehen Trittsiegel, zwei schmale Hälften wie ein Herz.',
      known: 'Ein Reh hebt den Kopf, prüft den Wind und äst weiter.',
      info: 'Lebt an Rändern: Deckung im Gehölz, Nahrung im Offenen. Ohne Raubtiere wächst der Bestand, bis Nahrung oder Krankheit ihn begrenzen. Verbeißt junge Triebe, trägt mit seinem Kot Nährstoffe und Mikroben an die Gehölzränder und ist Wirt für Zecken. Im Frühjahr streift der Bock den Bast vom Geweih und markiert bis in den Sommer sein Revier. Dafür reibt er an jungen, frei stehenden Stämmchen, am liebsten an Arten, die im Gebiet selten sind.',
      suit: (t, c) => (t.t === 'wald' ? 0.8 : t.t === 'hecke' ? 0.6 : 0) + (['wiese', 'brache', 'acker'].includes(t.t) ? 0.25 + (c.woodNb > 0.4 ? 0.4 : 0) : 0),
      gain: 'Mehr Deckung am Rand offener Flächen.',
      loss: 'Weniger Deckung oder Nahrung.' }),
    S({ id: 'zecke', name: 'Zecken', group: 'Spinnentier', cap: 30, r: 0.8, special: true,
      unknown: 'Etwas Kleines krabbelt am Hosenbein hoch.',
      known: 'Eine Zecke am Hosenbein. Gut, dass du sie gesehen hast.',
      winter: null,
      info: 'Lauern in Gras und Gebüsch auf Wirte. Junge Zecken saugen an Mäusen, ältere an Rehen. Ameisen, Spinnen und manche Vögel fressen sie, Pilze befallen sie. Ihre Zahl hängt vor allem an den Wirten.',
      suit: (t) => clamp(t.wood > 0.2 || t.t === 'brache' ? 0.3 + t.wood * 0.6 : 0),
      kmod: (w) => clamp(0.1 + (w.pops.reh || 0) / 14 + (w.pops.feldmaus || 0) / 900, 0, 2) / (1 + (w.pops.ameise || 0) / 3000),
      gain: 'Viel Gebüsch und viele Wirte: Rehe für die Alten, Mäuse für die Jungen.',
      loss: 'Weniger Wirte. Wo Turmfalken Mäuse jagen und Rehe weniger werden, finden junge Zecken kaum Blut.' }),
    S({ id: 'blattlaus', name: 'Blattläuse', group: 'Insekt', cap: 160, r: 1.2,
      unknown: 'An den jungen Trieben sitzt etwas Grünes, dicht an dicht. Die Blätter glänzen klebrig.',
      known: 'Blattläuse an den Trieben. Daneben Ameisen, die sie melken.',
      info: 'Saugen an jungen, stickstoffreichen Trieben. Ameisen schützen sie für ihren Honigtau, Schwebfliegenlarven und Marienkäfer fressen sie. Nahrung für viele Vögel.',
      suit: (t) => clamp(t.t === 'hecke' ? 0.4 + t.n * 0.3 + hedgeInfo(t).aph * 0.4 : t.t === 'brache' ? 0.2 + t.n * 0.3 : t.t === 'wiese' ? 0.1 : 0),
      kmod: (w) => (1 + Math.min(0.5, (w.pops.ameise || 0) / 500)) / (1 + (w.pops.schwebfliege || 0) / 250 + (w.pops.marienkaefer || 0) / 60),
      gain: 'Junge, stickstoffreiche Triebe an Hecken und Brachen. Ameisen schützen die Kolonien.',
      loss: 'Schwebfliegenlarven und Marienkäfer halten sie in Grenzen.' }),
    S({ id: 'marienkaefer', name: 'Marienkäfer', group: 'Insekt', cap: 8, r: 0.8,
      unknown: 'Etwas Rotes, Rundes krabbelt einen Stängel hinauf und klappt plötzlich Flügel aus.',
      known: 'Ein Marienkäfer auf der Jagd nach Blattläusen.',
      info: 'Käfer und Larven fressen Blattläuse. Überwintern in Ritzen, Laub und Totholz.',
      suit: (t) => t.t === 'hecke' ? 0.6 : t.t === 'brache' ? 0.4 : t.t === 'wald' ? 0.3 : 0,
      kmod: (w) => clamp(0.2 + (w.pops.blattlaus || 0) / 400, 0.2, 1.5),
      gain: 'Viele Blattläuse als Nahrung und Laub und Totholz zum Überwintern.',
      loss: 'Zu wenig Blattläuse oder Winterquartiere.' }),
    S({ id: 'ameise', name: 'Ameisen', group: 'Insekt', cap: 35, r: 0.5,
      unknown: 'Eine Straße winziger Läufer zieht durchs Gras, alle in dieselbe Richtung.',
      known: 'Ameisen, unterwegs zwischen Nest und Blattlauskolonie.',
      info: 'Lüften den Boden, verbreiten Samen und jagen kleine Tiere, auch Zecken. Sie melken Blattläuse und schützen sie dafür.',
      suit: (t) => clamp((t.t === 'brache' ? (t.age > 1 ? 0.7 : 0.3) : t.t === 'wiese' ? 0.45 * (1 - fettOf(t)) : t.t === 'hecke' ? 0.5 : t.t === 'wald' ? 0.5 : t.t === 'acker' ? 0.05 : 0) * (0.6 + 0.4 * t.sun)),
      gain: 'Ungestörter, besonnter Boden, der nicht jedes Jahr umgebrochen wird.',
      loss: 'Der Boden wird gestört oder beschattet.' }),
    S({ id: 'aurorafalter', name: 'Aurorafalter', group: 'Insekt', cap: 6, r: 0.6,
      unknown: 'Ein weißer Falter taumelt über die feuchte Wiese, die Flügelspitzen leuchten orange.',
      known: 'Ein Aurorafalter, das Männchen mit orangen Flügelspitzen.', winter: 'An einem dürren Stängel hängt eine Puppe, spitz wie ein Dorn.',
      info: 'Fliegt im April und Mai. Legt einzelne Eier an Wiesenschaumkraut und Knoblauchsrauke, die Raupen fressen die Schoten. Die Puppe überwintert an einem Stängel, deshalb hilft ein ungemähter Saum.',
      suit: (t) => clamp(((t.pl && t.pl.wiesenschaumkraut) || 0) * 5) * (t.t === 'wiese' && !t.weide ? { mai: 0.4, maerz: 0.5 }[zeitOf(t)] || 1 : 1) + (t.t === 'hecke' ? 0.08 : 0),  // Mai: Raupen an den Schoten; März: Puppen an den alten Stängeln
      gain: 'Wiesenschaumkraut auf feuchten Wiesen, und kein Schnitt, bevor die Schoten reif sind.', loss: 'Wiesenschaumkraut fehlt, oder es wird im Mai gemäht.' }),
    // v0.84: Der Schwalbenschwanz ist in Deutschland weit verbreitet (Rote Liste 2025: ungefährdet, aber mäßiger Rückgang). Seine Raupen fressen an Doldenblütlern,
    // die Puppe überwintert an einem Stängel. Wo Wilde Möhre oder Dill an sonnigen Stellen wachsen und Stängel über den Winter stehen bleiben, legt er seine Eier.
    S({ id: 'schwalbenschwanz', name: 'Schwalbenschwanz', group: 'Insekt', cap: 2, r: 0.6, mobile: true, ueberall: true,
      unknown: 'Ein großer gelber Falter mit schwarzen Adern segelt über die Wiese, an den Hinterflügeln zwei schmale Schwänzchen.',
      known: 'Ein Schwalbenschwanz, einer der größten Falter hier.', winter: 'An einem dürren Stängel hängt eine Puppe, mit einem Seidenfaden um die Mitte festgebunden.',
      info: 'Fliegt von April bis September, in warmen Jahren in zwei Generationen. Legt einzelne Eier an Doldenblütler, an Wilde Möhre, Dill, Fenchel und Gartenmöhren. Die grün-schwarz geringelten Raupen strecken bei Gefahr eine orange Nackengabel heraus, die streng riecht. Trotzdem werden die meisten Eier und Raupen gefressen, von Vögeln, Spinnen und Wespen. Die Puppe überwintert an einem Stängel, deshalb hilft es, Stängel bis ins späte Frühjahr stehen zu lassen. Die Falter trinken an Rotklee, Disteln und violetten Blüten und treffen sich gern auf Hügelkuppen.',
      suit: (t) => {
        const pl = t.pl || {}, G = t.garten && t.garten.beete;
        const wirt = Math.max(clamp((pl.moehre || 0) * 6), G ? (G.includes('dill') || G.includes('fenchel') ? 0.8 : 0) + (G.includes('moehre') ? 0.3 : 0) : 0);   // Wilde Möhre draußen, Dill und Möhren im Garten
        let mahd = 1;
        if (t.t === 'wiese' && !t.weide) { const z = zeitOf(t), c = cutsOf(t);   // Raupen im Sommer an den Pflanzen, Puppen im Winter an den Stängeln
          mahd = (z === 'maerz' ? 0.4 : 1) * (z === 'september' || zweitOf(t) === 'september' ? 0.5 : 1) * (c >= 3 ? 0.3 : 1); }
        else if (t.weide) mahd = 0.5;
        const nektar = clamp(((pl.rotklee || 0) + (pl.natternkopf || 0) + (pl.kohldistel || 0) + (pl.wiesensalbei || 0) + (pl.margerite || 0)) * 3);
        return clamp(wirt * mahd * (0.5 + 0.5 * (t.sun == null ? 1 : t.sun)) * (0.6 + 0.4 * nektar)); },
      gain: 'Wilde Möhre oder Dill an sonnigen Stellen, Blüten zum Trinken, und Stängel, die über den Winter stehen bleiben.',
      loss: 'Es fehlen Doldenblütler, oder im Herbst und im März wird alles kurz gemäht.' }),
    S({ id: 'blutbaer', name: 'Blutbär', group: 'Insekt', cap: 6, r: 0.7,
      unknown: 'Schwarz-gelb geringelte Raupen fressen ein gelb blühendes Kraut bis auf die Stängel kahl.',
      known: 'Raupen des Blutbärs am Jakobs-Kreuzkraut, schwarz und gelb geringelt.', winter: 'In der Streu unter dem dürren Kreuzkraut ruht eine Puppe.',
      info: 'Ein Nachtfalter, der auch am Tag fliegt, schwarz mit karminroten Flecken. Seine Raupen fressen Jakobs-Kreuzkraut und lagern dessen Gift in ihrem Körper ein. Ihre Warnfarben zeigen es, und die meisten Vögel lassen sie in Ruhe. Wo viele Raupen fressen, blüht und samt das Kreuzkraut weniger.',
      suit: (t) => clamp(((t.pl && t.pl.jakobskreuzkraut) || 0) * 6) * (t.t === 'wiese' && !t.weide && cutsOf(t) >= 2 ? 0.3 : 1),
      gain: 'Jakobs-Kreuzkraut, das blühen darf.', loss: 'Das Kreuzkraut fehlt, oder es wird früh und oft gemäht.' }),
    S({ id: 'ameisenblaeuling', name: 'Wiesenknopf-Ameisenbläuling', group: 'Insekt', cap: 3, r: 0.4, selten: true,
      unknown: 'Auf einem weinroten Blütenköpfchen sitzt ein kleiner dunkelbrauner Falter, die Flügel geschlossen.',
      known: 'Ein Dunkler Wiesenknopf-Ameisenbläuling auf seinem Wiesenknopf.',
      info: 'Legt im Juli Eier in die Köpfchen des Großen Wiesenknopfs. Die Raupe lässt sich im Spätsommer fallen und wird von Knotenameisen ins Nest getragen, weil sie riecht wie ihre Brut. Dort frisst sie Ameisenbrut und überwintert. Braucht Wiesenknopf, die passenden Ameisen und Mahdruhe von Mitte Juni bis September.',
      suit: (t) => {
        const wk = clamp(((t.pl && t.pl.wiesenknopf_gross) || 0) * 4), ameisen = t.t === 'wiese' ? 1 - 0.8 * fettOf(t) : t.t === 'brache' && t.age < 6 ? 0.8 : 0.2;
        if (t.t === 'wiese' && !t.weide) { const c = cutsOf(t), z = zeitOf(t); return wk * ameisen * (z !== 'juli' && (c === 1 || (c === 2 && ['mai', 'juni'].includes(z) && zweitOf(t) === 'september')) ? 1 : 0.05); }  // März und September zählen als ein Schnitt außerhalb der Ruhe
        return t.t === 'brache' ? wk * ameisen * 0.6 : 0;
      },
      kmod: (w) => clamp(0.3 + (w.pops.ameise || 0) / 40, 0.3, 1),
      gain: 'Großer Wiesenknopf, Knotenameisen im ungedüngten Boden und kein Schnitt im Hochsommer.', loss: 'Schnitt im Juli oder August, Dünger, oder der Wiesenknopf fehlt.' }),
    S({ id: 'scheckenfalter', name: 'Goldener Scheckenfalter', group: 'Insekt', cap: 3, r: 0.4, selten: true,
      unknown: 'Ein Falter, orange, braun und gelb gewürfelt wie ein Kirchenfenster, sitzt still auf einer Blüte.',
      known: 'Ein Goldener Scheckenfalter, einer der seltensten Falter der Wiesen.', winter: 'Am Grund eines Teufelsabbiss ein kleines Gespinst, darin überwintern die Raupen gemeinsam.',
      info: 'Legt im Juni Eierhaufen unter die Blätter des Teufelsabbiss. Die Raupen leben im Gespinst zusammen und überwintern dort am Boden. Braucht magere, feuchte Wiesen mit einem einzigen späten Schnitt, am besten nicht alles auf einmal.',
      suit: (t) => { const ta = clamp(((t.pl && t.pl.teufelsabbiss) || 0) * 6) * (1 - 0.8 * fettOf(t));
        if (t.t === 'wiese' && !t.weide) { const z = zeitOf(t); return ta * (z === 'september' || z === 'maerz' ? 1 : z === 'juli' && cutsOf(t) === 1 ? 0.2 : 0.05); }
        return t.t === 'brache' && t.age < 5 ? ta * 0.7 : 0; },
      gain: 'Teufelsabbiss auf magerer, feuchter Wiese und nur ein Schnitt im Herbst.', loss: 'Mahd im Sommer, Dünger, oder der Teufelsabbiss fehlt.' }),
    S({ id: 'bekassine', name: 'Bekassine', group: 'Vogel', cap: 1, r: 0.35, mobile: true, selten: true,
      unknown: 'Im Frühling über der nassen Wiese ein Meckern wie von einer Ziege, aber es kommt vom Himmel.',
      known: 'Die Bekassine stürzt im Balzflug herab, die äußeren Schwanzfedern vibrieren im Wind: das ist das Meckern. Darum heißt sie auch Himmelsziege.',
      info: 'Brütet am Boden in nassen Wiesen und stochert mit dem langen Schnabel im weichen Boden nach Würmern. Braucht Nässe, keinen Schnitt vor Juli, wenig Tritt und offenen Blick ohne Gehölze.',
      suit: (t, c) => { const nass = clamp((t.water - 0.65) * 4), offen = c && c.woodNb > 0.4 ? 0.3 : 1;
        if (t.t === 'wiese') return nass * offen * (t.weide ? 0.3 : ({ maerz: 1, september: 1, juli: 0.8, juni: 0.4, mai: 0.1 }[zeitOf(t)]) * (cutsOf(t) >= 3 ? 0.3 : 1)) * (1 - clamp(t.tritt || 0));
        return t.t === 'feucht' ? 0.7 * offen : t.t === 'brache' && t.age < 6 ? nass * offen * 0.6 : 0; },
      kmod: (w) => clamp(0.4 + (w.pops.regenwurm || 0) / 300, 0.4, 1),
      gain: 'Nasse, spät gemähte Wiesen und Feuchtflächen ohne Gehölze ringsum.', loss: 'Trockenlegung, frühe Mahd, viel Tritt oder Gehölze, von denen Räuber lauern.' }),
    S({ id: 'sumpfschrecke', name: 'Sumpfschrecke', group: 'Insekt', cap: 8, r: 0.6,
      unknown: 'Ein trockenes Ticken im nassen Gras, als würde jemand mit dem Fingernagel schnippen.',
      known: 'Eine Sumpfschrecke, grün und gelb mit roten Beinen. Sie schleudert die Hinterbeine nach hinten, das tickt.',
      info: 'Lebt nur in nassen Wiesen und an Gräben. Die Eier liegen im feuchten Boden am Grund der Halme. Sie verschwindet, wenn eine Wiese trockengelegt oder früh und oft gemäht wird.',
      suit: (t) => { const nass = clamp((t.water - 0.65) * 4);
        if (t.t === 'wiese') return nass * (t.weide ? 0.5 : ({ maerz: 1, september: 1, juli: 0.7, juni: 0.5, mai: 0.2 }[zeitOf(t)]) * (cutsOf(t) >= 3 ? 0.3 : 1));
        return t.t === 'feucht' ? 0.6 : t.t === 'brache' ? nass * 0.8 : 0; },
      gain: 'Nasse Wiesen, die spät oder selten gemäht werden.', loss: 'Trockenlegung oder frühe, häufige Mahd.' }),
    S({ id: 'feldgrille', name: 'Feldgrille', group: 'Insekt', cap: 25, r: 0.6,
      unknown: 'An warmen Abenden im Mai und Juni ein gleichmäßiges, helles Zirpen aus dem kurzen Gras.',
      known: 'Vor einer kleinen Erdröhre sitzt eine schwarze Grille und zirpt. Kommt man näher, verschwindet sie im Loch.',
      info: 'Gräbt Röhren in warme, magere Wiesen mit lückigem Gras. Die Larven überwintern im Boden. Frisst Kräuter und kleine Tiere. In dichtem, gedüngtem Gras bleibt der Boden zu kühl und zu feucht für sie.',
      suit: (t) => { const b = { wiese: 1, brache: 0.6, hof: 0.15, acker: 0.05 }[t.t] || 0; if (!b) return 0;
        return clamp(b * clamp(0.3 + 0.7 * (t.sun == null ? 0.6 : t.sun)) * (1 - 0.7 * fettOf(t)) * (1 - clamp((t.water - 0.6) * 2.5)) * (t.t === 'brache' && t.age > 6 ? 0.5 : 1)); },
      gain: 'Warme, magere Wiesen mit lückigem Gras: Die Grillen graben ihre Röhren.', loss: 'Das Gras ist zu dicht und zu feucht geworden, der Boden bleibt kühl.' }),
    S({ id: 'heupferd', name: 'Grünes Heupferd', group: 'Insekt', cap: 20, r: 0.6,
      unknown: 'Ein lautes, ratterndes Schwirren aus Hecke und hohem Gras, vom Spätnachmittag bis tief in die Nacht.',
      known: 'Ein großes grünes Heupferd mit langen Fühlern sitzt gut getarnt auf einem Halm.',
      info: 'Jagt Blattläuse, Raupen und Fliegen und frisst auch etwas Grünes. Die Eier liegen ein bis zwei Jahre im Boden. Braucht Gras und Säume, die über den Sommer stehen bleiben.',
      suit: (t) => t.t === 'wiese' ? (t.weide ? 0.3 : 0.5 * ({ maerz: 1, september: 1, juli: 0.8, juni: 0.5, mai: 0.3 }[zeitOf(t)]) * (cutsOf(t) >= 3 ? 0.4 : 1)) : ({ brache: 1, hecke: 0.8, feucht: 0.4, hof: 0.3, acker: 0.08, wald: 0.1 }[t.t] || 0),
      gain: 'Hohes Gras und Säume bleiben über den Sommer stehen.', loss: 'Es wird zu früh und zu oft gemäht, das hohe Gras fehlt.' }),
    S({ id: 'maikaefer', name: 'Maikäfer', group: 'Insekt', cap: 30, r: 0,
      unknown: 'In der Dämmerung im Mai ein tiefes Brummen, das um die Baumkronen am Waldrand kreist.',
      known: 'Ein Maikäfer mit braunen Flügeldecken und gefächerten Fühlern. Unter der Wiese leben seine Engerlinge.',
      info: 'Die Engerlinge leben drei bis vier Jahre im Boden und fressen Wurzeln. Dann schlüpfen die Käfer und fressen im Mai an Eichen und Buchen. Weil sich ein starker Jahrgang hält, kommt alle paar Jahre ein Flugjahr.',
      suit: (t, c) => clamp(({ wiese: 1, brache: 0.6, acker: 0.3, hof: 0.25, hecke: 0.2, feucht: 0.05 }[t.t] || 0) * (c.woodNb > 0.3 ? 1 : 0.45) * clamp(1.2 - t.water) * clamp(0.6 + 0.6 * (t.sun == null ? 0.6 : t.sun))),
      gain: 'Wiesen mit Bäumen in der Nähe: Die Käfer fressen am Waldrand, die Engerlinge wachsen in der Wiese.', loss: 'Es fehlen Wiesen mit Bäumen in der Nähe, oder Pflug und Fressfeinde halten die Engerlinge knapp.' }),
    S({ id: 'biber', name: 'Biber', group: 'Säugetier', cap: 0.4, r: 0.4, mobile: true, selten: true,
      unknown: 'Am Abend ein lauter Platscher im Bach, dann Stille. Am Ufer stehen Stämme, zugespitzt wie Bleistifte.',
      known: 'Ein Biber hat mit seiner Kelle aufs Wasser geschlagen: eine Warnung an die Familie.',
      info: 'Fällt Weiden, Pappeln und Erlen, frisst Rinde und Zweige und staut mit Ästen und Schlamm den Bach, damit der Eingang seiner Burg unter Wasser bleibt. Hinter dem Damm entstehen Teiche und nasse Wiesen, Schlamm und Nährstoffe setzen sich ab, Frösche, Libellen und Eisvögel kommen.',
      suit: (t) => t.t === 'bach' ? clamp((t.weich || 0) * 1.5) : t.t === 'feucht' && t.pond ? 0.3 : 0,
      gain: 'Weiden, Pappeln und Erlen am Bach, und ruhiges Wasser.', loss: 'Das Weichholz am Ufer ist aufgebraucht, oder der Bach ist verbaut.' }),
    S({ id: 'kreuzspinne', name: 'Kreuzspinne', group: 'Spinnentier', cap: 12, r: 0.7,
      unknown: 'Zwischen zwei Trieben ein großes Radnetz, Tau hängt darin.',
      known: 'Eine Kreuzspinne sitzt in der Mitte ihres Netzes.',
      info: 'Fängt Fliegen, Mücken und Blattläuse im Netz. Braucht stehende Stängel und Zweige über den Sommer und Herbst.',
      suit: (t) => t.t === 'hecke' && t.wood > 0.2 ? 0.6 : t.t === 'brache' && t.age > 0 ? 0.5 : t.t === 'wiese' ? 0.15 * (1 - fettOf(t)) : t.t === 'wald' ? 0.3 : 0,
      kmod: (w) => clamp(0.4 + ((w.pops.muecke || 0) + (w.pops.blattlaus || 0)) / 900, 0.4, 1.4),
      gain: 'Stehende Stängel und Zweige über den Sommer, und genug Beute im Netz.',
      loss: 'Es fehlen stehende Strukturen über den Sommer.' }),
    S({ id: 'pilze', name: 'Totholzpilze', group: 'Pilz', cap: 10, r: 0.6, plant: true,
      unknown: 'An morschem Holz wachsen Fruchtkörper, der Boden darunter riecht nach Pilz.',
      known: 'Totholzpilze: Hallimasch und Schwefelporling an morschem Holz.',
      info: 'Zersetzen Laub und Totholz und machen die Nährstoffe darin wieder frei. Ohne sie würde Holz kaum zu Humus.',
      suit: (t) => t.t === 'wald' || t.t === 'hecke' || t.t === 'brache' ? clamp((t.fungi || 0) * (0.4 + t.dead)) : 0,
      gain: 'Totholz, Laub und ungestörter Boden: Die Pilzfäden breiten sich aus, und im Herbst zeigen sich ihre Fruchtkörper.',
      loss: 'Weniger Totholz, oder der Boden wird gestört und gedüngt.' }),
    S({ id: 'mykorrhiza', name: 'Mykorrhizapilze', group: 'Pilz', cap: 8, r: 0.5, plant: true,
      unknown: 'Unter den Sträuchern stehen Pilze mit Hut und Lamellen, im Kreis, als wüssten sie, wo die Wurzeln liegen.',
      known: 'Mykorrhizapilze wie Täublinge und Milchlinge, verbunden mit den Wurzeln der Gehölze.',
      info: 'Leben mit Gehölzen zusammen: Sie holen Wasser und Phosphor aus dem Boden und bekommen dafür Zucker. Brauchen alte, ungestörte Gehölze und wenig Dünger.',
      suit: (t) => (t.t === 'wald' || (t.t === 'hecke' && t.age >= 5)) ? clamp((t.fungi || 0) * (1.1 - t.n * 0.6)) : 0,
      gain: 'Gehölze, die alt genug sind, und ein Boden ohne viel Dünger: Die Pilze haben sich mit den Wurzeln verbunden.',
      loss: 'Zu viel Stickstoff oder gestörter Boden schwächt die Verbindung von Pilz und Wurzel.' }),
    // ---- Moose und Flechten (v0.81) ----
    // Beide sind wechselfeucht: Sie trocknen aus, ohne zu sterben, und wachsen, wenn die Luft feucht ist. Sie verbreiten sich mit Sporen und Bruchstücken über weite Strecken.
    S({ id: 'bodenmoos', name: 'Moose am Waldboden', group: 'Pflanze', cap: 8, r: 0.3, plant: true, sporen: true,
      unknown: 'Weiche grüne Polster am Boden, dicht wie ein Teppich zwischen den Stämmen.',
      known: 'Moose am Waldboden: Etagenmoos, Gabelzahnmoos, Frauenhaarmoos und viele andere.',
      info: 'Moose haben keine Wurzeln und nehmen Wasser über ihre ganze Oberfläche auf. Ein Polster hält ein Vielfaches seines Gewichts und gibt es langsam wieder ab. In Nadelwäldern bedecken sie oft den ganzen Boden. In Laubwäldern deckt das Laub sie jeden Herbst zu, dort wachsen sie lieber auf Stämmen, Steinen und Kanten. In den Polstern leben Milben, Springschwänze und Fadenwürmer.',
      suit: (t, c) => { const lf = luftFeuchte(t, c);
        if (t.t === 'wald') return clamp((0.2 + 0.8 * nadelAnteil(t)) * (0.35 + 0.65 * lf) * (1 - 0.3 * (t.luecke || 0)) * (1 - 2 * clamp(t.weg || 0)));   // Laubstreu deckt sie zu, Schritte treten sie nieder
        if (t.t === 'feucht') return clamp(0.3 + 0.4 * lf);
        if (t.t === 'brache' && (t.wood || 0) > 0.4) return 0.25 * lf;
        return 0; },
      kmod: trockenJahr,
      gain: 'Schatten, feuchte Luft und Nadelstreu, die die Moose nicht zudeckt.',
      loss: 'Zu hell, zu trocken, zu viel Laub oder zu viele Schritte.' }),
    S({ id: 'baummoos', name: 'Moose an Stämmen und Steinen', group: 'Pflanze', cap: 8, r: 0.25, plant: true, sporen: true,
      unknown: 'Stämme und Äste mit grünem Pelz, liegendes Holz und Steine wie unter einer weichen Decke.',
      known: 'Moose an Stämmen, Ästen, liegendem Holz und Steinen: Zypressen-Schlafmoos, Kriechmoose, Lebermoose.',
      info: 'Wo die Luft feucht bleibt, im Schatten und an Bächen, überziehen Moose Stämme, Äste, liegendes Holz und Steine, manchmal ganz. An Laubbäumen wachsen mehr von ihnen als an Nadelbäumen, deren Rinde saurer ist. Auf bemoostem, morschem Holz keimen junge Bäume leichter als auf dem Boden. Vögel holen sich Moos für ihre Nester: Der Zaunkönig baut sein Kugelnest fast nur daraus, der Buchfink tarnt seins mit Moos und Flechten.',
      suit: (t, c) => { const f = clamp((luftFeuchte(t, c) - 0.3) / 0.6);
        if (t.t === 'wald') return clamp((0.25 + 0.75 * f) * (0.7 + 0.3 * (1 - nadelAnteil(t))) * (0.7 + 0.3 * alteB(t)) + 0.25 * clamp(t.dead || 0) * f);
        if (t.t === 'bach') return clamp((0.3 + 0.7 * clamp((t.wood || 0) / 0.2)) * f);   // Steine im Bach und Wurzeln am Ufer, im Schatten der Erlen
        if (t.t === 'hecke' || (t.t === 'brache' && (t.wood || 0) > 0.4)) return 0.4 * f;
        if (t.t === 'hof') return 0.15 * f;   // Mauern und Dächer
        return 0; },
      kmod: trockenJahr,
      gain: 'Feuchte Luft im Schatten der Bäume, am Bach, an liegendem Holz.',
      loss: 'Zu trocken: zu wenig Schatten oder kein Wasser in der Nähe.' }),
    S({ id: 'bartflechte', name: 'Bartflechten', group: 'Pilz', cap: 5, r: 0.12, plant: true, sporen: true,
      unknown: 'An den Ästen hängen graugrüne Bärte, fein verzweigt, die sich im Wind bewegen.',
      known: 'Bartflechten wie die Hängende Bartflechte. Sie hängen an Ästen in reiner, feuchter Luft.',
      info: 'Eine Flechte ist ein Pilz, der mit einer Alge oder einem Cyanobakterium zusammenlebt. Sie wachsen nur wenige Millimeter im Jahr. Bartflechten sind an nährstoffarme Bedingungen angepasst: Wo Ammoniak von gedüngten Feldern und aus Ställen herüberweht, verschwinden sie. Sie brauchen Licht und feuchte Luft, an Waldrändern, in Kronen und an alten Bäumen. Vögel polstern ihre Nester mit ihnen.',
      suit: (t, c, w) => { const rein = clamp(1 - (stickLast(t, w) - 0.016) / 0.02), lf = luftFeuchte(t, c);
        const baum = t.t === 'wald' ? (c.open >= 1 ? 1 : 0.55) * (0.4 + 0.6 * alteB(t)) : t.t === 'hecke' ? 0.5 * clamp((t.age || 0) / 20) : t.t === 'brache' && (t.wood || 0) > 0.4 ? 0.4 : 0;
        return clamp(baum * rein * (0.4 + 0.6 * lf)); },
      gain: 'Reine Luft, Licht und feuchte Luft an alten Bäumen und Waldrändern.',
      loss: 'Zu viel Stickstoff in der Luft, oder keine alten Bäume im Licht.' }),
    S({ id: 'gelbflechte', name: 'Gelbflechten', group: 'Pilz', cap: 5, r: 0.15, plant: true, sporen: true,
      unknown: 'Leuchtend gelbe, gelappte Flecken auf der Rinde, in der Mitte kleine orange Schüsselchen.',
      known: 'Gelbflechten wie die Gewöhnliche Gelbflechte. Wo viel Stickstoff ankommt, überziehen sie Äste und Stämme.',
      info: 'Gelbflechten lieben Stickstoff. Wo Ammoniak von gedüngten Feldern, Gülle und Ställen herüberweht, breiten sie sich aus, in manchen Gegenden heißen sie deshalb Gülleflechten. Sie wachsen in der Sonne auf Rinde, Mauern und Dächern. Zusammen mit den Bartflechten zeigen sie, wie viel Stickstoff in der Luft ist: viele Gelbflechten und keine Bartflechten heißt viel Stickstoff.',
      suit: (t, c, w) => { const satt = clamp((stickLast(t, w) - 0.014) / 0.03);
        const rinde = t.t === 'hof' ? 0.8 : t.t === 'hecke' ? 0.7 : t.t === 'wald' ? (c.open >= 1 ? 0.6 : 0.15) : t.t === 'brache' && (t.wood || 0) > 0.2 ? 0.5 : (t.t === 'wiese' || t.t === 'acker') && (c.woodNb || 0) > 0.4 ? 0.2 : 0;   // in der Sonne: Bäume am Hof, in Hecken und am Waldrand, Mauern und Dächer
        return clamp(rinde * (0.1 + 0.9 * satt)); },
      gain: 'Sonnige Rinde und Stickstoff aus der Luft.',
      loss: 'Kein Baum, keine Mauer in der Sonne.' }),
    // ---- Wer mit Moosen und Flechten lebt (v0.82) ----
    S({ id: 'springschwanz', name: 'Springschwänze und Hornmilben', group: 'Bodentier', cap: 40, r: 0.8, ueberall: true,
      unknown: 'Im Moos und in der feuchten Streu springt etwas Winziges davon, kaum größer als ein Staubkorn.',
      known: 'Springschwänze und Hornmilben, zu Zehntausenden auf einem Quadratmeter Moos und Streu.',
      info: 'Springschwänze sind winzige flügellose Insekten mit einer Sprunggabel am Hinterleib, Hornmilben sind winzige Spinnentiere. Beide fressen abgestorbene Pflanzenreste, Pilzfäden und Algen und helfen, daraus Humus zu machen. In Moospolstern finden sie Feuchte und Schutz, in moosreichen Wäldern leben viel mehr Bodentiere. Laufkäfer jagen sie, manche haben sich ganz auf Springschwänze spezialisiert, und der Zaunkönig liest sie auf.',
      suit: (t, c, w) => { const f = luftFeuchte(t, c), streu = t.t === 'wald' ? 1 : t.t === 'hecke' ? 0.8 : t.t === 'brache' ? 0.6 : t.t === 'feucht' ? 0.7 : t.t === 'wiese' ? 0.35 : t.t === 'acker' ? 0.1 : 0;
        const moos = Math.max(SP.bodenmoos.suit(t, c, w), 0.6 * SP.baummoos.suit(t, c, w)) * ((w.pops.bodenmoos || 0) + (w.pops.baummoos || 0) >= 1 ? 1 : 0);
        return clamp(streu * (0.35 + 0.35 * f + 0.6 * moos)); },
      gain: 'Feuchte Streu und Moospolster.', loss: 'Zu trocken, zu wenig Streu und Moos.' }),
    S({ id: 'flechtenbaer', name: 'Flechtenbären', group: 'Insekt', cap: 6, r: 0.6, ueberall: true,
      unknown: 'In der Dämmerung flattert ein schmaler, gelblich grauer Falter. An der Rinde fressen kleine behaarte Raupen an den Flechten.',
      known: 'Flechtenbären, kleine Nachtfalter. Ihre behaarten Raupen fressen Flechten und Algen auf der Rinde.', winter: 'Unter der Rinde überwintern kleine Raupen.',
      info: 'Eine ganze Gruppe der Bärenspinner hat sich auf Flechten spezialisiert: Ihre Raupen fressen Flechten und die Algen auf Rinde und Steinen. Wie viele Flechtenbären fliegen, hängt davon ab, wie gut es den Flechten einer Gegend geht. Fledermäuse jagen die Falter in der Nacht, der Kuckuck frisst auch behaarte Raupen, die andere Vögel meiden.',
      suit: (t, c, w) => { const P = w.pops; return clamp(((P.bartflechte || 0) >= 1 ? SP.bartflechte.suit(t, c, w) : 0) + 0.7 * ((P.gelbflechte || 0) >= 1 ? SP.gelbflechte.suit(t, c, w) : 0) + 0.3 * ((P.baummoos || 0) >= 1 ? SP.baummoos.suit(t, c, w) : 0)); },   // Flechten und Algen auf der Rinde
      gain: 'Flechten auf Rinde und Ästen.', loss: 'Zu wenig Flechten.' }),
    S({ id: 'zaunkoenig', name: 'Zaunkönig', group: 'Vogel', cap: 1.5, r: 0.45, mobile: true, ueberall: true,
      unknown: 'Aus dem Unterholz ein erstaunlich lautes, schmetterndes Lied mit einem schnurrenden Triller in der Mitte.',
      known: 'Der Zaunkönig, ein winziger brauner Vogel mit steil aufgestelltem Schwanz, singt aus dem Wurzelwerk.',
      info: 'Einer der kleinsten Vögel Europas, aber einer der lautesten. Er sucht in Wurzeln, liegendem Holz, Reisig und Gebüsch nach Insekten und Spinnen, gern am Bach. Das Männchen baut mehrere kugelige Nester, meist ganz aus Moos, das Weibchen wählt eines aus. Auch der Kuckuck legt manchmal ein Ei zu ihm.',
      suit: (t, c, w) => { const P = w.pops, moos = Math.max((P.baummoos || 0) >= 1 ? SP.baummoos.suit(t, c, w) : 0, (P.bodenmoos || 0) >= 1 ? SP.bodenmoos.suit(t, c, w) : 0);
        const deckung = t.t === 'wald' ? 0.7 + 0.3 * clamp((t.dead || 0) * 2) : t.t === 'hecke' ? (t.benjes ? 1 : 0.8) : t.t === 'brache' && (t.wood || 0) > 0.3 ? 0.6 : t.t === 'bach' && (t.wood || 0) > 0.1 ? 0.7 : t.t === 'hof' ? 0.2 : 0;
        return clamp(deckung * (c.wet ? 1.15 : 1) * (0.5 + 0.5 * moos)); },   // Nester fast ganz aus Moos
      gain: 'Unterholz, liegendes Holz und Reisig, Moos für die Nester, gern am Bach.', loss: 'Zu wenig Deckung am Boden oder kein Moos für die Nester.' }),
    S({ id: 'saftlinge', name: 'Saftlinge', group: 'Pilz', cap: 6, r: 0.5, plant: true,
      unknown: 'Im kurzen Gras leuchten kleine Pilze, rot, orange und gelb, als wären sie aus Wachs.',
      known: 'Saftlinge. Sie wachsen nur auf altem, ungedüngtem Grünland.',
      info: 'Wiesenpilze, die Jahrzehnte ohne Dünger brauchen. Ein Zeiger für lange gepflegtes, mageres Grünland. Mit dem ersten Dünger verschwinden sie.',
      suit: (t, c, w) => t.t === 'wiese' && !t.dung && t.extY != null && w.year - t.extY >= 6 ? clamp((0.55 - t.n) * 3) * clamp((0.6 - (t.P || 0.5)) * 3) : 0,
      gain: 'Viele Jahre ohne Dünger, jedes Jahr gemäht: Das Grünland ist alt und mager geworden.',
      loss: 'Dünger oder fehlende Mahd.' }),
    S({ id: 'schnecke', name: 'Gehäuseschnecken', group: 'Weichtier', cap: 30, r: 0.6,
      unknown: 'An feuchten Morgen glänzen Schleimspuren auf den Blättern, dazwischen leere, gestreifte Häuschen.',
      known: 'Bänderschnecken und Weinbergschnecken, die Häuser aus Kalk tragen.',
      info: 'Bauen ihr Haus aus Kalk und brauchen deshalb kalkreichen Boden. Ein Zeiger für Kalk. Nahrung für Igel, Laufkäfer und Drosseln.',
      suit: (t) => ['hecke', 'brache', 'wald', 'feucht'].includes(t.t) || (t.t === 'wiese' && !t.dung) ? clamp(((t.ph || 6.5) - 6) / 1.4) * clamp(t.water * 1.6) : 0,
      gain: 'Kalkreicher, feuchter Boden mit Deckung: genug Kalk für die Häuser.',
      loss: 'Zu wenig Kalk oder Deckung.' }),
    S({ id: 'regenwurm', name: 'Regenwürmer', group: 'Bodentier', cap: 40, r: 0.6,
      unknown: 'Kleine Kothäufchen auf dem Boden. Nach dem Regen glänzt etwas Rötliches im Gras.',
      known: 'Regenwürmer ziehen Laub in ihre Gänge und lockern den Boden.',
      info: 'Fressen Streu und Erde, mischen beides und machen so Nährstoffe verfügbar. Viel Humus heißt viele Würmer. Der Pflug zerstört ihre Gänge.',
      suit: (t) => wormIdx(t),
      gain: 'Mehr Streu und Humus im Boden, und kein Pflug, der die Gänge zerstört.',
      loss: 'Weniger Streu oder gestörter Boden.' }),
    S({ id: 'brennnessel', name: 'Brennnessel', group: 'Pflanze', cap: 1, r: 0.6, plant: true,
      unknown: 'Dichte, dunkelgrüne Stauden mit gezähnten Blättern. Es brennt beim Berühren.',
      known: 'Brennnesseln stehen dicht. Der Boden hier ist reich an Stickstoff.',
      info: 'Zeigerpflanze für viel Stickstoff. Futterpflanze für die Raupen von Tagpfauenauge und Admiral.',
      suit: (t) => Math.max((t.pl && t.pl.brennnessel) || 0, (t.n > 0.6 && ['hecke', 'wald'].includes(t.t)) ? (t.n - 0.6) * 2.5 : 0),
      gain: 'Viel Stickstoff im Boden: auf aufgegebenen Äckern, die sich an den Dünger erinnern, oder an Gehölzrändern, an denen Rehe ruhen und ihren Kot lassen. Solche Lägerfluren gibt es auch an den Ruheplätzen von Weidetieren.',
      loss: 'Der Stickstoff im Boden ist weniger geworden.' }),
    S({ id: 'margerite', name: 'Wiesen-Margerite', group: 'Pflanze', cap: 8, r: 0.6, plant: true,
      unknown: 'Weiße Blüten mit gelber Mitte, zahlreich zwischen den Gräsern.',
      known: 'Margeriten. Ein Zeichen für mageren, nicht überdüngten Boden.',
      info: 'Wächst auf mageren Wiesen, die gemäht werden. Wird bei viel Dünger von Gräsern verdrängt.',
      suit: (t) => clamp(((t.pl && t.pl.margerite) || 0) * 2.5),
      gain: 'Regelmäßige Mahd hat dem Boden Nährstoffe entzogen. Magerkeitszeiger keimen aus der Samenbank.',
      loss: 'Zu viel Nährstoff oder keine Mahd mehr.' })
  ];
  // Wann man eine Art wahrnehmen kann: 0 Frühling, 1 Sommer, 2 Herbst, 3 Winter
  const WHEN = { flechtenbaer: [1], hirschkaefer: [1], eremit: [1], abendsegler: [0, 1, 2], biber: [0, 1, 2, 3], aurorafalter: [0], schwalbenschwanz: [0, 1], braunkehlchen: [0, 1], mopsfledermaus: [0, 1, 2], laubfrosch: [0, 1, 2], wendehals: [0, 1], feldhamster: [0, 1, 2], blutbaer: [1], ameisenblaeuling: [1], scheckenfalter: [0, 1], bekassine: [0, 1], sumpfschrecke: [1, 2], feldlerche: [0, 1], wildbiene: [0, 1], hummel: [0, 1, 2], schwebfliege: [0, 1, 2], laufkaefer: [0, 1, 2], grasfrosch: [0],
    libelle: [1], muecke: [1], neuntoeter: [1], rotkehlchen: [0, 1, 2, 3], feldmaus: [0, 1, 2, 3], turmfalke: [0, 1, 2, 3], reh: [0, 1, 2, 3],
    zecke: [0, 1, 2], kreuzspinne: [1, 2], pilze: [2], mykorrhiza: [2], saftlinge: [2], schnecke: [0, 1, 2], regenwurm: [0, 2], brennnessel: [0, 1, 2], margerite: [1], blattlaus: [0, 1], marienkaefer: [0, 1, 2], ameise: [0, 1, 2],
    hausrotschwanz: [0, 1, 2], mauersegler: [1], kuckuck: [0, 1], storch: [0, 1], baumfalke: [1], moenchsgrasmuecke: [0, 1, 2], star: [0, 1, 2], lachmoewe: [0, 2, 3], graugans: [0, 2, 3], igel: [0, 1, 2], ringelnatter: [0, 1, 2], wolf: [3], maulwurf: [0, 1, 2, 3] };
  SPECIES.forEach(s => { s.when = WHEN[s.id] || [0, 1, 2, 3]; });
  const SP = Object.fromEntries(SPECIES.map(s => [s.id, s]));
  // Die Rolle einer Art, erzeugt aus den Verbindungen im Modell: wovon sie lebt, für wen sie Nahrung ist, was sie im Tal bewegt, was sie braucht und was sie begrenzt
  const FUTTERNAME = { kraut: 'Gras, Kräutern und Blättern', bluete: 'Nektar und Pollen', frucht: 'Früchten, Samen und Nüssen', streu: 'Streu und totem Laub', schlamm: 'dem, was im Schlamm lebt', bach: 'Larven und Kleintieren im Bach', teich: 'dem, was im Teich lebt', futter: 'Heu und Winterfutter vom Hof' };
  function rolleText(id) {
    const s = SP[id]; if (!s) return [];
    const T = TIER[id], out = [];
    if (T) {
      const isst = T.food.map(f => TIER[f] ? (SP[f] ? SP[f].name : null) : FUTTERNAME[f]).filter(Boolean);
      if (isst.length) out.push(['Lebt von', undListe(isst) + (T.pilz ? ', auch von Pilzen' : '') + '.']);
      const jaeger = Object.keys(TIER).filter(k => k !== id && TIER[k].food.includes(id) && SP[k]).map(k => SP[k].name);
      if (jaeger.length) out.push(['Ist Nahrung für', undListe(jaeger) + '.']);
      const tut = [];
      if (T.food.includes('bluete')) tut.push('Bestäubt Blüten.');
      if (T.food.includes('streu')) tut.push('Macht aus Streu wieder Boden.');
      if (T.casts) tut.push('Lockert und durchmischt die Erde.');
      if (T.food.includes('frucht') && T.move !== 'lokal') tut.push('Trägt Samen weiter.');
      if (T.food.some(f => TIER[f])) tut.push('Frisst andere Tiere und begrenzt so ihre Zahl mit.');
      if (T.move && T.move !== 'lokal') tut.push('Trägt Nährstoffe vom Fressplatz zum Ruheplatz.');
      tut.push('Was stirbt oder ausgeschieden wird, kehrt in den Boden zurück.');
      out.push(['Im Tal', tut.join(' ')]);
    }
    if (s.gain) out.push(['Gedeiht mit', s.gain]);
    if (s.loss) out.push(['Begrenzt durch', s.loss]);
    return out;
  }

  function suitMap(world) {
    const ctx = world.tiles.map((_, i) => ctxOf(world, i));
    const m = {};
    for (const s of SPECIES) m[s.id] = world.tiles.map((t, i) => s.suit(t, ctx[i], world));
    // Spritzmittel treffen Insekten und Amphibien auf dem Acker und an seinen Rändern
    for (const s of SPECIES) if (s.group === 'Insekt' || s.group === 'Amphibie' || s.group === 'Reptil' || s.group === 'Spinnentier') m[s.id] = m[s.id].map((v, i) => v * (1 - 0.6 * (world.tiles[i].spray || 0)));
    // Was geerntet wurde, fehlt anderen als Winternahrung
    for (const s of SPECIES) if (s.shy) m[s.id] = m[s.id].map((v, i) => v * (1 - 0.35 * (world.tiles[i].duWeg || 0)));   // wo du oft gehst, bleiben scheue Tiere fern
    for (const id of ['rotkehlchen', 'neuntoeter', 'feldmaus']) m[id] = m[id].map((v, i) => { const t = world.tiles[i]; return t.harv === world.year ? v * (1 - 0.5 * clamp(t.harvShare || 0)) : v; });
    return { m, ctx };
  }

  function capacities(world, sm) {
    sm = sm || suitMap(world);
    const K = {};
    for (const s of SPECIES) {
      let k = sm.m[s.id].reduce((a, b) => a + b, 0) * s.cap;
      if (s.kmod) k *= s.kmod(world);
      K[s.id] = k;
    }
    if (!world.tiles.some(t => t.t === 'feucht')) K.grasfrosch *= 0.1; // Laichgewässer fehlt
    if (world.pops.wolf >= 1) K.reh *= 0.75;
    if (world.bachPegel != null && world.bachPegel < 0.8 && K.bachforelle != null) K.bachforelle *= clamp(0.3 + world.bachPegel, 0.5, 1);   // wenig Wasser im Bach: weniger Platz für Forellen
    if (world.pops.luchs >= 1) { K.reh *= 0.85; if (K.fuchs != null) K.fuchs *= 0.8; }   // Rehe werden vorsichtiger, Füchse meiden das Revier des Luchses                                 // Wölfe halten Rehe in Bewegung und dünnen sie aus
    // Nach einer Mast: erst mehr Samenfresser, ein Jahr später mehr Mäusefresser
    const nachMast = world.mastJahr === world.year - 1 || world.eichMast === world.year - 1;
    if (nachMast) for (const [id, f] of [['wildschwein', 1.4], ['eichhoernchen', 1.3], ['eichelhaeher', 1.3], ['feldmaus', 1.5]]) if (K[id] != null) K[id] *= f;
    if (world.mastJahr === world.year - 2) for (const id of ['fuchs', 'maeusebussard', 'waldkauz']) if (K[id] != null) K[id] *= 1.2;
    K.turmfalke = Math.min(2.2, (world.pops.feldmaus || 0) / 180) * (K.turmfalke > 3 ? 1 : 0.5);
    return K;
  }

  // ---------- Eingriffe ----------
  const SEASONS = ['Frühling', 'Sommer', 'Herbst', 'Winter'];
  // Werkzeugbaum: fünf Arme, je drei Schritte. Bei jedem Aufstieg wählt man einen Schritt.
  const ARMS = [
    { id: 'beobachten', name: 'Beobachten', steps: [
      ['Lupe', 'In der Nahansicht siehst du, wie viel von jeder Pflanze wächst.'],
      ['Bodensonde', 'Stickstoff und Wasser jeder Stelle sofort messen. Auf der Karte lässt sich der Boden einblenden. Der Rückblick zeigt, wie Stickstoff ins Tal kommt und es verlässt.'],
      ['Mikroskop', 'Du siehst das Bodenleben und welche Samen im Boden schlafen. Der Rückblick zeigt, wohin der Zucker geht und was Tiere tragen.'],
      ['pH-Sonde', 'Du misst, wie sauer oder basisch der Boden ist. Auf der Karte lässt sich der pH einblenden.'],
      ['Bodenanalyse', 'Phosphor, Kalium, Körnung und Humus. Der Rückblick zeigt auch, woher Phosphor und Kalium kommen und wohin sie gehen.']] },
    { id: 'lauschen', name: 'Lauschen', steps: [
      ['Klarer hören', 'Du nimmst beim Lauschen mehr wahr.'],
      ['Stimmen hervorheben', 'Bei bekannten Arten hörst du, ob es mehr oder weniger geworden sind.'],
      ['Ungehörtes ahnen', 'Auf der Karte erscheinen leise Ringe, wo noch Unbekanntes zu hören sein könnte.']] },
    { id: 'deuten', name: 'Deuten', steps: [
      ['Zeigerpflanzen: Stickstoff und Feuchte', 'Aus den Pflanzen, die du kennst, liest du, wie nährstoffreich und wie feucht ein Boden ist.'],
      ['Zeigerpflanzen: Kalk und Säure', 'Die Pflanzen verraten dir auch, ob der Boden sauer oder kalkreich ist.'],
      ['Zeigertiere', 'Schnecken, Würmer und Pilze erzählen vom Boden: Kalk, Humus und wie lange er ohne Dünger war.']] },
    { id: 'erde', name: 'Erdarbeiten', steps: [
      ['Kleine Schaufel', 'Säen auch im Sommer, und Gesätes keimt besser.'],
      ['Spaten', 'Gräben schließen, damit Wasser stehen bleibt.'],
      ['Teich graben', 'Einen Teich anlegen, auch fern vom Bach.']] },
    { id: 'schneiden', name: 'Schneiden', steps: [
      ['Sense und Schere', 'Brachen mähen und in der Nahansicht Triebe zurückschneiden.'],
      ['Astschere', 'Hecken auslichten.'],
      ['Säge', 'Gehölz entnehmen.']] },
    { id: 'jagen', name: 'Jagen und Angeln', steps: [
      ['Angel', 'Im Bach angeln. Du lernst, wo die Fische stehen und wann sie beißen.'],
      ['Fährten lesen', 'Du erkennst Spuren, Losung und Wechsel und siehst an jeder Stelle, wer dort unterwegs ist.'],
      ['Pirsch', 'Rehe und Wildschweine jagen: langsam, gegen den Wind, mit Geduld.']] },
    { id: 'pilze', name: 'Pilze', steps: [
      ['Pilzkorb und Lupe', 'Pilze mit klaren Merkmalen bestimmen: Steinpilz, Birkenpilz, Fliegenpilz, Zunderschwamm, Austernseitling, Judasohr, Zitterzahn und die Porlinge am Holz.'],
      ['Sporenabdruck', 'Den Hut über Nacht auf Papier legen: Die Farbe der Sporen trennt Ähnliche. Pfifferling, Parasol, Tintling, Hallimasch, Samtfußrübling, Satans-Röhrling.'],
      ['Doppelgänger', 'Die gefährlichsten Verwechslungen kennen: Champignon und Knollenblätterpilz.']] },
    { id: 'bauen', name: 'Bauen', steps: [
      ['Benjeshecke', 'Schnittholz zu einem Wall schichten. Vögel bringen Samen, eine Hecke wächst von selbst.'],
      ['Nistkasten', 'Brutplätze an Hecken und im Wäldchen.'],
      ['Zaun', 'Eine Hecke vor Verbiss schützen.']] }
  ];
  const sk = (w, arm) => (w.skills && w.skills[arm]) || 0;
  const ACTIONS = [
    { id: 'extensiv', label: 'Nicht mehr düngen', tool: 'Hände', cost: 1, lassen: true, on: ['wiese'], cond: t => t.dung, why: 'Wird schon nicht mehr gedüngt.',
      desc: 'Weiter mähen, aber keine Gülle und keinen Mineraldünger mehr. Der Boden magert langsam ab, und die Tiere der mageren Wiesen kommen erst, wenn er es ist. Lassen ist leichter als Tun: Nach dem ersten Mal in einer Jahreszeit sind fünf weitere Flächen frei.' },
    { id: 'duengen', label: 'Wieder düngen', tool: 'Hände', cost: 1, on: ['wiese'], cond: t => !t.dung && !t.weide, why: 'Wird schon gedüngt, oder es ist eine Weide.',
      desc: 'Gülle und Mineraldünger von außen. Ihr Stickstoff ist sofort für die Pflanzen verfügbar, ohne den Umweg über das Bodenleben, und ein Teil geht als Ammoniak in die Luft. Das Gras wächst schneller und dichter, es kann früher und öfter gemäht werden. Die Blumen werden weniger, und wo kein Kalk puffert, wird der Boden langsam saurer.' },
    { id: 'verpachten', label: 'An die Maschinen verpachten', tool: 'Hände', cost: 1, on: ['brache', 'wiese'], cond: t => (t.wood || 0) < 0.3 && !t.weide && !t.pond, why: 'Hier stehen schon zu viele Gehölze, oder es ist eine Weide oder ein Teich.',
      desc: 'Ein Lohnunternehmer bestellt die Fläche wieder als Acker, mit Dünger und Spritzmitteln von außen. Für dich keine Arbeit mehr, die Ernte geht in den gemeinsamen Vorrat.' },
    { id: 'mow_stop', label: 'Nicht mehr mähen', tool: 'Hände', cost: 1, lassen: true, on: ['wiese'],
      desc: 'Die Wiese darf stehen bleiben und wird zur Brache. Lassen ist leichter als Tun: Nach dem ersten Mal in einer Jahreszeit sind fünf weitere Flächen frei.' },
    { id: 'acker_aufgeben', label: 'Acker aufgeben', tool: 'Hände', cost: 1, lassen: true, on: ['acker'],
      desc: 'Nicht mehr pflügen und düngen. Was kommt, kommt von selbst. Lassen ist leichter als Tun: Nach dem ersten Mal in einer Jahreszeit sind fünf weitere Flächen frei.' },
    { id: 'hecke', label: 'Hecke anlegen', tool: 'Hände', cost: 2, on: ['acker', 'wiese', 'brache'], seasons: [0, 2, 3], cond: t => t.wood < 0.4, zoom: true,
      desc: 'In der Nahansicht wählst du, welche Sträucher du setzt.' },
    { id: 'saemlinge', label: 'Sämlinge ausreißen', tool: 'Hände', cost: 1, on: ['brache'], seasons: [0, 1, 2], cond: t => t.wood > 0.05 && t.wood < 0.5, why: 'Hier ist nichts Junges, oder es ist schon zu groß für die Hände.',
      desc: 'Junge Gehölze mit der Wurzel ziehen, damit die Brache offen bleibt.' },
    { id: 'asche', label: 'Holzasche streuen', tool: 'Hände', cost: 1, on: ['wiese', 'brache', 'hecke', 'feucht'], cond: (t, w) => w.holz >= 1, why: 'Du brauchst ein Bündel Holz zum Verbrennen.',
      desc: 'Ein Bündel Holz verbrennen und die Asche streuen. Hebt den pH und bringt Kalium. Der Kohlenstoff des Holzes geht als CO₂ in die Luft.' },
    { id: 'kompost', label: 'Kompost ausbringen', tool: 'Hände', cost: 1, on: ['hof', 'acker', 'wiese', 'brache', 'hecke', 'feucht', 'wald'], cond: (t, w) => (w.kompost || 0) >= 1, why: 'Kein Kompost da. Er entsteht aus Mahd und Ausgerissenem.',
      desc: 'Verrottetes Schnittgut zurück in den Boden. Das meiste ist gebunden: Pilze, Würmer und Bakterien machen es nach und nach frei, und Humus bleibt. Sauren Boden hebt Kompost ein wenig an. Kommt viel davon, wird auch eine Wiese mit Kompost fett.' },
    { id: 'biberrohr', label: 'Rohr durch den Damm', tool: 'Bauen', cost: 1, on: ['bach'], only: t => !!t.damm, cond: t => !t.rohr, why: 'Das Rohr liegt schon.',
      desc: 'Ein Rohr durch den Damm, wie es Biberberater bauen: Der Wasserstand bleibt niedriger, Äcker und Wiesen ringsum bleiben trocken genug, und der Biber bleibt.' },
    { id: 'garten_anlegen', label: 'Pflanzung anlegen', tool: 'Spaten', cost: 2, on: ['hof', 'acker', 'brache', 'wiese', 'hecke', 'wald'], cond: t => !t.garten, why: 'Hier wächst schon eine Pflanzung.',
      desc: 'Ein Stück Boden für Kulturpflanzen, überall im Tal: am Hof, auf einem Acker, in einer Wiese, an der Hecke oder unter Bäumen als Waldgarten.' },
    { id: 'pflanzen', label: 'Säen und pflanzen', tool: 'Hände', cost: 1, on: ['hof', 'brache', 'hecke', 'wald'], seasons: [0], only: t => !!t.garten, cond: (t, w) => t.garten.beete.some(k => !GARTEN[k].dauer) && t.garten.gepflanzt !== w.year, why: 'Hier ist nichts zu säen, oder es ist schon gesät.',
      desc: 'Im Frühling säen und setzen. In Mulch vom Herbst ohne Umgraben, sonst wird der Boden umgegraben. Einjährige Beete brauchen das jedes Frühjahr. Geerntet wird am Jahresende von selbst, das Gemüse kommt in den Vorrat. Nur Korn schneidest du selbst mit der Sichel.' },
    { id: 'herbstsaat', label: 'Wintergetreide säen', tool: 'Hände', cost: 1, on: ['hof', 'brache', 'hecke', 'wald'], seasons: [2], only: t => !!t.garten && t.garten.beete.some(k => GARTEN[k].winter), cond: (t, w) => t.garten.herbst !== w.year, why: 'Schon gesät.',
      desc: 'Roggen und Dinkel im Herbst säen. Sie keimen vor dem Winter und brauchen seine Kälte, um im Sommer Ähren zu bilden. Mit ihnen keimen Kornblume und Rittersporn.' },
    { id: 'landsorte', label: 'Alten Roggen vom Hof hinterm Hügel holen', tool: 'Hände', cost: 1, on: ['hof'], seasons: [2], only: (t, w) => w.tiles.some(u => u.garten && u.garten.beete.some(k => GARTEN[k].getreide)), cond: (t, w) => !w.landsorte, why: 'Den alten Roggen hast du schon.',
      desc: 'Ein Hof hinterm Hügel baut seit Generationen seinen eigenen Roggen nach und reinigt das Saatgut nur grob. Zwischen den Körnern stecken Samen von Kornrade und Kornblume. Behältst du danach dein eigenes Saatgut, säst du sie jedes Jahr mit.' },
    { id: 'korn_ernten', label: 'Korn ernten', tool: 'Sichel', cost: 1, on: ['hof', 'brache', 'hecke', 'wald'], seasons: [1, 2], only: t => !!t.garten && t.garten.beete.some(k => GARTEN[k].korn), cond: (t, w) => kornReif(w, t).length > 0, why: 'Hier ist gerade nichts reif, oder es ist schon geerntet.',
      desc: 'Schneiden, dreschen, im Wind worfeln. Was du stehen lässt, holen sich Spatzen, Tauben und Mäuse, und ein Teil fällt aus und keimt im nächsten Jahr.' },
    { id: 'mulch_herbst', label: 'Für den Winter mulchen', tool: 'Hände', cost: 1, on: ['hof', 'brache', 'hecke', 'wald'], seasons: [2], only: t => !!t.garten, cond: (t, w) => t.garten.mulchJahr !== w.year, why: 'Schon gemulcht.',
      desc: 'Abschneiden, was hier wächst, und mit Laub liegen lassen. Unter der Decke arbeitet das Bodenleben den Winter über, im Frühling setzt du die Pflanzen hinein, ohne umzugraben.' },
    { id: 'kompostklo', label: 'Komposttoilette bauen', tool: 'Bauen', req: ['bauen', 1], cost: 2, holz: 2, on: ['hof'], cond: (t, w) => !w.klo, why: 'Steht schon.',
      desc: 'Zwei Kammern: Eine wird benutzt, die andere ruht. Der Urin wird getrennt gesammelt. Was du isst, bleibt dann im Tal.' },
    { id: 'klo_wechseln', label: 'Kammern wechseln', tool: 'Hände', cost: 1, on: ['hof'], only: (t, w) => !!w.klo, cond: () => true,
      desc: 'Die ruhende Kammer leeren und auf den Kompost geben, die volle schließen und ruhen lassen. Erst nach zwei Jahren Ruhe sind Krankheitserreger und Wurmeier abgestorben.' },
    { id: 'urin', label: 'Urin ausbringen', tool: 'Hände', cost: 1, on: ['hof', 'acker', 'wiese', 'brache', 'hecke', 'feucht', 'wald'], seasons: [0, 1], only: (t, w) => !!w.klo, cond: (t, w) => lager(w).urin.N > 1e-4, why: 'Die Kanister sind leer.',
      desc: 'Verdünnt, etwa eins zu zehn mit Wasser, im Frühling und Frühsommer. Gelagerter Urin ist hygienisch unbedenklich und fast reiner Stickstoff und Kalium, dazu etwas Phosphor.' },
    { id: 'saatheu', label: 'Saatheu schneiden', tool: 'Sense', req: ['schneiden', 1], cost: 1, on: ['wiese'], seasons: [1], cond: t => !t.weide, why: 'Auf der Weide wird nicht gemäht.',
      desc: 'Mähen, wenn die Samen reif sind, und das frische Heu gleich auf eine andere Fläche bringen. So wandern die Arten dieser Wiese mit.' },
    { id: 'saatheu_aus', label: 'Saatheu ausbringen', tool: 'Hände', cost: 1, on: ['acker', 'brache', 'wiese'], seasons: [1], only: (t, w) => !!w.saatheu && w.saatheu.key === w.year * 4 + w.season, cond: (t, w) => w.tiles[w.saatheu.from] !== t && !t.weide,
      why: 'Zuerst auf einer artenreichen Wiese Saatheu schneiden. Es muss frisch sein.',
      desc: 'Das frische Heu ausbreiten. Auf offenem Boden keimen die Samen am besten: Ein Acker wird so zur Wiese. Die Arten wachsen nur an, wenn Boden und Wasser ähnlich sind wie auf der Spenderwiese.' },
    { id: 'mow', label: 'Mähen', tool: 'Sense', req: ['schneiden', 1], cost: 1, on: ['brache'], seasons: [1], cond: t => t.wood < 0.4, why: 'Zu verbuscht, erst auslichten.',
      desc: 'Die Brache wird wieder Wiese. Mit dem Schnittgut gehen Nährstoffe. Gemäht wird im Sommer.' },
    { id: 'rueckschnitt', label: 'Hecke auslichten', tool: 'Astschere', req: ['schneiden', 2], cost: 1, on: ['hecke', 'brache'], seasons: [2, 3], cond: t => t.wood >= 0.3, why: 'Hier ist noch nichts zum Schneiden.',
      desc: 'Gehölz auslichten, außerhalb der Brutzeit.', wood: 1 },
    { id: 'vernaessen', label: 'Graben schließen', tool: 'Spaten', req: ['erde', 2], cost: 2, on: ['acker', 'wiese', 'brache'], near: true, why: 'Nur direkt am Bach oder an Feuchtflächen.',
      desc: 'Das Wasser bleibt stehen. Aus der Fläche wird eine Feuchtwiese.' },
    { id: 'entschlammen', label: 'Schlamm ausheben', tool: 'Spaten', req: ['erde', 2], cost: 2, on: ['feucht'], seasons: [2, 3], only: t => !!t.pond, cond: t => !t.biberTeich && !!t.st && !!t.st.schlamm && t.st.schlamm.N > 0.05, why: 'Im Biberteich nicht, und nur, wo sich Schlamm gesammelt hat.',
      desc: 'Im Herbst oder Winter den Schlamm aus dem Teich heben. Er ist voller Nährstoffe und kommt auf den Kompost. Der Teich wird wieder tiefer. Das Wasser trübt sich eine Weile, und was im Schlamm überwintert, wird mit herausgehoben.' },
    { id: 'teich', label: 'Teich graben', tool: 'Spaten', req: ['erde', 3], cost: 3, on: ['acker', 'wiese', 'brache'], cond: t => t.wood < 0.3, why: 'Hier stehen zu viele Wurzeln.',
      desc: 'Ein kleiner Teich, gespeist vom Regen. Wird zur Feuchtfläche mit offenem Wasser.' },
    { id: 'entnehmen', label: 'Gehölz entnehmen', tool: 'Säge', req: ['schneiden', 3], cost: 2, on: ['hecke', 'wald', 'brache'], seasons: [2, 3], cond: t => t.wood >= 0.3, why: 'Hier steht kaum Gehölz.',
      desc: 'Licht fällt auf den Boden.', wood: 3 },
    { id: 'benjes', label: 'Benjeshecke schichten', tool: 'Bauen', req: ['bauen', 1], cost: 2, holz: 3, on: ['acker', 'wiese', 'brache'], seasons: [2, 3, 0], cond: t => t.wood < 0.3,
      desc: 'Ein Wall aus Schnittholz. Vögel rasten darauf und bringen Samen, mit den Jahren wächst eine Hecke.' },
    { id: 'gelege', label: 'Kiebitzgelege suchen', tool: 'Hände', cost: 1, on: ['wiese', 'acker'], seasons: [0], only: (t, w) => t.kiebitzJ === w.year && !!w.book.kiebitz && !t.weide, cond: t => !t.insel, why: 'Das Gelege ist schon markiert.',
      desc: 'Langsam über die Fläche gehen, bis der Kiebitz auffliegt und warnt. Wo er aufflog, liegt das Gelege. Zwei Stäbe daneben, und beim Mähen und Pflügen bleibt eine Insel stehen.' },
    { id: 'auslauf', label: 'Auslauf einzäunen', tool: 'Bauen', cost: 1, holz: 2, on: ['wiese', 'brache'], cond: (t, w) => !!w.hof && !t.auslauf && NB[w.tiles.indexOf(t)].some(j => w.tiles[j].t === 'hof' || w.tiles[j].auslauf), why: 'Nur neben dem Hof oder einem Auslauf.',
      desc: 'Ein Zaun um eine Fläche neben dem Hof. Die Hühner scharren dort, und der Zaun hält Füchse etwas ab.' },
    { id: 'brut_an', label: 'Eier liegen lassen', tool: 'Hühner', cost: 0, on: ['hof'], cond: (t, w) => !!w.hof && !w.hof.brut && w.hof.hahn > 0, why: 'Ohne Hahn schlüpfen keine Küken.',
      desc: 'Eine Henne darf brüten. Mit Hahn schlüpfen im Frühling Küken, die Hälfte davon Hähne.' },
    { id: 'brut_aus', label: 'Eier sammeln', tool: 'Hühner', cost: 0, on: ['hof'], cond: (t, w) => !!w.hof && w.hof.brut, why: '',
      desc: 'Die Eier kommen in den Vorrat, es schlüpfen keine Küken.' },
    { id: 'huhn_schlachten', label: 'Ein Huhn schlachten', tool: 'Hühner', cost: 1, on: ['hof'], cond: (t, w) => !!w.hof && (w.pops.huhn || 0) >= 1, why: 'Keine Hühner.',
      desc: 'Zuerst einen jungen Hahn, sonst eine alte Henne. Federn und Reste kommen auf den Kompost.' },
    { id: 'huhn_abgeben', label: 'Ein Huhn abgeben', tool: 'Hühner', cost: 1, on: ['hof'], cond: (t, w) => !!w.hof && (w.pops.huhn || 0) >= 1, why: 'Keine Hühner.',
      desc: 'Ein anderer Hof nimmt es auf, zuerst einen jungen Hahn.' },
    { id: 'huehner_abgeben', label: 'Alle Hühner abgeben', tool: 'Hühner', cost: 1, on: ['hof'], cond: (t, w) => !!w.hof && (w.pops.huhn || 0) >= 2, why: 'Weniger als zwei Hühner.',
      desc: 'Ein Hof in der Gegend nimmt alle Hühner auf, eine Kraft für alle. Der Stall bleibt stehen.' },
    { id: 'aufnehmen', label: 'Tiere aufnehmen', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => !!w.anfrage && w.anfrage.jahr >= w.year && (w.anfrage.art === 'huhn' ? !!w.hof : w.freilauf || w.tiles.some(u => u.weide)), why: 'Keine Anfrage offen, oder es fehlt eine Weide oder der freie Lauf.',
      desc: 'Die Tiere eines Nachbarhofs aufnehmen. Herden brauchen Weide, im Winter Heu und Wasser, Hennen einen Platz im Stall und im Auslauf. Für den ersten Winter gibt der Hof Heu mit. Danach kommt dein eigenes Heu am Jahresende ins Lager, wenn es auf „verfüttern“ steht.' },
    { id: 'weide', label: 'Weide einzäunen', tool: 'Bauen', cost: 1, holz: 2, on: ['wiese', 'brache'], cond: (t, w) => !t.weide && NB[w.tiles.indexOf(t)].some(j => w.tiles[j].t === 'hof' || w.tiles[j].weide), why: 'Nicht neben Hof oder Weide. Weiter draußen geht eine ferne Weide.',
      desc: 'Ein Zaun um eine Fläche neben dem Hof oder einer anderen Weide. Hier grasen die Herden, hier wird kein Heu gemacht.' },
    { id: 'weide_fern', label: 'Ferne Weide einzäunen', tool: 'Bauen', cost: 1, holz: 4, on: ['wiese', 'brache'], cond: (t, w) => !t.weide && !NB[w.tiles.indexOf(t)].some(j => w.tiles[j].t === 'hof' || w.tiles[j].weide), why: 'Liegt am Hof oder an einer Weide, dort reicht ein einfacher Zaun.',
      desc: 'Eine Koppel weit draußen. Sie braucht mehr Holz, für Zaun, Tränke und Unterstand. Kühe, Ziegen und Schafe, die hier stehen, kann niemand zweimal am Tag melken, sie geben keine Milch für den Hof.' },
    { id: 'fegeschutz', label: 'Junge Bäume vor dem Fegen schützen', tool: 'Hände', cost: 1, holz: 1, on: ['brache', 'hecke', 'wald', 'hof'],
      cond: (t, w) => jungeBaeume(t, w) > 0 && !(t.fegeschutz != null && w.year - t.fegeschutz < 6), why: 'Hier stehen keine jungen Bäume in Fegegröße, oder sie sind schon geschützt.',
      desc: 'Je drei Pfähle aus Holz aus dem Tal um die jungen Stämmchen dieser Fläche. Der Bock fegt dann woanders. Nach etwa sechs Jahren sind die Stämme zu dick zum Fegen, und die Pfähle verrotten. Dornsträucher ringsum schützen genauso, nur wachsen sie langsamer.' },
    { id: 'pferch', label: 'Pferch aufstellen', tool: 'Bauen', cost: 1, holz: 2, on: ['acker', 'wiese', 'brache'],
      cond: (t, w) => w.pferch == null && !t.weide && hatHerde(w) && NB[w.tiles.indexOf(t)].some(j => w.tiles[j].t === 'hof' || w.tiles[j].weide), why: 'Nur mit einer Herde, neben dem Hof oder einer Weide, und nur ein Pferch.',
      desc: 'Hürden aus Holz, in denen die Herde die Nacht verbringt. Tagsüber fressen die Tiere auf den Weiden, nachts lassen sie hier einen guten Teil ihres Kots. So wandern Nährstoffe von der Weide auf diese Fläche: Die Weide wird mit den Jahren magerer, die Pferchfläche satter. So sind früher Magerrasen und Heiden entstanden, und die Äcker wurden gedüngt.' },
    { id: 'pferch_umsetzen', label: 'Den Pferch hierher umsetzen', tool: 'Herden', cost: 1, on: ['acker', 'wiese', 'brache'],
      cond: (t, w) => w.pferch != null && !t.pferch && !t.weide && NB[w.tiles.indexOf(t)].some(j => w.tiles[j].t === 'hof' || w.tiles[j].weide), why: 'Nur neben dem Hof oder einer Weide.',
      desc: 'Die Hürden abbauen und hier wieder aufstellen. Die alte Fläche behält, was die Tiere dort gelassen haben.' },
    { id: 'pferch_abbauen', label: 'Pferch abbauen', tool: 'Herden', cost: 0, on: ['acker', 'wiese', 'brache'], cond: t => !!t.pferch, why: '',
      desc: 'Die Hürden kommen zurück ins Holzlager. Die Tiere verbringen die Nacht wieder auf der Weide.' },
    { id: 'weide_ruhen', label: 'Weide ruhen lassen', tool: 'Herden', cost: 0, on: ['wiese', 'brache'], cond: t => t.weide && !t.ruht, why: '', desc: 'Ein Jahr ohne Tiere: Das Gras wächst nach, und die Wurmlarven sterben ohne Wirt.' },
    { id: 'weide_nutzen', label: 'Weide wieder nutzen', tool: 'Herden', cost: 0, on: ['wiese', 'brache'], cond: t => t.weide && t.ruht, why: '', desc: 'Die Herden grasen hier wieder.' },
    { id: 'freilauf_an', label: 'Herden frei laufen lassen', tool: 'Herden', cost: 0, on: ['hof'], cond: (t, w) => !w.freilauf, why: '', desc: 'Ohne Zaun rund um den Hof. Mehr Futter, aber Räuber finden sie leichter, und Ziegen verbeißen Hecken.' },
    { id: 'freilauf_aus', label: 'Herden auf der Weide halten', tool: 'Herden', cost: 0, on: ['hof'], cond: (t, w) => !!w.freilauf, why: '', desc: 'Nur noch hinter dem Zaun.' },
    { id: 'zucht_an', label: 'Männliche Tiere zur Herde lassen', tool: 'Herden', cost: 0, on: ['hof'], cond: (t, w) => !w.zucht && !!w.herden && Object.values(w.herden).some(h => h.n + h.jung > 0), why: '', desc: 'Dann gibt es Junge und Milch, und die Herden wachsen.' },
    { id: 'zucht_aus', label: 'Männliche Tiere getrennt halten', tool: 'Herden', cost: 0, on: ['hof'], cond: (t, w) => !!w.zucht, why: '', desc: 'Keine Jungen, keine Milch.' },
    { id: 'schlachten_ziege', label: 'Schlachten: eine Ziege', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).ziege || {}).n + ((w.herden || {}).ziege || {}).jung >= 1, why: '', desc: 'Zuerst ein junges männliches Tier, sonst ein altes.' },
    { id: 'schlachten_gans', label: 'Schlachten: eine Gans', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).gans || {}).n + ((w.herden || {}).gans || {}).jung >= 1, why: '', desc: 'Zuerst einen jungen Ganter. Die Federn kommen in Kissen, der Rest auf den Kompost.' },
    { id: 'abgeben_gans', label: 'Abgeben: eine Gans', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).gans || {}).n + ((w.herden || {}).gans || {}).jung >= 1, why: '', desc: 'Ein anderer Hof nimmt sie auf.' },
    { id: 'abgeben_ziege', label: 'Abgeben: eine Ziege', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).ziege || {}).n + ((w.herden || {}).ziege || {}).jung >= 1, why: '', desc: 'Ein anderer Hof nimmt es auf.' },
    { id: 'schlachten_schaf', label: 'Schlachten: ein Schaf', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).schaf || {}).n + ((w.herden || {}).schaf || {}).jung >= 1, why: '', desc: 'Zuerst ein junges männliches Tier, sonst ein altes.' },
    { id: 'abgeben_schaf', label: 'Abgeben: ein Schaf', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).schaf || {}).n + ((w.herden || {}).schaf || {}).jung >= 1, why: '', desc: 'Ein anderer Hof nimmt es auf.' },
    { id: 'schlachten_schwein', label: 'Schlachten: ein Schwein', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).schwein || {}).n + ((w.herden || {}).schwein || {}).jung >= 1, why: '', desc: 'Zuerst ein junges männliches Tier, sonst ein altes.' },
    { id: 'abgeben_schwein', label: 'Abgeben: ein Schwein', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).schwein || {}).n + ((w.herden || {}).schwein || {}).jung >= 1, why: '', desc: 'Ein anderer Hof nimmt es auf.' },
    { id: 'schlachten_kuh', label: 'Schlachten: eine Kuh', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).kuh || {}).n + ((w.herden || {}).kuh || {}).jung >= 1, why: '', desc: 'Zuerst ein junges männliches Tier, sonst ein altes.' },
    { id: 'schlachten_pferd', label: 'Schlachten: ein Pferd', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).pferd || {}).n + ((w.herden || {}).pferd || {}).jung >= 1, why: '', desc: 'Zuerst ein junger Hengst, sonst ein altes Tier.' },
    { id: 'abgeben_pferd', label: 'Abgeben: ein Pferd', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).pferd || {}).n + ((w.herden || {}).pferd || {}).jung >= 1, why: '', desc: 'Ein anderer Hof nimmt es auf.' },
    { id: 'abgeben_kuh', label: 'Abgeben: eine Kuh', tool: 'Herden', cost: 1, on: ['hof'], cond: (t, w) => ((w.herden || {}).kuh || {}).n + ((w.herden || {}).kuh || {}).jung >= 1, why: '', desc: 'Ein anderer Hof nimmt es auf.' },
    ...Object.keys(HERDE).map(art => ({ id: 'herde_abgeben_' + art, label: 'Abgeben: alle ' + HERDE[art].name, tool: 'Herden', cost: 1, on: ['hof'],
      cond: (t, w) => ((w.herden || {})[art] || {}).n + ((w.herden || {})[art] || {}).jung >= 2, why: '',
      desc: 'Ein Hof in der Gegend nimmt die ganze Herde auf, eine Kraft für alle. Halbwilde Tiere lassen sich nicht alle einfangen.' })),
    { id: 'fische_einsetzen', label: 'Fische einsetzen', tool: 'Jagen', req: ['jagen', 1], cost: 1, on: ['feucht'], cond: (t, w) => t.pond && !(t.teich && t.teich.fisch), why: 'Hier schwimmen schon Fische.',
      desc: 'Ein Nachbar bringt einen Eimer Rotfedern, Schleien und ein paar Barsche aus seinem Teich. Fische fressen auch Laich und Kaulquappen.' },
    { id: 'kleinwild', label: 'Kleinwild jagen', tool: 'Jagen', req: ['jagen', 3], cost: 1, on: ['wiese', 'acker', 'brache', 'hecke', 'feucht'], seasons: [2, 3], cond: (t, w) => (w.pops.feldhase || 0) >= 3 || (w.pops.stockente || 0) >= 3 || (w.pops.ringeltaube || 0) >= 3, why: 'Zu wenig Kleinwild.',
      desc: 'Hase, Ente oder Taube, je nachdem wo du stehst. An Hecken auch den Fuchs, wenn du Hühner oder Herden hast.' },
    { id: 'hecht_einsetzen', label: 'Einen Hecht einsetzen', tool: 'Jagen', req: ['jagen', 2], cost: 1, on: ['feucht'], only: t => !!t.pond, cond: t => !!(t.teich && t.teich.f && (t.teich.f.rotfeder || 0) + (t.teich.f.schleie || 0) + (t.teich.f.barsch || 0) >= 2 && !((t.teich.f.hecht || 0) >= 0.3)), why: 'Ein Hecht braucht Fische zum Fressen, und hier ist schon einer.',
      desc: 'Ein Nachbar hat einen jungen Hecht übrig. Er frisst die kleinen Fische, dann bleiben mehr Wasserflöhe, die die Algen abweiden. Ob das Wasser klarer wird, hängt am Phosphor, und ein Hecht braucht klares Wasser zum Jagen.' },
    { id: 'angeln', label: 'Einen Vormittag angeln', tool: 'Jagen', req: ['jagen', 1], cost: 1, on: ['bach', 'feucht'], seasons: [0, 1, 2], cond: (t, w) => t.t === 'bach' ? (w.pops.bachforelle || 0) >= 2 : t.pond && !!t.teich && !!t.teich.f && (t.teich.f.rotfeder || 0) + (t.teich.f.schleie || 0) + (t.teich.f.barsch || 0) + (t.teich.f.hecht || 0) >= 2, why: 'Hier stehen kaum Fische.',
      desc: 'Eine Weile still am Ufer stehen. Vielleicht beißt eine Forelle.' },
    { id: 'pirsch', label: 'Pirschen', tool: 'Jagen', req: ['jagen', 3], cost: 2, on: ['wald', 'hecke', 'brache', 'wiese', 'acker'], seasons: [2, 3], cond: (t, w) => (w.pops.reh || 0) >= 3 || (w.pops.wildschwein || 0) >= 3, why: 'Zu wenig Wild im Tal.',
      desc: 'Im Herbst oder Winter einem Reh oder Wildschwein nachstellen. Was vom Tier bleibt, holen sich Fuchs, Krähe und Bussard.' },
    { id: 'nistkasten', label: 'Nistkasten aufhängen', tool: 'Bauen', req: ['bauen', 2], cost: 1, holz: 1, on: ['hecke', 'wald'], cond: t => !t.nest && t.wood >= 0.3, why: 'Hängt schon, oder das Gehölz ist zu jung.',
      desc: 'Ein Brutplatz für Höhlenbrüter.' },
    { id: 'zaun', label: 'Zaun setzen', tool: 'Bauen', req: ['bauen', 3], cost: 1, holz: 2, on: ['hecke', 'hof', 'brache', 'wald'], cond: t => !t.fence && (['hecke', 'brache', 'wald'].includes(t.t) || !!t.garten), why: 'Hier steht schon ein Zaun, oder es gibt nichts zu schützen.',
      desc: 'Schützt junge Gehölze vor Verbiss: an einer Hecke, auf einer Brache, in einer Lichtung im Wald. Rehe, Hirsche und Weidetiere müssen anderswo fressen.' },
    { id: 'zaun_weg', label: 'Zaun abbauen', tool: 'Bauen', cost: 1, on: ['hecke', 'hof', 'brache', 'wald'], only: t => !!t.fence && !t.weide && !t.auslauf, cond: () => true,
      desc: 'Wenn die Gehölze dem Maul entwachsen sind, kann der Zaun weg. Dann kommen Rehe, Hirsche und Weidetiere wieder herein.' },
    { id: 'forst_ruhe', label: 'Den Forst sich selbst überlassen', tool: 'Hände', cost: 1, lassen: true, on: ['wald', 'brache'], only: t => !!(t.forst && t.forst.ernte), cond: () => true,
      desc: 'Hier wird nicht mehr durchforstet, geerntet oder Schadholz abgefahren. Die Fichten werden alt oder fallen, Totholz bleibt liegen, und was ringsum Samen trägt, wandert ein. Lassen ist leichter als Tun: Nach dem ersten Mal in einer Jahreszeit sind fünf weitere Flächen frei.' },
    { id: 'forst_nutzen', label: 'Den Forst wieder bewirtschaften', tool: 'Hände', cost: 1, on: ['wald', 'brache'], only: t => !!(t.forst && !t.forst.ernte), cond: () => true,
      desc: 'Der Forst wird wieder durchforstet, geerntet und neu gepflanzt. Das Holz fährt aus dem Tal.' },
    { id: 'unterbau', label: 'Buchen und Tannen unterpflanzen', tool: 'Spaten', req: ['schneiden', 1], cost: 2, on: ['wald'], seasons: [0, 2], only: t => !!t.forst, cond: () => true,
      desc: 'Junge Buchen, Tannen und Eichen unter die Fichten setzen. Sie vertragen den Schatten und wachsen heran, falls Rehe sie lassen. Ein Wald aus vielen Arten übersteht Sturm, Dürre und Käfer besser.' },
    { id: 'brennholz', label: 'Brennholz holen', tool: 'Säge', req: ['schneiden', 1], cost: 1, on: ['wald', 'hecke', 'brache'], seasons: [2, 3], cond: t => !!(t.st && t.st.tot && t.st.tot.N > 0.05), why: 'Hier liegt kaum totes Holz.',
      desc: 'Liegendes Totholz sägen und heimtragen. Es wärmt, und seine Asche ist Dünger. Es fehlt dann Pilzen, Käfern und Spechten.' },
    { id: 'weg_aufgeben', label: 'Den Weg zuwachsen lassen', tool: 'Hände', cost: 0, on: ['wiese', 'brache', 'wald', 'acker', 'hecke', 'feucht'], only: t => (t.weg || 0) >= 0.05 && !!t.erbeWeg, cond: () => true,
      desc: 'Hier fährt und geht niemand mehr entlang. In einigen Jahren haben Gras, Kräuter und Gehölze den Weg zurückgeholt. Wer hier hin will, sucht sich einen anderen Weg.' },
    { id: 'weg_aufbrechen', label: 'Den Weg aufbrechen', tool: 'Spaten', cost: 1, on: ['wiese', 'brache', 'wald', 'acker', 'hecke', 'feucht'], only: t => (t.weg || 0) >= 0.05, cond: () => true,
      desc: 'Den festgefahrenen Boden aufhacken. Regen versickert wieder, und die Fläche wächst zu. Wer hier entlang wollte, muss außen herum.' },
    { id: 'nachsehen', label: 'Nach den Herden im Tal sehen', tool: 'Herden', cost: 1, on: ['hof', 'wiese', 'brache', 'hecke', 'wald', 'feucht'], only: (t, w) => freiH(w).length > 0 && (t.t === 'hof' || !!t.hd), cond: (t, w) => w.gesehen !== w.year * 4 + w.season, why: 'In dieser Jahreszeit schon gesehen.',
      desc: 'Durch das Tal gehen, die Tiere zählen und schauen, wie es ihnen geht. Wer oft kommt, bleibt ihnen vertraut.' },
    { id: 'freiheu_an', label: 'Im Winter Heu ins Tal bringen', tool: 'Herden', cost: 0, on: ['hof'], only: (t, w) => freiH(w).length > 0 && !w.freiHeu, cond: () => true,
      desc: 'Was das Heulager hergibt, bringst du den halbwilden Herden im Winter. Dann verhungern weniger, und die Herden wachsen weiter.' },
    { id: 'freiheu_aus', label: 'Kein Heu ins Tal bringen', tool: 'Herden', cost: 0, on: ['hof'], only: (t, w) => freiH(w).length > 0 && !!w.freiHeu, cond: () => true,
      desc: 'Die Herden leben im Winter von dem, was im Tal stehen geblieben ist.' },
    { id: 'scheren', label: 'Schafe scheren', tool: 'Hände', cost: 1, on: ['hof'], seasons: [0, 1], only: (t, w) => !!(w.herden && w.herden.schaf && w.herden.schaf.n + w.herden.schaf.jung > 0), cond: (t, w) => w.herden.schaf.schur !== w.year, why: 'Dieses Jahr schon geschoren.',
      desc: 'Einmal im Jahr, im späten Frühling. Hausschafe werfen ihre Wolle nicht ab, ungeschoren leiden sie im Sommer unter Hitze und Fliegenmaden. Die Wolle kommt als Mulch auf den Kompost.' }
  ];
  for (const art of Object.keys(HERDE)) {
    ACTIONS.push({ id: 'insTal_' + art, label: `${HERDE[art].name} ins Tal lassen`, tool: 'Herden', cost: 1, on: ['hof'], only: (t, w) => !!(w.herden && w.herden[art] && w.herden[art].n + w.herden[art].jung > 0 && !w.herden[art].frei), cond: () => true,
      desc: `Die ${HERDE[art].name} leben dann das ganze Jahr draußen im ganzen Tal, ohne Stall und ohne Zaun um einzelne Flächen. Sie kennen dich, solange du nach ihnen siehst. Ob du im Winter Heu bringst, Tiere herausnimmst oder sie sich selbst überlässt, entscheidest du.` });
    ACTIONS.push({ id: 'entnehmen_' + art, label: `Halbwilde ${HERDE[art].name} herausnehmen`, tool: 'Herden', cost: 2, on: ['hof'], seasons: [2, 3], only: (t, w) => !!(w.herden && w.herden[art] && w.herden[art].frei && w.herden[art].n + w.herden[art].jung >= 3), cond: () => true,
      desc: 'Im Herbst etwa jedes fünfte Tier herausnehmen, zuerst junge männliche. Ein Teil wird geschlachtet, die meisten nehmen andere Höfe. So übernehmen Menschen einen Teil dessen, was sonst Wölfe und Winter tun.' });
    ACTIONS.push({ id: 'zumHof_' + art, label: `${HERDE[art].name} an den Hof holen`, tool: 'Herden', cost: 2, on: ['hof'], only: (t, w) => !!(w.herden && w.herden[art] && w.herden[art].frei), cond: () => true,
      desc: 'Die Herde zurück an den Hof und auf die Weiden holen. Je scheuer sie geworden ist, desto schwerer bekommst du sie zusammen.' });
  }
  // Genug Stufen, damit jeder Schritt im Werkzeugbaum erreichbar bleibt, auch wenn neue Zweige dazukommen
  const LEVELS = [0, 10, 22, 36, 52, 70, 90, 112, 136, 162, 190, 220, 252, 286, 322, 360, 400, 442, 486, 532, 580, 630, 682, 736, 792, 850, 910, 972, 1036, 1102];
  const levelOf = xp => LEVELS.filter(v => xp >= v).length;
  const kraftMax = w => 5 + (w.level >= 4 ? 1 : 0) + (w.level >= 8 ? 1 : 0);

  function resetBudgets(w) { w.kraft = Math.max(1, kraftMax(w) - (w.malus || 0)); }

  // Manche Schritte brauchen etwas Gesehenes, nicht nur Erfahrung.
  const SEEN = {
    'beobachten:3': [w => Object.keys(w.seenPlants || {}).length >= 8, 'Lerne zuerst acht Pflanzen in der Nahansicht kennen.'],
    'deuten:1': [w => Object.keys(w.seenPlants || {}).length >= 6, 'Lerne zuerst sechs Pflanzen in der Nahansicht kennen.'],
    'deuten:2': [w => Object.keys(w.seenPlants || {}).length >= 12, 'Lerne zuerst zwölf Pflanzen kennen.'],
    'deuten:3': [w => !!(w.book.schnecke || w.book.regenwurm || w.book.saftlinge), 'Lerne zuerst Schnecken, Regenwürmer oder Saftlinge kennen.'],
    'beobachten:4': [w => w.tiles.some((t, i) => t.fam > 0 && geoOf(i) === 'kalk') && w.tiles.some((t, i) => t.fam > 0 && geoOf(i) === 'sand'), 'Lausche einmal am Südhang und einmal am Nordhang.'],
    'beobachten:5': [w => !!w.sawErosion, 'Lausche im Frühling am Bach, nach dem Regen.'],
    'lauschen:3': [w => Object.keys(w.book).length >= 8, 'Gib zuerst acht Arten im Feldbuch einen Namen.'],
    'erde:2': [w => w.tiles.some(t => t.t === 'bach' && t.fam > 0), 'Lausche zuerst einmal am Bach.'],
    'erde:3': [w => (w.heard.grasfrosch || 0) + (w.heard.libelle || 0) + (w.heard.muecke || 0) > 0, 'Hör zuerst, wer im Wasser lebt.'],
    'schneiden:3': [w => w.tiles.some(t => t.fam > 0 && ((t.t === 'brache' && t.wood > 0.4) || t.hist.some(h => h.a === 'succ'))) || w.sawSuccession, 'Schau zuerst zu, wie eine Brache verbuscht, und lausche dort.'],
    'bauen:1': [w => !!w.book.rotkehlchen, 'Lerne zuerst einen der Vögel kennen, die Samen bringen.'],
    'bauen:3': [w => !!w.book.reh, 'Lerne zuerst das Reh kennen.'],
    'pilze:1': [w => !!w.pilzGesehen, 'Sieh dir zuerst im Herbst einen Pilz in der Nahansicht an.'],
    'pilze:2': [w => Object.keys(w.pilze || {}).length >= 2, 'Bestimme zuerst zwei Pilze.'],
    'pilze:3': [w => Object.keys(w.pilze || {}).length >= 5, 'Bestimme zuerst fünf Pilze.'],
    'jagen:1': [w => !!w.book.bachforelle, 'Lerne zuerst die Bachforelle kennen. Lausche am Bach.'],
    'jagen:2': [w => !!w.book.reh, 'Lerne zuerst das Reh kennen.'],
    'jagen:3': [w => (w.heard.reh || 0) >= 3 || (w.heard.wildschwein || 0) >= 3, 'Lausche zuerst oft den Rehen oder Wildschweinen.']
  };
  function canLearn(world, arm) {
    const A = ARMS.find(a => a.id === arm), next = sk(world, arm) + 1;
    if (!A || next > A.steps.length) return { ok: false, why: 'Alles gelernt.' };
    const need = SEEN[arm + ':' + next];
    if (need && !need[0](world)) return { ok: false, why: need[1], seen: true };
    if (world.points < 1) return { ok: false, why: 'Kein Schritt frei.' };
    return { ok: true };
  }
  function learn(world, arm) {
    const A = ARMS.find(a => a.id === arm);
    if (!canLearn(world, arm).ok) return { ok: false };
    world.points--; world.skills[arm] = sk(world, arm) + 1;
    return { ok: true, step: A.steps[world.skills[arm] - 1] };
  }

  // Lassen ist leichter als Tun: Das erste Lassen in einer Jahreszeit kostet Kraft, danach sind noch fünf Flächen frei.
  const LASSEN_FREI = 5, lassenJZ = world => world.year + ':' + world.season;
  function kostenOf(world, a) { return a.lassen && world.lassen && world.lassen.jz === lassenJZ(world) && world.lassen.frei > 0 ? 0 : a.cost; }
  const lassenFrei = world => world.lassen && world.lassen.jz === lassenJZ(world) ? world.lassen.frei : 0;
  function actionState(world, i, a) {
    const t = world.tiles[i];
    if (a.req && sk(world, a.req[0]) < a.req[1]) {
      const A = ARMS.find(x => x.id === a.req[0]);
      return { ok: false, why: a.req[1] > 10 ? 'Noch fern.' : `Braucht ${A.name}: ${A.steps[a.req[1] - 1][0]}.`, locked: true };
    }
    if (!a.on.includes(t.t)) return { ok: false, why: 'Hier nicht möglich.', hide: true };
    if (a.only && !a.only(t, world)) return { ok: false, why: '', hide: true };
    if (a.cond && !a.cond(t, world)) return { ok: false, why: a.why || 'Hier nicht möglich.' };
    if (a.near && !ctxOf(world, i).wet) return { ok: false, why: a.why };
    if (a.seasons && !a.seasons.includes(world.season)) return { ok: false, why: 'Nicht jetzt: ' + a.seasons.map(k => SEASONS[k]).join(', ') + '.' };
    if (world.kraft < kostenOf(world, a)) return { ok: false, why: 'Keine Kraft mehr in diesem Jahr.' };
    return { ok: true };
  }

  // Schnittholz: mitnehmen als Material oder als Totholz liegen lassen
  // Geschnittenes Holz trägt die Stoffe seines Holzvorrats: mitnehmen ins Lager oder als Totholz liegen lassen
  function cutWood(world, t, bundles, share) {
    const to = world.takeWood ? { lager: 'holz' } : { t, pool: 'tot' };
    for (const e of ELEMENTS) fluss(world, { t, pool: 'holz' }, to, e, t.st.holz[e] * share, world.takeWood ? 'holz' : 'schnitt');
    if (world.takeWood) { world.holz += bundles; return ` ${bundles === 1 ? 'Ein Bündel' : bundles + ' Bündel'} Holz mitgenommen.`; }
    t.dead = clamp(t.st.tot.N / 0.8); return ' Das Holz bleibt als Totholz liegen.';
  }
  // Verbautes Holz bleibt auf der Fläche und verrottet langsam: seine Stoffe gehen ins Gebundene der Fläche.
  function useMaterial(world, need, t) {
    const own = Math.min(world.holz, need), buy = need - own;
    if (t) { const sh = storeShare(world, 'holz', world.holz > 0 ? own / world.holz : 0); bioInit(t, world.tiles.indexOf(t)); for (const e of ELEMENTS) fluss(world, { lager: 'holz' }, { t, pool: 'tot' }, e, sh[e], 'verbaut'); }
    world.holz -= own;
    if (buy > 0) {
      if (t) for (const e of ELEMENTS) zufluss(world, { t, pool: 'tot' }, e, CONTENT.holz[e] * buy, 'zukauf');
      world.aussen += buy; world.aussenYear = (world.aussenYear || 0) + buy; return ` Fehlendes Material zugekauft (${buy}): Bretter und Draht, gemacht und transportiert anderswo.`;
    }
    return '';
  }

  // ---------- Das Erbe: ein Räuber unter vielen ----------
  // Ein Tier aus seinem Bestand nehmen: Fleisch in den Vorrat, der Rest bleibt für Fuchs, Krähe und Bodenleben
  function takeAnimal(world, id, t, food, keep) {
    const Ti = tiere(world), P = world.pops[id] || 0; if (P < 1) return;
    const share = 1 / P, B = Ti[id];
    for (const e of ELEMENTS) { const a = B[e] * share; fluss(world, { tier: id }, { lager: 'vorrat' }, e, a * keep, 'jagd'); if (isStock(t)) fluss(world, { tier: id }, { t, pool: 'geb' }, e, a * (1 - keep), 'aas'); else abfluss(world, { tier: id }, e, a * (1 - keep), 'bach'); }
    world.pops[id] = P - 1; if (t && t.teich && t.teich.f && t.teich.f[id] != null) t.teich.f[id] = Math.max(0, t.teich.f[id] - 1); addFood(world, SP[id] && SP[id].group === 'Fisch' ? 'fisch' : 'wild', food); world.jagdJahr = (world.jagdJahr || 0) + food;
    aktiv(world, t); if (id === 'feldhase') aktiv(world, t, 'hase'); if (id === 'wildschwein') aktiv(world, t, 'sau');
  }
  function jagd(world, t, i, id) {
    world.erbe = true;
    if (id === 'angeln') {
      disturb(t, ['Fisch'], 0.1);
      if (t.t === 'feucht') { // im Teich: was gerade beißt
        const F = (t.teich && t.teich.f) || {}, opt = [['rotfeder', 0.15, 'Eine Rotfeder, klein und silbern.'], ['barsch', 0.2, 'Ein Barsch, gestreift, mit stacheliger Rückenflosse. Vorsicht beim Abhaken.'], ['schleie', 0.3, 'Eine Schleie, glatt und olivgrün.'], ['hecht', 0.7, 'Ein Hecht! Er hat lange gekämpft.']].filter(([k]) => (F[k] || 0) >= (k === 'hecht' ? 0.5 : 1));
        // ein Vormittag am Wasser: mehrere Würfe, höchstens zwei Fische nimmst du mit
        const fang = [], kann = 0.05 * sk(world, 'jagen');
        for (let wurf = 0; wurf < 4 && fang.length < 2; wurf++) {
          const ok = opt.filter(([k]) => (F[k] || 0) >= (k === 'hecht' ? 0.5 : 1)), tot = ok.reduce((a, [k]) => a + F[k], 0);
          if (!ok.length || rng(world) >= clamp(tot / 8 + kann, 0.2, 0.65)) continue;
          let x = rng(world) * tot; const [k, food, txt] = ok.find(([k]) => (x -= F[k]) <= 0) || ok[0]; takeAnimal(world, k, t, food, 0.9); fang.push(txt);
        }
        return fang.length ? fang.join(' ') + (fang.length > 1 ? ' Zwei sind genug, du packst ein.' : ' Du nimmst ihn mit.') : 'Nichts hat gebissen, den ganzen Vormittag. Libellen standen über dem Wasser. Vielleicht sind hier gerade wenige Fische.';
      }
      world.angelDruck = (world.angelDruck || 0) + 0.05;
      const fang = []; for (let wurf = 0; wurf < 4 && fang.length < 2; wurf++) {
        const P = world.pops.bachforelle || 0; if (P < 1.5) break;
        if (rng(world) < clamp(P / 15 + 0.05 * sk(world, 'jagen'), 0.2, 0.6) * (world.season === 2 ? 1.15 : 1) * (world._gumpe ? 1.25 : 1) * (world.bachPegel < 0.7 ? 1.2 : 1)) { takeAnimal(world, 'bachforelle', t, 0.3, 0.9); fang.push(1); } }
      const vor = (world._gumpe ? 'In der Gumpe unter dem Ufer stehen die Forellen. ' : '') + (world.bachPegel < 0.7 ? 'Bei dem wenigen Wasser stehen sie dicht beieinander. ' : '');
      if (fang.length) return vor + (fang.length > 1 ? 'Zwei Bachforellen haben gebissen, gefleckt und kräftig. Das reicht für ein paar Mahlzeiten, du packst ein.' : 'Eine Bachforelle hat gebissen. Du nimmst sie mit, sie reicht für ein, zwei Mahlzeiten.');
      return 'Nichts hat gebissen, den ganzen Vormittag. Du hast lange aufs Wasser geschaut und gesehen, wo die Mücken tanzen.';
    }
    if (id === 'kleinwild') {
      const nutz = !!world.hof || (world.herden && Object.values(world.herden).some(h => h.n > 0));
      const opt = t.t === 'feucht' ? [['stockente', 0.3]] : t.t === 'hecke' ? [['ringeltaube', 0.15], ['feldhase', 0.5]].concat(nutz ? [['fuchs', 0]] : []) : [['feldhase', 0.5], ['ringeltaube', 0.15]];
      const av = opt.filter(([k]) => (world.pops[k] || 0) >= (k === 'fuchs' ? 2 : 3)); if (!av.length) return 'Hier ist kein Kleinwild unterwegs.';
      const [k, food] = av[(rng(world) * av.length) | 0];
      world.tiles.forEach((u, j) => { if (j === i || NB[i].includes(j)) disturb(u, ['Säugetier', 'Vogel'], 0.2); });
      if (rng(world) < 0.4) { takeAnimal(world, k, t, food, k === 'fuchs' ? 0 : 0.7);
        return { feldhase: 'Ein Feldhase. Er reicht für ein gutes Essen.', stockente: 'Eine Stockente. Die anderen fliegen laut auf.', ringeltaube: 'Eine Ringeltaube.', fuchs: 'Ein Fuchs. Sein Fell wärmt im Winter. Bald wird ein anderer Fuchs sein Revier übernehmen.' }[k]; }
      return 'Daneben. Was immer da war, ist jetzt fort und wachsam.';
    }
    const target = (world.pops.rothirsch || 0) >= 2 && t.t === 'wald' && rng(world) < 0.3 ? 'rothirsch' : (world.pops.reh || 0) >= 3 && ((world.pops.wildschwein || 0) < 3 || rng(world) < 0.6) ? 'reh' : 'wildschwein';
    const fear = world.angst || 0, P = world.pops[target] || 0, p = clamp(0.15 + P / 40, 0.15, 0.55) * (1 - 0.5 * fear) * (t.t === 'wald' || t.t === 'hecke' ? 1 : 0.7);
    world.angst = clamp(fear + 0.25);
    world.tiles.forEach((u, j) => { if (j === i || NB[i].includes(j)) disturb(u, ['Säugetier'], 0.3); });
    if (rng(world) < p) {
      takeAnimal(world, target, t, { reh: 1.5, wildschwein: 2.5, rothirsch: 5 }[target], 0.65);
      if (target === 'rothirsch') return 'Ein Rothirsch. Ein ganzer Tag im Wald, bis er still stand. Das Fleisch reicht für Monate, und Fuchs, Krähe und Bussard finden lange etwas.';
      return target === 'reh' ? 'Ein Reh. Du hast lange gewartet, gegen den Wind. Was vom Tier bleibt, lässt du liegen, Fuchs und Krähe werden es finden. Das Fleisch reicht für Wochen.'
        : 'Ein Wildschwein. Es war ein langer Abend am Waldrand. Was bleibt, holen sich Fuchs, Krähe und Bussard. Das Fleisch reicht für viele Wochen.';
    }
    return target === 'reh' ? 'Das Reh hat dich gewittert, ein kurzes Bellen, dann war es fort. Die anderen sind jetzt vorsichtiger.' : 'Die Rotte hat dich gehört und ist im Dickicht verschwunden.';
  }
  // Mahdplan einer Wiese: kostet keine Kraft, wirkt beim nächsten Schnitt
  function setMahd(world, i, was, wert) {
    const t = world.tiles[i]; if (t.t !== 'wiese' || t.weide) return { ok: false };
    if (was === 'monat') {
      if (!MONATE.includes(wert)) return { ok: false };
      let m = monateOf(t);
      if (m.includes(wert)) { if (m.length === 1) return { ok: false, msg: 'Einmal im Jahr wird mindestens gemäht. Wer gar nicht mehr mähen will, lässt die Wiese zur Brache werden.' }; m = m.filter(x => x !== wert); }
      else if (wert === 'maerz') m = ['maerz'];                              // im März nur die alten Halme, dann bleibt die Wiese stehen
      else { m = m.filter(x => x !== 'maerz'); m.push(wert); }
      m.sort((a, b) => MONATE.indexOf(a) - MONATE.indexOf(b));
      if (m.length > 4) return { ok: false, msg: 'Öfter als viermal im Jahr wächst nicht genug nach.' };
      if (!ERSTER.includes(m[0]) || (m[0] === 'september' && m.length > 1)) return { ok: false, msg: m[0] === 'september' ? 'Nach einem Schnitt im September wächst bis zum Winter kaum noch etwas.' : `Ein Mähjahr beginnt spätestens im Juli, oder mit einem einzigen Schnitt im September.` };
      t.monate = m; t.mahd = m[0]; t.schnitt = Math.min(3, m.length);
      if (m.length === 2) t.mahd2 = m[1]; else delete t.mahd2;
    }
    if (was === 'schnitt' || was === 'zeit') delete t.monate;
    if (was === 'schnitt') { const z = zeitOf(t); t.schnitt = wert; t.mahd = wert >= 2 && ['maerz', 'september'].includes(z) ? (wert >= 3 ? 'mai' : 'juni') : wert >= 3 && z === 'juli' ? 'mai' : z; }
    if (was === 'zeit') { if (!t.schnitt) t.schnitt = cutsOf(t); t.mahd = wert; if (['maerz', 'september'].includes(wert)) t.schnitt = 1; else if (wert === 'juli' && t.schnitt >= 3) t.schnitt = 2; }
    if (was === 'zweit') { if (cutsOf(t) !== 2 || !(ZWEIT[zeitOf(t)] || []).includes(wert)) return { ok: false }; t.mahd2 = wert; }
    if (t.mahd2 && !(cutsOf(t) === 2 && (ZWEIT[zeitOf(t)] || []).includes(t.mahd2))) delete t.mahd2;   // passt nicht mehr zum ersten Schnitt
    const z = zeitOf(t), c = cutsOf(t), m2 = zweitOf(t);
    if (c === 2 && m2) return { ok: true, msg: `Mahd zweimal im Jahr, ${MAHDZEIT[z]} und noch einmal ${ZWEITTEXT[m2]}.` + (m2 === 'september' ? ' Dazwischen blüht die Wiese ein zweites Mal und trägt Samen. Im Herbst geschnitten, geht sie kurz in den Winter, und im März findet der Kiebitz kurzes Gras.' : m2 === 'juli' ? ' Der zweite Schnitt trifft die späten Blüten und die zweite Brut der Feldlerche.' : m2 === 'juni' ? ' Zwei Schnitte so kurz hintereinander lassen kaum etwas zur Blüte kommen, und die Brut am Boden hat keine Pause.' : m2 === 'oktober' ? ' Der späte Schnitt nimmt das Gras vor dem Winter, nachdem fast alles geblüht und Samen getragen hat. Das Heu ist dann eher Einstreu.' : ' Ein Schnitt im August nimmt dem Wiesenknopf die Köpfchen mit den Eiern der Bläulinge.') };
    return { ok: true, msg: z === 'maerz' ? 'Im März werden nur die alten Halme vom Vorjahr geschnitten. Im Sommer bleibt die Wiese stehen, Hochstauden kommen, Gehölze nicht.'
      : z === 'september' ? 'Ein einziger Schnitt im September, wie auf alten Streuwiesen. Alles darf blühen und Samen tragen. Das späte Heu taugt eher als Einstreu.'
      : c >= 3 && Array.isArray(t.monate) && t.monate.length >= 3 ? `Mahd ${t.monate.length === 3 ? 'dreimal' : 'viermal'} im Jahr: ${t.monate.map(x => MONATNAME[x]).join(', ').replace(/, ([^,]*)$/, ' und $1')}. Dazwischen bleibt kaum Zeit zum Blühen.`
      : `Mahd ${c === 1 ? 'einmal' : c === 2 ? 'zweimal' : 'drei- bis viermal'} im Jahr, ${MAHDZEIT[z]}.` };
  }
  function applyAction(world, i, id) {
    const a = ACTIONS.find(x => x.id === id), t = world.tiles[i];
    const st = actionState(world, i, a);
    if (!st.ok) return st;
    const kost = kostenOf(world, a); world.kraft -= kost; world.acted = true; world.muehe = (world.muehe || 0) + kost;
    const ersteLassen = a.lassen && kost > 0 && !(world.lassen && world.lassen.jz === lassenJZ(world));   // nur das erste Lassen einer Jahreszeit öffnet die freien
    if (a.lassen) { if (ersteLassen) world.lassen = { jz: lassenJZ(world), frei: LASSEN_FREI }; else if (kost === 0) world.lassen.frei--; }
    aktiv(world, t); if (['Spaten', 'Hände', 'Herden', 'Hühner'].includes(a.tool)) aktiv(world, t, 'boden'); if (['Säge', 'Astschere'].includes(a.tool) || t.t === 'hof') aktiv(world, t, 'holz');
    t.hist.push({ y: world.year, s: world.season, a: id });
    let msg = '';
    if (a.holz) msg += useMaterial(world, a.holz, t);
    if (id === 'asche') { // Beim Verbrennen geht der Stickstoff des Holzes als Gas, Phosphor und Kalium bleiben in der Asche
      soilInit(t, i); const sh = storeShare(world, 'holz', 1 / Math.max(1, world.holz)); world.holz -= 1;
      abfluss(world, { lager: 'holz' }, 'N', sh.N, 'gas'); abfluss(world, { lager: 'holz' }, 'C', sh.C, 'feuer');
      fluss(world, { lager: 'holz' }, { t, pool: 'frei' }, 'P', sh.P, 'asche'); fluss(world, { lager: 'holz' }, { t, pool: 'frei' }, 'K', sh.K, 'asche');
      t.ph = Math.min(8.2, t.ph + 0.35); msg = 'Die Asche ist gestreut. Der Boden wird milder, und Kalium kommt dazu. Der Kohlenstoff und der Stickstoff des Holzes sind in die Luft gegangen.';
    }
    if (id === 'kompost') { // Kompost bringt zurück, was beim Mähen und Ausreißen gesammelt wurde
      soilInit(t, i); const sh = storeShare(world, 'kompost', 1 / Math.max(1, world.kompost)); world.kompost -= 1;
      fluss(world, { lager: 'kompost' }, { t, pool: 'geb' }, 'N', sh.N * 0.75, 'kompost'); fluss(world, { lager: 'kompost' }, { t, pool: 'frei' }, 'N', sh.N * 0.25, 'kompost');
      fluss(world, { lager: 'kompost' }, { t, pool: 'frei' }, 'P', sh.P, 'kompost'); fluss(world, { lager: 'kompost' }, { t, pool: 'frei' }, 'K', sh.K, 'kompost');
      fluss(world, { lager: 'kompost' }, { t, pool: 'geb' }, 'C', sh.C, 'kompost');
      if (t.ph < 7) t.ph += (7 - t.ph) * 0.06; msg = 'Der Kompost ist eingearbeitet. Was anderswo gewachsen ist, nährt jetzt diesen Boden.';
    }
    if (id === 'saemlinge') { t.wood = clamp(t.wood - 0.15); msg = 'Junge Weißdorne und Holunder gezogen. Die Brache bleibt offener.'; }
    if (id === 'mow_stop') { t.t = 'brache'; t.age = 0; }
    if (id === 'mow') { t.t = 'wiese'; t.wood = 0; t.age = 0; t.dung = false; delete t.monate; delete t.mahd2; t.extY = world.year; world.kompost = (world.kompost || 0) + 1; takeToStore(world, t, 'kompost', 1, 'schnittgut'); msg = 'Das Schnittgut kommt auf den Kompost.'; }
    if (id === 'extensiv') { t.dung = false; t.extY = world.year; }
    if (id === 'duengen') { t.dung = true; delete t.extY; msg = 'Ab jetzt kommen wieder Gülle und Mineraldünger von außen auf die Wiese. Ihr Stickstoff ist sofort verfügbar. Kompost und Kot dagegen werden erst über das Bodenleben frei.'; }
    if (id === 'verpachten') { t.t = 'acker'; t.age = 0; t.wood = 0; t.sh = {}; t.dung = false; t.weide = false; delete t.fern; delete t.garten; delete t.mahd; delete t.schnitt; delete t.monate; delete t.mahd2; msg = 'Die Maschinen kommen wieder. Was hier wuchs, wird umgebrochen, und die Fläche wird Acker.'; }
    if (id === 'entschlammen') {
      const K = teichInit(t), Sc = { t, pool: 'schlamm' }; let nN = 0;
      for (const e of ELEMENTS) { const a = fluss(world, Sc, { lager: 'kompost' }, e, amount(world, Sc, e) * 0.6, 'entschlammen'); if (e === 'N') nN = a; }
      world.kompost = (world.kompost || 0) + nN / CONTENT.kompost.N;
      fluss(world, Sc, { t, pool: 'wasser' }, 'P', amount(world, Sc, 'P') * 0.1, 'entschlammen');   // aufgewirbelt
      K.mineral = (K.mineral || 0) * 0.4; K.tiefe = clamp(K.tiefe0 - amount(world, Sc, 'C') / 120 - K.mineral); K.klar = clamp(K.klar - 0.2);
      msg = `Du hebst den Schlamm aus dem Teich, schwarz und schwer, er riecht nach faulen Eiern. ${Math.round(nN / CONTENT.kompost.N)} Ladungen kommen auf den Kompost. Der Teich ist wieder tiefer, das Wasser trüb vom Aufwühlen.`;
    }
    if (id === 'forst_ruhe') { t.forst.ernte = false; msg = 'Hier wird nicht mehr geerntet. Der Forst darf alt werden, fallen und neu beginnen.'; }
    if (id === 'forst_nutzen') { t.forst.ernte = true; msg = 'Der Forst wird wieder bewirtschaftet.'; }
    if (id === 'unterbau') { t.sh = t.sh || {}; t.sh.buche = (t.sh.buche || 0) + 0.05; t.sh.tanne = (t.sh.tanne || 0) + 0.03; t.sh.eiche = (t.sh.eiche || 0) + 0.02; world.aussen += 1; world.aussenYear = (world.aussenYear || 0) + 1; t.cells = null;
      msg = 'Junge Buchen, Tannen und Eichen stehen jetzt zwischen den Fichten. Die Setzlinge kommen aus einer Baumschule.'; }
    if (id === 'brennholz') { bioInit(t, i); const To = { t, pool: 'tot' }; let nN = 0; for (const e of ELEMENTS) { const a = fluss(world, To, { lager: 'holz' }, e, amount(world, To, e) * 0.3, 'brennholz'); if (e === 'N') nN = a; }
      const b = Math.max(1, Math.round(nN / CONTENT.holz.N)); world.holz += b; t.dead = clamp(t.st.tot.N / 0.8); msg = `${b === 1 ? 'Ein Bündel' : b + ' Bündel'} Brennholz geholt.`; }
    if (id === 'weg_aufgeben') { t.erbeWeg = false; msg = 'Der Weg wird nicht mehr genutzt. Er wächst langsam zu.'; }
    if (id === 'weg_aufbrechen') { t.weg = 0; t.erbeWeg = false; if (world.pfade) for (let k = 0; k < CELLS; k++) delete world.pfade[zelleVon(world.tiles.indexOf(t), k)]; msg = 'Der Boden ist aufgebrochen. Regen versickert wieder, und bald wächst hier etwas.'; }
    if (id === 'hecht_einsetzen') { const K = teichInit(t); K.f.hecht = Math.max(K.f.hecht || 0, 0.6); fischSumme(world); msg = 'Der Hecht gleitet aus dem Eimer und steht sofort still zwischen den Pflanzen.'; }
    if (id === 'biberrohr') { t.rohr = true; world.aussen += 1; world.aussenYear = (world.aussenYear || 0) + 1; msg = 'Das Rohr liegt im Damm. Der Teich bleibt, aber er steigt nicht weiter. Den Damm selbst lässt du stehen. Das Rohr ist gekauft, gemacht anderswo.'; }
    if (id === 'garten_anlegen') {
      const vorher = t.t;
      if (t.t === 'acker' || t.t === 'wiese') { t.t = 'brache'; t.age = 0; t.dung = false; t.spray = 0; t.weide = false; delete t.fern; }
      t.garten = { beete: [], pflege: 'mulchen', gepflanzt: null, mulchJahr: null, eigen: false, jahre: 0, alter: {} };
      msg = { hof: 'Am Hof ist ein Stück Boden frei für Kulturpflanzen.', wald: 'Ein Waldgarten unter den Bäumen. Hier gedeiht, was Halbschatten mag: Rhabarber, Beinwell, Erdbeeren.', hecke: 'Eine Pflanzung im Schutz der Hecke. Hier gibt es Wind- und Sichtschutz, aber auch Rehe, die herüberkommen.' }[vorher]
        || (vorher === 'acker' ? 'Der Acker gehört jetzt nicht mehr den Maschinen. Was du hier pflanzt, wächst zwischen dem, was von selbst kommt.' : `Ein Stück ${vorher === 'brache' ? 'der Brache' : 'der Wiese'} wird Pflanzung. Was im Boden an Samen liegt, wächst mit.`);
      msg += ' Wähle bis zu fünf Arten und wie du den Boden pflegst.';
    }
    if (id === 'pflanzen') {
      const G = t.garten; G.gepflanzt = world.year;
      if (G.mulchJahr === world.year - 1) msg = 'In die Mulchdecke vom Herbst gesetzt, ohne umzugraben. Darunter ist der Boden krümelig, Regenwürmer haben das Laub hineingezogen.';
      else { t.fungi = (t.fungi || 0) * 0.85; msg = 'Umgegraben, gesät und gesetzt. Beim Umgraben reißen Pilzfäden, und Samen aus der Tiefe kommen ans Licht.'; }
      const sommer = G.beete.filter(k => GARTEN[k].winter && !herbstGesaet(world, G).includes(k)).map(k => GARTEN[k].name);
      if (sommer.length) msg += ` ${undListe(sommer)} im Frühling gesät: ohne Winterkälte wachsen sie als Sommerform und tragen weniger.`;
      if (G.beete.includes('hirse')) msg += ' Die Hirse kommt erst später in den Boden, wenn kein Frost mehr droht.';
      if (G.beete.some(k => GARTEN[k].getreide && !GARTEN[k].winter)) msg += saatMit(world, t);
    }
    if (id === 'herbstsaat') {
      const G = t.garten;
      if (G.herbst != null && G.herbst !== world.year) { G.herbstVor = G.herbst; G.herbstKVor = G.herbstK; }   // die Saat vom letzten Herbst steht noch bis zur Ernte
      G.herbst = world.year; G.herbstK = G.beete.filter(k => GARTEN[k].winter);
      if (G.mulchJahr !== world.year) t.fungi = (t.fungi || 0) * 0.9;
      msg = `${undListe(G.herbstK.map(k => GARTEN[k].name))} in den offenen Boden gesät. Vor dem Frost stehen die Reihen grün, mit ihnen keimen die Samen, die im Boden warten.` + saatMit(world, t);
    }
    if (id === 'landsorte') { world.landsorte = world.year; msg = 'Ein Sack Roggen vom Hof hinterm Hügel. Sie ziehen ihn seit Generationen selbst nach. Zwischen den Körnern liegen schwarze, höckrige Samen: Kornrade. Und die Samen der Kornblume. Säst du ihn, kommen sie mit in den Boden.'; }
    if (id === 'korn_ernten') {
      const G = t.garten, ks = kornReif(world, t); if (G.ernteJ !== world.year) { G.ernteJ = world.year; G.ernte = {}; }
      ks.forEach(k => G.ernte[k] = world.season); aktiv(world, t, 'boden');
      const has = k => ks.includes(k), halm = ks.filter(k => GARTEN[k].reif === 1);
      const teile = [];
      if (halm.length) teile.push(`${undListe(halm.map(k => GARTEN[k].name))}: mit der Sichel geschnitten, zu Garben gebunden und getrocknet, dann gedroschen und im Wind geworfelt. Die Spreu fliegt davon, das Stroh bleibt als Mulch liegen.${world.season === 2 ? ' Spät geerntet: Viele Körner waren schon ausgefallen.' : ''}`);
      if (has('dinkel')) teile.push('Die Dinkelkörner stecken noch im Spelz. Erst ein Mahlgang mit weit gestellten Steinen löst sie heraus.');
      if (has('hafer_erbse')) teile.push('Hafer und Erbsen fielen zusammen an, das Sieb trennt sie.');
      if (has('hirse')) teile.push('Die Hirserispen geschnitten und ausgeschlagen, bevor die Spatzen alles holen.');
      if (has('sonnenblume')) teile.push('Die schweren Köpfe der Sonnenblumen abgeschnitten und zum Trocknen aufgehängt, dann die Kerne ausgerieben.');
      if (has('hanf')) teile.push('Die Hanfstängel geschnitten und die Samen ausgeklopft. Die Stängel könnten Fasern geben.');
      msg = teile.join(' ');
    }
    if (id === 'mulch_herbst') {
      t.garten.mulchJahr = world.year; bioInit(t, i);
      for (const e of ELEMENTS) fluss(world, { t, pool: 'leb' }, { t, pool: 'geb' }, e, amount(world, { t, pool: 'leb' }, e) * 0.3, 'mulch');
      msg = 'Abgeschnitten und liegen gelassen, Laub darüber. Unter der Decke bleibt es feucht und etwas wärmer.';
    }
    if (id === 'kompostklo') { world.klo = { kammer: 'A', ruht: null }; msg = 'Die Komposttoilette steht. Mit Sägespänen oder Laub abgedeckt riecht sie kaum. Was du isst, bleibt jetzt im Tal: Der Urin kommt in Kanister, der Rest rottet in der Kammer.'; }
    if (id === 'klo_wechseln') {
      const K = world.klo, ruhend = K.kammer === 'A' ? 'kloB' : 'kloA', L = lager(world)[ruhend];
      if (L.N > 1e-6) {
        const alt = K.ruht != null ? world.year - K.ruht : 0, units = L.N / CONTENT.kompost.N;
        for (const e of ELEMENTS) fluss(world, { lager: ruhend }, { lager: 'kompost' }, e, L[e], 'klokompost');
        world.kompost = (world.kompost || 0) + units;
        if (alt < 2) { world.kloRisiko = 0.35; msg = `Die Kammer hat erst ${alt === 1 ? 'ein Jahr' : 'kein ganzes Jahr'} geruht. Darin können noch Wurmeier und Krankheitserreger sein, und sie kommen jetzt mit dem Kompost in die Beete.`; }
        else msg = `Nach ${alt} Jahren Ruhe ist aus der Kammer dunkle, krümelige Erde geworden. Sie kommt auf den Kompost.`;
        if (K.arznei) { msg += ' Darin stecken auch Reste der Antibiotika, die du genommen hast. Im Boden werden sie langsam abgebaut.'; K.arznei = false; }
      } else msg = 'Die andere Kammer war leer. Ab jetzt benutzt du sie, die volle ruht.';
      K.kammer = ruhend === 'kloA' ? 'A' : 'B'; K.ruht = world.year;
    }
    if (id === 'urin') { const L = lager(world).urin; for (const e of ELEMENTS) fluss(world, { lager: 'urin' }, { t, pool: 'frei' }, e, L[e], 'urin'); msg = 'Verdünnt ausgebracht. Was du gegessen hast, wird wieder Boden.'; }
    if (id === 'saatheu') { // Spenderwiese: die Mischung merken, das Heu wird gleich ausgebracht
      const mix = {}; for (const k of HERBS) if ((t.pl[k] || 0) > 0.01 && k !== 'gras') mix[k] = t.pl[k];
      world.saatheu = { from: i, key: world.year * 4 + world.season, mix };
      const n = Object.keys(mix).length;
      msg = `Saatheu geschnitten. Darin stecken Samen von ${n} Arten${n ? ': ' + Object.keys(mix).sort((a, b) => mix[b] - mix[a]).slice(0, 5).map(k => PLANTS[k].name).join(', ') : ''}. Bring es noch in diesem Sommer auf einen Acker, eine Brache oder eine Wiese.`;
    }
    if (id === 'saatheu_aus') {
      soilInit(t, i); const D = world.tiles[world.saatheu.from], mix = world.saatheu.mix;
      for (const e of ELEMENTS) fluss(world, { t: D, pool: 'leb' }, { t, pool: 'geb' }, e, amount(world, { t: D, pool: 'leb' }, e) * 0.3, 'saatheu');  // Heu wird Streu und Mulch
      const offen = t.t === 'acker' ? 1 : t.t === 'brache' ? (t.age < 3 ? 0.7 : 0.45) : 0.35;
      for (const k in mix) t.pseed[k] = clamp((t.pseed[k] || 0) + mix[k] * 2 * offen);
      if (t.t === 'acker') { t.t = 'wiese'; t.age = 0; t.dung = false; t.extY = world.year; t.schnitt = 2; t.mahd = 'juni'; delete t.monate; delete t.mahd2; t.pl = { gras: 0.15 }; }
      world.saatheu = null;
      msg = offen >= 1 ? 'Das Heu liegt auf dem offenen Boden. Die Samen fallen heraus und keimen im Herbst und Frühling. Aus dem Acker wird eine Wiese.'
        : `Das Heu liegt ausgebreitet. In der dichten Grasnarbe ${offen > 0.5 ? 'finden einige' : 'finden nur wenige'} Samen eine Lücke.`;
    }
    if (id === 'acker_aufgeben') { t.t = 'brache'; t.age = 0; t.fl = 0.1; }
    if (id === 'vernaessen') { t.t = 'feucht'; t.age = 0; t.water = t.w0 = 0.95; t.wood = 0; }
    if (id === 'teich') { // der Aushub mit seinem Oberboden kommt auf eine Nachbarfläche
      const nb = NB[i].map(j => world.tiles[j]).find(u => isStock(u) && u.t !== 'feucht');
      if (nb) for (const e of ELEMENTS) { fluss(world, { t, pool: 'frei' }, { t: nb, pool: 'geb' }, e, amount(world, { t, pool: 'frei' }, e) * 0.7, 'aushub'); fluss(world, { t, pool: 'geb' }, { t: nb, pool: 'geb' }, e, amount(world, { t, pool: 'geb' }, e) * 0.5, 'aushub'); if (t.st && t.st.fest && (e === 'P' || e === 'K')) fluss(world, { t, pool: 'fest' }, { t: nb, pool: 'fest' }, e, amount(world, { t, pool: 'fest' }, e) * 0.6, 'aushub'); }   // der Oberboden kommt mit dem Aushub heraus, mit ihm der meiste gebundene Phosphor
      t.t = 'feucht'; t.pond = true; t.age = 0; t.water = t.w0 = 1; t.wood = 0; t.teich = null; teichInit(t, 1); msg += ' Im ersten Frühling füllt er sich mit Regen. Der Aushub liegt nebenan.';
    }
    if (id === 'rueckschnitt') { t.wood = clamp(t.wood - 0.25, 0.2, 1); bioInit(t, i); msg += cutWood(world, t, 1, 0.25); }
    if (id === 'entnehmen') { t.t = 'brache'; t.age = 0; t.wood = 0; delete t.nest; delete t.fence; bioInit(t, i); msg += cutWood(world, t, 3, 1); }
    if (id === 'benjes') { t.t = 'hecke'; t.benjes = true; t.age = 0; t.wood = 0.15; t.sh = {}; t.dead = clamp(t.dead + 0.5); msg = 'Feldbuch: Der Wall liegt. Jetzt kommt es auf die Vögel an.' + msg; }
    if (id === 'nistkasten') { t.nest = true; msg = 'Der Nistkasten hängt.' + msg; }
    if (id === 'angeln' || id === 'pirsch' || id === 'kleinwild') msg = jagd(world, t, i, id) + msg;
    if (id === 'fische_einsetzen') { world.fischeDa = true; const K = teichInit(t); K.fisch = true; K.f = K.f || { rotfeder: 0, schleie: 0, hecht: 0 }; K.f.rotfeder = Math.max(K.f.rotfeder || 0, 3); K.f.schleie = Math.max(K.f.schleie || 0, 2); K.f.barsch = Math.max(K.f.barsch || 0, 1); fischSumme(world); msg = 'Ein Nachbar bringt einen Eimer Rotfedern und Schleien. Sie verschwinden sofort zwischen den Pflanzen.'; }
    if (id === 'aufnehmen') world.nachbarDank = Math.min(3, (world.nachbarDank || 0) + 1);
    if (id === 'aufnehmen' && world.anfrage.art === 'huhn') { const A = world.anfrage, H = world.hof; H.hennen += A.n; world.pops.huhn = H.hennen + H.hahn + H.jung; world.anfrage = null;
      msg = `${A.n} Hennen kommen in einem Korb über den Hügel.${H.hahn ? ' Der Hahn ruft sie gleich zusammen.' : ''} Die ersten Tage halten sie Abstand zu den anderen, dann ist ausgehackt, wer wo steht.`; }
    else if (id === 'aufnehmen') { const A = world.anfrage, H = (world.herden = world.herden || {})[A.art] || (world.herden[A.art] = { n: 0, jung: 0 });
      H.n += A.n; H.neu = true; world.pops[A.art] = H.n + H.jung; world.anfrage = null;
      // Der abgebende Hof gibt Heu für den ersten Winter mit: Das eigene Heu kommt erst am Jahresende ins Lager
      const T = TIER[A.art]; let mit = '';
      if (T) { const giveN = A.n * T.mN * BODY[T.body].N * T.eat * 0.5; for (const e of ELEMENTS) zufluss(world, { lager: 'heu' }, e, giveN * CONTENT.heu[e] / CONTENT.heu.N, 'mitgabe');
        world.heuVorrat = (world.heuVorrat || 0) + giveN / CONTENT.heu.N; mit = ' Der Hof gibt Heu für den ersten Winter mit.'; }
      const heuWo = { abgeben: 'abgeben', kompost: 'auf den Kompost', liegen: 'liegen lassen' }[world.heu || 'abgeben'];
      msg = `${A.n} ${HERDE[A.art].name} kommen über den Hügel. ${world.freilauf ? 'Sie laufen frei um den Hof.' : 'Sie grasen auf der Weide.'}${mit}${heuWo ? ` Dein eigenes Heu steht noch auf „${heuWo}“. Für die Winter danach stell es auf „verfüttern“, dann kommt es am Jahresende ins Lager.` : ' Dein eigenes Heu kommt am Jahresende ins Lager.'}`; }
    if (id === 'weide') { t.weide = true; t.fence = true; msg = 'Die Weide ist eingezäunt.' + msg; }
    if (id === 'weide_fern') { t.weide = true; t.fence = true; t.fern = true; msg = 'Die Koppel draußen steht, mit Tränke und Unterstand. Täglich gehst du hinaus und schaust nach den Tieren.' + msg; }
    if (id === 'pferch' || id === 'pferch_umsetzen') { if (world.pferch != null && world.tiles[world.pferch]) world.tiles[world.pferch].pferch = false; world.pferch = i; t.pferch = true;
      msg = (id === 'pferch' ? 'Der Pferch steht.' : 'Der Pferch steht jetzt hier.') + ' Abends treibst du die Herde hinein, morgens wieder hinaus auf die Weide.' + msg; }
    if (id === 'fegeschutz') { t.fegeschutz = world.year; msg = 'Die jungen Bäume haben jetzt Pfähle um sich. Der Bock reibt sein Geweih woanders.'; }
    if (id === 'pferch_abbauen') { t.pferch = false; world.pferch = null; world.holz = (world.holz || 0) + 2; msg = 'Die Hürden liegen wieder im Holzlager.'; }
    if (id === 'weide_ruhen') { t.ruht = true; msg = 'Die Weide ruht. Das Gras wächst nach, die Wurmlarven finden keinen Wirt.'; }
    if (id === 'weide_nutzen') { t.ruht = false; msg = 'Die Herden grasen hier wieder.'; }
    if (id === 'freilauf_an') { world.freilauf = true; msg = 'Die Herden laufen frei um den Hof. Sie finden mehr Futter, und Räuber finden sie leichter.'; }
    if (id === 'freilauf_aus') { world.freilauf = false; msg = 'Die Herden bleiben hinter dem Zaun.'; }
    if (id === 'zucht_an') { world.zucht = true; msg = 'Böcke, Eber und Stier sind bei der Herde. Im Frühjahr kommen Junge.'; }
    if (id === 'zucht_aus') { world.zucht = false; msg = 'Die männlichen Tiere sind getrennt. Keine Jungen, keine Milch.'; }
    if (id.startsWith('insTal_')) { const art = id.slice(7), H = world.herden[art]; H.frei = true; H.wild = H.wild || 0; H.freiSeit = world.year;
      msg = `Du öffnest das Gatter. Die ${HERDE[art].name} zögern, dann ziehen sie ins Tal. Ab jetzt suchen sie sich selbst, was sie fressen, wo sie ruhen und mit wem sie Junge bekommen.`; }
    if (id.startsWith('zumHof_')) { const art = id.slice(7), H = world.herden[art];
      if (rng(world) < 1 - 0.7 * (H.wild || 0)) { H.frei = false; H.wild = Math.max(0, (H.wild || 0) - 0.3); msg = `Du treibst die ${HERDE[art].name} zusammen und bringst sie an den Hof. Jetzt brauchen sie wieder Weide und im Winter Heu.`; }
      else { H.wild = clamp((H.wild || 0) + 0.05); msg = `Die ${HERDE[art].name} sind zu scheu geworden. Sobald du näher kommst, ziehen sie weiter. Öfter nach ihnen sehen macht sie wieder vertrauter.`; } }
    if (id.startsWith('entnehmen_')) { const art = id.slice(10), H = world.herden[art], D = HERDE[art];
      if (rng(world) < 0.7 * (H.wild || 0)) { H.wild = clamp((H.wild || 0) + 0.05); msg = `Die ${D.name} sind zu scheu, du bekommst sie nicht zusammen. Öfter nach ihnen sehen macht sie vertrauter.`; }
      else { const k = Math.max(1, Math.round((H.n + H.jung) * 0.2)); let ess = 0; for (let j = 0; j < k; j++) { herdeWeg(world, art, j < 1 ? 'schlachten' : 'abgeben', true); if (j < 1) ess++; }
        H.wild = clamp((H.wild || 0) + 0.1); msg = `Du hast ${k} ${k === 1 ? D.eins : D.name} herausgenommen. ${ess ? 'Eines schlachtest du, ' : ''}${k - ess > 0 ? `${k - ess} nehmen andere Höfe.` : ''} Die anderen sind jetzt etwas scheuer.`; } }
    if (id === 'nachsehen') { world.gesehen = world.year * 4 + world.season;
      msg = freiH(world).map(([art, H]) => { H.wild = Math.max(0, (H.wild || 0) - 0.2); const sa = (world.satt || {})[art], z = sa == null ? '' : sa >= 0.8 ? 'gut genährt' : sa >= 0.6 ? 'etwas mager' : 'abgemagert';
        return `${H.n + H.jung} ${HERDE[art].name}${H.jung ? `, davon ${H.jung} junge` : ''}${z ? ', ' + z : ''}${H.wild > 0.6 ? ', sehr scheu' : H.wild > 0.3 ? ', etwas scheu' : ''}`; }).join('. ') + '.'; }
    if (id === 'freiheu_an') { world.freiHeu = true; msg = 'Im Winter bringst du Heu ins Tal, solange das Lager reicht.'; }
    if (id === 'freiheu_aus') { world.freiHeu = false; msg = 'Die Herden leben im Winter von dem, was im Tal steht.'; }
    if (id === 'scheren') { const H = world.herden.schaf;
      if (H.frei && rng(world) >= 1 - 0.7 * (H.wild || 0)) { H.wild = clamp((H.wild || 0) + 0.05); msg = 'Die halbwilden Schafe lassen dich nicht heran. Mit Hund und Helfern ginge es, oder wenn sie dir vertrauter wären.'; }
      else { H.schur = world.year; let nN = 0; for (const e of ELEMENTS) { const a = fluss(world, { tier: 'schaf' }, { lager: 'kompost' }, e, tiere(world).schaf[e] * 0.04, 'wolle'); if (e === 'N') nN = a; }
        world.kompost = (world.kompost || 0) + nN / CONTENT.kompost.N; msg = 'Die Schafe sind geschoren. Wolle ist fast reines Eiweiß und reich an Stickstoff: Auf dem Kompost oder als Mulch wird sie langsam zu Dünger.'; } }
    if (id.startsWith('schlachten_')) msg = herdeWeg(world, id.slice(11), 'schlachten');
    if (id.startsWith('abgeben_')) msg = herdeWeg(world, id.slice(8), 'abgeben');
    if (id.startsWith('herde_abgeben_')) msg = herdeAbgeben(world, id.slice(14));
    if (id === 'huehner_abgeben') msg = huehnerAbgeben(world);
    if (id === 'gelege') { t.insel = true; msg = 'Du gehst langsam über die Fläche. Ein Kiebitz fliegt auf, ruft und stürzt dir im Gaukelflug entgegen. Dort, wo er aufflog, liegen vier gefleckte Eier in einer flachen Mulde, die Spitzen nach innen. Du steckst zwei Stäbe daneben und gehst wieder. ' + (t.t === 'acker' ? 'Der Lohnunternehmer fährt mit der Maschine einen Bogen um die Stäbe.' : 'Wer hier mäht, lässt um die Stäbe eine Insel stehen.'); }
    if (id === 'auslauf') { t.auslauf = true; t.fence = true; msg = 'Der Auslauf steht. Die Hühner laufen gleich hinüber und scharren im Gras.' + msg; }
    if (id === 'brut_an') { world.hof.brut = true; msg = 'Du lässt die Eier liegen. Im Frühling wird eine Henne glucken.'; }
    if (id === 'brut_aus') { world.hof.brut = false; msg = 'Du sammelst die Eier wieder ein.'; }
    if (id === 'huhn_schlachten') msg = huhnWeg(world, t, 'schlachten');
    if (id === 'huhn_abgeben') msg = huhnWeg(world, t, 'abgeben');
    if (id === 'zaun') { t.fence = true; msg = (t.t === 'hecke' || t.garten ? 'Der Zaun steht. Die Rehe werden anderswo fressen.' : 'Der Zaun steht. Rehe, Hirsche und Weidetiere bleiben draußen, was hier keimt, wächst ohne Verbiss auf.') + msg; }
    if (id === 'zaun_weg') { delete t.fence; msg = 'Der Zaun ist abgebaut. Die alten Pfosten bleiben am Rand liegen und vermodern, ihr Holz steckt längst im Boden der Fläche. Die Tiere können wieder herein.' + msg; }
    updateWater(world);
    if (a.lassen) msg += ersteLassen ? ` Lassen ist leichter als Tun: In dieser Jahreszeit kannst du noch ${LASSEN_FREI} Flächen so lassen, ohne Kraft.` : kost === 0 ? ` Ohne Kraft. ${world.lassen.frei ? `Noch ${world.lassen.frei} in dieser Jahreszeit.` : 'Das war die letzte freie in dieser Jahreszeit.'}` : '';
    return { ok: true, msg: msg.trim() };
  }

  // Deuten: Was die bekannten Pflanzen und Tiere über den Boden erzählen
  function deutung(world, i) {
    const t = world.tiles[i], lv = sk(world, 'deuten'); if (!lv || t.t === 'bach') return null;
    const cells = zoomCells(world, i), cnt = {};
    for (const c of cells) if (c.c !== 'gras' && PLANTS[c.c] && PLANTS[c.c].z && (world.seenPlants || {})[c.c]) cnt[c.c] = (cnt[c.c] || 0) + 1;
    const ks = Object.keys(cnt); const out = [];
    if (ks.length) {
      const tot = ks.reduce((a, k) => a + cnt[k], 0), avg = ax => ks.reduce((a, k) => a + PLANTS[k].z[ax] * cnt[k], 0) / tot;
      const N = avg('N'), F = avg('F'), R = avg('R');
      const top = ks.sort((a, b) => cnt[b] - cnt[a]).slice(0, 3).map(k => PLANTS[k].name).join(', ');
      let txt = `${N < 3.5 ? 'stickstoffarm' : N < 6 ? 'mittel mit Stickstoff versorgt' : 'stickstoffreich'}, ${F < 4 ? 'trocken' : F < 6.5 ? 'frisch' : 'feucht bis nass'}`;
      if (lv >= 2) txt += `, ${R < 4 ? 'sauer' : R < 5.5 ? 'mäßig sauer' : R < 7 ? 'etwa neutral' : 'kalkreich'}`;
      out.push(`Die Pflanzen deuten auf: ${txt} (nach ${top}).`);
    } else out.push('Hier wächst nichts, was du schon deuten kannst.');
    if (lv >= 3) {
      const sm = suitMap(world);
      if (world.book.schnecke && sm.m.schnecke[i] > 0.3) out.push('Gehäuseschnecken: Hier ist Kalk im Boden.');
      if (world.book.regenwurm) out.push(sm.m.regenwurm[i] > 0.45 ? 'Viele Regenwurmhäufchen: humusreich und nicht sauer.' : sm.m.regenwurm[i] < 0.15 ? 'Kaum Regenwürmer: sauer, gestört oder arm an Humus.' : 'Einige Regenwürmer.');
      if (world.book.saftlinge && sm.m.saftlinge[i] > 0.2) out.push('Saftlinge: altes, lange ungedüngtes Grünland.');
    }
    return out;
  }

  // Wo könnte noch Unbekanntes zu hören sein? (Lauschen 3)
  function hintTiles(world) {
    if (sk(world, 'lauschen') < 3) return [];
    const sm = suitMap(world), score = world.tiles.map(() => 0);
    for (const s of SPECIES) if (!world.book[s.id] && world.pops[s.id] >= 1 && s.when.includes(world.season)) sm.m[s.id].forEach((v, i) => score[i] += v);
    return score.map((v, i) => [v, i]).filter(x => x[0] > 0.2).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
  }

  // ---------- Zusammenhänge: was man entdeckt hat, wird im Feldbuch gesammelt ----------
  const ZUS = {
    kreislauf: { t: 'Stoffe im Kreislauf', x: 'Stickstoff, Phosphor und Kalium liegen frei im Boden, in Pflanzen, Streu, Humus, Holz und Totholz. Sie wandern zwischen diesen Vorräten. Einiges kommt von außen dazu, einiges geht hinaus. Kein Kreislauf ist ganz dicht.', when: w => w.year >= 2 },
    streu: { t: 'Streu und Humus', x: 'Was Pflanzen fallen lassen, wird Streu. Bodenleben zersetzt sie schnell und macht die Stoffe wieder frei, ein Teil wird zu Humus. Humus ist der große, langsame Vorrat eines Bodens: Er gibt jedes Jahr nur wenig frei und puffert so schlechte und gute Jahre.', when: w => Object.keys(w.seenPlants || {}).length >= 3 },
    heu: { t: 'Heu trägt Nährstoffe hinaus', x: 'Wer mäht und das Heu abfährt, nimmt der Wiese jedes Jahr Stickstoff, Phosphor und Kalium. So werden Wiesen mager und artenreich. Früher ging das Heu in den Stall, der Mist auf die Äcker: Die Wiesen wurden ärmer, die Äcker reicher. Die Nährstoffe verschwinden nicht, sie landen woanders.', when: w => w.nBudget && w.nBudget.detail && (w.nBudget.detail.N.ab.heu || 0) > 0.5 },
    mulch: { t: 'Mulch hält Nährstoffe am Ort', x: 'Bleibt das Mahdgut liegen, wird es Streu und gibt seine Stoffe an dieselbe Fläche zurück. Die Wiese bleibt offen, magert aber nicht ab.', when: w => w.heu === 'liegen' },
    liebig: { t: 'Der knappste Stoff begrenzt', x: 'Pflanzen brauchen Stickstoff, Phosphor und Kalium in einem bestimmten Verhältnis. Fehlt einer, wachsen sie nur so weit, wie er reicht, egal wie viel von den anderen da ist. Der Rest bleibt im Boden und kann ausgewaschen werden.', when: w => sk(w, 'beobachten') >= 5 },
    ph: { t: 'Der pH formt, was wächst', x: 'Regen und Stickstoffdünger versauern den Boden, Kalk, Verwitterung, basenreiches Laub und Regenwürmer puffern. Vom pH hängt ab, ob Phosphor verfügbar ist, ob Knöllchenbakterien arbeiten und welche Pflanzen wachsen. Die wiederum verändern den pH weiter.', when: w => sk(w, 'beobachten') >= 4 || sk(w, 'deuten') >= 2 },
    erosion: { t: 'Erde wandert', x: 'Regen trägt offenen Boden ab, mit ihm Phosphor. Im Bach füttert dieser Phosphor die Algen. Grünstreifen und Hecken fangen die Erde ab und werden selbst reicher.', when: w => !!w.sawErosion },
    sukzession: { t: 'Aus Brache wird Wald', x: 'Ohne Mahd, Beweidung oder Feuer kommen auf offenen Flächen Sträucher auf, später Bäume. Welche, hängt davon ab, wer die Samen bringt und worauf sie fallen.', when: w => !!w.sawSuccession },
    knoellchen: { t: 'Knöllchen binden Luft', x: 'Leguminosen wie Klee, Wicke und Ginster und die Schwarzerle tragen an ihren Wurzeln Bakterien oder Strahlenpilze, die Stickstoff aus der Luft binden. Sie brauchen dafür genug Phosphor und einen nicht zu sauren Boden.', when: w => ['rotklee', 'hornklee', 'weissklee', 'vogelwicke', 'erle', 'ginster'].some(k => (w.seenPlants || {})[k]) },
    kot: { t: 'Fressen ist Umlagern', x: 'Tiere fressen an einer Stelle und lassen ihren Kot an einer anderen. Rehe tragen so Nährstoffe aus dem Offenen an die Gehölzränder, wo Brennnesseln wachsen. In trockenen Jahren kommen sie öfter ans Wasser und lassen auch dort etwas zurück.', when: w => !!w.book.reh },
    todverderben: { t: 'Tod und Verderben', x: 'Wird eine Art sehr häufig, findet ihr Futter nicht mehr für alle, und Parasiten, Pilze und Krankheiten springen leicht von einem Tier zum nächsten. Dann bricht der Bestand ein, und mit ihm werden auch die Erreger knapp. Das Tal regelt sich so, ohne dass jemand eingreift. Je mehr Räuber und Gegenspieler eine Art hat, desto lockerer bleibt ihr Bestand und desto seltener bricht er so heftig ein. Die Toten werden Futter für andere und Streu.', when: w => (w.seucheSeen || 0) > 0 },
    futter: { t: 'Futter begrenzt', x: 'Jede Art wird nur so zahlreich, wie sie Futter findet. Räuber, die mehr fressen wollen, als bei ihrer Beute nachwächst, werden weniger, bis die Beute sich erholt. So folgen Marienkäfer den Blattläusen und Libellen den Mücken. Bienen und Hummeln brauchen Blüten: Wo wenig blüht, bleiben sie hungrig.', when: w => (w.hungerSeen || 0) > 0 || (w.year >= 6 && !!w.satt && Object.values(w.satt).some(v => v < 0.7)) },
    herden: { t: 'Herden und Weiden', x: 'Weidetiere fressen im Sommer auf der Weide und im Winter Heu. Was sie fressen, kommt als Mist zurück, auf die Weide oder über den Stall in den Kompost. Mit Milch und Fleisch verlassen Nährstoffe die Weide. Stehen sie Jahr für Jahr auf derselben Fläche, sammeln sich Wurmlarven im Gras. Eine Weide ruhen zu lassen unterbricht den Kreislauf. Im freien Lauf finden sie mehr, aber auch Wolf und Fuchs finden sie leichter. Ziegen halten Hecken offen, Schweine wühlen den Boden um.', when: w => !!w.herden && Object.values(w.herden).some(h => h.n > 0) },
    huehner: { t: 'Hühner im Kreislauf', x: 'Hühner scharren nach Würmern, Käfern und Schnecken und fressen Grünes. Ihr Mist ist sehr reich: Im Kompost wird er Dünger, auf einem zu kleinen Auslauf wird er zu viel, dann wachsen Brennnesseln. Mit Hahn brüten die Hennen Küken aus, die Hälfte davon sind Hähne, und mehrere Hähne vertragen sich schlecht. Füchse und Marder holen sich, was ungeschützt ist. Was du nicht isst oder abgibst, regelt sich über Hunger, Enge und Krankheit.', when: w => !!w.hof && w.year >= 2 },
    pilzarten: { t: 'Pilze kennen', x: 'Was im Herbst aus dem Boden kommt, ist nur der Fruchtkörper. Der Pilz selbst lebt als feines Geflecht im Boden oder im Holz. Manche leben mit Bäumen zusammen und gehören zu bestimmten Wirten, wie Birkenpilz und Fliegenpilz zur Birke. Andere zersetzen Streu, Mist oder Holz, und einige leben als Parasiten von Bäumen. Im Spiel lernst du ihre Namen. Draußen gilt: Nur essen, was eine Fachkundige sicher bestimmt hat. Manche giftige Pilze sehen essbaren zum Verwechseln ähnlich.', when: w => Object.keys(w.pilze || {}).length >= 1 },
    gestein: { t: 'Drei Vorräte im Boden', x: 'Phosphor und Kalium liegen im Boden in drei Vorräten. Der größte steckt im Gestein und wird über Jahrhunderte langsam frei, in saurem Boden etwas schneller. Ein zweiter ist festgelegt: Phosphor bindet an Eisen und Aluminium, in Kalkboden an Kalk, Kalium sitzt zwischen Tonschichten. Nur ein kleiner Teil ist frei für die Pflanzen. Dünger, der festgelegt wird, kommt erst nach Jahren wieder frei. Pilze und Wurzeln lösen mit Säuren etwas aus den beiden großen Vorräten.', when: w => w.year >= 4 },
    kreislauf: { t: 'Reiche und arme Wälder', x: 'Wälder auf phosphorreichem Gestein holen mit Wurzeln und Pilzen Phosphor aus den Mineralen in den Kreislauf. Wälder auf armem Gestein, hier dem Sandstein, halten fest, was sie haben: Die Streu zerfällt langsamer und bleibt als dicke Schicht liegen, feine Wurzeln und Pilze wachsen in sie hinein und holen Phosphor heraus, bevor er frei wird und versickert. Forschende nennen das Erwerben und Wiederverwerten.', when: w => w.tiles.some(t => (t.pArm || 0) > 0.5) },
    teichzustand: { t: 'Klar oder trüb', x: 'Ein flacher Teich kann klar sein, voller Wasserpflanzen, oder grün und trüb von Algen. Beide Zustände halten sich selbst: Pflanzen binden Nährstoffe und verstecken Wasserflöhe, die Algen fressen; Algen nehmen den Pflanzen das Licht. Jeder Teich hat seine eigenen Fische und seine eigene Geschichte. Fischfreie Teiche sind die Kinderstuben der Frösche und Libellen. Phosphor, Wärme und viele kleine Fische schieben zum Trüben, Hechte, Schatten und weniger Phosphor zurück zum Klaren. Sauerstoffarmer Schlamm gibt gespeicherten Phosphor wieder ab, darum erinnert sich ein Teich an früheren Dünger noch Jahre später. Kein Zustand ist der richtige, beide haben ihre Bewohner.', when: w => w.tiles.some(t => t.teich && t.teich.klar < 0.5) },
    weidelandschaft: { t: 'Halbwilde Herden', x: 'Herden, die das ganze Jahr im Tal leben, fressen im Sommer, was wächst, und im Winter, was stehen geblieben ist. Der Winter bestimmt, wie viele das Tal trägt. Wo sie viel fressen, bleibt es offen; Dornensträucher meiden sie, und in deren Schutz wachsen junge Bäume auf. Ob große Pflanzenfresser früher ein offenes Mosaik aus Weide, Gebüsch und Hainen gehalten haben, ist unter Ökologen umstritten. Es sind Haustiere: Rinder brauchen beim Kalben manchmal Hilfe, Schafe die Schur. Sie kennen dich, solange du nach ihnen siehst.', when: w => freiH(w).length > 0 },
    forst: { t: 'Forst und Wald', x: 'Ein Forst ist ein Wald, der für Holz gepflanzt wurde, oft aus einer Art und einem Alter. Er wächst schnell, aber Sturm, Dürre und Käfer treffen ihn hart, weil alle Bäume gleich sind. Mit den Stämmen verlassen Stoffe das Tal, und das Totholz von morgen. Äste, Nadeln und Reisig tragen die meisten Nährstoffe, wenn sie liegen bleiben, bleibt viel im Boden. Auch ein Forst ist ein Ökosystem: Heidelbeeren, Pilze und Spechte leben darin.', when: w => w.tiles.some(t => t.forst) },
    hoehlen: { t: 'Eine Kette von Höhlen', x: 'Spechte zimmern Höhlen in totes und altes Holz. Nach ihnen ziehen Kleiber, Meisen, Fledermäuse und Hornissen ein. Hohle alte Bäume beherbergen Käfer wie den Eremiten, der seinen Baum kaum je verlässt. Jede Höhle braucht Jahrzehnte, ein alter Baum Jahrhunderte. Was gefällt und aufgeräumt wird, nimmt die ganze Kette mit.', when: w => (w.pops.buntspecht || 0) >= 1 },
    wege: { t: 'Wege', x: 'Wo oft gegangen und gefahren wird, verdichtet sich der Boden. Regen läuft ab und nimmt Erde mit. Am Rand ist es warm und hell: Breitwegerich und Vogelknöterich vertragen den Tritt, Sandbienen graben in der festen Erde. Tiere machen eigene Wege, Rehe ihren Wechsel, Kühe Pfade am Hang. Ungenutzte Wege wachsen zu.', when: w => w.tiles.some(t => (t.weg || 0) > 0.05) },
    mosaik: { t: 'Ein Mosaik, das wandert', x: 'Kein Wald steht für immer. Stürme werfen Bäume, Käfer töten Fichten in trockenen Jahren, alte Bäume brechen zusammen. In der Lichtung keimt, was Licht braucht, und nach Jahrzehnten ist dort wieder Wald, während anderswo eine neue Lücke aufgeht. Rehe und Hirsche bremsen das Zuwachsen, Dornen schützen junge Bäume vor ihnen. Hochwasser und Biber setzen die Aue immer wieder zurück. Die Anteile bleiben ähnlich, aber die Flächen wandern. Ökologen nennen das Mosaik-Zyklus.', when: w => w.tiles.some(t => t.lichtung) },
    biberwelt: { t: 'Der Biber baut', x: 'Hinter einem Biberdamm steigt das Wasser. Aus Bach wird Teich, aus Wiese Sumpf, Bäume, die keine Nässe vertragen, sterben ab und bleiben als Totholz stehen. Schlamm und Nährstoffe setzen sich ab, das Wasser flussab wird klarer. Wenn das Weichholz verbraucht ist, zieht der Biber weiter, der Teich verlandet, und es entsteht eine Biberwiese, die wieder zuwächst. Für die Maschinen auf den Äckern ist er ein Problem, für Frösche, Libellen und den Eisvogel ein Gewinn. Ein Rohr durch den Damm ist ein Kompromiss.', when: w => (w.pops.biber || 0) >= 0.5 },
    mast: { t: 'Mastjahre', x: 'Buchen und Eichen tragen nicht jedes Jahr gleich viel, sondern alle paar Jahre auf einmal sehr viel, und alle Bäume einer Gegend zugleich. In normalen Jahren fressen Eichhörnchen, Häher, Mäuse und Wildschweine fast alles. In einem Mastjahr kommen sie nicht hinterher, und es bleiben genug Samen zum Keimen. Danach folgt ein Mäusejahr, und ein Jahr später haben Füchse, Bussarde und Käuze viele Junge. Mit den Mäusen kommen auch die Zecken: Ihre Larven saugen an Mäusen, ein Jahr später stechen sie als Nymphen. Mastjahre scheinen auf warme, trockene Sommer zu folgen und in den letzten Jahren häufiger zu werden. Eine Vermutung: Wo Menschen oft gehen, kommen Tiere mit großer Fluchtdistanz seltener, und es bleibt mehr liegen. Gejagte Tiere halten mehr Abstand, Tiere, die dich kennen, weniger.', when: w => w.mastJahr != null && w.year >= w.mastJahr },
    mitessen: { t: 'Wer mitisst', x: 'An den Bohnen saugen Blattläuse, an ihnen fressen die Larven der Schwebfliegen und Marienkäfer, an denen Meisen und Spinnen. Schnecken fressen Salat, Igel, Laufkäfer und Drosseln fressen Schnecken. Was in einem Jahr viele Blattläuse hat, hat im nächsten viele Marienkäfer. Je mehr hier leben, desto kleiner und gleichmäßiger ist der Anteil, den andere von deiner Ernte nehmen. Gut und schlecht sind hier keine Eigenschaften von Tieren, sondern Momente in einem Netz.', when: w => w.tiles.some(t => t.garten && t.garten.jahre >= 1) },
    abschauen: { t: 'Abschauen statt überzeugen', x: 'Täler schauen einander ab, was sie sehen und was zu ihren Werten passt: volle Speicher, ordentliche Felder, wenig Arbeit, Vögel, klares Wasser, Gesundheit. Wenige probieren früh, viele warten, bis es bei mehreren trägt, manche nie. Was sich für ein Tal nicht bewährt, nimmt es zurück. Überzeugen lässt sich niemand, aber gesehen und gehört werden kann man.', when: w => (w.chronicle || []).some(r => r.gegend && r.gegend.length) },
    verbund: { t: 'Im Verbund der Täler', x: 'Viele Arten leben nicht in einem Tal allein, sondern in mehreren, und wandern zwischen ihnen. Verschwinden sie aus einem Tal, kommen sie aus einem anderen wieder, solange es sie dort noch gibt. Je ähnlicher die Täler werden, desto eher verschwindet eine Art aus allen zugleich, oft erst Jahrzehnte später.', when: w => !!w.umland },
    grosserSee: { t: 'Was die Bäche forttragen', x: 'Nitrat und Phosphor aus allen Tälern sammeln sich im großen See. Wird es zu viel, wachsen Algen, sinken ab und werden zersetzt, dabei verbraucht sich der Sauerstoff in der Tiefe. Ohne Sauerstoff löst sich Phosphor aus dem Schlamm und düngt den See weiter. Darum erholt er sich langsamer, als er gekippt ist.', when: w => !!w.umland },
    korn: { t: 'Korn braucht jemanden, der sät', x: 'Wilde Gräser streuen ihre Körner aus, und die Körner warten im Boden auf ihre Zeit. Kulturgetreide hat beides verloren: Die Ähre hält die Körner fest, bis jemand drischt, und was ausfällt, keimt sofort. Ohne Menschen verschwindet es nach ein, zwei Jahren. Roggen und Hafer kamen einst als Mitläufer in Emmer- und Gerstenfeldern nach Norden und wurden dort angebaut, wo sie mit Kälte und armem Boden besser zurechtkamen als ihre Gastgeber.', when: w => w.tiles.some(t => t.garten && t.garten.beete.some(k => GARTEN[k].getreide)) },
    standort: { t: 'Jede Art hat ihren Ort', x: 'Roggen kommt mit Sand, Kälte und saurem Boden zurecht, Dinkel mit rauem Klima und Kalk. Hafer braucht Wasser und mag es kühl. Hirse, Hanf und Sonnenblume lieben Wärme und kommen mit Trockenheit aus, vertragen aber keine Nässe. Hier liegt der Kalkhang nach Süden und ist warm, der Sandsteinhang nach Norden, und im Talgrund sammelt sich kalte, feuchte Luft. Wo von außen gedüngt und bewässert wird, gleichen sich die Orte an.', when: w => w.tiles.some(t => t.garten && t.garten.beete.some(k => GARTEN[k].st && GARTEN[k].korn)) },
    begleiter: { t: 'Die Begleiter des Korns', x: 'Kornblume, Klatschmohn, Kamille und Acker-Rittersporn kamen vor Jahrtausenden mit dem Getreide. Sie keimen, wenn der Boden im Herbst oder Frühling offen liegt, und streuen ihre Samen vor der Ernte. Auf Kalk wachsen andere als auf Sand. Viele keimen im Herbst und brauchen Wintergetreide. Mit viel Dünger und dichten Beständen verschwinden sie, die Samen von Mohn und Kamille warten Jahrzehnte im Boden, die der Kornblume nur wenige Jahre.', when: w => w.tiles.some(t => t.garten && HERBS.some(k => PLANTS[k].seg && ((t.pl || {})[k] || 0) > 0.03)) },
    gemenge: { t: 'Zusammen gesät', x: 'Hafer stützt Erbsen, die allein in nassen Sommern umfallen, und die Erbsen holen Stickstoff aus der Luft. Leindotter füllt die Lücken zwischen Erbsen oder Lein. Jede Art trägt im Gemenge weniger als allein, zusammen tragen sie auf derselben Fläche meist etwas mehr, weil sie Licht, Wasser und Boden verschieden nutzen. Für anderes bleibt dann weniger Platz.', when: w => w.tiles.some(t => t.garten && t.garten.beete.some(k => GARTEN[k].teile)) },
    phytin: { t: 'Was im Korn gebunden ist', x: 'Vollkorn ist reich an Eisen, Zink und Calcium, aber viel davon hängt an Phytinsäure, dem Phosphorspeicher des Samens, und bleibt so auch im Darm gebunden. In der milden Säure eines lange geführten Sauerteigs spaltet ein Enzym aus dem Korn selbst, die Phytase, die Phytinsäure auf. Was der Same für seine Keimung gespeichert hat, wird dann für dich frei.', when: w => !!(w.koerper && w.koerper.diet && (w.koerper.diet.korn || 0) > 0.03) },
    nachbarn: { t: 'Gute Nachbarn', x: 'Viele Tabellen über gute und schlechte Nachbarn im Beet sind Gärtnerwissen, das sich kaum belegen lässt. Was sich zeigt: Bohnen und Klee bringen Stickstoff auch für die Nachbarn. Große Blätter beschatten Niedriges. Unter Walnussbäumen wachsen Kartoffeln schlecht, weil die Blätter Juglon abgeben. Wer jedes Jahr dieselbe Familie an denselben Ort setzt, füttert die, die von ihr leben. Blüten dazwischen halten die, die von Blattläusen leben. Namen wie Waldgarten beschreiben nur, wie eine Pflanzung gerade aussieht, und ändern sich mit ihr.', when: w => w.tiles.some(t => t.garten && t.garten.beete.length >= 3) },
    eigenkreis: { t: 'Der eigene Kreislauf', x: 'Ohne Komposttoilette verlässt alles, was du isst, das Tal, und mit ihm Stickstoff, Phosphor und Kalium. Mit ihr bleibt es hier: Der Urin trägt den größten Teil des Stickstoffs und Kaliums und kann nach einigen Monaten Lagerung verdünnt auf die Beete. Der Rest rottet in einer Kammer, die zwei Jahre ruhen muss, bis Erreger und Wurmeier abgestorben sind. Auch was du kaufst, kommt so ins Tal: Gekaufte Nahrung wird zu Dünger von außen.', when: w => !!w.klo },
    b12kette: { t: 'B12 durchs Gestein', x: 'Vitamin B12 bilden nur Mikroben. Im Pansen von Kühen, Schafen und Ziegen brauchen sie dafür Kobalt, das aus dem Gestein über das Gras kommt. Unsere eigenen Darmbakterien bilden auch etwas B12, aber erst im Dickdarm, wo wir es nicht mehr aufnehmen können. Wir scheiden den Stoff aus, den wir brauchen. Er geht an andere weiter, bis er über Gras, Tier und Milch zurückkommt.', when: w => !!w.koerper && w.year >= 2 },
    sonnenumweg: { t: 'Der Umweg über die Sonne', x: 'Vitamin D bildet die Haut im Sonnenlicht, aber im Winter steht die Sonne hier zu tief. Pilze bilden es aus Ergosterol, wenn sie in der Sonne liegen, Hühner mit Auslauf legen Eier mit mehr Vitamin D. An der Sonne kommt man nicht vorbei, man nimmt sie nur über einen Umweg. Und wer seinen Hühnern Auslauf gibt, tut damit auch sich selbst etwas Gutes.', when: w => !!w.koerper && w.year >= 3 },
    mahd: { t: 'Wie oft und wann', x: 'Gräser tragen ihren Wachstumspunkt unten am Halm und treiben nach jedem Schnitt neu aus. Rosetten wie Löwenzahn und Gänseblümchen liegen unter der Klinge. Hohe Stauden wie Mädesüß verschwinden mit der Mahd. Auf fettem Boden schließt sich das Gras zwischen den Schnitten schnell und nimmt den Kräutern das Licht. Am artenreichsten sind Wiesen, die ein- bis zweimal gemäht werden, der erste Schnitt nach der Samenreife. Wer früh und oft mäht, bekommt viel Futter und eine Wiese aus Gras und Löwenzahn, und die Lerchennester gehen verloren. Nasse Wiesen wurden früher oft nur im Herbst gemäht, als Einstreu für den Stall: Auf diesen Streuwiesen leben Teufelsabbiss, Scheckenfalter und Bekassine.', when: w => w.year >= 3 },
    pilzmarkt: { t: 'Der Pilzmarkt', x: 'Pflanzen geben Pilzen Zucker, Pilze bringen Phosphor und Wasser, im Wald auch Stickstoff, den sie aus Humus und engen Poren holen, wo keine Wurzel hinkommt. Mit ihren Säuren lösen manche sogar Phosphor und Kalium aus Gesteinskörnern und aus Phosphor, der an Eisen, Aluminium oder Kalk festgelegt ist. In trockenen Jahren helfen sie den Pflanzen an Wasser zu kommen. Je knapper ein Nährstoff, desto mehr zahlen die Pflanzen. Wird viel gedüngt, lohnt sich der Handel nicht mehr, und die Pilze ziehen sich zurück.', when: w => w.tiles.some(t => (t.pilzP || 0) > 0.002) && w.year >= 4 },
    pilznetz: { t: 'Das Pilznetz', x: 'Unter Wald und Hecken verbinden Pilzfäden die Wurzeln vieler Pflanzen. Ein wenig Phosphor und Stickstoff kann darüber von reichen zu armen Stellen wandern, und die Pilze behalten ihren Teil. Wie viel das ist, ist umstritten. Dass alte Bäume gezielt ihre Jungen füttern, ist nicht belegt. Eine Übersichtsarbeit von 2023 fand, dass viele Studien zum „Wood Wide Web“ überinterpretiert wurden. Hier fließt darum nur wenig, wie es Diffusion und ein Markt tun würden.', when: w => w.tiles.some(t => (t.netz || 0) >= 4) && w.year >= 5 },
    erbe: { t: 'Das Erbe', x: 'Über Hunderttausende Jahre haben Menschen gejagt, gefischt und gesammelt, als ein Räuber unter vielen. Wer jagt, nimmt sich aus dem Tal, was sonst Wolf, Krankheit oder Hunger genommen hätten. Die Tiere merken es: Rehe werden scheuer, bleiben nicht lange an einer Stelle und verbeißen weniger junge Bäume. Was vom Tier bleibt, holen sich Fuchs, Krähe und Bussard, der Rest wird Streu. Fisch und Fleisch bringen, was Pflanzen kaum haben, etwa Vitamin B12.', when: w => !!w.erbe },
    traeger: { t: 'Eimer und Tropfen', x: 'Ein Reh frisst im Jahr ein Vielfaches seines Körpers und trägt es in wenigen großen Lasten weiter. Insekten tragen jedes für sich fast nichts, aber es sind unzählige, und Bienen und Hummeln fliegen von den Blüten bis zu ihren Nestern in Totholz, Brachen und Säumen. Regenwürmer und Mäuse tragen kaum weg. Sie setzen um, wo sie leben, und machen Nährstoffe schneller wieder frei. Wenn ein Tier gefressen wird, wandert sein Körper weiter. Stirbt es einfach, wird es dort zu Streu, wo es lebte.', when: w => w.year >= 3 && !!w.tierFluss },
    schlupf: { t: 'Der Bach kommt an Land', x: 'Mückenlarven fressen im Bach Algen und Reste. Wenn sie schlüpfen, fliegen sie ans Ufer, werden von Spinnen, Libellen, Fröschen und Vögeln gefressen oder sterben dort. So kommt ein Teil von dem, was der Bach mitnimmt, wieder an Land, vor allem an die Ufer.', when: w => !!w.book.muecke },
    nahrungsnetz: { t: 'Fressen und gefressen werden', x: 'Was stirbt, ist Futter für andere. Laufkäfer fressen Schnecken und Würmer, Turmfalken Mäuse, Vögel Insekten. Was niemand frisst, zersetzen Pilze und Bodenleben. Ein Körper wandert so von Tier zu Tier, und mit ihm Stickstoff, Phosphor und Zucker. Am Ende atmet jedes Glied etwas davon als CO₂ aus.', when: w => !!(w.book.laufkaefer || w.book.turmfalke || w.book.kreuzspinne) },
    totholz: { t: 'Totholz lebt', x: 'Abgestorbenes Holz wird von Pilzen und Käfern langsam zersetzt. Es ist Wohnung für viele Arten und gibt seine Stoffe über Jahre zurück an den Boden.', when: w => !!w.book.pilze },
    mykorrhiza: { t: 'Pilze und Wurzeln', x: 'Viele Pilze leben mit Gehölzen zusammen. Sie holen Wasser und Phosphor aus dem Boden und bekommen dafür Zucker. Viel Dünger löst diese Verbindung.', when: w => !!w.book.mykorrhiza },
    zeiger: { t: 'Pflanzen als Messgeräte', x: 'Jede Pflanze wächst am besten bei bestimmten Bedingungen. Wer weiß, was wo wächst, kann den Boden lesen, ungefähr, aber ohne Gerät.', when: w => sk(w, 'deuten') >= 1 },
    spritz: { t: 'Abdrift', x: 'Spritzmittel bleiben nicht auf dem Acker. Sie wehen an die Ränder, treffen dort Insekten und Wildkräuter, und den Vögeln fehlt dann Futter für die Jungen. Hecken fangen einen Teil ab.', when: w => !!w.sawSpray },
    wetter: { t: 'Gute und schlechte Jahre', x: 'Regen und Licht kommen von außen und sind jedes Jahr anders. In trockenen Jahren wachsen Pflanzen auf Sand und flachgründigem Kalk schlechter, am Bach kaum. Nasse Jahre waschen mehr Nitrat aus, Starkregen schwemmt Erde ab. Insekten mögen helle Jahre, Schnecken, Frösche und Pilze nasse. Weil verschiedene Flächen verschieden antworten, wächst in fast jedem Jahr irgendwo etwas gut.', when: w => (w.wetterHist || []).some(h => h.art || h.regen < 0.87 || h.regen > 1.13) },
    nachduerre: { t: 'Nach der Trockenheit kommt das Nitrat', x: 'In einem trockenen Jahr nehmen Pflanzen weniger auf, und Nitrat bleibt im Boden. Kommt danach ein nasses Jahr, wäscht der Regen es aus. Der Bach zeigt dann, was im Jahr davor geschah.', when: w => { const h = w.wetterHist || []; return h.length > 1 && h[0].regen > 1.08 && h[1].regen < 0.87; } },
    wasser: { t: 'Wasser kreist auch', x: 'Regen fällt, versickert, fließt zum Bach oder steigt durch die Pflanzen wieder auf. Ein großer Baum verdunstet an einem heißen Tag Hunderte Liter über seine Blätter. Pflanzen und Tiere bestehen größtenteils aus Wasser: Kräuter zu mehr als drei Vierteln, Säugetiere zu etwa zwei Dritteln. Die Tiere trinken an Bach und Teich. Ob es regnet, entscheidet das Wetter weit über dem Tal. Über großen Wäldern helfen Duftstoffe der Bäume, Pilzsporen und Bakterien, dass sich Wolken und Regentropfen bilden. Ein Tal wie dieses macht vor allem sein eigenes Kleinklima: Tau, Nebel am Bach, kühle Luft unter Bäumen.', when: w => (w.wetterHist || []).length >= 2 },
    zucker: { t: 'Zucker treibt alles an', x: 'Pflanzen machen aus Licht, Wasser und CO₂ Zucker, gespeicherte Energie. Die Hälfte verbrennen sie selbst, ein Teil geht über die Wurzeln an Pilze und Bodenleben, der Rest wird Blatt, Holz und Frucht. Jedes Lebewesen veratmet Zucker wieder zu CO₂ und Wärme. Nährstoffe kreisen, Energie fließt hindurch. Auch die Zellwände der Pilze sind aus einem Zucker, dem Chitin. Manche Bakterien machen Zucker sogar ohne Licht, aus chemischer Energie, doch im Boden eines Tals ist das ein winziger Beitrag.', when: w => w.year >= 3 },
    cn: { t: 'Kohlenstoffreiches bindet Stickstoff', x: 'Holz und Stroh haben viel Kohlenstoff und wenig Stickstoff. Wenn Bodenleben sie zersetzt, braucht es Stickstoff aus dem Boden, um daraus Humus zu machen. Eine Weile fehlt er dann den Pflanzen. Deshalb zersetzt sich Totholz so langsam, und deshalb ist Waldboden oft arm an freiem Stickstoff.', when: w => w.nBudget && w.nBudget.detail && (w.nBudget.detail.N.intern.immobilisierung || 0) > 0.3 },
    methan: { t: 'Methan aus nassem Boden', x: 'Wo Boden ganz nass ist, fehlt Sauerstoff. Dort zersetzen Mikroben Streu zu Methan statt zu CO₂. Feuchtgebiete halten Nitrat zurück und speichern Kohlenstoff, geben aber auch etwas Methan ab.', when: w => w.nBudget && w.nBudget.detail && w.nBudget.detail.C && (w.nBudget.detail.C.ab.methan || 0) > 1 },
    puffer: { t: 'Puffer am Bach', x: 'Was zwischen Acker und Bach wächst, hält Stickstoff und Erde zurück. Nasse Ufer veratmen sogar Nitrat. So wird der Bach klarer, ohne dass weniger gedüngt wird.', when: w => (w.chronicle || []).some(r => r.events.some(e => e.title === 'Der Bach wird klarer')) }
  };
  function unlockZus(world) {
    world.zus = world.zus || {}; const neu = [];
    for (const k in ZUS) if (!world.zus[k] && ZUS[k].when(world)) { world.zus[k] = world.year; neu.push(ZUS[k].t); }
    return neu;
  }

  // ---------- Vertrauen ----------
  const TRUST_RATE = { Insekt: 0.06, Amphibie: 0.06, Reptil: 0.03, Fisch: 0.05, Spinnentier: 0.06, Bodentier: 0.06, Weichtier: 0.06, Vogel: 0.04, 'Säugetier': 0.025, Pflanze: 1 };
  const trustOf = (t, s) => (s.group === 'Pflanze' || s.group === 'Pilz') ? 1 : ((t.trust && t.trust[s.group]) || 0) * (s.id === 'reh' ? 0.8 : 1);
  function visit(world, t) { // Vertrauen wächst einmal pro Jahreszeit und Ort
    const key = world.year * 4 + world.season;
    if (t.lastVisit === key) return;
    t.lastVisit = key; t.trust = t.trust || {};
    t.besuche = (t.besucheJ === world.year ? t.besuche || 0 : 0) + 1; t.besucheJ = world.year;   // wo du oft gehst, entsteht ein Pfad
    for (const g in TRUST_RATE) if (g !== 'Pflanze') t.trust[g] = clamp((t.trust[g] || 0) + TRUST_RATE[g]);
  }
  function disturb(t, groups, amt) { t.trust = t.trust || {}; for (const g of groups) t.trust[g] = clamp((t.trust[g] || 0) - amt); }

  // ---------- Nahansicht ----------
  const CELLS = 16;
  function buildCells(world, i) {
    const t = world.tiles[i], cells = [];
    const fill = (dict, n) => { // n Zellen nach Anteilen verteilen
      const ent = Object.entries(dict || {}).filter(([, v]) => v > 0.02).sort((a, b) => b[1] - a[1]);
      const tot = ent.reduce((a, [, v]) => a + v, 0) || 1;
      for (const [k, v] of ent) for (let j = 0; j < Math.round(v / tot * n); j++) if (cells.length < CELLS) cells.push({ c: k });
    };
    if (t.t === 'acker') { for (let k = 0; k < CELLS; k++) cells.push({ c: k === CELLS - 1 && (t.pseed.klatschmohn || 0) > 0.2 ? 'klatschmohn' : 'acker' }); return cells; }
    if (t.t === 'bach') { for (let k = 0; k < CELLS; k++) cells.push({ c: t.sh && t.sh.erle && (k % 5 === 0) ? 'erle' : 'wasser' }); return cells; }
    if (t.benjes && t.t === 'hecke') {
      const tot = Object.values(t.sh || {}).reduce((a, b) => a + b, 0);
      const n = Math.round(CELLS * Math.min(1, tot)); fill(t.sh, n);
      while (cells.length < CELLS) cells.push({ c: 'totholz' });
    } else if (t.t === 'wald') return waldCells(world, i);
    else if (t.t === 'hecke' || t.t === 'hof') fill(t.sh, Math.round(CELLS * (t.t === 'hof' ? 0.4 : clamp(0.35 + t.wood * 0.75))));
    if (t.t === 'feucht') for (let k = 0; k < 4; k++) cells.push({ c: 'wasser' });
    if (t.garten && t.garten.beete.length) { const G = t.garten; G.alter = G.alter || {};      // die Beete: was gesät ist oder von selbst wiederkommt
      for (const k of G.beete) { const C = GARTEN[k]; if (!(C.ertrag || C.teile || C.decker || C.pumpe)) continue; if (!(saatDa(world, G, k) > 0 || world.season === 0 || C.dauer)) continue;
        for (let j = 0; j < (C.korn ? 2 : 1); j++) if (cells.length < CELLS - 3) cells.push({ c: 'k_' + k }); } }
    if (t.pl) { const herbCells = CELLS - cells.length; const cover = Math.min(1, Object.values(t.pl).reduce((a, b) => a + b, 0)); fill(t.pl, Math.round(herbCells * cover)); }
    if (t.t === 'brache' && t.wood > 0.2) for (let k = 0; k < Math.round(t.wood * 6) && cells.length < CELLS; k++) cells.push({ c: 'gebuesch' });
    while (cells.length < CELLS) cells.push({ c: t.t === 'wald' ? 'laub' : 'boden' });
    // feste, aber gemischte Anordnung
    const order = cells.map((c, k) => [hashN(i * 31 + k), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    return order;
  }
  // Im Wald zwei Schichten: oben die Krone (Bäume), darunter Sträucher, Zwergsträucher, Kräuter, Totholz und Streu.
  function waldCells(world, i) {
    const t = world.tiles[i], sh = t.sh || {}, out = [];
    const pick = (dict, n) => { const ent = Object.entries(dict).filter(([, v]) => v > 0.015).sort((a, b) => b[1] - a[1]), tot = ent.reduce((a, [, v]) => a + v, 0) || 1, r = [];
      for (const [k, v] of ent) for (let j = 0; j < Math.round(v / tot * n); j++) if (r.length < n) r.push(k); return r; };
    const baeume = {}, unten = {}; let bSum = 0;
    for (const k in sh) { const P = PLANTS[k]; if (!P) continue; if (P.form === 'baum') { baeume[k] = sh[k]; bSum += sh[k]; } else unten[k] = sh[k]; }
    const krone = pick(baeume, Math.round(CELLS * clamp(0.85 - (t.luecke || 0)) * clamp(bSum * 1.3)));
    const nadel = Object.entries(baeume).reduce((a, [k, v]) => a + (PLANTS[k].nadel ? v : 0), 0) > bSum * 0.5;
    let u = pick(unten, Math.round(CELLS * clamp(Object.values(unten).reduce((a, b) => a + b, 0) * 2.5, 0, 0.6)));
    const herbCover = Math.min(1, Object.values(t.pl || {}).reduce((a, b) => a + b, 0));
    u = u.concat(pick(t.pl || {}, Math.round((CELLS - u.length) * herbCover * 0.7)));
    const tot = t.st && t.st.tot ? clamp(t.st.tot.N / 0.8) : t.dead || 0;
    for (let k = 0; k < Math.round(tot * 3) && u.length < CELLS; k++) u.push('stamm');
    while (u.length < CELLS) u.push(nadel ? 'nadeln' : 'laub');
    const uo = u.map((c, k) => [hashN(i * 17 + k), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    for (let k = 0; k < CELLS; k++) out.push(k < krone.length ? { c: krone[k], u: uo[k] } : { c: uo[k] });
    return out.map((c, k) => [hashN(i * 31 + k), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  const istBaum = c => PLANTS[c] && PLANTS[c].form === 'baum';
  // Die Felder bleiben, was sie sind: Einmal angelegt, ändern sie sich nur so wenig wie nötig, wenn das Jahr wechselt.
  // ---------- Pilze zum Kennenlernen ----------
  // rolle: Mykorrhiza (mit Wirtsbäumen), Zersetzer oder Parasit. essbar: ja, gegart, nein, giftig, toedlich.
  const PILZE = {
    steinpilz: { name: 'Steinpilz', essbar: 'ja', rolle: 'Mykorrhiza', wirte: ['buche', 'eiche', 'fichte', 'kiefer'], hut: '#7a4a28', stiel: '#e8dcc0',
      stufe: 1, merkmale: 'Brauner, polsterförmiger Hut, darunter Röhren statt Lamellen, jung weiß, später gelbgrün. Dicker, heller Stiel mit feinem weißem Netz oben.', doppel: 'Gallenröhrling: Röhren werden rosa, dunkles Netz am Stiel, schmeckt extrem bitter. Nicht giftig, verdirbt aber jedes Essen.', info: 'Einer der begehrtesten Speisepilze. Lebt als Mykorrhiza mit Buchen, Eichen, Fichten und Kiefern und tauscht Nährstoffe gegen Zucker. Auch Schnecken, Rehe und Wildschweine fressen ihn.' },
    pfifferling: { name: 'Pfifferling', essbar: 'ja', rolle: 'Mykorrhiza', wirte: ['buche', 'eiche', 'fichte', 'kiefer', 'birke'], sauer: 1, hut: '#e8a828', stiel: '#e8b030',
      stufe: 2, merkmale: 'Dottergelb, trichterförmig, darunter Leisten, die gegabelt am Stiel herablaufen, keine echten Lamellen. Festes Fleisch, riecht fruchtig.', doppel: 'Falscher Pfifferling: echte, dünne, orange Lamellen, weicher, oft auf Nadelstreu. Ungenießbar.', info: 'Dottergelb, mit Leisten statt Lamellen. Lebt auf sauren, armen Böden mit Bäumen zusammen. Wo viel Stickstoff aus der Luft kommt, wird er seltener.' },
    birkenpilz: { name: 'Birkenpilz', essbar: 'ja', rolle: 'Mykorrhiza', wirte: ['birke'], hut: '#8a6a4a', stiel: '#d8d0c0',
      stufe: 1, merkmale: 'Graubrauner Hut, weiße bis graue Röhren, schlanker weißer Stiel mit schwarzen Schüppchen. Immer unter Birken.', doppel: 'Gallenröhrling: rosa Röhren und dunkles Netz am Stiel statt Schüppchen, sehr bitter.', info: 'Lebt nur mit Birken. Der Stiel ist schwarz geschuppt wie Birkenrinde.' },
    fliegenpilz: { name: 'Fliegenpilz', essbar: 'giftig', rolle: 'Mykorrhiza', wirte: ['birke', 'fichte', 'kiefer'], hut: '#d8281c', stiel: '#f4f0e8', punkte: 1,
      stufe: 1, merkmale: 'Leuchtend roter Hut mit weißen Flocken, weiße Lamellen, Ring am Stiel, Knolle mit Warzengürteln.', doppel: 'Der Pantherpilz ist ebenfalls giftig: brauner Hut mit weißen Flocken. Er wird mit dem essbaren Perlpilz verwechselt.', info: 'Roter Hut mit weißen Flocken. Giftig. Lebt mit Birken, Fichten und Kiefern. Schnecken und Fliegenlarven fressen ihn trotzdem.' },
    knollenblaetterpilz: { name: 'Grüner Knollenblätterpilz', essbar: 'toedlich', rolle: 'Mykorrhiza', wirte: ['eiche', 'buche'], hut: '#a8b078', stiel: '#f0f0e4',
      stufe: 3, merkmale: 'Grünlicher bis olivfarbener Hut, immer weiße Lamellen, weißer Ring, am Fuß eine dicke Knolle in einer häutigen Scheide. Weißer Sporenabdruck.', doppel: 'Wird mit Champignons (rosa bis braune Lamellen, keine Knolle) und grünen Täublingen (kein Ring, keine Knolle, brüchiges Fleisch) verwechselt. Merkregel: weiße Lamellen, Ring und Knolle zusammen heißt Finger weg.', info: 'Der giftigste Pilz hier. Schon ein einziger kann tödlich sein. Weiße Lamellen, am Fuß eine Knolle in einer häutigen Scheide. Wird mit Champignons verwechselt. Lebt mit Eichen und Buchen.' },
    satansroehrling: { name: 'Satans-Röhrling', essbar: 'giftig', rolle: 'Mykorrhiza', wirte: ['buche', 'eiche'], kalk: 1, hut: '#d8d4c8', stiel: '#c8302a',
      stufe: 2, merkmale: 'Blasser, weißgrauer Hut, rote Poren, bauchiger Stiel mit rotem Netz. Riecht alt nach Aas. Fleisch blaut leicht.', doppel: 'Netzstieliger Hexenröhrling: olivbrauner Hut, Fleisch blaut stark. Gegart essbar, roh giftig.', info: 'Blasser Hut, roter Stiel. Giftig. Selten, nur auf warmem Kalkboden unter Buchen und Eichen.' },
    parasol: { name: 'Parasol', essbar: 'ja', rolle: 'Zersetzer', hut: '#c8b498', stiel: '#a89478', punkte: 2,
      stufe: 2, merkmale: 'Groß, Hut bis über 20 cm, braun geschuppt. Stiel genattert, mit einem Doppelring, der sich verschieben lässt.', doppel: 'Kleine Schirmlinge unter 10 cm sehen ähnlich aus, einige davon sind tödlich giftig. Nur große Exemplare mit verschiebbarem Ring kommen infrage.', info: 'Groß wie ein Schirm, an Waldrändern, auf Lichtungen und mageren Wiesen. Zersetzt Streu. Kleine Schirmlinge, die ihm ähneln, sind giftig.' },
    wiesenchampignon: { name: 'Wiesen-Champignon', essbar: 'ja', rolle: 'Zersetzer', hut: '#f0ece4', stiel: '#f0ece4',
      stufe: 3, merkmale: 'Weißer Hut, Lamellen erst rosa, dann schokoladenbraun, dünner Ring, keine Knolle. Dunkelbrauner Sporenabdruck. Riecht angenehm pilzig.', doppel: 'Grüner Knollenblätterpilz: Lamellen bleiben immer weiß, Knolle mit häutiger Scheide am Fuß, weißer Sporenabdruck. Tödlich. Karbol-Champignon: riecht nach Tinte, Stielbasis wird beim Anschneiden leuchtend gelb, giftig.', info: 'Wächst auf Weiden, wo Tiere grasen und misten. Seine Lamellen sind rosa bis braun. Wer ihn sammelt, muss ihn vom tödlichen Knollenblätterpilz unterscheiden können.' },
    schopftintling: { name: 'Schopf-Tintling', essbar: 'ja', rolle: 'Zersetzer', hut: '#f0ece0', stiel: '#f4f0e8',
      stufe: 2, merkmale: 'Hoch, walzenförmig, weiß mit abstehenden Schuppen wie eine Perücke. Lamellen werden von unten rosa, dann schwarz und zerfließen.', doppel: 'Faltentintling: grau, glatter Hut ohne Schuppen. Mit Alkohol giftig, sogar noch Tage danach.', info: 'Hoch und weiß wie eine Perücke, an Wegen, am Hof und auf reichem Boden. Nur jung essbar, danach zerfließt er zu schwarzer Tinte.' },
    hallimasch: { name: 'Hallimasch', essbar: 'gegart', rolle: 'Parasit', hut: '#c89848', stiel: '#d8c090',
      stufe: 2, merkmale: 'Büschelweise an Holz, honiggelber Hut mit dunklen Schüppchen, Ring am Stiel, weißer Sporenabdruck.', doppel: 'Gifthäubling: ebenfalls büschelig an Holz, aber brauner Sporenabdruck. Tödlich giftig, wie der Knollenblätterpilz.', info: 'Wächst büschelweise an Stümpfen und geschwächten Bäumen und kann sie töten. Seine Fäden durchziehen den Waldboden, manche gehören zu den größten Lebewesen der Erde. Nur gut gegart essbar.' },
    zunderschwamm: { name: 'Zunderschwamm', essbar: 'nein', rolle: 'Zersetzer', hut: '#8a8478', stiel: '#8a8478', konsole: 1,
      stufe: 1, merkmale: 'Hart, grau, hufförmig, wächst Jahr für Jahr in Schichten am Stamm toter Buchen und Birken.', doppel: 'Der Rotrandige Baumschwamm hat einen rötlichen Rand. Beide sind holzig und nicht essbar.', info: 'Wie ein Pferdehuf am Stamm toter Buchen und Birken. Zersetzt das Holz. Ötzi trug ihn bei sich, um Feuer zu machen.' },
    // Winterpilze und Pilze, die das ganze Jahr am Holz sitzen (zeit: in welchen Jahreszeiten sie stehen; ohne zeit nur im Herbst)
    stachelbart: { name: 'Ästiger Stachelbart', essbar: 'ja', rolle: 'Zersetzer', wirte: ['buche', 'eiche'], konsole: 1, zeit: [2], hut: '#f4f0e6', stiel: '#f4f0e6',   // v0.86
      stufe: 2, merkmale: 'Ein schneeweißes, korallenartig verzweigtes Gebilde am liegenden Stamm, oft über 20 Zentimeter groß. An jedem Ästchen hängen feine Stacheln wie kleine Eiszapfen. Im Alter wird er cremegelb.', doppel: 'Der Igel-Stachelbart ist ein kompakter Knollen mit langen Stacheln, nicht verzweigt. Der Dornige Stachelbart bildet Konsolen mit kurzen Stacheln.', info: 'Erscheint im Herbst, erst wenn ein dicker Buchen- oder Eichenstamm lange gelegen hat und schon stark zersetzt ist. Ein Zeichen für alte, naturnahe Buchenwälder. Deutschland trägt eine hohe Verantwortung für ihn, denn er wächst nur in Europa und vor allem an Buchen.' },
    austernseitling: { name: 'Austernseitling', essbar: 'ja', rolle: 'Zersetzer', wirte: ['buche', 'pappel', 'weide', 'salweide', 'esche', 'bergahorn', 'spitzahorn', 'linde'], konsole: 1, zeit: [2, 3], hut: '#8e8a82', stiel: '#e8e4da',
      stufe: 1, merkmale: 'Graubraune, muschelförmige Hüte in Etagen am toten Laubholz, darunter weiße Lamellen, die am kurzen, seitlichen Stiel herablaufen. Riecht angenehm pilzig.', doppel: 'Gelbstieliger Muschelseitling und Ohrförmiger Seitling sehen ähnlich aus, sind aber kleiner und bitter. Giftige Doppelgänger hat er an Holz im Winter kaum.', info: 'Wächst nach den ersten Frösten in Etagen an toten Buchen, Pappeln und Weiden und zersetzt das Holz. Seine Fäden fangen sogar winzige Fadenwürmer und verdauen sie.' },
    judasohr: { name: 'Judasohr', essbar: 'gegart', rolle: 'Zersetzer', wirte: ['holunder'], strauch: 1, konsole: 1, zeit: [2, 3, 0], hut: '#6e3e2c', stiel: '#6e3e2c',
      stufe: 1, merkmale: 'Braun, gummiartig und wie eine Ohrmuschel geformt, innen glatt, außen fein samtig. Sitzt an Ästen von Holunder.', doppel: 'Kaum zu verwechseln. Der Gezonte Ohrlappenpilz ist härter und behaart, aber nicht giftig.', info: 'Wächst das ganze Winterhalbjahr an alten Holunderästen. Bei Trockenheit schrumpft er hart zusammen, nach Regen quillt er wieder auf. Gegart knackig, in Asien als Mu-Err bekannt.' },
    samtfussruebling: { name: 'Samtfußrübling', essbar: 'gegart', rolle: 'Parasit', wirte: ['weide', 'salweide', 'pappel', 'esche', 'ulme', 'linde'], zeit: [2, 3], hut: '#cc7a2c', stiel: '#3a2820',
      stufe: 2, merkmale: 'Büschelweise an Laubholz, Hüte honiggelb bis orange und schmierig, Stiel unten samtig dunkelbraun, ohne Ring, Sporenabdruck weiß. Verträgt Frost.', doppel: 'Gifthäubling: ebenfalls büschelig an Holz, aber mit Ring am Stiel und braunem Sporenabdruck. Tödlich giftig.', info: 'Der Winterpilz schlechthin: Er wächst bei Frost und taut danach unbeschadet wieder auf. Meist an Weiden, Pappeln und Eschen, oft am Bach. Als Enoki wird er hell und dünn im Dunkeln gezogen.' },
    zitterzahn: { name: 'Zitterzahn', essbar: 'ja', rolle: 'Zersetzer', wirte: ['fichte', 'tanne', 'kiefer', 'douglasie'], amFuss: 1, zeit: [2, 3], hut: '#dfe3e2', stiel: '#dfe3e2',
      stufe: 1, merkmale: 'Durchscheinend weißgrau und gallertig wie eine kleine Zunge, unten mit weichen Stacheln. Zittert, wenn man daran stupst. Auf morschen Nadelholzstümpfen.', doppel: 'Kaum zu verwechseln: Kein anderer gallertiger Pilz hat Stacheln.', info: 'Wächst auf morschen Stümpfen von Fichten und Tannen. Schmeckt nach fast nichts, darum isst man ihn roh mit etwas Süßem. Auch Eispilz genannt.' },
    schmetterlingstramete: { name: 'Schmetterlingstramete', essbar: 'tee', rolle: 'Zersetzer', wirte: ['buche', 'eiche', 'birke', 'kirsche', 'erle', 'hasel', 'esche'], konsole: 1, zeit: [0, 1, 2, 3], hut: '#7a6e64', stiel: '#7a6e64',
      stufe: 1, merkmale: 'Dünne, ledrige Fächer in Etagen, mit Ringzonen in Braun, Grau und Blau wie ein Schmetterlingsflügel. Unten weiß mit feinen Poren.', doppel: 'Die Zonierte Tramete ist heller und dicker. Beide sind zäh und nicht giftig.', info: 'Einer der häufigsten Pilze an totem Laubholz, das ganze Jahr. Zu zäh zum Essen, aber getrocknet als Tee geschätzt, in China seit sehr langer Zeit.' },
    birkenporling: { name: 'Birkenporling', essbar: 'nein', rolle: 'Parasit', wirte: ['birke'], konsole: 1, zeit: [0, 1, 2, 3], hut: '#d8d0c0', stiel: '#d8d0c0',
      stufe: 1, merkmale: 'Weißgrau bis hellbraun, wie eine dicke Niere am Birkenstamm, unten weiße Poren. Wächst nur an Birken.', doppel: 'Andere Porlinge wachsen nicht an Birken oder sind viel härter.', info: 'Wächst nur an Birken, schwächt sie und zersetzt sie nach ihrem Tod. Ötzi trug zwei Stücke davon an einer Schnur bei sich. Früher zog man damit Rasiermesser ab.' },
    riesenporling: { name: 'Riesenporling', essbar: 'nein', rolle: 'Parasit', wirte: ['buche', 'eiche'], zeit: [1, 2], hut: '#8a6a40', stiel: '#8a6a40',
      stufe: 1, merkmale: 'Riesige Rosette aus braunen, fächerförmigen Hüten am Fuß alter Buchen, oft einen halben Meter groß. Wo man drückt, wird er schwarz.', doppel: 'Der Klapperschwamm ist grauer und wächst an Eichen. Beide sind nicht giftig.', info: 'Sitzt an den Wurzeln alter Buchen und zersetzt sie. Jung essbar, aber bald zäh. Wo er wächst, steht der Baum nicht mehr lange sicher.' },
    lackporling: { name: 'Flacher Lackporling', essbar: 'nein', rolle: 'Zersetzer', wirte: ['buche', 'eiche', 'pappel', 'linde'], konsole: 1, zeit: [0, 1, 2, 3], hut: '#7a5034', stiel: '#7a5034',
      stufe: 1, merkmale: 'Flache, harte Konsole, oben braun und wie mit Kakao bestäubt, unten weiß. Ritzt man unten hinein, bleibt eine dunkle Linie.', doppel: 'Der Wulstige Lackporling ist dicker. Beide sind holzig.', info: 'Wächst über Jahre an toten Buchen. Auf seine weiße Unterseite kann man zeichnen, darum heißt er auch Malerpilz.' },
    spaltblaettling: { name: 'Spaltblättling', essbar: 'nein', rolle: 'Zersetzer', wirte: ['buche', 'eiche', 'birke', 'hasel', 'esche', 'kirsche', 'erle'], konsole: 1, zeit: [0, 1, 2, 3], hut: '#b8b2a6', stiel: '#b8b2a6',
      stufe: 1, merkmale: 'Kleine, filzige graue Fächer an sonnigem Totholz, unten Lamellen, die der Länge nach gespalten sind.', doppel: 'Kaum zu verwechseln. Nicht essbar.', info: 'Wächst fast überall auf der Welt auf totem Holz in der Sonne. Bei Trockenheit rollt er sich ein und wartet auf den nächsten Regen.' },
    druesling: { name: 'Drüsling', essbar: 'nein', rolle: 'Zersetzer', zeit: [2, 3, 0], hut: '#1e1a18', stiel: '#1e1a18',
      stufe: 1, merkmale: 'Schwarze, gallertige Polster auf toten Laubholzästen, glänzend bei Nässe, bei Trockenheit zu einer dünnen Kruste geschrumpft.', doppel: 'Mehrere Drüslinge sehen ähnlich aus. Keiner ist giftig, aber keiner schmeckt.', info: 'Wächst im Winterhalbjahr auf toten Ästen von Eichen, Buchen und Haseln. Auch Hexenbutter genannt.' },
  };
  const ESSBAR = { ja: 'Essbar', gegart: 'Nur gut gegart essbar', nein: 'Nicht essbar, zu zäh', tee: 'Zu zäh zum Essen, aber getrocknet als Tee', giftig: 'Giftig', toedlich: 'Tödlich giftig' };
  // Pilze an liegenden Stämmen (v0.80). Jeder liegende Stamm hat ein Alter und eine Baumart. Welche Holzpilze an ihm fruchten, hängt davon ab,
  // wie lange er schon liegt, von der Baumart und von der Feuchte. Die Arten wechseln, während das Holz zerfällt (die Jahre sind grob geschätzt).
  // Mehrjährige Konsolen siedeln sich einmal an und bleiben, bis der Stamm vergeht oder zu Brennholz gesägt wird, auch an Habitatbäumen.
  const DAUERPILZ = { zunderschwamm: { wirte: ['buche', 'birke'], ab: 2, bis: 30 }, lackporling: { wirte: ['buche', 'eiche', 'pappel', 'linde'], ab: 4, bis: 40 } };
  const STAMMPILZ = { spaltblaettling: [0, 6], birkenporling: [0, 5], schmetterlingstramete: [1, 12], austernseitling: [1, 10], samtfussruebling: [1, 10],
    druesling: [1, 10, ['eiche', 'buche', 'hasel', 'linde']], hallimasch: [3, 30, null], zitterzahn: [8, 50],
    stachelbart: [8, 40, ['buche', 'eiche'], 'dick', 0.15] };   // v0.86: nur an dicken Stämmen aus altem Wald, und selten
  const passtWirt = (k, b) => { const w = STAMMPILZ[k] && STAMMPILZ[k].length > 2 ? STAMMPILZ[k][2] : PILZE[k].wirte; return w === null || (!!w && w.includes(b)); };
  // Pilzgeflecht im Holz (v0.83): Ein liegender Stamm trägt mehrere Arten zugleich. Neben einer mehrjährigen Konsole leben bis zu zwei weitere im Holz,
  // jede in ihrem Abschnitt der Zersetzung. Frisches Holz besiedeln Spaltblättling und Birkenporling zuerst, später Tramete, Austernseitling, Hallimasch,
  // im Nadelholz der Zitterzahn. Ist das Holz für eine Art zu weit zersetzt, zieht sie sich zurück und macht Platz für die nächste.
  const MYZEL_MAX = 2;
  function myzelJahr(i, k, st, f, y) {
    const a = y - st.j, m = st.m;
    for (const p of Object.keys(m)) if (!STAMMPILZ[p] || a > STAMMPILZ[p][1]) delete m[p];
    const frei = MYZEL_MAX - Object.keys(m).length; if (frei <= 0) return;
    const A = Object.keys(STAMMPILZ).filter(p => PILZE[p] && !m[p] && passtWirt(p, st.b) && a >= STAMMPILZ[p][0] && a <= STAMMPILZ[p][1] && (STAMMPILZ[p][3] !== 'dick' || st.d)).sort((x, z) => hmix(i, k, y, artNr(x), 97) - hmix(i, k, y, artNr(z), 97));
    let n = 0; for (const p of A) if (n < frei && hmix(i, k, y, artNr(p), 98) < 0.35 * f * (STAMMPILZ[p][4] || 1)) { m[p] = y; n++; }
  }
  // bis zum Jahr y fortschreiben; ein Stamm aus einem älteren Spielstand holt seine Jahre nach
  function myzelBis(i, k, st, f, y) { if (!st.m) { st.m = {}; st.mj = st.j - 1; } for (let x = st.mj + 1; x <= y; x++) myzelJahr(i, k, st, f, x); st.mj = Math.max(st.mj, y); }
  // In welchen Zellen eines Waldes ein Stamm liegt: je mehr Totholz, desto mehr (bis drei), in fester Reihenfolge; wo einer zu Brennholz gesägt wurde, zehn Jahre keiner
  function stammZellen(world, i) {
    const t = world.tiles[i]; if (t.t !== 'wald') return [];
    const pin = t.cellsV === 2 && t.cells ? t.cells : [], tot = t.st && t.st.tot ? clamp(t.st.tot.N / 0.8) : t.dead || 0;
    return [...Array(CELLS).keys()].filter(k => !(pin[k] && pin[k].stammWeg && world.year - pin[k].stammWeg < 10)).sort((a, b) => hmix(i, a, 31) - hmix(i, b, 31)).slice(0, Math.round(tot * 3));
  }
  function stammBaumart(t, i, k, j) { const sh = t.sh || {}, A = Object.keys(sh).filter(a => istBaum(a) && sh[a] > 0.01).sort(), sum = A.reduce((x, a) => x + sh[a], 0);
    if (!sum) return 'buche'; let x = hmix(i, k, 77, j) * sum; for (const a of A) { x -= sh[a]; if (x <= 0) return a; } return A[A.length - 1]; }
  const holzFeuchte = (world, i) => { const t = world.tiles[i];   // im Schatten und am Wasser bleibt Holz feuchter
    return clamp(0.55 + 0.35 * woodCover(t) + (NB[i].some(n => world.tiles[n] && ['bach', 'feucht'].includes(world.tiles[n].t)) || t.pond ? 0.2 : 0), 0, 1.1); };
  // Einmal im Jahr: neue Stämme bekommen Alter und Baumart, vergangene fallen weg, mehrjährige Konsolen siedeln sich an
  // vorlaeufig: aus der Nahansicht in einem Jahr, in dem der Jahresschritt die Stämme noch nicht kannte. Dann gilt das nur bis zum Jahresende,
  // und der Jahresschritt legt die Stämme so an, als hätte niemand hingeschaut.
  function staemmeFuehren(world, i, vorlaeufig) {
    const t = world.tiles[i], L = stammZellen(world, i), erst = !t.staemme || (!vorlaeufig && t.staemmeVorl != null);
    if (!L.length && !t.staemme && !t.dauerPilz) return;
    const alt = erst ? {} : t.staemme || {}, neu = {};
    for (const k of L) { const j = alt[k] ? alt[k].j : world.year - (erst ? Math.floor(hmix(i, k, 91) * 12) : 0); neu[k] = alt[k] || { j, b: stammBaumart(t, i, k, j) }; }   // in alten Spielständen liegen die Stämme schon eine Weile
    const hb = t.cells && t.cellsV === 2 ? t.cells.map((c, k) => c.hb && !neu[k] ? k : -1).filter(k => k >= 0) : [];
    const D = {}, f = holzFeuchte(world, i);
    if (!erst) for (const [k, d] of Object.entries(t.dauerPilz || {})) if (neu[k] || hb.includes(+k)) D[k] = d;     // was am vergangenen Stamm saß, vergeht mit ihm
    const ansiedeln = (k, b, alter, rate) => { if (D[k]) return; const A = Object.keys(DAUERPILZ).filter(p => DAUERPILZ[p].wirte.includes(b) && alter >= DAUERPILZ[p].ab && (erst || alter <= DAUERPILZ[p].bis));
      if (!A.length) return;
      const jahre = erst ? Math.max(1, Math.min(alter, 30) - Math.min(...A.map(p => DAUERPILZ[p].ab)) + 1) : 1;   // beim ersten Mal: Stämme, die schon lange liegen, hatten mehrere Jahre Zeit
      if (hmix(i, k, 93, world.year) < 1 - Math.pow(1 - rate * f, jahre)) D[k] = { p: A[Math.floor(hmix(i, k, 94, world.year) * A.length)], j: world.year }; };
    for (const k of L) ansiedeln(k, neu[k].b, world.year - neu[k].j, 0.18);
    for (const k of L) if (neu[k].d == null) neu[k].d = (t.age || 0) >= 90 ? 1 : 0;   // v0.86: ein dicker Stamm aus altem Wald
    for (const k of L) myzelBis(i, k, neu[k], f, vorlaeufig ? world.year : world.year + 1);   // das Geflecht im Holz, Jahr für Jahr (der Jahresschritt bereitet das neue Jahr vor)
    for (const k of hb) ansiedeln(k, t.cells[k].hbA || stammBaumart(t, i, k, 0), 10, 0.06);   // ein Habitatbaum wird langsam schwächer
    if (L.length) t.staemme = neu; else delete t.staemme;
    if (Object.keys(D).length) t.dauerPilz = D; else delete t.dauerPilz;
    if (vorlaeufig && t.staemme) t.staemmeVorl = world.year; else delete t.staemmeVorl;
  }
  // Moose und Flechten auf einer Fläche: wie gut sie hier wachsen (0 bis 1), und ob sie im Tal leben (für Nahansicht und 3D)
  function moosFlechten(world, i) { const t = world.tiles[i], c = ctxOf(world, i), o = {};
    for (const id of ['bodenmoos', 'baummoos', 'bartflechte', 'gelbflechte']) o[id] = world.pops[id] === undefined || world.pops[id] >= 1 ? +SP[id].suit(t, c, world).toFixed(3) : 0;   // noch nicht gezählt: Sporen sind überall
    o.lungenflechte = (world.pops.lungenflechte || 0) >= 1 ? +SP.lungenflechte.suit(t, c, world).toFixed(3) : 0;   // v0.86: sie kommt nur langsam
    return o; }
  // Keimbett (v0.82): Auf bemoostem, morschem Holz keimen junge Bäume leichter als auf dem Waldboden, am meisten im Nadelwald (im Bergwald bis zwanzigmal dichter).
  // Ein liegender Stamm bedeckt nur einen kleinen Teil einer Fläche, darum bringen drei bemooste Stämme höchstens etwa ein Fünftel mehr junge Bäume.
  function keimbett(world, i) { const t = world.tiles[i]; if (t.t !== 'wald' || !((world.pops.baummoos || 0) >= 1)) return 1; const nS = stammZellen(world, i).length; if (!nS) return 1;
    return 1 + 0.06 * nS * SP.baummoos.suit(t, ctxOf(world, i), world) * (0.3 + 0.7 * nadelAnteil(t)); }
  // Was an einem liegenden Stamm zu sehen ist (für die Nahansicht)
  function stammInfo(world, i, k) { const t = world.tiles[i], s = t.staemme && t.staemme[k], d = t.dauerPilz && t.dauerPilz[k]; if (!s && !d) return null;
    return { art: s ? s.b : null, name: s ? (PLANTS[s.b] || {}).name || s.b : null, alter: s ? Math.max(0, world.year - s.j) : null, dauer: d ? d.p : null, seit: d ? world.year - d.j : null, myzel: s && s.m ? Object.keys(s.m) : [] }; }
  function pilzFit(k, t, i, world) {
    const P = PILZE[k], sh = t.sh || {}, cov = woodCover(t), ph = t.ph || 6.5;
    if (P.rolle === 'Mykorrhiza') { let h = 0; for (const w of P.wirte) h += sh[w] || 0;
      return h * cov * (t.fungi || 0) * (P.sauer ? (ph < 6 ? 1 : 0.2) : 1) * (P.kalk ? (geoOf(i) === 'kalk' ? 1 : 0) : 1) * (P.sauer && (t.n || 0) > 0.5 ? 0.3 : 1); }
    if (k === 'parasol') return t.t === 'brache' ? 0.5 : t.t === 'wiese' && !t.dung ? 0.4 : t.t === 'wald' ? 0.2 : 0;
    if (k === 'wiesenchampignon') return t.weide ? 0.8 : t.t === 'wiese' && !t.dung ? 0.15 : 0;
    if (k === 'schopftintling') return t.t === 'hof' ? 0.6 : t.t === 'wiese' && t.dung ? 0.3 : t.t === 'brache' ? 0.2 : 0;
    if (k === 'hallimasch') return (t.t === 'wald' || t.t === 'hecke') ? clamp((t.dead || 0) * 1.5) : 0;
    if (k === 'zunderschwamm') return t.t === 'wald' ? clamp(((sh.buche || 0) + (sh.birke || 0)) * (t.dead || 0) * 3) : 0;
    const dead = t.dead || 0, holz = ['wald', 'hecke', 'bach', 'feucht', 'brache'].includes(t.t), an = ids => ids.reduce((a, id) => a + (sh[id] || 0), 0);
    if (!holz && !(k === 'judasohr' && t.t === 'hof')) return 0;
    if (k === 'austernseitling' || k === 'zitterzahn') return clamp(an(P.wirte) * dead * 3);
    if (k === 'judasohr') return clamp((sh.holunder || 0) * 2.5);                                   // alte Holunderäste reichen ihm
    if (k === 'samtfussruebling') return clamp(an(P.wirte) * (0.2 + dead) * 2);
    if (k === 'schmetterlingstramete') return clamp(an(P.wirte) * dead * 2.5);
    if (k === 'birkenporling') return clamp((sh.birke || 0) * (0.15 + dead) * 2);
    if (k === 'riesenporling') return t.t === 'wald' && (t.age || 0) > 80 ? clamp((sh.buche || 0) * 0.6) : 0;
    if (k === 'lackporling') return clamp(an(P.wirte) * dead * 1.5);
    if (k === 'spaltblaettling') return clamp(an(P.wirte) * dead * 1.5 * (1 - cov * 0.5));        // lieber in der Sonne
    if (k === 'druesling') return clamp(an(['eiche', 'buche', 'hasel', 'linde']) * dead * 2);
    return 0;
  }
  // Im Herbst stehen Pilze in der Nahansicht, nach Wirt, Boden und Regen
  function pilzeSetzen(world, i, cells) {
    const t = world.tiles[i], s = world.season, key = world.year * 4 + s + 1;   // jede Jahreszeit ihre eigenen Pilze
    const ohneM = !!t.staemme && Object.values(t.staemme).some(st => !st.m);   // ein Spielstand von vor 0.83: die Stämme kennen ihr Geflecht noch nicht
    const nachholen = t.pilzJ === key && ((!t.staemme && t.t === 'wald' && stammZellen(world, i).length > 0) || ohneM);   // ein Spielstand von vor 0.80 oder 0.83, mitten in der Jahreszeit
    if (t.pilzJ === key && !nachholen) return;
    if (t.pilzJ && !nachholen) cells.forEach(c => { delete c.pilz; delete c.pilzH; delete c.pilzMehr; delete c.pilzMehrH; });
    t.pilzJ = key;
    const W = wetter(world), nass = W.regen > 1.1 ? 1.4 : W.regen < 0.85 ? 0.4 : 1, zeitF = s === 2 ? 1 : 0.7;   // der Herbst ist die Pilzzeit
    if (!t.staemme && t.t === 'wald' && stammZellen(world, i).length) staemmeFuehren(world, i, true);           // die Stämme liegen schon da: vorläufig bis zum Jahresende
    for (const [k, d] of Object.entries(t.dauerPilz || {})) if (cells[k]) cells[k].pilz = d.p;          // mehrjährige Konsolen: in jeder Jahreszeit, Jahr für Jahr am selben Stamm
    if (t.staemme) { const f = holzFeuchte(world, i), L = stammZellen(world, i);
      // Was im Holz lebt, trägt Fruchtkörper, wenn es feucht genug ist. Konsolen, die das ganze Jahr stehen (Tramete, Spaltblättling, Birkenporling),
      // bleiben das ganze Jahr sichtbar; die anderen kommen und gehen mit der Jahreszeit.
      for (const k of L) { const st = t.staemme[k], c = cells[k]; if (!st || !c) continue;
        if (!st.m) myzelBis(i, k, st, f, world.year);
        if (nachholen && c.pilz && STAMMPILZ[c.pilz]) { delete c.pilz; delete c.pilzH; delete c.pilzMehr; delete c.pilzMehrH; }
        const alter = world.year - st.j, da = Object.keys(st.m).filter(p => PILZE[p] && STAMMPILZ[p] && (PILZE[p].zeit || [2]).includes(s) && passtWirt(p, st.b) && alter >= STAMMPILZ[p][0] && alter <= STAMMPILZ[p][1]).sort((x, z) => hmix(i, k, artNr(x), 96, key) - hmix(i, k, artNr(z), 96, key));
        for (const p of da) { const jahrsueber = PILZE[p].konsole && (PILZE[p].zeit || []).length >= 4;
          if (hmix(i, k, artNr(p), 95, jahrsueber ? world.year : key) >= (jahrsueber ? 0.6 : 0.6 * zeitF) * nass * f) continue;
          if (!c.pilz) c.pilz = p; else if (c.pilz !== p && !(c.pilzMehr || []).includes(p)) c.pilzMehr = (c.pilzMehr || []).concat([p]); } } }
    if (nachholen) return;   // die übrigen Pilze dieser Jahreszeit bleiben, wie sie waren
    const arten = Object.keys(PILZE).filter(k => !DAUERPILZ[k] && (PILZE[k].zeit || [2]).includes(s)); if (!arten.length) return;
    // fest je Fläche und Jahreszeit, ohne den Zufall des Tals zu verbrauchen: ob jemand in die Nahansicht schaut, ändert nichts am Tal
    const stammHier = new Set(t.staemme ? stammZellen(world, i) : []), holzArt = k => !!STAMMPILZ[k] || !!PILZE[k].konsole;
    let n = 0; const start = Math.floor(hmix(i, key, 81) * arten.length);
    for (let q = 0; q < arten.length && n < 3; q++) { const k = arten[(start + q) % arten.length], p = pilzFit(k, t, i, world) * nass * 0.9 * zeitF;
      if (p > 0.02 && hmix(i, key, 82, q) < p) { const kk = Math.floor(hmix(i, key, 83, q) * cells.length), c = cells[kk];
        if (!c.pilz && !(holzArt(k) && stammHier.has(kk))) { c.pilz = k; n++; } } }   // Holzpilze der Fläche wachsen an stehenden Bäumen; was am liegenden Stamm wächst, entscheidet der Stamm
  }
  // ---- Bewuchs: was auf einer Fläche wo steht. Nahansicht und 3D lesen beide hieraus. ----
  // Eine Fläche hat 4 × 4 Zellen (k = Reihe * 4 + Spalte, Reihe 0 im Norden). Jede Zelle hat Schichten:
  // Bäume (b) und Sträucher (s) als Einzelne mit fester Nummer j und Platz (u, v in der Zelle), Kräuter (kr) mit Anteilen
  // und den Boden (bo). Ändern sich die Anteile ein wenig, bleiben die anderen Gehölze an ihrem Platz.
  // Kräuter wachsen in Flecken: Jede Art hat ihr eigenes Muster, seltene sammeln sich, Waldkräuter ziehen unter die Kronen.
  // Alles ist fest aus der Fläche berechnet (keine Würfel aus dem Spiel), nur Eingriffe werden an der Zelle gemerkt:
  // hbA (Habitatbaum, alter Baum), gef (entnommene Gehölze, j und Jahr), gs (gesetztes Gehölz), raus (ausgerissene Kräuter), stammWeg.
  const SEITE = 4;
  const NEUE_ZELLEN = t => t.t === 'wiese' || t.t === 'brache' || t.t === 'hecke' || t.t === 'wald' || t.t === 'feucht' || t.t === 'acker' || t.t === 'hof' || t.t === 'bach';
  // Am Hof stehen auf den ersten beiden Hofflächen Haus und Scheune, in der Mitte der Fläche (vier Zellen). Rundum ein festgetretener Hofplatz.
  const hofGebaeude = world => world.tiles.map((t, i) => t.t === 'hof' ? i : -1).filter(i => i >= 0).slice(0, 2);
  const HAUSZELLEN = [5, 6, 9, 10], HOFPLATZ = [1, 2, 4, 7, 8, 11, 13, 14];
  // Eine Pflanzung liegt auf einem Block aus 2 × 2 Zellen. Die Beete liegen in Reihen (fünf Streifen, von Norden nach Süden)
  // oder durchmischt: jede Kultur in Flecken zwischen den anderen. Wie sie stehen, ist vorerst eine Frage der Form.
  const UNTERSAAT = { weissklee: 1 };
  function gartenBlock(world, i) {
    const t = world.tiles[i], G = t.garten; if (!G) return null;
    const haus = hofGebaeude(world).includes(i), frei = k => !(haus && HAUSZELLEN.includes(k));
    const bl = [0, 1, 2, 4, 5, 6, 8, 9, 10].map(b => [b, [b, b + 1, b + 4, b + 5]]).sort((a, b) => a[1].filter(k => !frei(k)).length - b[1].filter(k => !frei(k)).length || hmix(i, a[0], 61) - hmix(i, b[0], 61));
    return { b: bl[0][0], zellen: bl[0][1] };
  }
  function gartenLage(world, i) { // welche Kultur in welchem der fünf Beete steht (frei: null)
    const G = world.tiles[i].garten; if (!G) return null;
    if (!G.lage) { const alt = world.zuFuss && world.zuFuss.beete && world.zuFuss.beete[i]; G.lage = Array.isArray(alt) ? alt.slice(0, 5) : []; }
    const L = G.lage; for (let n = 0; n < 5; n++) if (!(L[n] && G.beete.includes(L[n]) && !UNTERSAAT[L[n]])) L[n] = null; L.length = 5;
    for (const k of G.beete) if (!L.includes(k) && !UNTERSAAT[k]) { const f = L.indexOf(null); if (f >= 0) L[f] = k; }
    return L;
  }
  function setAnordnung(world, i, a) {
    const G = world.tiles[i].garten; if (!G || (a !== 'reihen' && a !== 'gemenge')) return { ok: false };
    G.anordnung = a;
    return { ok: true, msg: a === 'gemenge' ? 'Du säst die Kulturen durcheinander, jede in Flecken zwischen den anderen. Ob das mehr trägt, hängt an Licht, Platz und dem, was ringsum lebt.' : 'Du säst die Kulturen in Reihen, jede in ihrem Beet.' };
  }
  // Welche Kultur an einer Stelle des Gemenges steht (u, v von 0 bis 1 über den Block der Pflanzung)
  function gartenAn(world, i, u, v) {
    const G = world.tiles[i].garten; if (!G) return null; const L = gartenLage(world, i).filter(Boolean); if (!L.length) return null;
    let best = null, bw = -1e9;
    for (const k of L) { const nr = artNr('k_' + k), x = u * 4, y = v * 4, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, Q = (a, b) => hmix(i, nr, a, b, 63);
      const f = Q(x0, y0) * (1 - fx) * (1 - fy) + Q(x0 + 1, y0) * fx * (1 - fy) + Q(x0, y0 + 1) * (1 - fx) * fy + Q(x0 + 1, y0 + 1) * fx * fy;
      if (f > bw) { bw = f; best = k; } }
    return best;
  }
  function hmix(a, b, c, d, e) { let h = 0x811c9dc5 | 0; for (const x of [a, b, c, d, e]) { h = Math.imul(h ^ (x | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; } return (h >>> 0) / 4294967296; }
  const PNR = {}; const artNr = k => PNR[k] || (PNR[k] = [...k].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261) & 0x7fffffff);
  function feld(i, nr, k) { // ein weiches Muster über die Fläche, ungefähr -1 bis 1
    const x = (k % SEITE + 0.5) / 2, y = ((k / SEITE | 0) + 0.5) / 2, x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, L = (a, b) => hmix(i, nr, a, b, 7) * 2 - 1;
    return L(x0, y0) * (1 - fx) * (1 - fy) + L(x0 + 1, y0) * fx * (1 - fy) + L(x0, y0 + 1) * (1 - fx) * fy + L(x0 + 1, y0 + 1) * fx * fy;
  }
  const IST_GEHOELZ = k => PLANTS[k] && (PLANTS[k].form === 'baum' || PLANTS[k].form === 'strauch' || PLANTS[k].form === 'zwerg');
  const gefAktiv = (c, world) => (c && c.gef || []).filter(g => world.year - g.y < 10);
  const BW = new WeakMap();
  function bewuchs(world, i) {
    const t = world.tiles[i]; if (!NEUE_ZELLEN(t)) return null;
    const pin = t.cellsV === 2 && t.cells ? t.cells : [], r = v => Math.round((v || 0) * 200) / 200;
    const pins = pin.map(c => [c.hbA || '', gefAktiv(c, world).map(g => g.j).join('+'), c.gs && world.year - c.gs.y < 12 ? c.gs.a : '', c.raus ? Object.keys(c.raus).join('+') : '', c.stammWeg && world.year - c.stammWeg < 10 ? 1 : ''].join('/')).join(';');
    const sig = [t.t, t.benjes ? 1 : 0, r(t.wood), r(t.luecke), r(t.dead), r(t.st && t.st.tot ? t.st.tot.N : 0), t.forst ? 1 : 0, t.age || 0,
      Object.keys(t.sh || {}).sort().map(k => k + r(t.sh[k])).join(','), world.pfade ? Array.from({ length: CELLS }, (_, k) => Math.round(pfadVon(world, i, k) * 10)).join('') : '', Object.keys(t.pl || {}).sort().filter(k => t.pl[k] > 0.002).map(k => k + r(t.pl[k])).join(','), pins, r(t.spray),
      t.garten ? [gartenLage(world, i).join(','), t.garten.beete.join(','), t.garten.anordnung || '', t.garten.pflege || '', world.season, gartenSichtbar(world, t).join(',')].join(';') : '', t.t === 'hof' ? hofGebaeude(world).indexOf(i) : '',
      t.ko ? t.ko.map(c => c.id + ':' + Math.round(c.n) + ':' + Math.round(c.h * 2) + (c.g || '')).join(',') : '', t.rand ? t.rand.join('') : ''].join('|');
    const C = BW.get(t); if (C && C.sig === sig) return C.B;
    const B = baueBewuchs(world, i, t, pin); B.sig = sig; BW.set(t, { sig, B }); return B;
  }
  function gartenSichtbar(world, t) { const G = t.garten; return G.beete.filter(k => GARTEN[k] && !UNTERSAAT[k] && (GARTEN[k].ertrag || GARTEN[k].teile || GARTEN[k].decker || GARTEN[k].pumpe) && (saatDa(world, G, k) > 0 || world.season === 0 || GARTEN[k].dauer)); }
  function baueBewuchs(world, i, t, pin) {
    const N = CELLS, typ = t.t, sh = t.sh || {}, Z = Array.from({ length: N }, () => ({ b: [], s: [], kr: [], bo: 'boden' }));
    const alle = [...Array(N).keys()], reihe = k => k / SEITE | 0, band = k => reihe(k) === 1 || reihe(k) === 2;
    const hausHier = typ === 'hof' && hofGebaeude(world).includes(i), GB = gartenBlock(world, i), imBeet = k => !!GB && GB.zellen.includes(k);
    if (typ === 'acker') Z.forEach(z => z.bo = 'acker');
    if (hausHier) { HAUSZELLEN.forEach(k => Z[k].bo = 'haus'); HOFPLATZ.forEach(k => Z[k].bo = 'hofplatz'); }
    if (GB) GB.zellen.forEach(k => { if (Z[k].bo !== 'haus') Z[k].bo = 'beet'; });
    // was entnommen wurde (gefällt, Sämling gezogen, ausgegraben), bleibt eine Weile weg; sein Anteil zählt beim Verteilen noch mit, damit die anderen an ihrem Platz bleiben
    const weg = new Set(), wegS = {}; let wegN = 0, wegW = 0; pin.forEach(c => gefAktiv(c, world).forEach(g => { weg.add(g.j); wegN++; wegW += g.w != null ? g.w : 0.05; if (g.a && g.s) wegS[g.a] = (wegS[g.a] || 0) + g.s; }));
    const baeume = [], straeucher = [], begleit = [];
    for (const k of [...new Set(Object.keys(sh).concat(Object.keys(wegS)))].sort()) { const v = (sh[k] || 0) + (wegS[k] || 0); if (!(v > 0.004) || !PLANTS[k]) continue; (PLANTS[k].form === 'baum' ? baeume : IST_GEHOELZ(k) ? straeucher : begleit).push([k, v]); }
    const sum = L => L.reduce((a, [, v]) => a + v, 0), bSum = sum(baeume), sSum = sum(straeucher);
    const nadel = baeume.reduce((a, [k, v]) => a + (PLANTS[k].nadel ? v : 0), 0) > bSum * 0.5;
    // der Boden
    if (typ === 'wald') Z.forEach(z => z.bo = nadel ? 'nadeln' : 'laub');
    if (typ === 'feucht') { // das Wasser liegt beisammen, eine Senke in der Fläche
      const nass = [alle.slice().sort((a, b) => feld(i, 9001, b) - feld(i, 9001, a))[0]];
      while (nass.length < 4) { const rand = alle.filter(k => !nass.includes(k) && nass.some(q => Math.abs(q % SEITE - k % SEITE) + Math.abs(reihe(q) - reihe(k)) === 1));
        nass.push(rand.sort((a, b) => feld(i, 9001, b) - feld(i, 9001, a))[0]); }
      nass.forEach(k => Z[k].bo = 'wasser'); }
    if (typ === 'bach') { // in der Mitte fließt das Wasser, an den Seiten liegen die Ufer; eine Stelle ist eine tiefe Gumpe
      alle.forEach(k => { if (k % SEITE === 1 || k % SEITE === 2) Z[k].bo = 'wasser'; });
      Z[alle.filter(k => Z[k].bo === 'wasser').sort((a, b) => feld(i, 9002, b) - feld(i, 9002, a))[0]].bo = 'gumpe'; }
    if (typ === 'hecke' && t.benjes) Z.forEach((z, k) => { if (band(k)) z.bo = 'totholz'; });
    if (typ === 'wald') stammZellen(world, i).forEach(k => Z[k].bo = 'stamm');
    const w0 = t.wood || 0, forst = typ === 'wald' && (t.forst || nadel);
    // Wie viele Gehölze und wo sie stehen dürfen
    let gruppen = [];
    const KOH = KO_TYP(t) && t.ko && t.ko.length ? t.ko.slice().sort((x, y) => y.h - x.h) : null;
    const randZ = k => !!t.rand && ((t.rand[0] >= 0.5 && reihe(k) === 0) || (t.rand[1] >= 0.5 && k % SEITE === SEITE - 1) || (t.rand[2] >= 0.5 && reihe(k) === SEITE - 1) || (t.rand[3] >= 0.5 && k % SEITE === 0)); // Zellen an einer offenen Seite
    const frei = k => !['wasser', 'gumpe', 'haus', 'hofplatz', 'beet'].includes(Z[k].bo);
    if (KOH) { // die Bäume stehen so, wie die Kohorten des Kerns sie haben: oben die Großen, darunter die Jungen
      const top = KOH[0].h, oben = KOH.filter(c => c.h >= 0.6 * top && c.h > 6);
      let kr = null;
      if (typ === 'wald') { const cov = Math.min(1, oben.reduce((a, c) => a + c.n * koKrone(c.b / Math.max(c.n, 1e-9)), 0)), nC = Math.max(oben.length ? 1 : 0, Math.round(N * cov));
        kr = new Set(alle.filter(k => !imBeet(k)).sort((a, b) => ((pin[b] && pin[b].hbA ? 1 : 0) - (pin[a] && pin[a].hbA ? 1 : 0)) || hmix(i, a, 21) - hmix(i, b, 21)).slice(0, nC)); }
      const nOben = oben.reduce((a, c) => a + Math.min(Math.round(c.n), 40), 0);
      for (const c of KOH) { const gross = oben.includes(c), nShow = Math.min(Math.round(c.n), c.h >= 15 ? 40 : c.h >= 4 ? 30 : 24);
        gruppen.push({ pool: koArten(t, c.g), n: nShow, gross, h: c.h, hm: koHmax(t, c.g), al: c.al, lage: KO_LAGE[c.g], salz: 100 + c.id, zaehlt: false,
          darf: k => frei(k) && !imBeet(k) && (typ !== 'hecke' || band(k)) && (!gross || !kr || kr.has(k)), cap: gross ? (kr ? Math.max(1, Math.ceil(nOben / Math.max(1, kr.size))) : 1) : c.h >= 4 ? 3 : 6 }); }
      const nS = typ === 'wald' ? Math.round(N * clamp(sSum * 2.5, 0, 0.6)) : Math.round((typ === 'hecke' ? 4 + (w0 + wegW) * 14 : typ === 'brache' ? (w0 + wegW) * 16 : 0) * (1 - baumAnteil(t)));
      if (nS > 0) gruppen.push({ pool: straeucher, n: nS, darf: k => frei(k) && !imBeet(k) && (typ !== 'hecke' || band(k)), cap: typ === 'hecke' ? 3 : 2, salz: typ === 'wald' ? 2 : 3, zaehlt: true });
    } else if (typ === 'wald') {
      const nC = Math.round(N * clamp(0.85 - Math.max(0, (t.luecke || 0) - wegN / N)) * clamp(bSum * 1.3));
      const kr = new Set(alle.filter(k => !imBeet(k)).sort((a, b) => ((pin[b] && pin[b].hbA ? 1 : 0) - (pin[a] && pin[a].hbA ? 1 : 0)) || hmix(i, a, 21) - hmix(i, b, 21)).slice(0, nC));
      const nB = Math.max(nC, Math.round(((t.wood || 0.5) * 18 + 2) * (forst ? 1.7 : 1)));
      gruppen.push({ pool: baeume, n: nB, darf: k => kr.has(k), cap: Math.max(1, Math.ceil(nB / Math.max(1, nC))), salz: 1, zaehlt: true });
      gruppen.push({ pool: straeucher, n: Math.round(N * clamp(sSum * 2.5, 0, 0.6)), darf: k => !imBeet(k), cap: 2, salz: 2, zaehlt: true });
    } else {
      const wA = w0 + wegW; // was entnommen wurde, zählt hier noch mit: dafür bleibt genau dieses Gehölz fort
      const n = typ === 'hecke' ? Math.round(4 + wA * 14) : typ === 'brache' ? Math.round(wA * 16) : typ === 'hof' ? (hausHier ? 4 : 6) : typ === 'acker' ? 0 : wA > 0.04 ? Math.round(wA * 9) : 0;
      gruppen.push({ pool: baeume.concat(straeucher), n, darf: k => (typ === 'hecke' ? band(k) : true) && frei(k), cap: typ === 'hecke' ? 3 : 2, salz: 3, zaehlt: true });
    }
    const belegt = new Array(N).fill(0), baumIn = new Array(N).fill(0);
    const platz = (k, j, n) => { // Platz in der Zelle, nicht zu nah an den anderen
      const z = Z[k], schon = z.b.concat(z.s); let u = 0.5, v = 0.5;
      for (let tr = 0; tr < 5; tr++) { u = 0.15 + 0.7 * hmix(i, j, 51, tr); v = 0.15 + 0.7 * hmix(i, j, 52, tr);
        if (typ === 'hecke') v = reihe(k) === 1 ? 0.35 + 0.6 * hmix(i, j, 52, tr) : 0.05 + 0.6 * hmix(i, j, 52, tr); // im Band der Hecke, innerhalb des Zauns
        if (!schon.some(x => Math.hypot(x.u - u, x.v - v) < (n > 2 ? 0.26 : 0.34))) break; }
      return [+u.toFixed(3), +v.toFixed(3)];
    };
    const setze = (k, x, baum) => { const [u, v] = x.u != null ? [x.u, x.v] : platz(k, x.j, belegt[k] + 1); (baum ? Z[k].b : Z[k].s).push({ ...x, u, v }); belegt[k]++; if (baum) baumIn[k]++; };
    // Habitatbäume, alte Bäume und gesetzte Gehölze zuerst an ihren Platz
    pin.forEach((c, k) => { if (c.hbA && PLANTS[c.hbA]) setze(k, { a: c.hbA, j: 900 + k, alt: c.alt ? 1 : undefined }, PLANTS[c.hbA].form === 'baum');
      if (c.gs && world.year - c.gs.y < 12 && IST_GEHOELZ(c.gs.a)) setze(k, { a: c.gs.a, j: 800 + k, jung: world.year - c.gs.y, u: c.gs.u, v: c.gs.v }, PLANTS[c.gs.a].form === 'baum'); });
    for (const G of gruppen) {
      const tot = sum(G.pool); if (!tot || !G.n) continue;
      for (let j = 0, n = 0; n < G.n && j < G.n * 3 + 10; j++) {
        const jj = G.salz * 1000 + j, fort = weg.has(jj); // entnommen: es hält seinen Platz frei, damit sich die anderen nicht verschieben, und wird danach herausgenommen
        // gleichmäßig verteilt: die Anteile stimmen auch bei wenigen Gehölzen
        let x = ((hmix(i, G.salz, 11) + j * 0.6180339887) % 1) * tot, a = G.pool[G.pool.length - 1][0]; for (const [k, v] of G.pool) { x -= v; if (x <= 0) { a = k; break; } }
        const baum = PLANTS[a].form === 'baum', nr = artNr(a);
        let best = -1, bw = -1e9;
        const grossB = G.h != null ? G.gross : baum; // ein großer Baum braucht seine Zelle für sich (außer im Wald); junge Bäume stehen auch zu mehreren
        for (const k of alle) { if (!G.darf(k) || belegt[k] >= G.cap || (grossB && typ !== 'wald' && baumIn[k] >= 1)) continue;
          const w = feld(i, nr, k) * 0.8 + feld(i, 4242, k) * (typ === 'wald' ? 0 : 0.6) + hmix(i, jj, k, 13) * 0.5 + (typ === 'wald' && !baum && !Z[k].b.length ? 0.4 * (1 - (PLANTS[a].schatten || 0.5)) : 0)
            + (G.lage === 'unten' && Z[k].b.length ? 0.4 : 0) + (G.lage === 'luecke' && !Z[k].b.some(x => x.h > 8) ? 0.5 : 0)   // die Wartenden unter den Alten, die Lichtbedürftigen in den Lücken
            + (typ === 'wald' && !baum && randZ(k) ? 0.6 * (1 - (PLANTS[a].schatten || 0.5)) : 0);   // lichtbedürftige Sträucher bilden am Rand den Waldmantel
          if (w > bw) { bw = w; best = k; } }
        if (best < 0) break;
        const x0 = G.h != null ? { h: +Math.max(0.2, G.h * (KO_HMAX[a] || G.hm) / G.hm).toFixed(1), al: G.al, ...(randZ(best) && G.h > 4 ? { rand: 1 } : {}) } : {};   // am Rand: breit und tief beastet
        if (fort && G.zaehlt === false) { setze(best, { a, j: jj, fort: 1, ...x0 }, grossB); continue; } // in den Kohorten ist es schon fort: es hält nur seinen Platz frei
        setze(best, fort ? { a, j: jj, fort: 1, ...x0 } : { a, j: jj, ...x0 }, grossB); n++;
      }
    }
    Z.forEach(z => { z.b = z.b.filter(x => !x.fort); z.s = z.s.filter(x => !x.fort); });
    // Kletterer und Mistel: an Bäumen und Sträuchern, Efeu im Wald auch am Boden
    begleit.forEach(([a, v], m) => { const n = Math.max(1, Math.round(v * N * 1.5)), nr = artNr(a);
      alle.filter(k => a === 'mistel' ? Z[k].b.length : (Z[k].bo === 'haus' || Z[k].b.length || Z[k].s.length || typ === 'wald') && !imBeet(k)).sort((p, q) => (Z[q].bo === 'haus') - (Z[p].bo === 'haus') || feld(i, nr, q) - feld(i, nr, p)).slice(0, n).forEach(k => Z[k].s.push({ a, j: 600 + m * 20 + k, ranke: 1 })); }); // am Haus ranken Wein und Efeu
    // Kräuter in Flecken
    const pl = Object.keys(t.pl || {}).sort().filter(k => t.pl[k] > 0.002 && PLANTS[k]);
    for (const a of pl) {
      const v = t.pl[a], P = PLANTS[a], st = 1 + 1.4 * clamp(1 - v / 0.06), nr = artNr(a);
      const g = Z.map((z, k) => { let f = Math.exp(st * feld(i, nr, k));
        if (z.bo === 'wasser') f *= P.wasser ? 4 : P.ufer ? 1.2 : P.wet ? 0.6 : 0.05; else if (z.bo === 'gumpe') f *= 0.01; else if (P.wasser) f *= 0.005;
        if (z.bo === 'haus') f *= 0.02; if (z.bo === 'hofplatz') f *= (P.tritt || 0.3) >= 0.8 ? 1.4 : 0.4;
        { const pk = pfadVon(world, i, k); if (pk > 0.1) f *= (P.tritt || 0.3) >= 0.8 ? 1 + 2 * pk : 1 - 0.85 * pk; }   // auf dem Pfad: Trittpflanzen bleiben, hohe Kräuter weichen
        if (typ === 'acker') { const rand = k % SEITE === 0 || k % SEITE === SEITE - 1 || reihe(k) === 0 || reihe(k) === SEITE - 1; f *= rand ? 1 : 1 - 0.9 * clamp(t.spray == null ? 1 : t.spray); } // gespritzt: Ackerkräuter halten sich am Rand
        if (z.bo === 'beet') f *= { jaeten: 0.15, mulchen: 0.5, wild: 1 }[t.garten && t.garten.pflege] || 0.5;
        if (z.b.length) f *= P.forest ? 1.6 : P.lichtung ? 0.35 : 0.5;
        else if (typ === 'wald') f *= P.forest ? 0.8 : P.lichtung ? 2.2 : 1.3;
        if (z.s.some(x => !x.ranke)) f *= P.forest ? 1.2 : 0.6;
        if (P.wet && (typ === 'feucht' || typ === 'bach') && z.bo !== 'wasser' && z.bo !== 'gumpe') f *= 1 + Z.filter((y, q) => y.bo === 'wasser' && Math.abs(q % SEITE - k % SEITE) + Math.abs(reihe(q) - reihe(k)) === 1).length * 0.5;
        return f; });
      const gs = g.reduce((x, y) => x + y, 0) || 1;
      g.forEach((f, k) => { if (pin[k] && pin[k].raus && pin[k].raus[a] === world.year) return; const m = v * f * N / gs; if (m > 0.004) Z[k].kr.push([a, +m.toFixed(4)]); });
    }
    if (GB) { // die Kulturen der Pflanzung
      const sicht = gartenSichtbar(world, t), L = gartenLage(world, i), G = t.garten, oben = GB.zellen.slice(0, 2), unten = GB.zellen.slice(2);
      GB.zellen.forEach(k => Z[k].ku = []);
      if (G.anordnung === 'gemenge') { for (const k of GB.zellen) { const n = {}, cu = (k % SEITE) - (GB.b % SEITE), cv = reihe(k) - reihe(GB.b);
          for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const c = gartenAn(world, i, (cu + (a + 0.5) / 3) / 2, (cv + (b + 0.5) / 3) / 2); if (c && sicht.includes(c)) n[c] = (n[c] || 0) + 1 / 9; }
          Z[k].ku = Object.entries(n).map(([c, m]) => [c, +m.toFixed(3)]); } }
      else L.forEach((c, nr) => { if (!c || !sicht.includes(c)) return; const teil = nr < 2 ? [[oben, 1]] : nr > 2 ? [[unten, 1]] : [[oben, 0.5], [unten, 0.5]]; // fünf Streifen über zwei Zellreihen
        for (const [zl, m] of teil) for (const k of zl) Z[k].ku.push([c, m / 2.5]); });
      GB.zellen.forEach(k => Z[k].ku.sort((x, y) => y[1] - x[1]));
      if (G.beete.includes('weissklee')) GB.zellen.forEach(k => { if (!Z[k].kr.some(e => e[0] === 'weissklee')) Z[k].kr.push(['weissklee', 0.25]); }); // Untersaat zwischen allen Kulturen
    }
    Z.forEach(z => { z.kr.sort((x, y) => y[1] - x[1]); z.deck = +Math.min(1, z.kr.reduce((s, [, m]) => s + m, 0)).toFixed(3); });
    return { seite: SEITE, zellen: Z, block: GB ? GB.b : null, haus: hausHier };
  }
  // Was die Nahansicht als Hauptsache einer Zelle zeigt (c) und was darunter (u)
  function zelleCU(i, k, z, typ) {
    let kraut = null;
    if (z.kr.length && hmix(i, k, 42) < z.deck) { const tot = z.kr.reduce((s, [, m]) => s + m, 0); let x = hmix(i, k, 41) * tot; kraut = z.kr[z.kr.length - 1][0]; for (const [a, m] of z.kr) { x -= m; if (x <= 0) { kraut = a; break; } } }
    const sM = z.s.find(x => !x.ranke), rM = z.s.find(x => x.ranke), kr = kraut && kraut !== 'gras' ? kraut : null;
    if (z.bo === 'haus') return { c: 'haus' };
    if (z.ku && z.ku.length) { const tot = z.ku.reduce((s, [, m]) => s + m, 0); let x = hmix(i, k, 43) * tot, c = z.ku[0][0]; for (const [a, m] of z.ku) { x -= m; if (x <= 0) { c = a; break; } } return { c: 'k_' + c, u: kr || undefined }; }
    if (z.b.length) return { c: z.b[0].a, u: sM ? sM.a : z.bo === 'stamm' ? 'stamm' : rM && rM.a !== 'mistel' ? rM.a : kr || (typ === 'wald' ? z.bo : undefined) };
    if (sM) return { c: sM.a, u: kr || (z.bo === 'totholz' || z.bo === 'stamm' ? z.bo : undefined) };
    if (z.bo === 'gumpe') return { c: 'gumpe' };
    if (z.bo === 'wasser') return { c: 'wasser', u: kr || undefined };
    if (z.bo === 'stamm' || z.bo === 'totholz') return { c: z.bo, u: kr || undefined };
    if (rM && rM.a !== 'mistel') return { c: rM.a, u: kr || undefined };
    return { c: kraut || z.bo };
  }
  const FLAG = ['h', 'seedT', 'cut'];
  function flagsAbleiten(c) { // Ernte, Samen und Schnitt gehören zur Art in der Zelle
    for (const f of FLAG) delete c[f]; delete c.uh; delete c.useedT;
    const x = c.x || {}, a = x[c.c] || {}, b = c.u ? x[c.u] || {} : {};
    for (const f of FLAG) if (a[f]) c[f] = true; if (b.h) c.uh = true; if (b.seedT) c.useedT = true;
  }
  function zoomCellsNeu(world, i) {
    const t = world.tiles[i];
    if (!t.cells || t.cellsType !== t.t) { // neu, oder die Fläche wurde etwas anderes: Habitatbäume und alte Bäume bleiben stehen
      const alt = t.cells && t.cellsV === 2 ? t.cells : null;
      t.cells = Array.from({ length: CELLS }, (_, k) => { const c = alt && alt[k]; return c && c.hbA ? { hbA: c.hbA, ...(c.hb ? { hb: true } : {}), ...(c.alt ? { alt: true } : {}) } : {}; });
      t.cellsType = t.t; t.cellsV = 2; t.cellsYear = world.year; t.cellsSig = null; }
    else if (t.cellsV !== 2) { // ein alter Spielstand: Habitatbäume, alte Bäume und Pilze behalten ihre Zelle
      t.cells = t.cells.map(c => { const n = {}; if (c.hb || c.alt) n.hbA = c.c; if (c.hb) n.hb = true; if (c.alt) n.alt = true; if (c.pilz) { n.pilz = c.pilz; if (c.pilzH) n.pilzH = true; } return n; });
      t.cellsV = 2; t.cellsSig = null; t.cellsYear = world.year;
    }
    if (t.cellsYear !== world.year) { t.cellsYear = world.year; t.cellsSig = null;
      t.cells.forEach(c => { for (const f of ['x', 'sown', 'raus', 'h', 'cut', 'seedT', 'uh', 'usown', 'useedT']) delete c[f];
        if (c.gef) { c.gef = gefAktiv(c, world); if (!c.gef.length) delete c.gef; } if (c.gs && world.year - c.gs.y >= 12) delete c.gs; if (c.stammWeg && world.year - c.stammWeg >= 10) delete c.stammWeg; }); }
    if (t.altbaum && !t.cells.some(c => c.alt)) { const k = [...Array(CELLS).keys()].sort((a, b) => hmix(i, a, 21) - hmix(i, b, 21))[0]; Object.assign(t.cells[k], { alt: true, hbA: t.altbaum.art }); t.cellsSig = null; }
    const B = bewuchs(world, i);
    if (t.cellsSig !== B.sig) { t.cells.forEach((c, k) => { const cu = zelleCU(i, k, B.zellen[k], t.t); c.c = cu.c; if (cu.u) c.u = cu.u; else delete c.u; flagsAbleiten(c); }); t.cellsSig = B.sig; }
    return t.cells;
  }
  function zelleHat(z, a) { return z.b.some(x => x.a === a) || z.s.some(x => x.a === a) || z.kr.some(x => x[0] === a); }
  // Alle Arten einer Zelle, oben zuerst (für die Nahansicht: „Auch hier“)
  function zellArten(world, i, k) {
    const B = bewuchs(world, i); if (!B) return [];
    const z = B.zellen[k], out = [];
    for (const x of z.b.concat(z.s)) if (!out.includes(x.a)) out.push(x.a);
    for (const [a] of z.kr) if (!out.includes(a) && a !== 'gras') out.push(a);
    return out;
  }
  // ---------- Wege (K7) ----------
  // Ein Netz über alle Zellen des Tals, jede sechs Meter breit. Wer geht, nimmt den günstigsten Weg: Gefälle, Gebüsch, Dornen, Brennnesseln, Wasser,
  // Beete und Zäune machen ihn teurer, vorhandene Pfade billiger. Was oft begangen wird, wird zum Trampelpfad; wo niemand mehr geht, wächst er in ein paar Jahren zu.
  const GX = W * SEITE, GZ = H * SEITE, ZM = 24 / SEITE;
  const DORN = { brombeere: 1, schlehe: 1, weissdorn: 1, hundsrose: 1, stechpalme: 1 };
  const zelleVon = (i, k) => (((i / W) | 0) * SEITE + ((k / SEITE) | 0)) * GX + (i % W) * SEITE + k % SEITE;
  const zellOrt = g => { const gx = g % GX, gz = (g / GX) | 0; return { i: ((gz / SEITE) | 0) * W + ((gx / SEITE) | 0), k: (gz % SEITE) * SEITE + gx % SEITE, gx, gz }; };
  const pfadVon = (world, i, k) => (world.pfade && world.pfade[zelleVon(i, k)]) || 0;
  let TALH = null;   // die Höhe jeder Zelle, aus der Form des Tals: zum Bach hin flach, an den Hängen steiler
  const talHoehe = () => TALH || (TALH = Float32Array.from({ length: GX * GZ }, (_, g) => { const gx = g % GX, gz = (g / GX) | 0, y = (gz / SEITE) | 0, d = Math.abs((gx + 0.5) * ZM - (bachX(y) + 0.5) * 24); return 15 * Math.pow(Math.min(d, 220) / 120, 1.35) - gz * ZM * 0.028; }));
  const WECHSEL = { reh: 0.008, rothirsch: 0.012, wildschwein: 0.015, wisent: 0.03, dachs: 0.04, fuchs: 0.01, feldhase: 0.005 };   // wer Wechsel tritt, und wie stark je Tier
  function wegKosten(world) {
    const C = new Float32Array(GX * GZ).fill(1);
    world.tiles.forEach((t, i) => {
      const B = NEUE_ZELLEN(t) ? bewuchs(world, i) : null;
      for (let k = 0; k < CELLS; k++) {
        let c = 1; const z = B ? B.zellen[k] : null;
        if (z) {
          if (z.bo === 'wasser') c *= 6; else if (z.bo === 'gumpe') c *= 30; else if (z.bo === 'haus') c = 1e5; else if (z.bo === 'beet') c *= 4; else if (z.bo === 'hofplatz') c *= 0.7;
          if (t.t === 'acker' && z.ku) c *= 2.2;   // durchs Getreide geht man nicht gern
          const holz = z.s.concat(z.b), dorn = holz.filter(x => DORN[x.a]).length, strauch = z.s.length - z.s.filter(x => DORN[x.a]).length;
          c *= (1 + 1.2 * strauch + 3 * dorn) * (1 + 0.15 * z.b.length);   // Gebüsch, und Dornen erst recht
          const kr = {}; for (const [a, v] of z.kr || []) kr[a] = v;
          c *= 1 + 3 * (kr.brennnessel || 0) + 0.6 * ((kr.maedesuess || 0) + (kr.schilf || 0) + (kr.rohrkolben || 0));
        } else if (t.t === 'bach') c = 6;
        C[zelleVon(i, k)] = c;
      }
    });
    return C;
  }
  function wegSuchen(world, C, von, nach, zaunEgal) {
    const N = GX * GZ, D = new Float64Array(N).fill(Infinity), V = new Int32Array(N).fill(-1), Hh = talHoehe(), P = world.pfade || {}, T = world.tiles, hp = [];
    const push = (d, g) => { hp.push([d, g]); let j = hp.length - 1; while (j > 0) { const q = (j - 1) >> 1; if (hp[q][0] <= hp[j][0]) break; [hp[q], hp[j]] = [hp[j], hp[q]]; j = q; } };
    const pop = () => { const top = hp[0], last = hp.pop(); if (hp.length) { hp[0] = last; let j = 0; for (;;) { const a = 2 * j + 1, b = a + 1; let m = j; if (a < hp.length && hp[a][0] < hp[m][0]) m = a; if (b < hp.length && hp[b][0] < hp[m][0]) m = b; if (m === j) break; [hp[m], hp[j]] = [hp[j], hp[m]]; j = m; } } return top; };
    D[von] = 0; push(0, von);
    while (hp.length) {
      const [d, g] = pop(); if (d > D[g]) continue; if (g === nach) break;
      const gx = g % GX, gz = (g / GX) | 0, ti = zellOrt(g).i;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue; const nx = gx + dx, nz = gz + dz; if (nx < 0 || nz < 0 || nx >= GX || nz >= GZ) continue;
        const n = nz * GX + nx, len = dx && dz ? 1.414 : 1, steig = Math.abs(Hh[n] - Hh[g]) / (ZM * len);
        let c = len * 0.5 * (C[g] + C[n]) * Math.exp(3.5 * steig) * (1 - 0.6 * (P[n] || 0));   // bergauf und bergab geht es langsamer (Tobler), auf Pfaden leichter
        const tj = zellOrt(n).i; if (!zaunEgal && tj !== ti && (T[tj].fence || T[ti].fence)) c += 12;   // über den Zaun oder durch ein Gatter
        if (d + c < D[n]) { D[n] = d + c; V[n] = g; push(d + c, n); }
      }
    }
    const weg = []; for (let g = nach; g >= 0 && g !== von; g = V[g]) weg.push(g); if (V[nach] < 0 && nach !== von) return [];
    return weg;
  }
  function wegeJahr(world) {
    const P = world.pfade || (world.pfade = {}), T = world.tiles, neu = {}, wer = {}, C = wegKosten(world);
    const geh = (von, nach, menge, w, zaunEgal) => { if (von === nach || menge <= 0) return; for (const g of wegSuchen(world, C, von, nach, zaunEgal)) { neu[g] = (neu[g] || 0) + menge; const o = wer[g] || (wer[g] = {}); o[w] = (o[w] || 0) + menge; } };
    const ziel = i => zelleVon(i, T[i].t === 'bach' ? 4 : 5);
    const hof = hofGebaeude(world)[0], hofZ = hof == null ? null : zelleVon(hof, 1);
    // du: vom Hof zu den Flächen, auf denen du gehandelt hast (auch wenn du auf der Karte hinüberspringst, gehst du dort entlang)
    if (hofZ != null) for (const i in world.gang || {}) geh(hofZ, ziel(+i), 0.12 * Math.min(6, world.gang[i]), 'du');
    // zu Fuß im 3D: deine echten Schritte
    for (const g in world.schritte || {}) { const m = Math.min(0.5, world.schritte[g] / 150); neu[g] = (neu[g] || 0) + m; const o = wer[g] || (wer[g] = {}); o.du = (o.du || 0) + m; }
    // Tiere: vom Ruheplatz zum Futter und zum Wasser
    const sm = suitMap(world).m, deckung = t => t.t === 'wald' || t.t === 'hecke' || (t.t === 'brache' && (t.wood || 0) > 0.3), offen = t => t.t === 'wiese' || t.t === 'brache' || t.t === 'acker' || t.t === 'feucht';
    const wasser = T.map((t, i) => t.t === 'bach' || t.pond ? i : -1).filter(i => i >= 0), abst = (a, b) => Math.hypot(a % W - b % W, ((a / W) | 0) - ((b / W) | 0));
    for (const id in WECHSEL) {
      const n = world.pops[id] || 0; if (n < 1 || !sm[id]) continue;
      const menge = WECHSEL[id] * Math.min(n, 25), ruh = T.map((t, i) => [i, deckung(t) ? sm[id][i] : -1]).filter(x => x[1] > 0.05).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 2);
      for (const [r] of ruh) {
        const fu = T.map((t, i) => [i, offen(t) ? sm[id][i] / (1 + abst(r, i) / 3) : -1]).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
        if (!fu || fu[1] <= 0) continue; geh(zelleVon(r, 5), ziel(fu[0]), menge / ruh.length, id);
        const wa = wasser.slice().sort((a, b) => abst(fu[0], a) - abst(fu[0], b) || a - b)[0]; if (wa != null) geh(ziel(fu[0]), zelleVon(wa, 4), menge / ruh.length * 0.6, id);
      }
    }
    // Herden: vom Hof auf die Weide, durch das Gatter
    if (hofZ != null && hatHerde(world)) T.forEach((t, i) => { if (t.weide && !t.verwildert) geh(hofZ, ziel(i), 0.2, 'herde', true); });
    // Wachsen und Vergehen; die festen Wege des Erbes bleiben, solange sie gebraucht werden
    for (const g in P) { P[g] *= 0.55; if (P[g] < 0.03) delete P[g]; }
    for (const g in neu) P[g] = +Math.min(1, (P[g] || 0) + neu[g]).toFixed(3);
    T.forEach((t, i) => { if (t.erbeWeg && t.t !== 'hof') for (let k = 0; k < CELLS; k++) { const r = (k / SEITE) | 0, c = k % SEITE; if (t.wegDir === 'v' ? c === 1 : t.wegDir === 'h' ? r === 1 : (c === 1 || r === 1)) { const g = zelleVon(i, k); P[g] = Math.max(P[g] || 0, 0.7); (wer[g] || (wer[g] = {})).erbe = 1; } } });
    const alt = world.pfadWer || {}, PW = world.pfadWer = {};
    for (const g in P) if (P[g] >= 0.2) PW[g] = wer[g] ? Object.entries(wer[g]).sort((a, b) => b[1] - a[1])[0][0] : alt[g] || '';   // wer ihn zuletzt gegangen ist
    // Boden: Pfade verdichten ihn; scheue Tiere meiden, wo du oft gehst
    T.forEach((t, i) => { let s = 0, du = 0; for (let k = 0; k < CELLS; k++) { const g = zelleVon(i, k), v = P[g] || 0; s += v; if (wer[g] && wer[g].du) du += v * wer[g].du / Object.values(wer[g]).reduce((a, b) => a + b, 0); }
      t.weg = +clamp((t.t === 'hof' ? 0.3 : 0) + 0.5 * s / CELLS).toFixed(3); t.duWeg = +clamp(du / CELLS * 2).toFixed(3); });
    world.gang = {}; world.schritte = {};
  }
  function schritt(world, x, z, meter) {   // aus dem 3D: wo du gehst, in Metern
    const gx = clamp(Math.floor(x / ZM), 0, GX - 1), gz = clamp(Math.floor(z / ZM), 0, GZ - 1), g = gz * GX + gx, S = world.schritte || (world.schritte = {});
    S[g] = (S[g] || 0) + meter;
  }
  function pfadListe(world) {   // für das 3D: welche Zellen Pfade tragen, wie stark und von wem
    const P = world.pfade || {}, PW = world.pfadWer || {}; return Object.keys(P).filter(g => P[g] >= 0.2).map(g => ({ g: +g, gx: g % GX, gz: (g / GX) | 0, s: P[g], wer: PW[g] || '' }));
  }
  function pfadMarken(world, i, cells) {   // Nahansicht: in welche der acht Richtungen der Pfad aus einer Zelle führt (N, NO, O, SO, S, SW, W, NW)
    const P = world.pfade; if (!P) return;
    cells.forEach((c, k) => { const g = zelleVon(i, k), v = P[g] || 0; if (v < 0.2) return; const gx = g % GX, gz = (g / GX) | 0;
      const nb = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]].map(([dx, dz]) => { const nx = gx + dx, nz = gz + dz; return nx >= 0 && nz >= 0 && nx < GX && nz < GZ && (P[nz * GX + nx] || 0) >= 0.2; });
      c.pfad = { s: +v.toFixed(2), n: nb, wer: (world.pfadWer || {})[g] || '' }; });
  }
  function zoomCells(world, i) { const cells = NEUE_ZELLEN(world.tiles[i]) ? zoomCellsNeu(world, i) : zoomCellsBase(world, i); pilzeSetzen(world, i, cells); pfadMarken(world, i, cells); return cells; }
  function zoomCellsBase(world, i) {
    const t = world.tiles[i];
    if (t.t === 'bach' && ((i / W) | 0) <= 2 && !t.sh) t.sh = { erle: 1 }; // am Oberlauf stehen noch Erlen
    if (t.t === 'acker' || t.t === 'bach') return buildCells(world, i);
    if (t.cellsV === 2) { t.cells = null; delete t.cellsV; delete t.cellsSig; }
    if (!t.cells || t.cellsType !== t.t) { t.cells = buildCells(world, i).map(c => c.u ? { c: c.c, u: c.u } : { c: c.c }); t.cellsType = t.t; t.cellsYear = world.year; altMarke(t); return t.cells; }
    const gsig = t.garten ? t.garten.beete.join(',') + '|' + t.garten.gepflanzt + '|' + t.garten.herbst : '';   // neu gesät: die Beete sofort zeigen
    if ((t.cellsG || '') !== gsig) { t.cellsG = gsig || undefined; t.cellsYear = null; }
    if (t.cellsYear === world.year) return t.cells;
    t.cellsYear = world.year;
    const want = {}; buildCells(world, i).forEach(c => want[c.c] = (want[c.c] || 0) + 1);
    const have = {}; t.cells.forEach(c => have[c.c] = (have[c.c] || 0) + 1);
    const free = [];
    t.cells.forEach((c, k) => { if ((have[c.c] || 0) > (want[c.c] || 0)) { free.push(k); have[c.c]--; } });
    const deficits = [];
    for (const typ in want) for (let j = have[typ] || 0; j < want[typ]; j++) deficits.push(typ);
    for (const typ of deficits) {
      if (!free.length) break;
      let pos = free.findIndex(k => t.cells[k].sown === typ); if (pos < 0) pos = 0;
      const k = free.splice(pos, 1)[0]; t.cells[k] = { c: typ };
    }
    for (const k of free) t.cells[k] = { c: t.t === 'wald' ? 'laub' : 'boden' };
    if (t.t === 'wald') {                                                    // die untere Schicht unter den Kronen ebenso behutsam nachführen
      const built = buildCells(world, i), wantU = {}, haveU = {}, freeU = [];
      built.forEach(c => { if (c.u) wantU[c.u] = (wantU[c.u] || 0) + 1; });
      t.cells.forEach(c => { if (!istBaum(c.c)) delete c.u; else if (c.u) haveU[c.u] = (haveU[c.u] || 0) + 1; });
      t.cells.forEach((c, k) => { if (c.u && (haveU[c.u] || 0) > (wantU[c.u] || 0)) { haveU[c.u]--; freeU.push(k); } });
      const defU = []; for (const typ in wantU) for (let j = haveU[typ] || 0; j < wantU[typ]; j++) defU.push(typ);
      t.cells.forEach((c, k) => { if (istBaum(c.c) && !c.u) freeU.push(k); });
      for (const k of freeU) t.cells[k].u = defU.length ? defU.shift() : (t.cells[k].u || 'laub');
    }
    t.cells.forEach(c => { delete c.h; delete c.cut; delete c.sown; delete c.seedT; delete c.uh; delete c.usown; delete c.useedT; });
    altMarke(t);
    return t.cells;
  }
  function altMarke(t) { if (t.altbaum && t.cells && !t.cells.some(c => c.alt)) { const k = t.cells.findIndex(c => c.c === t.altbaum.art); if (k >= 0) t.cells[k].alt = true; else t.cells[0] = { c: t.altbaum.art, alt: true }; } }
  function hashN(n) { let h = n * 2654435761 >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ (h >>> 13)) >>> 0; }

  // Wer gerade da ist: hängt an Beständen, Eignung, Jahreszeit und Vertrauen
  function zoomEncounters(world, i) {
    const key = `${i}:${world.year}:${world.season}`;
    if (world.zoomCache && world.zoomCache[key]) return world.zoomCache[key];
    const t = world.tiles[i], cells = zoomCells(world, i), sm = suitMap(world), enc = [], P = world.pops, s = world.season;
    const pick = f => { const idxs = cells.map((c, k) => f(c) ? k : -1).filter(k => k >= 0); return idxs.length ? idxs[(rng(world) * idxs.length) | 0] : -1; };
    const near = id => sm.m[id][i] * clamp(P[id] / 50 + 0.3);
    if ((P.wisent || 0) >= 1 && ((s === 3 ? t.wisW : t.wisS) || 0) > 0.5 && rng(world) < clamp((s === 3 ? t.wisW : t.wisS) / 25 + 0.05)) { const k = pick(c => !PLANTS[c.c] || PLANTS[c.c].kind !== 'shrub'); if (k >= 0) enc.push({ sp: 'wisent', kind: 'visit', cells: [k], text: s === 3 ? 'Zwanzig Meter vor dir steht ein Wisent und schält mit den Schneidezähnen Rinde von einem jungen Baum. Es hebt den schweren Kopf und schaut dich an. Du bleibst stehen, bis es weiterfrisst.' : 'Zwanzig Meter vor dir steht ein Wisent, eine Kuh mit Kalb. Sie hebt den schweren Kopf und schaut dich an. Du gehst langsam ein Stück zurück, und sie frisst weiter.' }); }
    if (P.ameise >= 1 && s < 3 && rng(world) < near('ameise') * 1.6) { const row = (rng(world) * 4) | 0; enc.push({ sp: 'ameise', kind: 'trail', cells: [row * 4, row * 4 + 1, row * 4 + 2, row * 4 + 3], text: 'Eine Ameisenstraße zieht hier quer hindurch.' }); }
    if (P.kreuzspinne >= 1 && (s === 1 || s === 2) && rng(world) < near('kreuzspinne') * 1.5) { const k = pick(c => PLANTS[c.c] && PLANTS[c.c].kind === 'shrub' || c.c === 'gebuesch' || c.c === 'moehre'); if (k >= 0) enc.push({ sp: 'kreuzspinne', kind: 'web', cells: [k], text: 'Eine Kreuzspinne hat ihr Netz an diesen Trieben.' }); }
    if (s === 2 && P.rotkehlchen >= 1 && rng(world) < 0.4 + near('rotkehlchen')) { const k = pick(c => PLANTS[c.c] && PLANTS[c.c].kind === 'shrub'); if (k >= 0) enc.push({ sp: 'rotkehlchen', kind: 'eat', cells: [k], text: 'Ein Vogel pickt an den Früchten.' }); }
    if (s === 2 && P.feldmaus >= 1 && rng(world) < near('feldmaus')) { const k = pick(c => PLANTS[c.c] && PLANTS[c.c].kind === 'herb'); if (k >= 0) enc.push({ sp: 'feldmaus', kind: 'eat', cells: [k], text: 'Eine Maus sammelt Samen am Boden.' }); }
    if (s < 2 && P.hummel >= 1 && rng(world) < near('hummel') * 1.5) { const k = pick(c => PLANTS[c.c] && (PLANTS[c.c].flower > 0.5 || (PLANTS[c.c].kind === 'shrub' && s === 0))); if (k >= 0) enc.push({ sp: 'hummel', kind: 'visit', cells: [k], text: 'Eine Hummel arbeitet sich durch die Blüten.' }); }
    if (s === 0 && t.t === 'feucht' && P.grasfrosch >= 1) enc.push({ sp: 'grasfrosch', kind: 'spawn', cells: [0], text: 'Laichballen liegen im flachen Wasser.' });
    if (s === 0 && (P.kiebitz || 0) >= 0.5 && sm.m.kiebitz[i] > 0.15 && rng(world) < 0.4 + sm.m.kiebitz[i]) { const k = pick(c => !PLANTS[c.c] || PLANTS[c.c].kind === 'herb'); if (k >= 0) enc.push({ sp: 'kiebitz', kind: 'kiebitz', cells: [k], text: 'Ein Kiebitz steht in der kurzen Wiese, die Federholle im Wind. Als du näher kommst, fliegt er auf und ruft „kie-wit“. Irgendwo hier liegt sein Gelege.' }); }
    if (t.garten && (s === 1 || s === 2)) {                                                    // in den reifen Rispen und Köpfen
      const G = t.garten, steht = k => { const C = GARTEN[k]; return C && C.korn && (C.reif || 1) <= s && saatDa(world, G, k) > 0 && !(G.ernteJ === world.year && G.ernte && G.ernte[k] != null); };
      if ((P.haussperling || 0) >= 1 && rng(world) < 0.7) { const k = pick(c => c.c.startsWith('k_') && steht(c.c.slice(2)) && GARTEN[c.c.slice(2)].getreide); if (k >= 0) enc.push({ sp: 'haussperling', kind: 'korn', cells: [k], text: cells[k].c === 'k_hirse' ? 'Ein Trupp Spatzen hängt in den Hirserispen und tschilpt.' : 'Ein Spatz zieht Körner aus einer Ähre.' }); }
      if ((P.stieglitz || 0) >= 0.5 && rng(world) < 0.6) { const k = pick(c => (c.c === 'k_sonnenblume' && steht('sonnenblume')) || c.c === 'kornblume' || c.c === 'kamille'); if (k >= 0) enc.push({ sp: 'stieglitz', kind: 'korn', cells: [k], text: 'Ein Stieglitz hängt kopfüber am Samenstand und pickt.' }); }
    }
    world.zoomCache = { [key]: enc }; // nur der aktuelle Ort wird gemerkt
    return enc;
  }

  function startWork(world, i) {
    if (world.work && world.work.i === i && world.work.key === world.year * 4 + world.season) return { ok: true };
    if (world.kraft < 1) return { ok: false, why: 'Keine Kraft mehr in diesem Jahr.' };
    world.kraft--; world.acted = true;
    world.work = { i, key: world.year * 4 + world.season, left: 5 };
    return { ok: true };
  }
  const working = (world, i) => world.work && world.work.i === i && world.work.key === world.year * 4 + world.season && world.work.left > 0;

  // Was man an einer Zelle tun kann
  function cellOptions(world, i, k, art) {
    const t = world.tiles[i], cell = zoomCells(world, i)[k];
    if (art && art !== cell.c && art !== cell.u && NEUE_ZELLEN(t)) { // eine andere Art in derselben Zelle
      const z = bewuchs(world, i).zellen[k]; if (!zelleHat(z, art)) return [];
      const x = (cell.x && cell.x[art]) || {}, haupt = z.b[0] && z.b[0].a === art;
      return cellOptions1(world, i, { c: art, h: x.h, seedT: x.seedT, cut: x.cut, sown: cell.sown }, false).filter(o => !o.id.startsWith('pilz_') && (o.id !== 'habitatbaum' || haupt)).map(o => ({ ...o, art }));
    }
    const out = cellOptions1(world, i, cell, false);
    if (cell.u) { const pu = PLANTS[cell.u], nm = pu ? pu.name : { laub: 'Laub', nadeln: 'Nadelstreu', stamm: 'Liegender Stamm' }[cell.u] || cell.u;
      for (const o of cellOptions1(world, i, { c: cell.u, h: cell.uh, sown: cell.usown, seedT: cell.useedT }, true)) out.push({ ...o, id: o.id + '_u', label: `Darunter, ${nm}: ${o.label}` }); }
    return out;
  }
  function cellOptions1(world, i, cell, unten) {
    const t = world.tiles[i], p = PLANTS[cell.c], s = world.season, out = [];
    if (cell.pilz) { const P = PILZE[cell.pilz], known = (world.pilze || {})[cell.pilz]; world.pilzGesehen = true;
      if (!known) out.push({ id: 'pilz_bestimmen', label: 'Pilz bestimmen' });
      else if ((P.essbar === 'ja' || P.essbar === 'gegart' || P.essbar === 'tee') && !cell.pilzH) out.push({ id: 'pilz_sammeln', label: P.essbar === 'tee' ? `${P.name} für Tee sammeln` : `${P.name} sammeln` }); }
    if (cell.pilz) for (const o of out) if (o.id.startsWith('pilz_')) o.pilz = cell.pilz;
    (cell.pilzMehr || []).forEach((pz, n) => { const P = PILZE[pz]; if (!P) return;   // weitere Arten am selben Stamm
      if (!(world.pilze || {})[pz]) out.push({ id: 'pilz_bestimmen_p' + (n + 1), label: `${['Zweiten', 'Dritten'][n] || 'Noch einen'} Pilz am Stamm bestimmen`, pilz: pz });
      else if ((P.essbar === 'ja' || P.essbar === 'gegart' || P.essbar === 'tee') && !(cell.pilzMehrH || []).includes(pz)) out.push({ id: 'pilz_sammeln_p' + (n + 1), label: P.essbar === 'tee' ? `${P.name} für Tee sammeln` : `${P.name} sammeln`, pilz: pz }); });
    if (p && p.kind === 'herb') {
      if ((s === 1 || s === 2) && p.flower > 0.3 && (t.pl[cell.c] || 0) >= 0.04 && !cell.seedT && t.seedTaken !== `${world.year}:${cell.c}`) out.push({ id: 'samen', label: 'Samen sammeln' });
      if (p.edible && p.edible.includes(s) && !cell.h) out.push({ id: 'ernten', label: p.teile && p.teile[s] ? p.teile[s].label : p.bluete ? 'Blüten ernten' : 'Junge Blätter ernten' });
      if (s < 3 && t.t !== 'acker') out.push({ id: 'ausreissen', label: 'Ausreißen' });
    }
    if (p && p.kind === 'shrub') {
      if (p.fruit.includes(s) && !p.gift && !cell.h) out.push({ id: 'ernten', label: 'Früchte ernten' });   // giftige Früchte bleiben den Vögeln
      if (s === 2 && !p.garten && p.form !== 'mistel' && !cell.seedT && t.seedTaken !== `${world.year}:${cell.c}`) out.push({ id: 'samen', label: 'Samen sammeln' });
      if (p.triebe && p.triebe.includes(s) && !cell.h) out.push({ id: 'triebe', label: 'Junge Triebe ernten' });
      if (sk(world, 'schneiden') >= 1 && t.t === 'hecke' && !cell.cut) out.push({ id: 'schneiden', label: 'Zurückschneiden' }); // im Frühling und Sommer kann ein Nest darin sein
      if (t.t === 'wald' && !unten && p.form === 'baum') {
        if (sk(world, 'schneiden') >= 1 && !cell.alt && !cell.hb) out.push({ id: 'faellen', label: 'Mit der Säge fällen' });
        if (!cell.hb && !cell.alt) out.push({ id: 'habitatbaum', label: 'Als Habitatbaum stehen lassen' });
      }
    }
    if (p && p.kind === 'shrub' && !unten && t.t !== 'wald' && NEUE_ZELLEN(t) && IST_GEHOELZ(cell.c)) { // ein einzelnes Gehölz herausnehmen; im Frühling und Sommer kann darin ein Nest sein
      if (p.form === 'baum' && sk(world, 'schneiden') >= 1 && !cell.hb && !cell.alt) out.push({ id: 'faellen', label: 'Mit der Säge fällen' });
      else if (p.form !== 'baum' && sk(world, 'erde') >= 1 && !(t.t === 'brache' && (t.wood || 0) < 0.5)) out.push({ id: 'roden', label: 'Mit der Wurzel ausgraben' });
    }
    if (cell.c === 'stamm' && (s === 2 || s === 3) && sk(world, 'schneiden') >= 1) out.push({ id: 'stamm_holen', label: 'Als Brennholz sägen' });
    if (cell.c === 'gumpe' && t.t === 'bach' && s < 3 && sk(world, 'jagen') >= 1 && (world.pops.bachforelle || 0) >= 2) out.push({ id: 'angeln', label: 'In der Gumpe angeln' });   // in den tiefen Stellen stehen die Forellen
    if (!cell.sown && (['boden', 'gras'].includes(cell.c) || (p && p.kind === 'herb'))) {
      if ((s === 0 || s === 2 || (s === 1 && sk(world, 'erde') >= 1)) && ['wiese', 'brache', 'feucht'].includes(t.t)) out.push({ id: 'saeen', label: 'Hier säen', needs: 'seed' });
    }
    if (!cell.sown && (s === 0 || s === 2) && ['hecke', 'wald'].includes(t.t) && ['boden', 'laub', 'nadeln'].includes(cell.c)) out.push({ id: 'saeen', label: 'Gehölzsamen säen', needs: 'seed' });
    if (t.t === 'wald' && ['boden', 'laub', 'nadeln'].includes(cell.c) && s !== 1) out.push({ id: 'setzen', label: 'Gehölz setzen', needs: 'shrub' });
    if ((cell.c === 'gebuesch' || (t.t === 'brache' && !unten && IST_GEHOELZ(cell.c) && (t.wood || 0) < 0.5)) && s < 3) out.push({ id: 'saemling', label: 'Sämling ausreißen' });
    if (t.t === 'hecke' && (cell.c === 'boden' || (p && p.kind === 'herb')) && s !== 1) out.push({ id: 'setzen', label: 'Gehölz setzen', needs: 'shrub' });
    return out;
  }

  function cellAction(world, i, k, act, arg, choice, opt) {
    const t0 = world.tiles[i];
    if (!NEUE_ZELLEN(t0)) return cellAction1(world, i, k, act, arg, choice);
    if (act === 'angeln') { if (!cellOptions(world, i, k).some(o => o.id === 'angeln')) return { ok: false, why: 'Das geht hier gerade nicht.' }; world._gumpe = 1; const r = applyAction(world, i, 'angeln'); delete world._gumpe; return r; }
    // Auf den neuen Zellen handelst du an einer Art (oben, darunter oder eine andere in der Zelle). Die Tat selbst ist dieselbe,
    // danach merkt sich die Zelle, was geschah: geerntet, ausgerissen, entnommen, gesetzt.
    if (!cellOptions(world, i, k, opt && opt.art).some(o => o.id === act)) return { ok: false, why: 'Das geht hier gerade nicht.' }; // die Zelle hat sich inzwischen verändert
    const cells = zoomCellsNeu(world, i), cell = cells[k], unten = !!(act && act.endsWith('_u')), a0 = unten ? act.slice(0, -2) : act;
    const art = (opt && opt.art) || (unten ? cell.u : cell.c), z = bewuchs(world, i).zellen[k];
    const ind = z.b.concat(z.s).find(x => x.a === art && (!opt || opt.j == null || x.j === opt.j)) || z.b.concat(z.s).find(x => x.a === art);
    const x = (cell.x && cell.x[art]) || {}, haupt = art === cell.c;
    const V = { hbA: cell.hbA, gef: cell.gef, gs: cell.gs, raus: cell.raus, stammWeg: cell.stammWeg, c: art, h: x.h, seedT: x.seedT, cut: x.cut, sown: cell.sown, hb: haupt && cell.hb, alt: haupt && cell.alt, pilz: cell.pilz, pilzH: cell.pilzH, pilzMehr: cell.pilzMehr, pilzMehrH: cell.pilzMehrH }; // die Merkzeichen mitnehmen, damit die Zelle nicht neu gelegt wird
    for (const f in V) if (V[f] === undefined || V[f] === false) delete V[f];
    cells[k] = V; let res;
    try { res = cellAction1(world, i, k, a0, arg, choice); } finally { cells[k] = cell; }
    if (res && res.ok && !res.kept) {
      const y = world.year;
      if (FLAG.some(f => V[f])) { cell.x = cell.x || {}; const m = cell.x[art] || (cell.x[art] = {}); for (const f of FLAG) if (V[f]) m[f] = 1; }
      if (V.sown) cell.sown = V.sown; if (V.pilzH) cell.pilzH = true; if (V.pilzMehrH) cell.pilzMehrH = V.pilzMehrH;
      if (V.hb && !cell.hb) { cell.hb = true; cell.hbA = art; }
      if (a0 === 'ausreissen') cell.raus = Object.assign(cell.raus || {}, { [art]: y });
      if ((a0 === 'faellen' || a0 === 'saemling' || a0 === 'roden') && ind) cell.gef = (cell.gef || []).concat([{ j: ind.j, y, ...(res.dw != null ? { w: +res.dw.toFixed(4), a: art, s: res.ds } : {}) }]);
      if (a0 === 'setzen') cell.gs = { a: arg, y, ...(opt && opt.u != null ? { u: +(+opt.u).toFixed(3), v: +(+opt.v).toFixed(3) } : {}) };
      if (a0 === 'stamm_holen') cell.stammWeg = y;
      t0.cellsSig = null; zoomCellsNeu(world, i);
    }
    return res;
  }
  // Im Frühling und Sommer brüten Vögel in Sträuchern und Bäumen. Wer dort schneidet, fällt oder gräbt, trifft vielleicht ein Nest.
  const NEST = { strauch: ['neuntoeter', 'amsel', 'moenchsgrasmuecke', 'singdrossel', 'rotkehlchen', 'zaunkoenig', 'stieglitz'], baum: ['buchfink', 'ringeltaube', 'elster', 'eichelhaeher', 'rabenkraehe', 'star', 'buntspecht', 'kleiber', 'singdrossel', 'stieglitz', 'amsel'] };
  function nestIn(world, i, k, art) {
    const s = world.season, P = PLANTS[art]; if ((s !== 0 && s !== 1) || !P || !IST_GEHOELZ(art)) return null;
    const sm = suitMap(world), kand = NEST[P.form === 'baum' ? 'baum' : 'strauch'].filter(sp => SP[sp] && (world.pops[sp] || 0) >= 1 && sm.m[sp] && !(['buntspecht', 'kleiber', 'star'].includes(sp) && world.tiles[i].t !== 'wald' && (world.tiles[i].age || 0) < 40)).map(sp => [sp, sm.m[sp][i]]).filter(([, v]) => v > 0.02); // Höhlenbrüter (Specht, Kleiber, Star) brauchen alte Bäume
    const sum = kand.reduce((a, [, v]) => a + v, 0); if (!sum || hmix(i, k, world.year * 4 + s, 71) > clamp(sum * 0.25, 0, 0.5)) return null;
    let x = hmix(i, k, world.year * 4 + s, 72) * sum, sp = kand[0][0]; for (const [id, v] of kand) { x -= v; if (x <= 0) { sp = id; break; } }
    const nm = world.book[sp] ? SP[sp].name : null;
    const wo = P.form === 'baum' ? 'Baum' : 'Strauch', wer = nm ? ` (${nm})` : '';
    return { sp, kind: 'nest', cells: [k], text: s === 0 ? `Im ${wo} sitzt ein Nest. Ein Vogel fliegt auf und warnt${wer}.` : `Im ${wo} piepsen Junge${wer}. Die Eltern warnen aufgeregt.` };
  }
  function cellAction1(world, i, k, act, arg, choice) {
    if (act && act.endsWith('_u')) {                                         // in der unteren Schicht: kurz die Rollen tauschen
      const cells = zoomCells(world, i), cell = cells[k], keep = { c: cell.c, h: cell.h, sown: cell.sown, seedT: cell.seedT, cut: cell.cut, hb: cell.hb, alt: cell.alt };
      Object.assign(cell, { c: cell.u, h: cell.uh, sown: cell.usown, seedT: cell.useedT, cut: false, hb: false, alt: false });
      const res = cellAction1(world, i, k, act.slice(0, -2), arg, choice), nc = cells[k];
      const u = { u: nc.c, uh: nc.h, usown: nc.sown, useedT: nc.seedT };
      cells[k] = Object.assign({}, keep, u); for (const x in cells[k]) if (cells[k][x] === undefined || cells[k][x] === false) delete cells[k][x];
      if (istBaum(cells[k].u) && res.ok) { /* gesetzter Baum: wächst unten heran */ }
      return res;
    }
    const pm = act && /^(pilz_(?:bestimmen|sammeln))_p(\d)$/.exec(act);
    if (pm) {                                                                // ein weiterer Pilz am selben Stamm: kurz an seine Stelle treten
      const cells = zoomCells(world, i), cell = cells[k], pz = (cell.pilzMehr || [])[+pm[2] - 1]; if (!pz) return { ok: false, why: 'Das geht hier gerade nicht.' };
      const keep = { pilz: cell.pilz, pilzH: cell.pilzH }; cell.pilz = pz; if ((cell.pilzMehrH || []).includes(pz)) cell.pilzH = true; else delete cell.pilzH;
      let res; try { res = cellAction1(world, i, k, pm[1], arg, choice); }
      finally { const c2 = cells[k], geerntet = !!c2.pilzH; c2.pilz = keep.pilz; if (keep.pilzH) c2.pilzH = true; else delete c2.pilzH;
        if (geerntet && !(c2.pilzMehrH || []).includes(pz)) c2.pilzMehrH = (c2.pilzMehrH || []).concat([pz]); }
      return res;
    }
    if (!working(world, i) && world.kraft < 1) return { ok: false, why: 'Keine Kraft mehr in diesem Jahr.' };
    const t = world.tiles[i], cells = zoomCells(world, i), cell = cells[k], ek = `${i}:${world.year}:${world.season}`, enc = (world.zoomCache && world.zoomCache[ek]) || [];   // nur was du gesehen hast: beim Handeln wird nichts neu ausgewürfelt
    let e = enc.find(x => x.cells.includes(k) && x.kind !== 'visit' && x.kind !== 'spawn');
    if (act === 'saeen' || act === 'setzen') e = enc.find(x => x.kind === 'trail' && x.cells.includes(k));
    if (!e && (act === 'faellen' || act === 'roden' || act === 'schneiden')) e = nestIn(world, i, k, cell.c);
    if (e && !choice) return { ok: false, ask: true, enc: e, options: e.kind === 'trail' ? ((act === 'saeen' || act === 'setzen') ? [['daneben', 'Ein Stück daneben'], ['trotzdem', 'Trotzdem hier']] : [['lassen', 'Lassen'], ['trotzdem', 'Trotzdem']]) : e.kind === 'web' ? [['lassen', 'Diesen Trieb lassen'], ['trotzdem', 'Trotzdem']] : e.kind === 'nest' ? [['lassen', 'Stehen lassen'], ['trotzdem', 'Trotzdem']] : [['lassen', 'Lassen, woanders nehmen'], ['trotzdem', 'Trotzdem nehmen']] };
    if (e && (choice === 'lassen')) { return { ok: true, msg: 'Du lässt es. ' + (e.kind === 'web' ? 'Die Spinne bleibt in ihrem Netz.' : e.kind === 'nest' ? 'Die Eltern fliegen weiter Futter herbei. Im Herbst ist das Nest leer.' : 'Es frisst weiter, ohne sich um dich zu kümmern.'), kept: true }; }
    if (e && choice === 'daneben') { const free = cells.findIndex((c, j) => !e.cells.includes(j) && !c.sown && (c.c === 'boden' || c.c === 'gras')); if (free < 0) return { ok: false, why: 'Daneben ist kein Platz.' }; k = free; e = null; }
    if (act === 'saeen' && !world.seeds[arg]) return { ok: false, why: 'Davon hast du keine Samen.' };
    if (act === 'setzen' && (!world.knownShrubs[arg] || PLANTS[arg].form === 'mistel')) return { ok: false, why: 'Dieses Gehölz kennst du noch nicht.' };
    if (!working(world, i)) { world.kraft--; world.acted = true; world.work = { i, key: world.year * 4 + world.season, left: 5 }; }
    let msg = '';
    const target = cells[k];
    if (e && choice === 'trotzdem') {
      world.pops[e.sp] = Math.max(0, (world.pops[e.sp] || 0) - (e.kind === 'trail' ? 3 : e.kind === 'nest' ? 2 : 1)); // ein Nest: die Brut eines Jahres
      disturb(t, [SP[e.sp].group], e.kind === 'nest' ? 0.35 : 0.15);
      msg = { trail: 'Die Ameisenstraße stockt, die Tiere laufen durcheinander. Nach einer Weile finden sie einen neuen Weg. ', web: 'Das Netz reißt. Die Spinne wird ein neues bauen, wenn sie es schafft. ', eat: 'Das Tier flieht. Hier bist du jetzt ein wenig fremder. ', nest: `Das Nest fällt mit. ${world.season === 0 ? 'Die Eier zerbrechen.' : 'Die Jungen überleben es nicht.'} Die Eltern rufen noch lange und bleiben in der Nähe. Hier sind die Vögel jetzt scheuer. ` }[e.kind];
      if (enc.indexOf(e) >= 0) enc.splice(enc.indexOf(e), 1);
    }
    world.work.left--;
    const p = PLANTS[cell.c];
    aktiv(world, t); if (['ausreissen', 'saeen', 'setzen'].includes(act)) aktiv(world, t, 'boden'); if (act === 'schneiden') aktiv(world, t, 'holz');
    if (act === 'saemling') { cell.c = 'boden'; t.wood = clamp(t.wood - 0.05); msg += 'Den jungen Strauch mit der Wurzel gezogen.'; }
    if (act === 'samen') { cell.seedT = true; t.seedTaken = `${world.year}:${cell.c}`; world.seeds[cell.c] = (world.seeds[cell.c] || 0) + 2; msg += `Samen von ${p.name} gesammelt.`; }
    if (act === 'ausreissen') { t.pl[cell.c] = clamp((t.pl[cell.c] || 0) - 1 / 14); cell.c = 'boden'; world.kompost = (world.kompost || 0) + 0.25; takeToStore(world, t, 'kompost', 0.25, 'schnittgut'); msg += `${p.name} ausgerissen.` + (p === PLANTS.brennnessel ? ' Den Raupen von Tagpfauenauge und Admiral fehlt sie jetzt.' : cell.c === 'jakobskreuzkraut' ? ' Mit der Wurzel gezogen, mit Handschuhen.' + ((world.pops.blutbaer || 0) >= 1 ? ' Den Raupen des Blutbärs fehlt es jetzt.' : '') : cell.c === 'herbstzeitlose' ? ' Die Knolle sitzt tief, sie treibt im nächsten Frühling wieder aus.' : cell.c === 'fingerhut' ? ' Mit Handschuhen, sein Saft ist giftig.' : ''); }
    if (act === 'ernten' && p.kind === 'herb' && p.teile && p.teile[world.season]) {   // ein anderer Teil der Pflanze: Sprosse, Kolben, Wurzelstock, Wurzel
      const T = p.teile[world.season], menge = 0.5 * (T.menge || 1);
      cell.h = true; addFood(world, T.kost || 'kraut', menge, t); takeToStore(world, t, 'vorrat', menge, 'sammeln'); t.pl[cell.c] = clamp((t.pl[cell.c] || 0) - (T.abtrag || 0.02));
      msg += `${p.name}: ${T.text}.`; if (T.graben) aktiv(world, t, 'sammeln');
      if (cell.c === 'moehre') {                                             // giftige Doldenblütler sehen ihr ähnlich
        if (sk(world, 'beobachten') < 2 && rng(world) < 0.1) { world.vergiftet = (world.vergiftet || []).concat(['schierling']);
          msg += ' Eine der Wurzeln war keine Möhre. Der Gefleckte Schierling sieht ihr ähnlich, riecht aber nach Mäusen und hat einen glatten, rot gefleckten Stängel. Die Wilde Möhre riecht nach Möhre und hat einen behaarten Stängel.'; }
        else msg += ' Jede Pflanze geprüft: Stängel behaart, die Wurzel riecht nach Möhre. Der Gefleckte Schierling hat einen glatten, rot gefleckten Stängel und riecht nach Mäusen.';
      } }
    else if (act === 'ernten' && p.kind === 'herb') { const s = world.season, ef = p.ernteF ? p.ernteF[s] : 1, menge = 0.5 * ef;   // außerhalb des Frühlings gibt es weniger, im Winter nur ein paar Blätter aus der Rosette
      cell.h = true; addFood(world, cell.c === 'walderdbeere' ? 'obst' : 'kraut', menge, t); takeToStore(world, t, 'vorrat', menge, 'sammeln'); t.pl[cell.c] = clamp((t.pl[cell.c] || 0) - 0.02); msg += `${p.name}: ${p.bluete ? 'Blüten' : s === 3 ? 'ein paar Blätter aus der Rosette' : 'junge Blätter'} geerntet.`;
      if (p.ernteHinweis) msg += ' ' + p.ernteHinweis;
      if (ef < 1) msg += s === 3 ? ' Im Winter ist es nicht viel, aber sie schmecken kräftig.' : cell.c === 'brennnessel' ? ' Jetzt nur die jungen Spitzen, am meisten dort, wo nach dem Mähen frisch nachwächst.' : ' Es gibt weniger als im Frühling, die Blätter sind älter und kräftiger im Geschmack.';
      if (BODENNAH[cell.c]) aktiv(world, t, 'sammeln');
      if (cell.c === 'baerlauch') {                                          // giftige Doppelgänger wachsen oft daneben
        if (sk(world, 'beobachten') < 2 && rng(world) < 0.12) { const hz = rng(world) < 0.3; world.vergiftet = (world.vergiftet || []).concat([hz ? 'herbstzeitlose' : 'maigloeckchen']);
          msg += ` Zwischen den Blättern war ${hz ? 'eine Herbstzeitlose' : 'ein Maiglöckchen'}. Übelkeit, Herzklopfen, ein Tag im Bett. Bärlauch riecht beim Zerreiben nach Knoblauch, aber nach dem ersten Blatt riechen auch die Finger danach: jedes Blatt einzeln prüfen.`; }
        else msg += ' Jedes Blatt einzeln gerochen: Maiglöckchen und Herbstzeitlose sehen ähnlich aus und sind giftig.';
      } }
    else if (act === 'ernten') {
      cell.h = true;
      const fruitCells = cells.filter(c => PLANTS[c.c] && PLANTS[c.c].kind === 'shrub' && PLANTS[c.c].fruit.includes(world.season)).length || 1;
      if (t.harv !== world.year) { t.harv = world.year; t.harvShare = 0; }
      // Nüsse: Buchen und Eichen tragen nach Mastjahren, die Walnuss im Wechsel. Eichhörnchen, Häher, Mäuse und Wildschweine nehmen ihren Teil, in Mastjahren kommen sie nicht hinterher.
      // Vermutung: Wo du oft bist, kommen Tiere mit großer Fluchtdistanz seltener, und es bleibt mehr liegen. Wer jagt, vergrößert die Fluchtdistanz;
      // wer nur lauscht und wiederkommt, gewöhnt die Tiere an sich, dann kommen sie trotzdem.
      const b = cell.c, mast = (b === 'buche' && world.mastJahr === world.year) || (b === 'eiche' && world.eichMast === world.year);
      const tragen = b === 'buche' ? (mast ? 1 : 0.12) : b === 'eiche' ? (mast ? 1 : 0.25) : b === 'walnuss' ? (world.year % 2 === 0 ? 1 : 0.45) : 1, P = world.pops;
      const mitesser = NUSS[b] ? clamp((mast ? 0.12 : 0.45) * (0.6 + (P.eichhoernchen || 0) / 20 + (P.wildschwein || 0) / 10 + (P.eichelhaeher || 0) / 20 + (P.feldmaus || 0) / 1500) * (1 - 0.4 * clamp(t.fam || 0) * clamp(0.35 + 0.65 * (world.angst || 0) - 0.35 * (((t.trust || {})['Säugetier'] || 0) + ((t.trust || {}).Vogel || 0)) / 2)), 0, 0.85) : 0;
      const menge = 0.5 * tragen * (1 - mitesser);
      t.harvShare = clamp(t.harvShare + 1 / fruitCells); addFood(world, NUSS[b] || 'obst', menge, t); takeToStore(world, t, 'vorrat', menge, 'sammeln'); if (BODENNAH[b]) aktiv(world, t, 'sammeln');
      if (NUSS[b]) msg += mast ? 'Ein Mastjahr: Der Boden liegt voll, so viel, dass die Tiere nicht hinterherkommen. ' : tragen < 0.5 ? `${b === 'walnuss' ? 'Die Walnuss trägt dieses Jahr wenig, sie wechselt zwischen starken und schwachen Jahren.' : 'Kaum etwas am Boden: ' + (b === 'buche' ? 'Buchen' : 'Eichen') + ' tragen nur alle paar Jahre richtig.'} ` + (mitesser > 0.3 ? 'Was fällt, holen Mäuse, Eichhörnchen und Häher zuerst. ' : '') : mitesser > 0.35 ? 'Eichhörnchen und Häher waren schon da. ' : '';
      msg += { schlehe: 'Schlehen geerntet.', weissdorn: 'Weißdornbeeren geerntet.', hasel: 'Haselnüsse gesammelt.', hundsrose: 'Hagebutten gesammelt.', holunder: 'Holunderbeeren geerntet.', buche: 'Bucheckern gesammelt. Geröstet schmecken sie nussig, roh in größeren Mengen schlagen sie auf den Magen.', eiche: 'Eicheln gesammelt. Gehackt und lange gewässert verlieren sie ihre Gerbstoffe und werden zu Mehl.', walnuss: 'Walnüsse gesammelt.', esskastanie: 'Maronen gesammelt.', apfelbaum: 'Äpfel gepflückt.', wildapfel: 'Wildäpfel gesammelt, klein und sauer.', kirsche: 'Kirschen gepflückt.', brombeere: 'Brombeeren gepflückt.', himbeere: 'Himbeeren gepflückt.', wein: 'Trauben geschnitten.' }[cell.c] || `${p.name}: Früchte geerntet.`;
    }
    if (act === 'schneiden') { cell.cut = true; t.wood = clamp(t.wood - 0.05, 0.2, 1); bioInit(t, i); cutWood(world, t, 0.5, 0.06); msg += `${p.name} zurückgeschnitten. ` + (world.takeWood ? 'Ein halbes Bündel Holz mitgenommen.' : 'Das Schnittgut bleibt liegen.'); }
    if (act === 'saeen' && PLANTS[arg].kind === 'shrub') {  // Gehölzsamen: ob ein Keimling durchkommt, entscheiden Boden, Licht und Rehe
      world.seeds[arg]--; target.sown = arg; t.sh = t.sh || {}; t.sh[arg] = (t.sh[arg] || 0) + 0.03;
      msg += `${PLANTS[arg].name} gesät. Ob ein Keimling durchkommt, hängt an Boden, Licht und Rehen.`;
    } else if (act === 'saeen') {
      world.seeds[arg]--; target.sown = arg; t.pseed[arg] = clamp((t.pseed[arg] || 0) + (sk(world, 'erde') >= 1 ? 0.5 : 0.35));
      msg += `${PLANTS[arg].name} gesät. Ob es keimt, zeigt sich im nächsten Jahr.`;
    }
    if (act === 'pilz_bestimmen' && sk(world, 'pilze') < PILZE[cell.pilz].stufe) {
      const need = ARMS.find(a => a.id === 'pilze').steps[PILZE[cell.pilz].stufe - 1][0];
      return { ok: true, msg: `Du bist dir nicht sicher. ${PILZE[cell.pilz].stufe > 1 ? 'Es gibt ähnliche Pilze, die ' + (['ja', 'gegart'].includes(PILZE[cell.pilz].essbar) ? 'giftig sein können.' : 'man leicht verwechselt.') : 'Dir fehlt noch ein Blick für Pilze.'} Dafür brauchst du im Werkzeugbaum: ${need}.` };
    }
    if (act === 'pilz_bestimmen') { const P = PILZE[cell.pilz]; (world.pilze = world.pilze || {})[cell.pilz] = world.year; gainXP(world, 3);
      msg += `Hut, Unterseite, Stiel, Geruch${P.stufe > 1 ? ', Sporenabdruck' : ''}: ${P.name}. ${ESSBAR[P.essbar]}. ${P.merkmale}`; }
    if (act === 'pilz_sammeln') { const P = PILZE[cell.pilz]; cell.pilzH = true; addFood(world, P.essbar === 'tee' ? 'kraut' : 'pilz', P.essbar === 'tee' ? 0.05 : 0.2); aktiv(world, t, 'sammeln'); if (t.st && t.st.pilz) for (const e of ELEMENTS) fluss(world, { t, pool: 'pilz' }, { lager: 'vorrat' }, e, t.st.pilz[e] * 0.1, 'sammeln');
      msg += P.essbar === 'tee' ? `${P.name} gesammelt, zum Trocknen für Tee.` : `${P.name} gesammelt.${P.essbar === 'gegart' ? ' Nur gut gegart essen.' : ''}`; }
    if (act === 'triebe') { const tf = p.triebeF ? p.triebeF[world.season] : 1; cell.h = true; addFood(world, 'kraut', 0.3 * tf, t); takeToStore(world, t, 'vorrat', 0.3 * tf, 'sammeln');
      msg += { fichte: 'Hellgrüne Fichtenspitzen gesammelt. Sie schmecken nach Zitrone und Harz.', kiefer: 'Junge Kieferntriebe gesammelt.', tanne: 'Junge Tannentriebe gesammelt, weich und hell.', douglasie: 'Douglasientriebe gesammelt, sie duften nach Zitrone.', linde: 'Junge Lindenblätter gesammelt, zart und mild.', buche: 'Junge Buchenblätter gesammelt, leicht säuerlich.' }[cell.c] || `${p.name}: junge Triebe geerntet.`;
      if (world.season === 1) msg += ' Es ist der Johannistrieb: Um Ende Juni treiben Buche und Linde ein zweites Mal aus, nur an den Spitzen. Viel ist es nicht.'; }
    if (act === 'setzen' && t.t === 'wald') {                                // im Wald ein junger Baum oder Strauch zwischen die anderen
      cells[k] = { c: arg }; t.sh[arg] = (t.sh[arg] || 0) + 0.03;
      msg += `${PLANTS[arg].name} gesetzt. Ob er hochkommt, hängt an Licht, Boden und Rehen.`;
    } else if (act === 'setzen') {
      cells[k] = { c: arg };
      t.sh[arg] = (t.sh[arg] || 0) + 0.15; const tot = Object.values(t.sh).reduce((a, b) => a + b, 0); for (const x in t.sh) t.sh[x] /= tot;
      msg += `${PLANTS[arg].name} gesetzt.`;
    }
    if ((act === 'faellen' || act === 'roden') && t.t !== 'wald') {         // ein einzelnes Gehölz außerhalb des Waldes
      const b = cell.c, B = bewuchs(world, i), viele = B ? B.zellen.reduce((a, z) => a + z.b.concat(z.s).filter(x => x.a === b && !x.ranke).length, 0) : 1;
      const dw = { brache: 1 / 16, hecke: 1 / 14, hof: 0, bach: 0.1 }[t.t] ?? 1 / 9, w0 = t.wood || 0, baum = act === 'faellen';
      const ds = (t.sh[b] || 0) / Math.max(1, viele); t.sh[b] = Math.max(0, (t.sh[b] || 0) - ds);
      t.wood = clamp(w0 - dw);
      if (t.t === 'bach') {   // das Ufer gehört zum Boden daneben: das Holz kommt aus dessen Vorrat
        const j = NB[i].find(q => isStock(world.tiles[q])), tW = j == null ? null : world.tiles[j];
        msg += (baum ? `${p.name} gefällt.` : `${p.name} mit der Wurzel ausgegraben.`) + (tW ? cutWood(world, tW, baum ? 3 : 1, baum ? 0.04 : 0.015) : '');
        msg += baum ? ' Ohne ihren Schatten wird das Wasser im Sommer wärmer, und Forellen mögen es kühl. Aus dem Stumpf treibt sie in ein paar Jahren wieder aus.' : ' Das Ufer ist an dieser Stelle offen, bei Hochwasser kann es abbrechen.';
      } else {
        bioInit(t, i);
        msg += (baum ? `${p.name} gefällt.` : `${p.name} mit der Wurzel ausgegraben.`) + cutWood(world, t, baum ? 3 : 1, clamp(dw / Math.max(0.05, w0) * (baum ? 1.5 : 0.7), 0.02, 0.5));
        msg += baum ? ' Wo die Krone war, fällt jetzt Licht auf den Boden.' : ' Wo er stand, ist die Erde offen.';
      }
      if (!baum) aktiv(world, t, 'boden');
      return { ok: true, msg, dw, ds: +ds.toFixed(5) };
    }
    if (act === 'faellen') {                                                 // ein Baum fällt, Licht kommt auf den Boden
      const b = cell.c, anteil = 1 / CELLS / Math.max(0.4, 1 - (t.luecke || 0));
      t.sh[b] = Math.max(0, (t.sh[b] || 0) * (1 - anteil * 1.5)); t.luecke = clamp((t.luecke || 0) + 1 / CELLS);
      bioInit(t, i); msg += `${p.name} gefällt.` + cutWood(world, t, 3, 0.06) + ' Wo die Krone war, fällt jetzt Licht auf den Boden.';
      cells[k] = { c: cell.u || 'laub' };
    }
    if (act === 'habitatbaum') { cell.hb = true; t.habitat = Math.min(CELLS, (t.habitat || 0) + 1); msg += `Diese ${p.name} bleibt stehen, bis sie von selbst fällt. Höhlen, Risse und totes Holz in ihrer Krone sind Wohnung für viele.`; }
    if (act === 'stamm_holen') { bioInit(t, i); const To = { t, pool: 'tot' }; let nN = 0; for (const e of ELEMENTS) { const a = fluss(world, To, { lager: 'holz' }, e, amount(world, To, e) * 0.1, 'brennholz'); if (e === 'N') nN = a; }
      const b2 = Math.max(1, Math.round(nN / CONTENT.holz.N)); world.holz += b2; t.dead = clamp(t.st.tot.N / 0.8); cells[k] = { c: 'laub' }; if (t.staemme) delete t.staemme[k]; if (t.dauerPilz) delete t.dauerPilz[k]; msg += `Den Stamm zersägt: ${b2 === 1 ? 'ein Bündel' : b2 + ' Bündel'} Brennholz.`; }
    return { ok: true, msg };
  }

  function seeZoom(world, i) { // Wer hinschaut, lernt Sträucher kennen
    const t = world.tiles[i]; visit(world, t); t.fam = clamp(t.fam + 0.1);
    for (const k in (t.sh || {})) if (t.sh[k] > 0.05) world.knownShrubs[k] = true;
    world.seenPlants = world.seenPlants || {};
    let nw = 0;
    for (const c of zoomCells(world, i)) for (const a of [c.c, c.u]) if (a && PLANTS[a] && !world.seenPlants[a]) { world.seenPlants[a] = true; nw++; }
    const B = bewuchs(world, i);
    if (B) for (const z of B.zellen) for (const a of z.b.concat(z.s).map(x => x.a).concat(z.kr.filter(e => e[1] >= 0.05).map(e => e[0]))) if (PLANTS[a] && !world.seenPlants[a]) { world.seenPlants[a] = true; nw++; }
    if (nw) gainXP(world, nw * 2);
    return nw;
  }

  // Was du zu Fuß dreimal genau angesehen hast, kennst du: Tiere kommen ins Feldbuch wie nach zweimal Lauschen, Pflanzen wie aus der Nahansicht.
  function erkannt(world, id, pflanze) {
    if (pflanze) { if (!PLANTS[id]) return { neu: false }; world.seenPlants = world.seenPlants || {}; if (world.seenPlants[id]) return { neu: false }; world.seenPlants[id] = true; gainXP(world, 2); return { neu: true, name: PLANTS[id].name }; }
    if (!SP[id]) return { neu: false };
    world.heard[id] = Math.max(world.heard[id] || 0, 2);
    if (world.book[id]) return { neu: false };
    world.book[id] = world.year; gainXP(world, 3); return { neu: true, name: SP[id].name };
  }
  function plantHedge(world, i, list) {
    const a = ACTIONS.find(x => x.id === 'hecke'), st = actionState(world, i, a);
    if (!st.ok) return st;
    if (!list || !list.length) return { ok: false, why: 'Wähle mindestens einen Strauch.' };
    world.kraft -= a.cost; world.acted = true; world.muehe = (world.muehe || 0) + a.cost;
    const t = world.tiles[i]; t.hist.push({ y: world.year, s: world.season, a: 'hecke', list });
    t.t = 'hecke'; t.age = 0; t.wood = 0.1; t.sh = {}; list.forEach(k => t.sh[k] = 1 / list.length);
    updateWater(world);
    const msg = list.length === 1 ? 'Feldbuch: Eine Hecke aus nur einer Art. Sie wird kurz blühen und eine Sorte Frucht tragen.' : list.length >= 3 ? 'Feldbuch: Eine gemischte Hecke. Sie wird über Wochen blühen und im Herbst Verschiedenes tragen.' : 'Feldbuch: Zwei Arten, ein Anfang.';
    return { ok: true, msg };
  }

  // ---------- Lauschen ----------
  function ambient(t, w) {
    const s = w.season;
    const L = {
      acker: ['Junge Saat, der Wind streicht flach darüber.', 'Der Wind streicht gleichmäßig über das Getreide.', 'Stoppeln. Es riecht nach Erde und Diesel.', 'Kahler, gefrorener Boden.'][s],
      wiese: ['Frisches Gras, noch kurz und feucht.', 'Gräser wispern im Wind.', 'Kurz gemähtes Gras, Tau am Morgen.', 'Raureif auf den Halmen.'][s],
      brache: ['Zwischen altem Stängelgewirr treibt Neues.', 'Hohe Stängel wiegen sich, es duftet.', 'Samenstände rascheln, Spinnweben glänzen.', 'Dürre Stängel ragen aus dem Schnee und klappern.'][s],
      hecke: ['Die Zweige treiben aus, es duftet süß.', 'Wind rauscht in den Blättern.', 'Früchte hängen in den Zweigen.', 'Kahle Zweige, dazwischen Dornen.'][s],
      wald: ['Das Licht fällt noch bis auf den Boden.', 'Über dir rauschen die Kronen, am Boden ist es kühl.', 'Laub fällt, es riecht nach Pilzen.', 'Stille zwischen den Stämmen.'][s],
      bach: ['Das Wasser ist hoch und schnell.', 'Das Wasser gluckert über Steine.', 'Blätter treiben auf dem Wasser.', 'Am Rand ist das Wasser gefroren.'][s],
      feucht: ['Es gluckst und schmatzt unter den Füßen.', 'Warmes, stehendes Wasser zwischen den Halmen.', 'Nebel liegt über der Fläche.', 'Eine dünne Eisschicht knackt.'][s],
      hof: ['Ein Hoftor knarrt, irgendwo bellt ein Hund.', 'Ein Traktor fährt vom Hof.', 'Ein Hoftor knarrt, irgendwo bellt ein Hund.', 'Rauch steigt aus dem Schornstein.'][s]
    };
    const out = [L[t.t]];
    if (t.t === 'bach' && s === 0 && (w.bachP || 0) > 0.4) { out.push('Nach dem Regen ist das Wasser braun von Erde, die vom Acker abgeschwemmt wurde.'); w.sawErosion = true; }
    if (t.t === 'acker' && (s === 0 || s === 1)) out.push('Ein Feldspritzer zieht über den Acker, danach ist es still.');
    else if (t.spray >= 0.3 && (s === 0 || s === 1)) { out.push('Es riecht nach Spritzmittel vom Acker nebenan. Am Rand summt kaum etwas.'); w.sawSpray = true; }
    if ((t.t === 'bach' || t.t === 'feucht') && w.downN > 0.6 && s === 1) out.push('Das Wasser riecht etwas faulig, am Rand schimmern grüne Algen.');
    if (t.dead > 0.25) out.push('Morsches Holz liegt am Boden, es riecht nach Pilzen.');
    const P_ = t.pl || {}, weide = t.weide || (t.hd && t.hd.length);
    if ((t.wisS || 0) > 8 && ['wiese', 'brache', 'feucht'].includes(t.t) && s < 3) out.push('Das Gras ist kurz gefressen wie ein Rasen, überall breite Trittsiegel und Dung: Hier weiden die Wisente oft.');
    if ((t.wisW || 0) > 4 && ['wald', 'hecke'].includes(t.t)) out.push(s === 3 ? 'An Buchen und Eschen ist frische Rinde in breiten Streifen abgeschält, darunter liegt zertretener Schnee.' : 'An den Stämmen alte Schälstellen, manche Bäume sind schon abgestorben. Licht fällt bis auf den Boden.');
    if (t.wuehlVon === 'wisent' && (t.wuehl || 0) > 0.2 && s < 3) out.push('Eine flache, staubige Mulde, kahl gewälzt: ein Wälzplatz der Wisente. Am Rand keimen einjährige Blumen.');
    if (t.gefegt && w.year - t.gefegt.jahr <= 1 && s < 3 && PLANTS[t.gefegt.k]) out.push(`${PLANTS[t.gefegt.k].name}: An einem jungen Stämmchen hängt die Rinde in Fetzen, darunter glänzt das helle Holz. Hier hat ein Rehbock gefegt.` + (PLANTS[t.gefegt.k].nadel ? ' Das Bäumchen wird es nicht überleben.' : ' Unten am Stamm treiben schon neue Triebe.'));
    if (t.pferch && s < 3) out.push('Im Pferch ist der Boden zertreten und riecht nach Mist. Hier landet über Nacht, was die Tiere tagsüber auf der Weide gefressen haben.');
    if (['hecke', 'wald', 'brache'].includes(t.t) && (P_.brennnessel || 0) >= 0.08 && Object.values(w.herden || {}).some(H => H && H.frei && (H.n || 0) > 0)) out.push('Unter den Gehölzen ist das Gras niedergelegen, hier ruhen die Tiere. Dicht stehen Brennnesseln: eine Lägerflur.');
    if (s === 0 && (P_.milchstern || 0) >= 0.03) out.push('Weiße Sterne im Gras: Milchstern. Er öffnet sich erst am späten Vormittag.');
    if (s === 0 && (P_.herbstzeitlose || 0) >= 0.03) out.push('Breite, glänzende Blätter im Gras, fast wie Bärlauch, aber ohne Duft: Herbstzeitlose.');
    if (s < 2 && (P_.hahnenfuss || 0) >= 0.08) out.push(weide ? 'Hahnenfuß glänzt gelb, ringsum ist das Gras abgefressen. Frisch brennt er im Maul, die Tiere lassen ihn stehen.' : 'Hahnenfuß glänzt gelb über dem Gras.');
    if (s === 1 && (P_.jakobskreuzkraut || 0) >= 0.04) out.push('Gelbe Schirme des Jakobs-Kreuzkrauts' + (weide ? ', die Tiere lassen sie stehen.' : ', Schwebfliegen und Bienen darauf.'));
    if (s === 1 && (P_.fingerhut || 0) >= 0.03) out.push('Purpurne Glockentürme: Fingerhut. Eine Hummel kriecht ganz in eine Blüte hinein.');
    if (s === 2 && (P_.herbstzeitlose || 0) >= 0.02) out.push('Blasslila Kelche ohne Blätter stehen im Gras: Herbstzeitlosen.');
    if (s === 1 && ((t.sh && t.sh.walnuss) || 0) * 3 * (woodCover(t) || 0.3) > 0.2) out.push('Unter der Walnuss wächst wenig. Ihr Laub gibt einen Stoff ab, der andere Pflanzen hemmt.');
    return out;
  }

  function listen(world, i) {
    const t = world.tiles[i], sm = suitMap(world), K = capacities(world, sm);
    const famBefore = t.fam;
    t.fam = clamp(t.fam + 0.25); visit(world, t); aktiv(world, t);
    const amb = ambient(t, world);
    const lines = amb.map(text => ({ text, kind: 'amb' }));
    let xp = 0; const seen = [];
    for (const s of SPECIES) {
      const P = world.pops[s.id]; if (P < 1 || !s.when.includes(world.season)) continue;
      let local = sm.m[s.id][i];
      const here = local;
      if (s.mobile) for (const j of NB[i]) local = Math.max(local, sm.m[s.id][j] * 0.6);
      const fromNb = here < 0.05;                                         // nur von nebenan zu hören
      const dens = clamp(P / Math.max(1, K[s.id]) + 0.2);
      const tr = trustOf(t, s);
      const p = clamp(local * 1.3 * dens * (sk(world, 'lauschen') >= 1 ? 1.25 : 1), 0, 0.97) * (0.5 + 0.5 * tr);
      if (rng(world) > p) continue;
      seen.push(s.id);
      world.heard[s.id] = (world.heard[s.id] || 0) + 1;
      if (s.id === 'kiebitz' && !fromNb && world.season === 0) t.kiebitzJ = world.year;   // hier brütet er vielleicht
      const n = world.heard[s.id];
      let text, isNew = false;
      const unk = (world.season === 3 && s.winter) || s.unknown;
      if (n < 2) text = unk + ' (Noch unbekannt.)';
      else {
        text = world.season === 3 && s.winter ? s.winter : s.known;
        if (!world.book[s.id]) { world.book[s.id] = world.year; isNew = true; xp += 3; }
        if (!['Pflanze', 'Pilz'].includes(s.group) && tr >= 0.6) text += s.shy ? ' Bleibt, obwohl du da bist.' : ' Du gehörst hier schon fast dazu und darfst nah heran.';
        else if (!['Pflanze', 'Pilz'].includes(s.group) && tr >= 0.3) text += ' Bemerkt dich, bleibt aber.';
        if (sk(world, 'lauschen') >= 2 && world.prevPops && world.prevPops[s.id] >= 1) { const q = P / world.prevPops[s.id]; text += q > 1.25 ? ' Es klingt nach mehr als im letzten Jahr.' : q < 0.8 ? ' Es klingt nach weniger als im letzten Jahr.' : ''; }
      }
      if (n === 1) xp += 1;
      if (fromNb) text = 'Von nebenan: ' + text;
      else if (s.id === 'kiebitz' && world.season === 0 && n >= 2) {
        const maschinen = (t.t === 'acker') || (t.t === 'wiese' && !t.weide);
        text += maschinen ? (t.insel ? ' Sein Gelege ist schon markiert.' : ' Hier brütet er vielleicht. Wenn du das Gelege suchst und markierst, bleibt beim Mähen oder Pflügen eine Insel stehen.') : ' Hierher kommen im Frühling keine Maschinen. Sein Gelege braucht hier keine Markierung.';
      }
      lines.push({ text, kind: 'sp', id: s.id, isNew, name: n >= 2 ? s.name : null });
    }
    t.seen = seen.slice(0, 4);
    if (lines.length === amb.length) lines.push({ text: 'Sonst ist es still hier.', kind: 'amb' });
    // Frage des Feldbuchs
    const q = world.question;
    if (q && q.i === i) {
      if (seen.includes(q.sp)) { lines.push({ kind: 'ki', text: 'Feldbuch: Das war es, was ich aufgezeichnet hatte. Danke, jetzt verstehe ich es besser.' }); xp += 4; world.question = null; }
      else if (q.wrong || famBefore >= 0.5) { lines.push({ kind: 'ki', text: 'Feldbuch: Hier ist nichts davon zu hören. Vielleicht habe ich mich geirrt, oder es zeigt sich zu einer anderen Zeit.' }); world.question = null; }
    }
    if (world.book.blattlaus && world.book.marienkaefer && world.book.ameise && world.book.schwebfliege && !world.ach.geflecht) {
      world.ach.geflecht = world.year; xp += 10;
      lines.push({ kind: 'ki', text: 'Wirkung entdeckt: Geflecht. Blattläuse, Ameisen, Schwebfliegen und Marienkäfer halten einander in Balance.' });
    }
    gainXP(world, xp);
    return { ok: true, lines, xp };
  }

  // ---------- Jahreszeiten ----------
  function makeQuestion(world) {
    const sm = suitMap(world);
    const cand = SPECIES.filter(s => !world.book[s.id] && world.pops[s.id] >= 1 && s.when.includes(world.season));
    if (!cand.length) return null;
    const s = cand[(rng(world) * cand.length) | 0];
    let best = 0, bi = -1;
    sm.m[s.id].forEach((v, i) => { const x = v * (0.6 + rng(world) * 0.4); if (x > best) { best = x; bi = i; } });
    if (bi < 0) return null;
    const wrong = rng(world) < 0.2;
    if (wrong) { // ein Irrtum zeigt trotzdem auf einen Ort, wo die Art leben könnte, nur nicht dort
      const tt = world.tiles[bi].t, alt = world.tiles.map((u, j) => u.t === tt && j !== bi ? j : -1).filter(j => j >= 0);
      bi = alt.length ? alt[(rng(world) * alt.length) | 0] : bi;
    }
    const where = { bach: 'am Bach', feucht: 'in der Feuchtwiese', hecke: 'an einer Hecke', wald: 'im Wäldchen', brache: 'auf einer Brache', wiese: 'auf einer Wiese', acker: 'auf einem Acker', hof: 'beim Hof' }[world.tiles[bi].t];
    const how = s.group === 'Pflanze' ? 'Auf einem Sensorbild sehe ich etwas, das ich nicht zuordnen kann' : s.group === 'Insekt' ? 'Mein Mikrofon hat ein Geräusch aufgezeichnet, das ich nicht kenne' : s.group === 'Fisch' ? 'Im Wasser hat ein Sensor einen Schatten aufgezeichnet, den ich nicht zuordnen kann' : 'Nachts hat ein Sensor etwas aufgezeichnet, das ich nicht zuordnen kann';
    return { sp: s.id, i: bi, wrong, text: `${how}, ${where}. Magst du dort hinhören?` };
  }

  function seasonNotes(world) {
    const P = world.pops, T = world.tiles, s = world.season, has = k => T.some(t => t.t === k), out = [];
    const old = T.some(t => t.t === 'hecke' && t.age >= 2), fruit = T.some(t => t.t === 'hecke' && t.age >= 3);
    const W = wetter(world), dry = W.regen < 0.87, wet = W.regen > 1.13, pond = T.some(t => t.pond);
    if (s === 0) {
      out.push('Das Tal wird grün.');
      if (W.art === 'duerre') out.push('Der Frühling bleibt trocken. Auf den Äckern weht Staub, und der Bach ist schon jetzt niedrig.');
      else if (dry) out.push('Es regnet wenig in diesem Frühling.');
      else if (wet) out.push('Es regnet oft. In den Senken am Bach steht Wasser.');
      if ((world.bachP || 0) > 0.5) out.push('Nach einem Starkregen ist der Bach braun von Erde, die vom Acker abgeschwemmt wurde. Mit ihr geht Phosphor.');
      if (old) out.push('Die Hecken blühen weiß, erst die Schlehe, dann der Weißdorn.');
      if (P.grasfrosch >= 1) out.push('In der Feuchtwiese liegen Laichballen.');
      if (P.feldlerche >= 30) out.push('Über den Feldern steigt Lerchengesang auf.'); else if (P.feldlerche >= 1) out.push('Über den Feldern singt hier und da eine Lerche.');
    } else if (s === 1) {
      if (W.art === 'duerre') out.push('Seit Wochen kein Regen. Die Wiesen werden braun, nur am Bach bleibt es grün. Rehe, Vögel und Insekten kommen zum Trinken ans Ufer' + (pond ? ' und an den Teich.' : '.'));
      else if (W.art === 'starkregen') out.push('Ein Gewitter bringt Starkregen. Vom Acker fließt braunes Wasser in den Bach.');
      else if (dry && W.licht > 1.05) out.push('Ein heißer, heller Sommer. Mittags ist es still, abends kommen die Tiere ans Wasser.');
      else if (wet && W.licht < 0.95) out.push('Ein grauer, nasser Sommer. Das Gras wächst, aber das Heu wird schwer trocken.');
      else if (W.licht > 1.07) out.push('Ein heller Sommer, warm und voller Insekten.');
      if (has('acker')) out.push('Auf den Äckern wird geerntet. Die Maschinen der Landwirtschaft kommen und gehen, ganz ohne dich.');
      if (P.wildbiene > 250) out.push('Die Brachen summen.');
      if (P.muecke > 300) out.push('Abends stehen Mückenschwärme über dem Bach.');
      if (P.blattlaus > 150) out.push('An jungen Trieben sitzen Blattläuse, Ameisen melken sie, Schwebfliegenlarven fressen sie.');
      if (T.some(t => t.t === 'wiese' && !t.dung)) out.push('Die ungedüngten Wiesen werden gemäht, das Heu duftet.');
    } else if (s === 2) {
      if (fruit) out.push('Schlehen und Hagebutten hängen an den Hecken.');
      out.push('Zugvögel sammeln sich und ziehen nach Süden.');
      if (has('wald')) out.push(wet ? 'Im Wäldchen stehen Pilze in Gruppen, so viele wie selten.' : dry ? 'Im Wäldchen ist der Boden hart, Pilze zeigen sich kaum.' : 'Im Wäldchen riecht es nach Pilzen.');
    } else {
      out.push('Schnee liegt im Tal. Vieles ruht, unter der Erde und in den Stängeln.');
      if (P.reh >= 1) out.push('Im Schnee stehen Trittsiegel von Rehen.');
      if (P.rotkehlchen >= 1) out.push('Das Rotkehlchen singt auch jetzt, allein im Gebüsch.');
      if (T.some(t => t.harv === world.year)) out.push('Was du geerntet hast, fehlt jetzt manchen Vögeln und Mäusen.');
    }
    return out;
  }

  // ---------- Der Körper: Ernährung, Krankheit, Mikrobiom ----------
  // Lebensmittel in Gruppen. Jede Zahl sagt: Wer sich nur davon ernährte, deckte so viel seines Bedarfs (1 = genau genug).
  // Grobe Verhältnisse aus Nährwerttabellen, nicht aufs Gramm: Modelle bleiben Modelle. Eiweiß ist im Kern Stickstoff.
  const KOST = {
    handel: { name: 'Mischkost vom Acker und aus dem Handel', E: 1, eiw: 1.3, fett: 1.3, b12: 1.3, d: 0.3, c: 1, jod: 0.7, selen: 0.9, eisen: 1, zink: 1, omega3: 0.8, calcium: 0.9, folat: 0.9 },
    kraut: { name: 'Wildkräuter und junge Triebe', tal: 1, pflanze: 1, E: 0.15, eiw: 0.4, fett: 0.1, b12: 0, d: 0, c: 3, jod: 0.1, selen: 0.2, eisen: 1, zink: 0.5, omega3: 0.3, calcium: 1.5, folat: 2 },
    obst: { name: 'Beeren und Früchte', tal: 1, pflanze: 1, E: 0.5, eiw: 0.1, fett: 0.1, b12: 0, d: 0, c: 4, jod: 0.05, selen: 0.1, eisen: 0.3, zink: 0.2, omega3: 0.1, calcium: 0.3, folat: 0.5 },
    nuss: { name: 'Nüsse und Bucheckern', tal: 1, pflanze: 1, E: 1.4, eiw: 0.9, fett: 3, b12: 0, d: 0, c: 0.05, jod: 0.05, selen: 0.3, eisen: 1, zink: 1, omega3: 2, calcium: 0.6, folat: 0.6 },
    pilz: { name: 'Pilze', tal: 1, E: 0.1, eiw: 0.4, fett: 0.05, b12: 0.05, d: 0.3, c: 0.1, jod: 0.05, selen: 1.2, eisen: 0.5, zink: 0.5, omega3: 0, calcium: 0.1, folat: 0.4 },
    eier: { name: 'Eier', tal: 1, E: 0.6, eiw: 1.6, fett: 1, b12: 1.5, d: 1.2, c: 0, jod: 0.4, selen: 1, eisen: 0.6, zink: 0.8, omega3: 0.3, calcium: 0.4, folat: 0.5 },
    milch: { name: 'Milch und Käse', tal: 1, kobalt: 1, E: 0.7, eiw: 1.2, fett: 1.2, b12: 1.5, d: 0.15, c: 0.1, jod: 0.3, selen: 0.4, eisen: 0.1, zink: 0.8, omega3: 0.2, calcium: 4, folat: 0.2 },
    fleisch: { name: 'Fleisch der eigenen Tiere', tal: 1, kobalt: 1, E: 1, eiw: 2.5, fett: 1.5, b12: 3, d: 0.2, c: 0, jod: 0.2, selen: 0.6, eisen: 2, zink: 2.5, omega3: 0.3, calcium: 0.2, folat: 0.1 },
    wild: { name: 'Wild', tal: 1, E: 0.9, eiw: 2.8, fett: 0.6, b12: 3, d: 0.2, c: 0, jod: 0.2, selen: 0.6, eisen: 2.5, zink: 2.5, omega3: 0.6, calcium: 0.2, folat: 0.1 },
    marone: { name: 'Maronen und Eicheln', tal: 1, pflanze: 1, E: 1.1, eiw: 0.4, fett: 0.2, b12: 0, d: 0, c: 0.5, jod: 0.05, selen: 0.2, eisen: 0.6, zink: 0.4, omega3: 0.1, calcium: 0.3, folat: 0.6 },
    knolle: { name: 'Kartoffeln', tal: 1, pflanze: 1, E: 1, eiw: 0.5, fett: 0.05, b12: 0, d: 0, c: 1.2, jod: 0.05, selen: 0.2, eisen: 0.6, zink: 0.4, omega3: 0.05, calcium: 0.2, folat: 0.5 },
    huelse: { name: 'Bohnen und Erbsen', tal: 1, pflanze: 1, E: 1, eiw: 1.8, fett: 0.2, b12: 0, d: 0, c: 0.3, jod: 0.05, selen: 0.3, eisen: 1.8, zink: 1.2, omega3: 0.2, calcium: 0.8, folat: 2.5 },
    gemuese: { name: 'Möhren und Mangold', tal: 1, pflanze: 1, E: 0.25, eiw: 0.5, fett: 0.05, b12: 0, d: 0, c: 2.5, jod: 0.1, selen: 0.2, eisen: 0.8, zink: 0.4, omega3: 0.2, calcium: 1.2, folat: 2 },
    sauerkraut: { name: 'Sauerkraut', tal: 1, pflanze: 1, ferment: 1, E: 0.2, eiw: 0.4, fett: 0.05, b12: 0.02, d: 0, c: 2, jod: 0.1, selen: 0.2, eisen: 0.6, zink: 0.3, omega3: 0.1, calcium: 1, folat: 1.2 },
    kuerbis: { name: 'Kürbis und Kerne', tal: 1, pflanze: 1, E: 0.6, eiw: 0.8, fett: 1.2, b12: 0, d: 0, c: 0.8, jod: 0.05, selen: 0.3, eisen: 1, zink: 1.5, omega3: 0.3, calcium: 0.3, folat: 0.5 },
    oel: { name: 'Lein, Leindotter und Mohn', tal: 1, pflanze: 1, E: 2, eiw: 0.6, fett: 5, b12: 0, d: 0, c: 0, jod: 0.05, selen: 0.3, eisen: 1, zink: 1, omega3: 4, calcium: 1.5, folat: 0.3 },
    korn: { name: 'Brot und Brei aus eigenem Korn', tal: 1, pflanze: 1, phytat: 1, E: 1.3, eiw: 0.8, fett: 0.2, b12: 0, d: 0, c: 0, jod: 0.05, selen: 0.4, eisen: 1.5, zink: 1.4, omega3: 0.05, calcium: 0.3, folat: 0.7 },
    saaten: { name: 'Hanf- und Sonnenblumenkerne', tal: 1, pflanze: 1, phytat: 1, E: 1.8, eiw: 1.8, fett: 3.5, b12: 0, d: 0, c: 0, jod: 0.05, selen: 0.8, eisen: 1.6, zink: 1.8, omega3: 1.5, calcium: 0.5, folat: 1.2 },
    fisch: { name: 'Fisch aus Bach und Teich', tal: 1, E: 0.6, eiw: 2.5, fett: 0.8, b12: 3, d: 2, c: 0, jod: 0.3, selen: 1.5, eisen: 0.4, zink: 0.6, omega3: 3, calcium: 0.3, folat: 0.2 }
  };
  KOST.gemischt = { name: 'Gemischter Vorrat', tal: 1 };
  for (const n of ['E', 'eiw', 'fett', 'b12', 'd', 'c', 'jod', 'selen', 'eisen', 'zink', 'omega3', 'calcium', 'folat']) KOST.gemischt[n] = (KOST.kraut[n] + KOST.obst[n] + KOST.nuss[n] + KOST.eier[n]) / 4;
  // Nährstoff, Name, wie lange der Körper ihn speichert (Jahre), woher er kommt, woran man einen Mangel merkt
  const NAEHR = [
    ['eiw', 'Eiweiß', 0.3, 'Eiweiß ist im Kern Stickstoff aus dem Boden, über Pflanzen und Tiere. Viel davon steckt in Fleisch, Fisch, Eiern, Milch und Nüssen.', 'Muskeln bauen ab, Wunden heilen schlecht'],
    ['fett', 'Fett', 0.3, 'Im Tal: Walnüsse, Haselnüsse, geröstete Bucheckern, Butter, Schmalz und Gänseschmalz. Später Leinöl, Leindotter und Mohn aus dem Garten. Ohne Fett nimmt der Körper die Vitamine A, D, E und K schlecht auf.', 'Du frierst schnell, die Haut wird trocken'],
    ['b12', 'Vitamin B12', 3, 'Nur Mikroben bilden es. Im Pansen von Kühen, Schafen und Ziegen brauchen sie dafür Kobalt aus dem Boden. Es kommt über Milch, Eier, Fleisch und Fisch zu dir, oder als Präparat von außen, gemacht von Bakterien in Tanks. Der Körper speichert es jahrelang, ein Mangel zeigt sich spät.', 'Müdigkeit, Kribbeln in Händen und Füßen'],
    ['d', 'Vitamin D', 0.5, 'Die Haut bildet es im Sonnenlicht, im Winter steht die Sonne hier zu tief. Was der Körper im Sommer speichert, reicht für einen Teil des Winters. Im Tal: Fisch, Eier von Hühnern im Freien und Pilze, die in der Sonne getrocknet wurden. Am Weg über die Sonne kommt man nicht vorbei, man nimmt ihn nur über einen Umweg.', 'Müde im Spätwinter, öfter erkältet'],
    ['c', 'Vitamin C', 0.1, 'Beeren, Hagebutten, Wildkräuter. Im Spätwinter wird es knapp, wenn nichts eingelagert ist.', 'Zahnfleischbluten, Wunden heilen langsam'],
    ['jod', 'Jod', 0.5, 'Der Boden hier hat wenig, also auch was auf ihm wächst. Meeresfisch und Jodsalz kommen von außen. Deutschland gilt auch heute als Jodmangelgebiet.', 'Die Schilddrüse wächst, ein Kropf'],
    ['selen', 'Selen', 1, 'Europas Böden sind selenarm, und in saurem Boden nehmen Pflanzen noch weniger auf. Pilze und Fische sammeln es an. Gekauftes Tierfutter wird damit angereichert.', 'Öfter krank'],
    ['eisen', 'Eisen', 1, 'Fleisch, Wild, Wildkräuter, Nüsse, Vollkorn. Vitamin C hilft, Eisen aus Pflanzen aufzunehmen, Sauerteig löst es aus dem Korn.', 'Blass und müde'],
    ['zink', 'Zink', 0.3, 'Fleisch, Wild, Nüsse, Eier. Sauerteig macht das Zink im Getreide besser verfügbar.', 'Wunden heilen langsam'],
    ['omega3', 'Omega-3-Fette', 0.5, 'Fisch, Walnüsse, Wild. Später Leinöl aus dem Garten.', 'Trockene Haut'],
    ['calcium', 'Calcium', 2, 'Milch und Käse, Wildkräuter wie Brennnessel, und hartes Wasser aus dem Kalkstein.', 'Auf Dauer schwache Knochen'],
    ['folat', 'Folat', 0.4, 'Grüne Blätter, Wildkräuter, Eier.', 'Müde, schlecht konzentriert']
  ];
  const KOST_AUSSEN = { jodsalz: { jod: 0.5 }, b12: { b12: 2 }, vitd: { d: 0.7 }, selen: { selen: 0.6 } };
  const GEWOHNHEIT = {
    zeckencheck: { name: 'Zecken absuchen', d: 'Nach jedem Tag im hohen Gras den Körper absuchen. Borrelien brauchen viele Stunden, bis sie übergehen.' },
    handschuhe: { name: 'Handschuhe', d: 'Beim Ausnehmen von Wild und bei der Arbeit mit Mist.' },
    waschen: { name: 'Waschen und kochen', d: 'Bodennahe Beeren und Pilze waschen oder kochen, gegen die Eier des Fuchsbandwurms.' },
    maske: { name: 'Maske, feucht fegen', d: 'Staub im Schuppen vorher anfeuchten, im Stall zur Lammzeit eine Maske tragen.' },
    wasser: { name: 'Vorsicht am Wasser', d: 'Nicht in grünem Wasser baden, Wunden abdecken, wenn du im Nassen arbeitest.' },
    bitterprobe: { name: 'Bitterprobe', d: 'Vor dem Kochen ein winziges Stück Kürbis oder Zucchini roh probieren. Schmeckt es bitter, wegwerfen.' },
    sauerteig: { name: 'Sauerteig', d: 'Mehl und Wasser stehen lassen, bis Milchsäurebakterien und wilde Hefen aus dem Korn selbst einen Sauerteig bilden, und das Brot lange damit führen. In der milden Säure spaltet die Phytase des Korns die Phytinsäure, an der Eisen, Zink und Calcium hängen. Roggenteig braucht die Säure ohnehin.' },
    kornlesen: { name: 'Korn verlesen', d: 'Das gedroschene Korn vor dem Mahlen durchsehen und herauslesen, was nicht ins Mehl soll: schwarze, längliche Mutterkörner und die dunklen, höckrigen Samen der Kornrade. Bei kleinen Mengen geht das von Hand.' },
    pilzSonne: { name: 'Pilze in der Sonne trocknen', d: 'Lamellen nach oben, so wie Eichhörnchen sie in Astgabeln hängen. Im Sonnenlicht bildet sich Vitamin D, und sie halten bis in den Winter.' },
    jodsalz: { name: 'Jodsalz', aussen: 1, d: 'Der Boden hier hat zu wenig Jod. Das Salz kommt von außen.' },
    b12: { name: 'B12-Präparat', aussen: 1, d: 'Von Bakterien in großen Tanks hergestellt. Nötig, wenn kaum Milch, Eier, Fleisch oder Fisch auf den Tisch kommen.' },
    vitd: { name: 'Vitamin D im Winter', aussen: 1, d: 'Tropfen von außen für die Monate, in denen die Sonne zu tief steht.' },
    selen: { name: 'Selen', aussen: 1, d: 'Als Präparat oder Paranüsse von außen.' },
    impfung: { name: 'Impfungen', aussen: 1, d: 'Gegen Wundstarrkrampf und FSME. Kommen von außen und werden alle paar Jahre aufgefrischt.' },
    trichinenschau: { name: 'Trichinenschau', aussen: 1, d: 'Wildschweinfleisch untersuchen lassen, bevor es gegessen wird.' }
  };
  const gw = (world, k) => !!(world.gewohnheit || (world.gewohnheit = { jodsalz: true, impfung: true }))[k];
  const NUSS = { hasel: 'nuss', walnuss: 'nuss', buche: 'nuss', eiche: 'marone', esskastanie: 'marone' }, BODENNAH = { walderdbeere: 1, brombeere: 1, himbeere: 1, heidelbeere: 1 };
  // Was in den Vorrat kommt, behält seine Herkunft: Daraus wird später die Ernährung
  function addFood(world, cat, units, t) {
    if (!(units > 0)) return;
    world.vorrat += units; const K = world.kost || (world.kost = {}); K[cat] = (K[cat] || 0) + units;
    if (t && KOST[cat] && KOST[cat].pflanze) { const a = world.kostPhN || 0; world.kostPh = ((world.kostPh || 6.5) * a + (t.ph || 6.5) * units) / (a + units); world.kostPhN = Math.min(20, a + units); }
  }
  // Wo du dich aufhältst und was du anfasst: Daraus ergeben sich Zecken, Staub, Wunden
  function aktiv(world, t, art) {
    const k = art || { wiese: 'gras', brache: 'gras', wald: 'gras', hecke: 'gras', feucht: 'wasser', teich: 'wasser', bach: 'wasser', hof: 'hof', acker: 'acker' }[t.t];
    if (k) { const A = world.aktiv || (world.aktiv = {}); A[k] = (A[k] || 0) + 1; }
    const ix = world.tiles.indexOf(t); if (ix >= 0) { const G = world.gang || (world.gang = {}); G[ix] = (G[ix] || 0) + 1; }   // für die Wege: wohin du gehst
  }
  const KOBALT = { aue: 1, kalk: 0.85, sand: 0.55 };                  // ausgewaschener Sand hat wenig Kobalt, in Kalk ist es schlechter verfügbar
  function kobaltF(world) {
    const H = world.herden || {}; if (!['kuh', 'schaf', 'ziege'].some(a => H[a] && H[a].n + H[a].jung > 0)) return 1;
    const T = world.tiles.map((t, i) => [t, i]).filter(([t]) => t.weide), hofI = world.tiles.findIndex(t => t.t === 'hof');
    const L = T.length ? T : hofI >= 0 ? [[world.tiles[hofI], hofI]] : []; return L.length ? L.reduce((a, [t, i]) => a + KOBALT[geoOf(i)], 0) / L.length : 1;
  }
  const KRANK = {
    borreliose: { name: 'Borreliose', kraft: 1, abx: 1, x: 'Um einen Zeckenstich breitete sich ein roter Ring aus, die Wanderröte. Antibiotika von außen haben geholfen. Sie räumen aber auch im Darm auf.' },
    fsme: { name: 'FSME', kraft: 2, x: 'Nach einem Zeckenstich Fieber, dann Kopfschmerzen und Wochen der Erschöpfung. Gegen das Virus gibt es eine Impfung, aber kein Heilmittel.' },
    hanta: { name: 'Hantavirus', kraft: 1, x: 'Nach dem Fegen im Schuppen hohes Fieber. Im Jahr nach der Buchenmast gab es viele Rötelmäuse, ihr Kot trocknet zu Staub.' },
    blaualgen: { name: 'Blaualgen', kraft: 1, x: 'Nach dem Baden im grünen Teich juckte die Haut, und der Magen rebellierte. Blaualgen wachsen dort, wo sich Stickstoff und Phosphor sammeln.' },
    lepto: { name: 'Leptospirose', kraft: 1, abx: 1, x: 'Fieber und Gliederschmerzen nach der Arbeit im Nassen. Der Erreger kommt mit dem Urin von Mäusen ins Wasser, besonders in nassen Jahren.' },
    qfieber: { name: 'Q-Fieber', kraft: 1, abx: 1, x: 'Grippiges Fieber nach der Lammzeit. Der Erreger steckt im Staub von Nachgeburten und Stroh.' },
    tetanus: { name: 'Wundstarrkrampf', kraft: 2, x: 'Eine kleine Wunde bei der Arbeit mit Mist und Erde. Die Sporen leben im Boden. Ohne Impfung ist das gefährlich, du brauchtest schnell Hilfe von außen.' },
    tularaemie: { name: 'Hasenpest', kraft: 1, abx: 1, x: 'Nach dem Ausnehmen eines Hasen ein entzündeter Finger, dann Fieber.' },
    trichinen: { name: 'Trichinen', kraft: 2, x: 'Muskelschmerzen nach dem Wildschweinbraten. Die Larven im Fleisch hätte die Trichinenschau gefunden.' },
    bandwurm: { name: 'Fuchsbandwurm', kraft: 1, x: 'Selten: Eier aus Fuchskot an bodennahen Beeren. Er zeigt sich meist erst nach Jahren, hier wurde er früh gefunden.' },
    raupen: { name: 'Brennhaare', kraft: 0, x: 'An den Eichen hingen Gespinste des Eichenprozessionsspinners. Die feinen Haare fliegen mit dem Wind und jucken tagelang. In warmen, trockenen Jahren werden es mehr. Kuckucke fressen die haarigen Raupen.' },
    spulwurm: { name: 'Spulwürmer', kraft: 1, x: 'Mit dem zu jungen Kompost aus der Toilette kamen Wurmeier ins Beet und über das Gemüse zurück. Erst nach langer Rotte, mindestens zwei Jahre, sind Erreger und Wurmeier abgestorben.' },
    cucurbitacin: { name: 'Bitterer Kürbis', kraft: 1, x: 'Ein Kürbis aus eigenem Saatgut hatte sich mit einem Zierkürbis gekreuzt und Cucurbitacine gebildet: Erbrechen und Durchfall. Ein winziges Stück roh probieren, schmeckt es bitter, wegwerfen.' },
    maigloeckchen: { name: 'Maiglöckchen statt Bärlauch', kraft: 1, x: 'Übelkeit und Herzklopfen nach dem Bärlauch-Pesto. Ein Maiglöckchenblatt war dazwischen.' },
    schierling: { name: 'Schierling statt Wilder Möhre', kraft: 2, x: 'Brennen im Mund, dann Schwäche und Taubheit in den Beinen. Eine Wurzel vom Gefleckten Schierling war zwischen den Möhren. Sein Gift lähmt, du musstest ins Krankenhaus.' },
    herbstzeitlose: { name: 'Herbstzeitlose statt Bärlauch', kraft: 2, x: 'Eine Herbstzeitlose zwischen dem Bärlauch. Ihr Gift ist lebensgefährlich, du musstest ins Krankenhaus.' },
    kornrade: { name: 'Kornrade im Mehl', kraft: 1, x: 'Übelkeit, Bauchschmerzen und Schwindel nach dem Brot. Samen der Kornrade waren mitgemahlen worden, ihre Saponine reizen Schleimhäute und Darm. Verlesen hätte sie gefunden.' },
    mutterkorn: { name: 'Mutterkorn', kraft: 1, x: 'Kribbeln in Händen und Füßen, kalte Finger, Krämpfe im Bauch. Im Roggen waren Mutterkörner mitgemahlen worden. Der Pilz, der sie bildet, findet in nassen Blütezeiten die offenen Roggenblüten, oft von Gräsern am Feldrand aus. Früher hieß die Krankheit Antoniusfeuer.' },
    heuschnupfen: { name: 'Heuschnupfen', kraft: 0, x: 'Als das Gras blühte, tränten die Augen. Wer viel mit Erde, Tieren und vielen verschiedenen Pflanzen lebt, bekommt das seltener.' }
  };
  // ---------- Pflanzungen ----------
  // Ein Garten ist kein Regelwerk, sondern ein Ort voller Beziehungen: Licht, Wasser, Nährstoffe, wer mitwächst, wer mitisst.
  // Mischkulturen wirken hier nur über Mechanismen, die gut belegt sind. Viele Tabellen guter und schlechter Nachbarn sind Gärtnerwissen ohne Belege; die bleiben draußen.
  const GARTEN = {
    kartoffel: { name: 'Kartoffeln', kost: 'knolle', ertrag: 0.4, n: 1, fam: 'nachtschatten', selbst: 0.3, info: 'Knollen aus den Anden, hier seit gut 250 Jahren. Vergessene Knollen treiben im nächsten Jahr wieder aus. Grüne Stellen und Keime enthalten Solanin und werden weggeschnitten.' },
    bohne: { name: 'Bohnen', kost: 'huelse', ertrag: 0.15, n: 0.3, fam: 'huelse', fix: 1, info: 'Holen mit Knöllchenbakterien Stickstoff aus der Luft, auch für ihre Nachbarn. Roh enthalten sie Phasin und sind giftig, gekocht sind sie voller Eiweiß.' },
    erbse: { name: 'Erbsen', kost: 'huelse', ertrag: 0.15, n: 0.3, fam: 'huelse', fix: 1, info: 'Früh im Jahr gesät, mit Knöllchenbakterien an den Wurzeln. Getrocknet halten sie den ganzen Winter.' },
    kohl: { name: 'Weißkohl', kost: 'sauerkraut', ertrag: 0.2, n: 1.2, fam: 'kreuz', info: 'Gehobelt, gesalzen und gestampft gärt er mit Milchsäurebakterien zu Sauerkraut. So hält Vitamin C bis in den Spätwinter.' },
    moehre: { name: 'Möhren und Mangold', kost: 'gemuese', ertrag: 0.15, n: 0.8, selbst: 0.3, info: 'Möhren halten in Sand eingeschlagen bis zum Frühling. Mangold, den man blühen lässt, sät sich selbst wieder aus.' },
    kuerbis: { name: 'Kürbis', kost: 'kuerbis', ertrag: 0.2, n: 1.2, fam: 'kuerbis', hoch: 1, selbst: 0.2, info: 'Seine großen Blätter beschatten den Boden und alles Niedrige daneben. Kürbisse aus eigenem Saatgut oder von selbst aus dem Kompost können sich mit Zierkürbissen gekreuzt haben und bitter sein.' },
    lein: { name: 'Lein', gruppe: 'korn', kost: 'oel', ertrag: 0.06, n: 0.5, fam: 'sklero', bluete: 1, st: { ph: [5.5, 7.6], trocken: 0.4, nass: 0.4 },
      info: 'Uralte Kulturpflanze für Öl, Fasern und Samen fürs Brot. Leinöl hat viel Omega-3, wird aber schnell ranzig. Mag es frisch, aber nicht nass. Teilt sich mit der Sonnenblume einen Pilz, der im Boden auf beide wartet.' },
    leindotter: { name: 'Leindotter', gruppe: 'korn', kost: 'oel', ertrag: 0.06, n: 0.3, fam: 'kreuz', selbst: 0.3, info: 'Seit der Bronzezeit angebaut, genügsam, kommt auch mit magerem Boden zurecht. Sein Öl hat viel Omega-3 und hält länger als Leinöl.' },
    mohn: { name: 'Mohn', gruppe: 'korn', kost: 'oel', ertrag: 0.05, n: 0.6, selbst: 0.5, bluete: 1, info: 'Schlafmohn mit blaugrauen Samen für Brot, Kuchen und Öl. Sät sich reichlich selbst aus. Die Samen haben viel Calcium. Sie selbst enthalten kaum Alkaloide, aber beim Ernten haftet Milchsaft aus der Kapsel an ihnen, und darin steckt Morphin. Waschen in heißem Wasser, Mahlen und Backen nehmen das meiste davon. Ungewaschen und in großen Mengen kann Mohn mehr davon enthalten, als dem Körper guttut, besonders kleinen Kindern und in der Schwangerschaft.' },
    // Körner: Kulturgetreide hält seine Körner in der Ähre fest, bis jemand drischt, und was ausfällt, keimt ohne Ruhe. Ohne jemanden, der sät, verschwindet es nach ein, zwei Jahren.
    // st: wie eine Art auf Boden, Wasser und Wärme antwortet. korn: braucht eine Ernte, sonst holen es andere. reif: 1 im Sommer, 2 im Herbst. winter: im Herbst gesät, braucht die Kälte.
    roggen: { name: 'Roggen', gruppe: 'korn', kost: 'korn', ertrag: 0.25, n: 0.4, korn: 1, getreide: 1, reif: 1, winter: 1, dicht: 0.5, vogel: 0.05,
      st: { ph: [5, 7.8], trocken: 0.8, nass: 0.3, leicht: 0.3 },
      info: 'Kam vor Jahrtausenden als Mitläufer in Emmer- und Gerstenfeldern nach Norden und wurde dort selbst angebaut, wo er mit Kälte, Sand und saurem Boden besser zurechtkam. Wurzelt tief und verträgt sich mit sich selbst. Im Herbst gesät, steht er grün über den Winter. Der Wind bestäubt seine offenen Blüten, in nassen Blütezeiten kann dabei Mutterkorn hineinkommen. Roggenteig braucht Säure, sonst wird das Brot klitschig: dafür sorgt Sauerteig.' },
    dinkel: { name: 'Dinkel', gruppe: 'korn', kost: 'korn', ertrag: 0.2, n: 0.5, fam: 'weizen', korn: 1, getreide: 1, reif: 1, winter: 1, dicht: 0.35, vogel: 0.02, spelz: 1,
      st: { ph: [6, 8.2], trocken: 0.55, nass: 0.5 },
      info: 'Ein alter Weizen, robust und genügsam, lange das Brotkorn im Südwesten. Die Körner sitzen fest im Spelz, der sie vor Vögeln und Pilzen schützt. Nach dem Dreschen müssen sie in einem eigenen Mahlgang entspelzt werden. Im Herbst gesät. Pilze an Halm und Wurzel, die von Weizen leben, warten im Boden auf den nächsten.' },
    hafer: { name: 'Hafer', gruppe: 'korn', kost: 'korn', ertrag: 0.22, n: 0.55, fam: 'hafer', korn: 1, getreide: 1, reif: 1, dicht: 0.45, vogel: 0.06,
      st: { ph: [5.2, 7.5], trocken: 0.15, nass: 0.7, durst: 0.8, waerme: -0.4 },
      info: 'Kam wie der Roggen als Mitläufer mit und wurde im kühlen, feuchten Norden zum Korn. Braucht viel Wasser, holt mit kräftigen Wurzeln auch aus magerem Boden etwas. Die Pilze, die Weizen und Dinkel an Halm und Wurzel befallen, leben nicht auf ihm. Dafür warten Älchen im Boden, wenn er zu oft am selben Ort steht. Gibt Brei und Flocken.' },
    hirse: { name: 'Rispenhirse', gruppe: 'korn', kost: 'korn', ertrag: 0.14, n: 0.55, fam: 'hirse', korn: 1, getreide: 1, reif: 2, dicht: 0.2, jung: 1, vogel: 0.25,
      st: { ph: [5.5, 8], trocken: 0.9, nass: 0, waerme: 1, leicht: 0.8 },
      info: 'Seit der Jungsteinzeit hier angebaut, im Mittelalter ein wichtiges Korn. Wärmeliebend, kommt mit wenig Wasser aus, verträgt keine Nässe und keinen Frost, wird erst im Mai gesät. In der Jugend wächst sie langsam, und was mitwächst, überholt sie leicht. Spatzen sitzen in Trupps in den reifen Rispen.' },
    hanf: { name: 'Hanf', gruppe: 'korn', kost: 'saaten', ertrag: 0.07, n: 1.3, korn: 1, reif: 2, hoch: 1, dicht: 0.8, vogel: 0.15, tief: 1,
      st: { ph: [6, 8], trocken: 0.65, nass: 0.1, waerme: 0.4, leicht: 0.5 },
      info: 'Nutzhanf mit wenig THC. Wächst in wenigen Monaten mannshoch und so dicht, dass darunter kaum etwas Licht bekommt. Braucht viel Stickstoff, lockert den Boden mit tiefer Pfahlwurzel und lässt ihn im nächsten Jahr offener zurück. Keine Krankheit wartet im Boden auf ihn. Die Samen haben viel Eiweiß und Omega-3, die Stängel geben Fasern. Finken holen sich Samen.' },
    sonnenblume: { name: 'Sonnenblume', gruppe: 'korn', kost: 'saaten', ertrag: 0.1, n: 0.5, fam: 'sklero', korn: 1, reif: 2, hoch: 1, dicht: 0.3, vogel: 0.25, bluete: 1,
      st: { ph: [6, 8], trocken: 0.85, nass: 0.2, waerme: 0.6, leicht: 0.3 },
      info: 'Aus Nordamerika. Die Pfahlwurzel reicht Meter tief und holt Wasser und Nährstoffe, an die andere nicht kommen. Hummeln und Bienen sammeln in den großen Köpfen, im Spätsommer hängen Stieglitze und Meisen daran. Ein Pilz, den sie mit dem Lein teilt, wartet im Boden auf beide.' },
    // Gemenge: zusammen gesät auf einem Beet. Jede Art trägt weniger als allein, zusammen meist etwas mehr, und es bleibt weniger Platz für anderes.
    hafer_erbse: { name: 'Hafer mit Erbsen', gruppe: 'gemenge', teile: { hafer: 0.45, erbse: 0.72 }, fix: 1, korn: 1, getreide: 1, reif: 1,
      info: 'Der Hafer stützt die Erbsen, die allein in nassen Sommern umfallen. Die Erbsen holen Stickstoff aus der Luft, auch für den Hafer. Beim Dreschen fällt beides zusammen an und wird mit dem Sieb getrennt.' },
    erbse_leindotter: { name: 'Erbsen mit Leindotter', gruppe: 'gemenge', teile: { erbse: 0.85, leindotter: 0.35 }, fix: 1,
      info: 'Leindotter füllt die Lücken zwischen den Erbsen und stützt sie ein wenig. Die Erbsen tragen dabei nur etwas weniger als allein, und es kommt Öl dazu.' },
    lein_leindotter: { name: 'Lein mit Leindotter', gruppe: 'gemenge', teile: { lein: 0.4, leindotter: 0.75 }, bluete: 1,
      info: 'Lein ist zart und lässt viel Licht durch. Leindotter schließt die Lücken. Der Lein trägt im Gemenge deutlich weniger, der Leindotter fast so viel wie allein.' },
    erdbeere: { name: 'Gartenerdbeeren', kost: 'obst', ertrag: 0.1, n: 0.6, dauer: 1, decker: 1, schatten: 0.4, info: 'Eine Kreuzung aus zwei amerikanischen Wildarten, entstanden im 18. Jahrhundert in Europa. Bildet Ausläufer und bedeckt den Boden.' },
    rhabarber: { name: 'Rhabarber', kost: 'gemuese', ertrag: 0.12, n: 1, dauer: 1, schatten: 0.7, info: 'Bleibt viele Jahre am selben Ort, auch im Halbschatten. Gegessen werden die Stiele, die Blätter haben viel Oxalsäure.' },
    topinambur: { name: 'Topinambur', kost: 'knolle', ertrag: 0.3, n: 0.6, dauer: 1, hoch: 1, info: 'Eine Sonnenblume aus Nordamerika mit essbaren Knollen. Ihr Inulin füttert Darmbakterien. Wird mannshoch und breitet sich mit jeder vergessenen Knolle aus.' },
    weissklee: { name: 'Weißklee als Untersaat', ertrag: 0, decker: 1, fix: 1, dauer: 1, bluete: 1, info: 'Ein lebender Mulch zwischen den Kulturpflanzen: bedeckt den Boden, holt Stickstoff aus der Luft und blüht für Hummeln. Er trinkt in trockenen Jahren aber mit.' },
    kapuzinerkresse: { name: 'Kapuzinerkresse', kost: 'kraut', ertrag: 0.04, n: 0.3, decker: 1, selbst: 0.5, bluete: 1, info: 'Kriecht über den Boden, Blätter und Blüten schmecken scharf. Blattläuse sitzen oft zuerst an ihr.' },
    fenchel: { name: 'Fenchel', kost: 'kraut', ertrag: 0.03, n: 0.5, dauer: 1, selbst: 0.4, bluete: 1, info: 'Gewürzfenchel aus dem Mittelmeerraum, mehrjährig. Die Samen geben Tee und würzen Brot, die feinen Blätter würzen Fisch und Salat. An seinen gelben Dolden trinken Schwebfliegen, und die Raupen des Schwalbenschwanzes fressen gern an ihm.' },
    dill: { name: 'Dill', kost: 'kraut', ertrag: 0.02, n: 0.3, selbst: 0.6, bluete: 1, info: 'Ein Doldenblütler aus Vorderasien und dem Mittelmeerraum, der sich gern selbst aussät. Blätter und Samen würzen Gurken, Kartoffeln und Fisch. An seinen gelben Dolden trinken Schwebfliegen und kleine Wespen, und der Schwalbenschwanz legt seine Eier daran.' },
    ringelblume: { name: 'Ringelblume', kost: 'kraut', ertrag: 0.02, n: 0.3, selbst: 0.7, bluete: 1, info: 'Sät sich jedes Jahr selbst aus. In ihren Blüten finden Schwebfliegen Nektar, ihre Larven leben von Blattläusen.' },
    beinwell: { name: 'Beinwell', ertrag: 0, dauer: 1, pumpe: 1, schatten: 0.6, bluete: 1, info: 'Holt mit tiefen Wurzeln Kalium nach oben, Hummeln lieben die Blüten. Die Blätter sind guter Mulch, gegessen werden sie besser nicht: Sie enthalten Pyrrolizidin-Alkaloide, die der Leber schaden.' }
  };
  const MAXBEET = 5, PFLEGE = { jaeten: 'Jäten', mulchen: 'Mulchen', wild: 'Wachsen lassen' };
  function setBeet(world, i, k) {
    const t = world.tiles[i], G = t.garten; if (!G || !GARTEN[k]) return { ok: false };
    const j = G.beete.indexOf(k);
    if (j >= 0) { G.beete.splice(j, 1); return { ok: true, msg: `${GARTEN[k].name}: nicht mehr in dieser Pflanzung.${GARTEN[k].dauer || GARTEN[k].selbst ? ' Was schon da ist, wächst vielleicht noch eine Weile weiter.' : ''}` }; }
    if (G.beete.length >= MAXBEET) return { ok: false, msg: `Mehr als ${MAXBEET} Arten passen nicht auf diese Fläche.` };
    G.beete.push(k); (G.alter || (G.alter = {}))[k] = 0; return { ok: true, msg: `${GARTEN[k].name}. ${GARTEN[k].info}` };
  }
  function setPflege(world, i, p) {
    const G = world.tiles[i].garten; if (!G || !PFLEGE[p]) return { ok: false };
    G.pflege = p;
    return { ok: true, msg: { jaeten: 'Du jätest zwischen den Kulturpflanzen. Sie bekommen mehr Licht und Nährstoffe, der Boden liegt offen: Regen wäscht mehr aus, und Laufkäfer finden weniger Deckung. Was du jätest, ist oft selbst essbar: Giersch, Vogelmiere, Melde.',
      mulchen: 'Du deckst den Boden mit dem, was hier wächst, mit Laub und Schnittgut. Er bleibt feucht, das Bodenleben wächst. Schnecken mögen es auch, und mit ihnen kommen Igel, Laufkäfer und Drosseln.',
      wild: 'Du lässt wachsen, was kommt. Die Kulturpflanzen teilen Licht und Nährstoffe mit den Wildkräutern, aber du erntest beide, und viele Tiere finden hier Futter und Deckung.' }[p] };
  }
  // Wohin das Heu einer Wiese geht: wie überall (leer), abgeben, auf den Kompost, verfüttern oder liegen lassen
  const HEUWEG = { abgeben: 'Das Heu dieser Wiese verlässt das Tal. Sie wird magerer und artenreicher.', kompost: 'Das Heu dieser Wiese kommt auf den Kompost. Die Nährstoffe bleiben im Tal, und Giftiges ist darin harmlos.',
    verfuettern: 'Das Heu dieser Wiese kommt ins Heulager und wird Winterfutter für die Herden.', liegen: 'Das Mahdgut bleibt auf dieser Wiese liegen und wird Streu. Sie magert nicht ab.' };
  function setHeu(world, i, how) {
    const t = world.tiles[i]; if (t.t !== 'wiese' || t.weide) return { ok: false };
    if (!how || how === 'wie') { delete t.heu; return { ok: true, msg: 'Das Heu dieser Wiese geht dorthin, wo auch das übrige Heu hingeht.' }; }
    if (!HEUWEG[how]) return { ok: false };
    t.heu = how; const pl = t.pl || {}, gift = (pl.jakobskreuzkraut || 0) + (pl.herbstzeitlose || 0) * 1.5;
    return { ok: true, msg: HEUWEG[how] + (how === 'verfuettern' && gift > 0.02 ? ' Hier wachsen Jakobs-Kreuzkraut oder Herbstzeitlose. Getrocknet schmecken die Tiere sie nicht mehr heraus.' : '') };
  }
  function setEigenSaat(world, i) {
    const G = world.tiles[i].garten; if (!G) return { ok: false };
    G.eigen = !G.eigen;
    return { ok: true, msg: G.eigen ? 'Du nimmst Samen aus deiner Pflanzung für das nächste Jahr. Kein Saatgut mehr von außen, aber was sich kreuzt, kreuzt sich.' : 'Du holst Saatgut von außen.' };
  }
  // Mit eigenem Saatgut kommen auch die Samen in den Boden, die mit dem Korn geerntet wurden. Gekauftes Saatgut ist gereinigt.
  const MITSAAT = { kornrade: 1, kornblume: 0.5, rittersporn: 0.4, klatschmohn: 0.15, kamille: 0.15 };
  function saatMit(world, t) {
    const G = t.garten; if (!G || !G.beete.some(k => GARTEN[k].getreide)) return '';
    t.pseed = t.pseed || {};
    if (world.landsorte && !G.landsorte && G.beete.includes('roggen')) { G.landsorte = true; t.pseed.kornrade = clamp((t.pseed.kornrade || 0) + 0.5); t.pseed.kornblume = clamp((t.pseed.kornblume || 0) + 0.25);
      return ' Mit dem alten Roggen vom Hof hinterm Hügel kamen Samen von Kornrade und Kornblume in den Boden.'; }
    if (!(G.eigen && G.jahre >= 1)) return '';
    let mit = 0; for (const k in MITSAAT) { const x = MITSAAT[k] * clamp(((t.pl || {})[k] || 0) * 3); if (x > 0.005) { t.pseed[k] = clamp((t.pseed[k] || 0) + x); mit += x; } }
    return mit > 0.05 ? ' Im eigenen Saatgut stecken auch Samen der Begleiter, die mit dem Korn geerntet wurden.' : '';
  }
  const undListe = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1] : a[0] || '';
  // Wie offen eine Pflanzung in diesem Jahr liegt und ob Korn darin steht: davon leben die Ackerbegleiter
  function segOffen(world, t) {
    const G = t.garten; if (!G || !G.beete.length) return { seg: 0, winter: 0, offen: 0 };
    const y = world.year, herbst = herbstGesaet(world, G).length > 0;
    const offen = herbst ? 0.9 : G.gepflanzt === y ? (G.mulchJahr === y - 1 ? 0.35 : 1) : 0;   // in Mulch gesetzt bleibt der Boden fast zu
    if (!offen) return { seg: 0, winter: 0, offen: 0 };
    const kornA = G.beete.filter(k => GARTEN[k].getreide).length / G.beete.length;
    const dicht = G.beete.includes('hanf') ? 0.6 : 1;                                       // unter dichtem Hanf bleibt es dunkel
    return { seg: offen * (kornA > 0 ? 0.55 + 0.45 * Math.min(1, kornA * 2) : 0.3) * dicht, winter: herbst ? 1 : 0, offen };
  }
  // Wie eine Art auf Boden, Wasser und Wärme dieses Ortes antwortet. Der Osthang liegt nach Süden, der Westhang nach Norden, im Talgrund sammelt sich kalte Luft.
  function standortF(world, t, i, D, Wx) {
    const s = D && D.st; if (!s) return { f: 1, warum: [] };
    const W = Wx || wetter(world), g = geoOf(i), w0 = t.w0 != null ? t.w0 : t.water, ph = t.ph || 6.5, warum = [];
    let f = 1;
    const dS = Math.pow(Math.max(0, 0.95 - W.regen), 1.3) * Math.max(0, 1.25 - w0) * (0.5 + 1.2 * dryness(i)) * 1.2;      // Trockenheit in diesem Jahr
    const nS = Math.max(0, W.regen - 1.1) * Math.max(0, w0 - 0.6) * 2.5 + Math.max(0, w0 - 0.72) * 0.8;               // Nässe: nasse Jahre, Böden, die kaum abtrocknen
    const tr = (1 + dS * (2 * (s.trocken || 0.5) - 1)) * (1 - (s.durst || 0) * Math.max(0, 0.45 - w0));                // wer tief wurzelt, kommt durch, wer viel trinkt, nicht
    if (tr < 0.92) warum.push('zu trocken'); f *= tr;
    const na = 1 - nS * (1 - (s.nass != null ? s.nass : 0.5)); if (na < 0.93) warum.push('zu nass'); f *= na;
    if (s.waerme) { const wa = 1 + s.waerme * ((W.licht - 1) * 1.5 + { sued: 0.08, nord: -0.08, aue: -0.06 }[hangOf(i)]);
      if (wa < 0.95) warum.push(s.waerme > 0 ? 'zu kühl' : 'zu warm'); f *= wa; }
    if (s.leicht) { const le = 1 + s.leicht * (GEO[g].sand - 0.35) * 0.4; if (le < 0.96) warum.push('Boden zu schwer'); f *= le; }
    const dp = ph < s.ph[0] ? s.ph[0] - ph : ph > s.ph[1] ? ph - s.ph[1] : 0, pf = Math.max(0.5, 1 - 0.18 * dp);
    if (pf < 0.95) warum.push(ph < s.ph[0] ? 'zu sauer' : 'zu kalkreich'); f *= pf;
    return { f: clamp(f, 0.3, 1.3), warum };
  }
  // Für die Anzeige: wie eine Art hier in einem gewöhnlichen Jahr wüchse
  function standort(world, i, k) {
    const C = GARTEN[k], t = world.tiles[i]; if (!C) return null;
    const teile = C.teile ? Object.keys(C.teile) : [k], r = teile.map(p => standortF(world, t, i, GARTEN[p], NORMAL_WETTER));
    const f = r.reduce((a, x) => a + x.f, 0) / r.length, warum = [...new Set(r.flatMap(x => x.warum))];
    if (!teile.some(p => GARTEN[p].st)) return null;
    return { f, warum, text: f >= 1.03 ? 'fühlt sich hier wohl' : f >= 0.93 ? 'kommt hier zurecht' : `hat es hier schwer, ${warum.join(', ') || 'der Ort passt wenig'}` };
  }
  function herbstGesaet(world, G) {                                       // was im letzten Herbst gesät wurde und jetzt im Boden steht
    const y = world.year - 1;
    return [...(G.herbst === y ? G.herbstK || [] : []), ...(G.herbstVor === y ? G.herbstKVor || [] : [])];
  }
  // Wie viel einer Art in diesem Jahr wächst: frisch gesät, im Herbst gesät, oder von selbst aus dem, was im Vorjahr ausfiel
  function saatDa(world, G, k) {
    const C = GARTEN[k];
    if (C.dauer) return Math.min(1, 0.4 + 0.3 * Math.max(0, (G.alter[k] || 1) - 1));
    if (C.winter && herbstGesaet(world, G).includes(k)) return 1;
    if (G.gepflanzt === world.year) return C.winter ? 0.65 : 1;                                 // im Frühling gesät wächst Wintergetreide als Sommerform und trägt weniger
    return Math.max(C.selbst || 0, (G.ausfall && G.ausfall[k]) || 0);
  }
  const frischGesaet = (world, G, k) => GARTEN[k].dauer ? false : (GARTEN[k].winter && herbstGesaet(world, G).includes(k)) || G.gepflanzt === world.year;
  // Was jetzt reif ist und noch steht
  function kornReif(world, t) {
    const G = t.garten, s = world.season; if (!G) return [];
    return G.beete.filter(k => { const C = GARTEN[k]; if (!C.korn || saatDa(world, G, k) <= 0) return false;
      if (G.ernteJ === world.year && G.ernte && G.ernte[k] != null) return false;
      return C.reif === s || (s === 2 && C.reif === 1); });
  }
  // Namen beschreiben, wie eine Pflanzung gerade aussieht, nicht was sie sein muss
  const gartenName = t => { if (t.t === 'hof') return 'Garten am Hof'; const b = woodCover(t); return b > 0.6 ? 'Waldgarten' : b > 0.25 ? 'Pflanzung zwischen Gehölzen' : t.t === 'hecke' ? 'Pflanzung an der Hecke' : 'Pflanzung'; };
  function gartenJahr(world) {
    const lines = [], faeden = [], P = world.pops, T = world.tiles;
    T.forEach((t, i) => {
      const G = t.garten; if (!G) return;
      if (G.gepflanzt == null && G.bestellt != null) G.gepflanzt = G.bestellt;   // ältere Spielstände
      if (!G.pflege) G.pflege = 'mulchen'; if (!G.alter) G.alter = {};
      if (!G.beete.length) return;
      soilInit(t, i);
      const c = ctxOf(world, i), mode = G.pflege, gesaet = G.gepflanzt === world.year, mulchVorher = G.mulchJahr === world.year - 1;
      const decker = G.beete.some(k => GARTEN[k].decker), klee = G.beete.includes('weissklee');
      // Was mitwächst, teilt Licht und Nährstoffe; bedeckter Boden hält Wasser
      const mit = clamp({ jaeten: 0.1, mulchen: mulchVorher ? 0.08 : 0.2, wild: 0.45 }[mode] - (decker ? 0.08 : 0), 0.03, 1);
      const W = wetter(world), wF = Math.min(1, wachsF(world, t, i) + (mode !== 'jaeten' ? 0.08 : 0) + (decker ? 0.04 : 0) - (klee && W.regen < 0.85 ? 0.05 : 0));
      const fert = Math.min(clamp((t.nIdx != null ? t.nIdx : t.n * 1.8) / 0.5), clamp(pAvail(t) / 0.4), clamp((t.K || 0) / 0.4));
      const baeume = t.t === 'hof' ? 0.15 : woodCover(t);
      const walnuss = ((t.sh && t.sh.walnuss) || 0) + NB[i].reduce((a, j) => a + ((T[j].sh && T[j].sh.walnuss) || 0), 0) * 0.3;
      const hochDa = G.beete.some(k => GARTEN[k].hoch);
      // Wer mitisst: Blattläuse, Raupen, Schnecken, Rehe und Wildschweine. Ihr Anteil ist kleiner und schwankt weniger, wo auch die leben, die von ihnen leben.
      const blueten = clamp((G.beete.some(k => GARTEN[k].bluete) ? 0.25 : 0) + (mode === 'wild' ? 0.3 : 0) + 0.3 * c.woodNb + (P.schwebfliege || 0) / 300 + (P.marienkaefer || 0) / 60);
      const schnecken = clamp(0.15 + 0.35 * (t.water || 0.5) + (mode === 'mulchen' ? 0.25 : mode === 'wild' ? 0.1 : 0)) * (1 - clamp((P.igel || 0) / 5 + (P.laufkaefer || 0) / 1500 + (P.grasfrosch || 0) / 40 + (P.singdrossel || 0) / 60 + (t.t === 'hof' && world.hof && world.hof.hennen ? 0.2 : 0)));
      const wildtiere = t.fence ? 0 : clamp(((P.reh || 0) / 30 + (P.wildschwein || 0) / 15) * Math.max(c.woodNb, ['wald', 'hecke'].includes(t.t) ? 1 : 0)) * 0.35;
      const geteilt = clamp(0.15 * (1 - blueten) + 0.2 * schnecken + wildtiere, 0, 0.7);
      const got = []; let saatFrass = 0;
      // Körner: Wer nicht erntet, lässt sie Spatzen, Stieglitzen, Tauben und Mäusen, und ein Teil fällt aus und keimt im nächsten Jahr
      const vogelF = clamp(0.5 + ((P.haussperling || 0) + 1.5 * (P.stieglitz || 0) + 0.5 * (P.ringeltaube || 0)) / 60, 0.5, 1.3);
      const hanfVor = (G.vorjahrK || []).includes('hanf');                                   // Hanf hat den Boden im Vorjahr gelockert und beschattet
      const famJetzt = [], frischK = [], korn = { feld: 0, steht: 0, voegel: 0, geerntet: [], stehen: [] };
      let mutter = 0, kornG = 0;
      for (const k of G.beete) {
        const C = GARTEN[k];
        G.alter[k] = (G.alter[k] || 0) + 1;
        if (C.fix) zufluss(world, { t, pool: 'frei' }, 'N', 0.01, 'fixierung');
        if (C.pumpe) fluss(world, { t, pool: 'fest' }, { t, pool: 'frei' }, 'K', amount(world, { t, pool: 'fest' }, 'K') * 0.01, 'beinwell');
        const teile = C.teile ? Object.entries(C.teile) : C.ertrag ? [[k, 1]] : [];
        if (!teile.length) continue;
        const da = saatDa(world, G, k), frisch = frischGesaet(world, G, k);
        if (da <= 0) { if (G.ausfall) delete G.ausfall[k]; continue; }
        if (frisch) frischK.push(k);
        const winterDa = C.winter && herbstGesaet(world, G).includes(k);
        const ernteS = C.korn && G.ernteJ === world.year && G.ernte ? G.ernte[k] : null;
        let yK = 0, hK = 0;
        for (const [p, anteil] of teile) {
          const D = GARTEN[p];
          if (frisch && D.fam) famJetzt.push(D.fam);
          // Was mitwächst: Gemenge und dichte Arten lassen ihm weniger Licht, junge Hirse wird leicht überwachsen, im Herbst Gesätes hat einen Vorsprung
          const mitK = clamp(mit * (C.teile ? 0.55 : 1) * (1 - 0.5 * (D.dicht || 0)) * (D.jung ? 1.5 : 1) * (hanfVor ? 0.75 : 1) * (winterDa ? 0.8 : 1), 0, 0.9);
          let y = D.ertrag * anteil * da * (1 - mitK) * wF * Math.pow(clamp(0.35 + 0.65 * fert), D.n) * (1 - (1 - (D.schatten || 0)) * 0.6 * baeume) * (1 - geteilt);
          y *= standortF(world, t, i, D).f;
          if (D.fam && frisch && (G.vorjahr || []).includes(D.fam)) y *= 0.75;            // dieselbe Familie am selben Ort: wer von ihr lebt, wartet schon im Boden
          if (p === 'kartoffel' && walnuss > 0.05) y *= 0.6;                                   // Walnussblätter geben Juglon ab
          if (D.fix && !D.dauer && frisch) {                                                    // Mäuse graben Erbsen und Bohnen aus, Tauben zupfen die Keimlinge; Füchse, Bussarde und Käuze halten die Mäuse knapp
            const sf = clamp((0.08 + 0.3 * c.woodNb + (P.feldmaus || 0) / 1500 + (P.ringeltaube || 0) / 80) * (1 - clamp((P.fuchs || 0) / 8 + (P.maeusebussard || 0) / 5 + (P.waldkauz || 0) / 4)), 0, 0.6);
            y *= 1 - sf; saatFrass = Math.max(saatFrass, sf);
          }
          if (p === 'erbse' && !C.teile && W.regen > 1.15) y *= 0.85;                         // allein fallen Erbsen in nassen Sommern um
          if (!D.hoch && hochDa && ['erdbeere', 'moehre', 'bohne', 'erbse', 'kapuzinerkresse', 'lein', 'leindotter', 'hafer', 'hirse'].includes(p)) y *= 0.85;   // im Schatten großer Blätter und hoher Stängel
          if (p === 'kuerbis' && ((G.eigen && G.alter[k] >= 2) || !frisch) && rng(world) < 0.08) {
            if (gw(world, 'bitterprobe')) { lines.push('Ein Kürbis schmeckte beim Probieren bitter: Er hatte sich mit einem Zierkürbis gekreuzt. Die Kürbisse kamen auf den Kompost.'); takeToStore(world, t, 'kompost', y * CONTENT.vorrat.N / CONTENT.kompost.N, 'garten'); world.kompost = (world.kompost || 0) + y * CONTENT.vorrat.N / CONTENT.kompost.N; y = 0; }
            else world.vergiftet = (world.vergiftet || []).concat(['cucurbitacin']);
          }
          if (!C.korn) { if (y > 0.001) { takeToStore(world, t, 'vorrat', y, 'garten'); addFood(world, D.kost, y, t); yK += y; } continue; }
          // Körner: Vögel holen sich schon vor der Ernte ihren Teil, der Spelz schützt den Dinkel
          const v = clamp((D.vogel || 0) * vogelF, 0, 0.5); korn.voegel += y * v; korn.feld += y; y *= 1 - v;
          if (ernteS != null) {
            const h = y * (ernteS > (C.reif || 1) ? 0.6 : 1);                                  // spät geerntet ist viel schon ausgefallen
            if (h > 0.001) { takeToStore(world, t, 'vorrat', h, 'garten'); addFood(world, D.kost, h, t); }
            hK += h; korn.steht += y - h;
            if (p === 'roggen') mutter += h;
            if (D.getreide) kornG += h;
          } else korn.steht += y;
          yK += y;
        }
        if (C.korn) { (G.ausfall || (G.ausfall = {}))[k] = da * (ernteS != null ? 0.08 : 0.35);  // Kulturgetreide keimt ohne Ruhe: was ausfällt, wächst im nächsten Jahr, dann immer weniger
          if (yK > 0.005) (ernteS != null ? korn.geerntet : korn.stehen).push(C.name); }
        else if (yK > 0.001) got.push(C.name);
      }
      t.kornFeld = korn.feld; t.kornSt = korn.steht + korn.voegel;                          // Futter für Spatzen, Stieglitze, Tauben und Mäuse
      // Mutterkorn: Der Pilz überwintert als schwarzes Korn im Boden und am Feldrand in Gräsern. In nassen Blütezeiten findet er offene Roggenblüten.
      if (mutter > 0.01) {
        const grasNb = NB[i].filter(j => ['wiese', 'brache'].includes(T[j].t) || (T[j].weg || 0) > 0.1).length / NB[i].length;
        if (rng(world) < clamp((W.regen - 0.95) * 1.5) * (0.4 + 0.6 * grasNb) * 0.6) {
          if (gw(world, 'kornlesen')) lines.push('Beim Verlesen des Roggens lagen schwarze, längliche Körner zwischen den anderen: Mutterkorn. Du hast sie herausgelesen, bevor das Korn in die Mühle kam.');
          else world.vergiftet = (world.vergiftet || []).concat(['mutterkorn']);
        }
      }
      if (kornG > 0.01 && ((t.pl || {}).kornrade || 0) > 0.02 && rng(world) < clamp(t.pl.kornrade * 5) * 0.6) {   // Kornradesamen reifen mit dem Korn und werden mitgedroschen
        if (gw(world, 'kornlesen')) lines.push('Beim Verlesen lagen dunkle, höckrige Samen zwischen den Körnern: Kornrade. Du hast sie aus dem herausgelesen, was gemahlen wird. Im Saatgut dürfen sie bleiben.');
        else world.vergiftet = (world.vergiftet || []).concat(['kornrade']);
      }
      // Was zwischen den Kulturpflanzen wächst, ist oft selbst essbar
      const wildKraut = { wild: 0.08, jaeten: 0.04, mulchen: 0.02 }[mode];
      takeToStore(world, t, 'vorrat', wildKraut, 'garten'); addFood(world, 'kraut', wildKraut, t);
      G.vorjahr = [...new Set(famJetzt)]; G.vorjahrK = frischK;
      if (frischK.length && !(G.eigen && G.jahre >= 1)) faeden.push('Saatgut');
      G.jahre = (G.jahre || 0) + 1; G.letzte = { jahr: world.year, fert, geteilt, gesaet: frischK.length > 0 };
      let txt = `${gartenName(t)}: ${got.length || korn.geerntet.length ? got.concat(korn.geerntet).join(', ') : 'kaum etwas von den Kulturpflanzen'}, dazu Wildkräuter.`;
      if (!frischK.length && G.beete.some(k => !GARTEN[k].dauer)) txt += ' Gesät hast du nicht. Was wuchs, kam von selbst: aus Knollen im Boden und Samen vom letzten Jahr.';
      if (korn.stehen.length) txt += ` ${undListe(korn.stehen)} ${korn.stehen.length > 1 ? 'blieben' : 'blieb'} stehen. Spatzen, Tauben und Mäuse holten sich die Körner, ein Teil fiel aus und keimt im nächsten Jahr.`;
      else if (korn.feld > 0.02 && korn.voegel / korn.feld > 0.12) txt += ` Schon vor der Ernte saßen Spatzen${(P.stieglitz || 0) >= 1 ? ' und Stieglitze' : ''} in den Rispen und Köpfen.`;
      const segA = HERBS.filter(k => PLANTS[k].seg && (t.pl[k] || 0) > 0.03).map(k => PLANTS[k].name);
      if (segA.length) txt += ` Zwischen den ${G.beete.some(k => GARTEN[k].getreide) ? 'Halmen' : 'Beeten'} ${segA.length > 1 ? 'blühten' : 'blühte'} ${undListe(segA)}.`;
      if (geteilt > 0.2) txt += ` Etwa ${Math.round(geteilt * 100)} % ${wildtiere > 0.1 ? 'haben Rehe und Wildschweine, ' : ''}Schnecken, Blattläuse und Raupen mitgegessen. Von ihnen lebten Igel, Drosseln, Laufkäfer und die Larven der Schwebfliegen.`;
      if (saatFrass > 0.2) txt += ' Mäuse haben Erbsen und Bohnen aus dem Boden geholt, Tauben die Keimlinge gezupft.';
      if (fert < 0.5) txt += ' Der Boden gibt wenig her. Kompost, Urin oder Bohnen würden ihn füttern.';
      const nb = [...new Set(zoomCellsBase(world, i).filter(x => NUSS[x.c]).map(x => PLANTS[x.c].name))];
      if (nb.length && t.harv !== world.year) txt += ` Im Herbst gab es unter ${nb.length > 1 ? nb.slice(0, -1).join(', ') + ' und ' + nb[nb.length - 1] : nb[0]} Nüsse und Früchte zu sammeln, in der Nahansicht${world.mastJahr === world.year ? ', und in diesem Mastjahr besonders viele' : ''}.`;
      lines.push(txt);
    });
    world.aussen = (world.aussen || 0) + faeden.length; world.aussenYear = (world.aussenYear || 0) + faeden.length;
    world.gartenFaeden = faeden;
    return lines;
  }
  // Komposttoilette mit zwei Kammern: eine wird benutzt, die andere ruht. Urin wird getrennt gesammelt.
  // Im Urin steckt der größte Teil des Stickstoffs und Kaliums, im Kot ein großer Teil des Phosphors. Den meisten Kohlenstoff atmest du aus.
  const AUSSCHEIDUNG = { N: [0.85, 0.15], P: [0.6, 0.4], K: [0.75, 0.25], C: [0.02, 0.08] };
  function kloIn(world, amt, extern) {
    const kammer = world.klo.kammer === 'A' ? 'kloA' : 'kloB';
    for (const e of ELEMENTS) {
      const [u, f] = AUSSCHEIDUNG[e], a = amt[e] || 0; if (a <= 0) continue;
      if (extern) { zufluss(world, { lager: 'urin' }, e, a * u, 'nahrung-aussen'); zufluss(world, { lager: kammer }, e, a * f, 'nahrung-aussen'); }
      else { fluss(world, { lager: 'vorrat' }, { lager: 'urin' }, e, a * u, 'klo'); fluss(world, { lager: 'vorrat' }, { lager: kammer }, e, a * f, 'klo'); if (u + f < 1) abfluss(world, { lager: 'vorrat' }, e, a * (1 - u - f), 'atmung-mensch'); }
    }
  }
  function koerperJahr(world, diet) {
    const K = world.koerper || (world.koerper = { s: {}, mikro: 0.4 }), A = world.aktiv || {}, P = world.pops, W = wetter(world), T = world.tiles, lines = [];
    const tot = Object.values(diet).reduce((a, b) => a + b, 0) || 1, share = {}; for (const c in diet) if (diet[c] > 1e-6) share[c] = diet[c] / tot;
    // Was im Körper ankommt
    const kob = kobaltF(world), selenF = clamp(0.5 + 0.25 * ((world.kostPh || 6.5) - 5.5), 0.4, 1.2), cov = {};
    for (const [n] of NAEHR) { let v = 0; for (const c in share) { const q = KOST[c] || KOST.gemischt; let x = q[n] || 0;
      if (n === 'b12' && q.kobalt) x *= kob; if (n === 'selen' && q.pflanze) x *= selenF; if (q.phytat && (n === 'eisen' || n === 'zink' || n === 'calcium')) x *= gw(world, 'sauerteig') ? 0.85 : 0.55; if (n === 'd' && c === 'pilz' && gw(world, 'pilzSonne')) x = 2.5; v += share[c] * x; } cov[n] = v; }
    const faeden = [];
    for (const k in KOST_AUSSEN) if (gw(world, k)) { for (const n in KOST_AUSSEN[k]) cov[n] += KOST_AUSSEN[k][n]; faeden.push(GEWOHNHEIT[k].name); }
    if (T.some((t, i) => geoOf(i) === 'kalk')) cov.calcium += 0.15;     // hartes Wasser aus dem Kalkstein
    // Jahreszeiten: Vitamin D bildet die Haut nur im Sommerhalbjahr, frische Kräuter und Beeren fehlen im Spätwinter
    let winterC = 0; for (const c in share) winterC += share[c] * ((KOST[c] || KOST.gemischt).c || 0) * ({ kraut: 0.2, obst: 0.5, gemuese: 0.5, knolle: 0.7, kuerbis: 0.8 }[c] || 1);  // Sauerkraut hält, frische Blätter nicht
    const ziel = Object.assign({}, cov, { d: 0.45 + 0.55 * cov.d, c: Math.min(cov.c, winterC * 1.3 + 0.1) });
    for (const [n, , tau] of NAEHR) { const s0 = K.s[n] != null ? K.s[n] : 0.9; K.s[n] = s0 + (clamp(ziel[n]) - s0) * (1 - Math.exp(-1 / tau)); }
    K.diet = share; K.cov = cov;
    if (kob < 0.7 && world.herden && world.herden.schaf && world.herden.schaf.n > 0) lines.push('Die Schafe auf dem Sandstein sehen struppig aus und fressen schlecht. Ihren Pansenmikroben fehlt Kobalt, um B12 zu bilden. In ihrer Milch und ihrem Fleisch ist dann auch weniger davon.');
    // Buchenmast: nach warmen Jahren tragen die Buchen besonders viel, im Jahr darauf gibt es viele Rötelmäuse
    const buche = T.reduce((a, t) => a + ((t.sh && t.sh.buche) || 0), 0), hist = world.wetterHist || [], vor = hist[0];
    // Mast: In warmen, trockenen Sommern legen Buchen und Eichen viele Blütenknospen an und tragen im Jahr danach. Zwei Mastjahre hintereinander sind selten.
    const warmJahr = W.art === 'duerre' || W.licht > 1.07, eicheA = T.reduce((a, t) => a + ((t.sh && t.sh.eiche) || 0), 0);
    if (world.mastJahr === world.year) lines.push('Ein Mastjahr: So viele Bucheckern, dass Eichhörnchen, Häher, Mäuse und Wildschweine nicht hinterherkommen. Im nächsten Jahr gibt es viele Mäuse und danach viele Zecken, die als Larven an ihnen saugen. Füchse, Bussarde und Käuze haben dann viele Junge.');
    if (buche > 0.5 && world.mastJahr !== world.year && rng(world) < (warmJahr ? 0.5 : 0.22)) { world.mastJahr = world.year + 1; lines.push('Die Buchen haben in diesem Sommer viele Blütenknospen angelegt. Im nächsten Herbst wird es viele Bucheckern geben.'); }
    if (eicheA > 0.3 && world.eichMast !== world.year && rng(world) < (warmJahr ? 0.35 : 0.2)) world.eichMast = world.year + 1;
    // Krankheiten: Wahrscheinlichkeiten aus dem, was im Tal ist, und dem, was du tust
    const maeuse = 0.4 * (P.feldmaus || 0) + 0.6 * (world.mausVorjahr != null ? world.mausVorjahr : P.feldmaus || 0);   // Zeckenlarven saugen an Mäusen, als Nymphen stechen sie im Jahr darauf
    const zecken = clamp(((P.reh || 0) / 25 + maeuse / 700 + T.filter(t => ['brache', 'hecke', 'wald'].includes(t.t)).length / T.length * 2) / 2);
    const traeger = clamp(1.3 - (P.fuchs || 0) / 10 - (P.mausebussard || P.maeusebussard || 0) / 10, 0.5, 1.3);  // wer Mäuse jagt, senkt die Zahl der Zecken mit Borrelien
    let stiche = 0; for (let k = 0; k < (A.gras || 0); k++) if (rng(world) < zecken * 0.5) stiche++;
    const teichBlau = Math.max(0, ...T.filter(t => t.pond && t.teich).map(t => t.teich.blau || 0)), eiche = T.reduce((a, t) => a + ((t.sh && t.sh.eiche) || 0), 0);
    const pollen = clamp(T.filter(t => t.t === 'wiese').reduce((a, t) => a + ((t.pl && t.pl.gras) || 0), 0) / 10 + T.reduce((a, t) => a + ((t.sh && t.sh.birke) || 0), 0) / 4);
    const nass = W.art === 'nass' || W.art === 'starkregen', warm = W.art === 'duerre' || W.licht > 1.08, imp = gw(world, 'impfung');
    const p = {
      borreliose: 1 - Math.pow(1 - 0.02 * traeger * (gw(world, 'zeckencheck') ? 0.2 : 1), stiche),
      fsme: 1 - Math.pow(1 - 0.002 * (imp ? 0.05 : 1), stiche),
      hanta: world.mastJahr === world.year - 1 ? 0.15 * clamp(buche / 3) * clamp(((A.holz || 0) + (A.hof || 0)) / 3) * (gw(world, 'maske') ? 0.2 : 1) : 0,
      blaualgen: 0.25 * teichBlau * clamp((A.wasser || 0) / 2) * (warm ? 1 : 0.4) * (gw(world, 'wasser') ? 0.2 : 1),
      lepto: 0.04 * (nass ? 1 : 0.3) * clamp((A.wasser || 0) / 2) * clamp((P.feldmaus || 0) / 400) * (gw(world, 'wasser') ? 0.3 : 1),
      qfieber: (world.lammzeit || 0) > 0 ? 0.06 * clamp((((world.herden || {}).schaf || {}).n || 0) / 12 + (((world.herden || {}).ziege || {}).n || 0) / 12) * (gw(world, 'maske') ? 0.4 : 1) : 0,
      tetanus: 0.008 * clamp((A.boden || 0) / 3) * (imp ? 0.02 : 1),
      tularaemie: 1 - Math.pow(1 - 0.03 * (gw(world, 'handschuhe') ? 0.2 : 1), A.hase || 0),
      trichinen: gw(world, 'trichinenschau') ? 0 : 1 - Math.pow(0.95, A.sau || 0),
      bandwurm: 0.002 * clamp((A.sammeln || 0) / 4) * clamp((P.fuchs || 0) / 4) * (gw(world, 'waschen') ? 0.1 : 1),
      raupen: 0.4 * clamp(eiche / 2) * (warm ? 1 : 0.25) * clamp(1 - (P.kuckuck || 0) / 4) * clamp((A.gras || 0) / 2),
      heuschnupfen: pollen * 0.6 * clamp(0.5 - 0.5 * K.mikro),
      spulwurm: (world.kloRisiko || 0) * (T.some(t => t.garten && t.garten.beete.length) ? 1 : 0.5)
    };
    world.kloRisiko = 0;
    const krank = []; world.krankJ = 0;
    for (const k in p) if (p[k] > 0 && rng(world) < p[k]) krank.push(k);
    world.krankJ = krank.length;
    if (krank.some(k => KRANK[k] && KRANK[k].abx) && world.klo) world.klo.arznei = true;
    if (world.vergiftet) { krank.push(...world.vergiftet); world.vergiftet = null; }
    // Mikrobiom: Erde an den Händen, Tiere, viele verschiedene Pflanzen und Tiere aus dem Tal auf dem Teller
    const vielfalt = Object.keys(share).filter(c => KOST[c] && KOST[c].tal && share[c] > 0.03).length;
    const tiere = (world.hof && world.hof.hennen > 0) || Object.values(world.herden || {}).some(h => h.n + h.jung > 0) ? 1 : 0;
    const abx = krank.some(k => KRANK[k] && KRANK[k].abx);
    const ferment = Object.keys(share).some(c => KOST[c] && KOST[c].ferment && share[c] > 0.03);     // Gegorenes wie Sauerkraut bringt lebende Milchsäurebakterien
    const zielM = clamp(0.2 + 0.07 * vielfalt + 0.2 * clamp((A.boden || 0) / 3) + 0.2 * tiere + (ferment ? 0.08 : 0) - (abx ? 0.25 : 0));
    K.mikro = K.mikro + (zielM - K.mikro) * 0.4; K.mikroTeile = { vielfalt, boden: A.boden || 0, tiere, abx, ferment };
    // Folgen: Kraft im nächsten Jahr, Arznei von außen, Hilfe vom Nachbarhof
    const mangel = NAEHR.filter(([n]) => K.s[n] < 0.35).map(([, name]) => name), knapp = NAEHR.filter(([n]) => K.s[n] >= 0.35 && K.s[n] < 0.6).map(([, name]) => name);
    let malus = krank.reduce((a, k) => a + (KRANK[k] ? KRANK[k].kraft : 1), 0) + (mangel.length ? 1 : 0);
    malus = Math.min(2, malus);
    const arznei = krank.filter(k => KRANK[k] && (KRANK[k].abx || KRANK[k].kraft >= 2)).length;
    if (arznei) faeden.push(arznei === 1 ? 'Arznei' : arznei + '× Arznei');
    if (imp) { world.impfAcc = (world.impfAcc || 0) + 0.2; if (world.impfAcc >= 1) { world.impfAcc -= 1; faeden.push('Impfung aufgefrischt'); } }
    if (gw(world, 'trichinenschau') && (A.sau || 0) > 0) faeden.push('Trichinenschau');
    const nF = faeden.length;
    world.aussen = (world.aussen || 0) + nF; world.aussenYear = (world.aussenYear || 0) + nF;
    faeden.push(...(world.gartenFaeden || [])); world.gartenFaeden = [];              // vom Garten schon gezählt
    let hilfe = false;
    if (malus > 0 && (world.nachbarDank || 0) > 0) { malus--; world.nachbarDank--; hilfe = true; }
    world.malus = malus;
    for (const k of krank) lines.push((KRANK[k] ? KRANK[k].name + ': ' + KRANK[k].x : k));
    if (gw(world, 'zeckencheck') && stiche) lines.push(`Du hast in diesem Jahr ${stiche} ${stiche === 1 ? 'Zecke' : 'Zecken'} an dir gefunden und entfernt.`);
    if (mangel.length) lines.push(`Dir fehlt ${mangel.join(', ')}. ${NAEHR.filter(([, nm]) => mangel.includes(nm)).map(([, , , , z]) => z).join('; ')}.`);
    else if (knapp.length) lines.push(`Knapp wird: ${knapp.join(', ')}.`);
    if (hilfe) lines.push('Der Hof hinterm Hügel hat ausgeholfen, als es dir schlecht ging. Sie erinnern sich daran, was du für sie getan hast.');
    if (malus) lines.push(`Im nächsten Jahr hast du ${malus} Kraft weniger.`);
    K.krank = krank.map(k => KRANK[k] ? KRANK[k].name : k); K.stiche = stiche; K.faeden = faeden; K.mangel = mangel; K.knapp = knapp; K.jahr = world.year;
    K.nitrat = clamp(world.downAvg || 0);
    world.aktiv = {}; world.lammzeit = 0; world.mausVorjahr = P.feldmaus || 0;
    return lines;
  }

  // Moose und Flechten kommen mit Sporen von überall: In einem Tal, das sie noch nicht kannte (neu, oder ein Spielstand von vor 0.81), sind sie schon da, so weit es ihnen passt
  // ueberall: Arten, die es im Tal immer schon gab, die der Kern aber erst jetzt kennt. Erst Moose und Flechten, dann wer von ihnen lebt.
  function sporenStart(world) {
    if (SPECIES.every(s => !(s.sporen || s.ueberall) || world.pops[s.id] !== undefined)) return;
    for (const welle of [SPECIES.filter(s => s.sporen), SPECIES.filter(s => s.ueberall)]) {
      if (welle.every(s => world.pops[s.id] !== undefined)) continue;
      const K = capacities(world); for (const s of welle) if (world.pops[s.id] === undefined) world.pops[s.id] = K[s.id] >= 1.5 ? +K[s.id].toFixed(3) : 0; } }
  function stepSeason(world) {
    sporenStart(world);
    let rec = null, food = null;
    if (world.season < 3) world.season++;
    else {
      // Solange es genug Äcker gibt, kommt Nahrung aus dem Tal, aber von der Maschine.
      const acker = world.tiles.filter(t => t.t === 'acker').length;
      const ackerT = world.tiles.map((t, i) => [t, i]).filter(([t]) => t.t === 'acker');
      const ertrag = ackerT.length ? ackerT.reduce((a, [t, i]) => a + Math.min(1, wachsF(world, t, i)), 0) / ackerT.length : 1;
      // Zuerst isst du, was du selbst gesammelt, geerntet und gejagt hast, dann was die Äcker bringen, der Rest kommt von außen
      const garten = gartenJahr(world);                                        // die Gartenernte kommt vor dem Winter in den Vorrat
      const feld = Math.round(2 * clamp(acker / 60 * ertrag) * 2) / 2;
      const fromStore = Math.min(world.vorrat, 2), fromField = Math.min(feld, 2 - fromStore), bought = Math.max(0, 2 - fromField - fromStore);
      const diet = { handel: fromField + bought }, KO = world.kost || (world.kost = {});
      { const sum = Object.values(KO).reduce((a, b) => a + b, 0);            // Herkunft im Vorrat abgleichen (ältere Spielstände, Futter für Hühner)
        if (world.vorrat > sum + 1e-9) KO.gemischt = (KO.gemischt || 0) + world.vorrat - sum; else if (sum > world.vorrat + 1e-9) for (const c in KO) KO[c] *= world.vorrat / sum; }
      if (fromStore > 0) { const fr = fromStore / world.vorrat; for (const c in KO) { const x = KO[c] * fr; diet[c] = (diet[c] || 0) + x; KO[c] -= x; }
        const sh = storeShare(world, 'vorrat', fr);
        if (world.klo) kloIn(world, sh, false); else for (const e of ELEMENTS) abfluss(world, { lager: 'vorrat' }, e, sh[e], 'mensch'); } // ohne Komposttoilette verlässt, was du isst, das Tal
      if (world.klo && fromField + bought > 0) { const ext = {}; for (const e of ELEMENTS) ext[e] = CONTENT.vorrat[e] * (fromField + bought); kloIn(world, ext, true); }  // auch gekaufte Nahrung bleibt dann im Tal
      world.vorrat -= fromStore; world.nahrung = { feld: fromField, speicher: fromStore, gekauft: bought };
      const koerper = garten.concat(koerperJahr(world, diet));
      const inputs = Math.round(acker / 30);
      world.aussen = (world.aussen || 0) + inputs + Math.ceil(bought); world.aussenYear = (world.aussenYear || 0) + inputs + Math.ceil(bought);
      const fmt = x => String(Math.round(x * 10) / 10).replace('.', ',');
      food = (ertrag < 0.85 && acker ? 'Das Wetter hat die Ernte geschmälert. ' : '') + (fromField >= 2 ? 'Deine Nahrung kam ganz von den Äckern, geerntet von Maschinen, ohne dich.'
        : [fromField > 0 ? `${fmt(fromField)} Teile von den Äckern` : '', fromStore > 0 ? `${fmt(fromStore)} aus deinem Vorrat` : '', bought > 0 ? `${fmt(bought)} von außerhalb des Tals` : ''].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) + '.')
        + (inputs ? ` Die Äcker brauchten dafür Diesel, Dünger und Spritzmittel von außerhalb.` : '');
      rec = stepYear(world); world.season = 0;
      if (rec) { rec.food = food; rec.koerper = koerper; }
    }
    const notes = seasonNotes(world);
    if (!world.question && rng(world) < 0.6) world.question = makeQuestion(world);
    return { season: world.season, notes, rec, question: world.question };
  }

  function gainXP(w, n) {
    w.xp += n;
    const before = w.level;
    w.level = levelOf(w.xp);
    if (w.level > before) { w.points = (w.points || 0) + (w.level - before); w.kraft += (w.level >= 4 && before < 4) || (w.level >= 8 && before < 8) ? 1 : 0; }
  }

  // ---------- Jahresschritt ----------
  // Rehe fressen im Offenen und ruhen an Gehölzrändern: Sie tragen Nährstoffe von dort nach hier.
  // Was an einer Stelle fehlt, kommt an der anderen an. Die Gesamtmenge bleibt gleich.
  function dungFlow(world, ctx) {
    const T = world.tiles, P = world.pops.reh || 0;
    if (P < 1) return;
    const feed = [], rest = [];
    T.forEach((t, i) => {
      if (['wiese', 'brache', 'acker'].includes(t.t)) feed.push([i, ctx[i].woodNb > 0.4 ? 1 : 0.35]);
      if ((t.t === 'hecke' || t.t === 'wald' || (t.t === 'brache' && t.wood > 0.4)) && ctx[i].open >= 2) rest.push([i, t.t === 'wald' ? 1 : 0.8]);
    });
    if (!feed.length || !rest.length) return;
    const total = Math.min(0.25, P * 0.008);
    const fw = feed.reduce((a, [, v]) => a + v, 0), rw = rest.reduce((a, [, v]) => a + v, 0);
    let moved = 0;
    // Erst fressen (in die Tiere), dann ruhen (Kot an die Ränder). Die Tiere selbst sind noch kein Vorrat, deshalb ein Zwischenkonto.
    const inDeer = { N: 0 };
    for (const [i, v] of feed) { const t = T[i], a = Math.min(Math.max(0, t.n - 0.15), total * v / fw); if (a > 0) { t.n -= a; inDeer.N += a; } }
    for (const [i, v] of rest) T[i].n += inDeer.N * v / rw;
    addTo(ledger(world).N.intern, 'kot', inDeer.N);
    world.dungMoved = inDeer.N;
  }

  // Wisente nutzen ihr Tal ungleich: offene Flächen am Waldrand, Wasser in der Nähe, Abstand zum Hof. Wo sie gut gefressen haben, kommen sie wieder (Weiderasen).
  // Die Herde wirkt insgesamt nicht stärker als gleich verteilt, aber gesammelt an ihren Lieblingsplätzen. t.wis ist die örtliche Dichte: gleich verteilt wäre sie überall so groß wie die Herde.
  function wisentRevier(world) {
    const T = world.tiles, n = world.pops.wisent || 0;
    if (n < 1) { if (world.wisentU) { world.wisentU = null; for (const t of T) { t.wis = 0; t.wisS = 0; t.wisW = 0; } } return; }
    const land = T.filter(t => t.t !== 'bach' && t.t !== 'hof').length, prev = world.wisentU && world.wisentU.S ? world.wisentU : null;
    const revier = (winter, alt) => {
      const a = T.map((t, i) => {
        if (t.t === 'bach' || t.t === 'hof') return 0;
        const nb = NB[i].map(j => T[j]), kante = nb.some(u => u.t === 'wald' || u.t === 'hecke' || (u.t === 'brache' && u.wood > 0.5)), offenNb = nb.some(u => (u.t === 'brache' && u.wood < 0.4) || u.t === 'feucht' || (u.t === 'wiese' && !u.dung));
        let b = winter                                                                                  // im Winter Zweige, Knospen und Rinde, im Sommer Gras
          ? (t.t === 'wald' ? (offenNb ? 1 : 0.8) : t.t === 'hecke' ? 0.9 : t.t === 'brache' ? (t.wood > 0.4 ? 0.9 : 0.4) : t.t === 'feucht' ? 0.4 : t.t === 'wiese' ? (t.dung ? 0.15 : 0.3) : 0.1)
          : (t.t === 'feucht' ? 0.9 : t.t === 'brache' ? (t.wood < 0.4 ? 1 : 0.7) : t.t === 'wiese' ? (t.dung ? 0.35 : 1) : t.t === 'hecke' ? 0.6 : t.t === 'wald' ? (offenNb ? 0.6 : 0.3) : t.t === 'acker' ? 0.15 : 0.2);
        if (!winter && (t.t === 'brache' || t.t === 'wiese') && kante) b *= 1.3;                        // offen, aber mit Deckung in der Nähe
        if (nb.some(u => u.t === 'bach' || u.t === 'feucht' || u.teich)) b *= winter ? 1.1 : 1.3;        // Wasser
        if (nb.some(u => u.t === 'hof')) b *= 0.4;                                                     // Abstand zu Menschen
        b *= 1 - 0.3 * (t.weg || 0);
        return b * (1 + 0.5 * (alt ? alt[i] * land : 0));                                              // Gewohnheit: sie kehren zurück
      });
      const best = a.map((v, i) => [v, i]).filter(x => x[0] > 0).sort((p, q) => q[0] - p[0]).slice(0, Math.max(6, Math.round(land * 0.2)));   // je etwa ein Fünftel des Tals
      const u = new Array(T.length).fill(0); let sum = 0; for (const [v, i] of best) { u[i] = v; sum += v; }
      for (let i = 0; i < T.length; i++) { u[i] = sum ? u[i] / sum : 0; if (alt) u[i] = 0.6 * u[i] + 0.4 * (alt[i] || 0); }
      return u;
    };
    const uS = revier(false, prev && prev.S), uW = revier(true, prev && prev.W);
    world.wisentU = { S: uS, W: uW };
    T.forEach((t, i) => { t.wisS = n * uS[i] * land; t.wisW = n * uW[i] * land; t.wis = 0.55 * t.wisS + 0.45 * t.wisW; });   // t.wis: wie viele Tiere hier im Jahresmittel auf eine Fläche kommen, gemessen an gleichmäßiger Verteilung
  }
  // Fegen: Rehböcke streifen im Frühjahr den Bast vom Geweih und markieren bis in den Sommer ihr Revier, Rothirsche später an dickeren Stämmen.
  // Es trifft junge Bäume von zwei bis fünf Zentimetern Stammdicke, besonders frei stehende, im Gebiet seltene und harzreiche Arten, ob gepflanzt oder von selbst gekommen.
  function jungeBaeume(t, world) {                                                // wie frei die jungen Bäume einer Fläche stehen (0 = keine oder dichtes Dickicht)
    if (t.t === 'brache' && t.wood >= 0.05 && t.wood <= 0.6) return clamp(1.2 - 2 * t.wood);
    if (t.t === 'hecke' && (t.age || 0) < 10) return 0.6;
    if (t.garten && (t.garten.jahre || 0) < 8 && t.sh && Object.keys(t.sh).length) return 0.8;
    if (t.t === 'wald') { const ub = (t.hist || []).some(h => h.a === 'unterbau' && world.year - h.y < 10); return Math.max(ub ? 0.4 : 0, (t.luecke || 0) > 0.05 ? 0.25 * clamp(t.luecke * 3) : 0); }
    return 0;
  }
  function fegen(world) {
    const T = world.tiles, bock = (clamp((world.pops.reh || 0) / 25) + 0.5 * clamp((world.pops.rothirsch || 0) / 8)) * (1 - 0.4 * (world.angst || 0));
    if (bock < 0.02) return;
    const anteil = {}; let summe = 0;                                              // wie häufig jede Baumart im Tal ist
    for (const t of T) { if (!t.sh) continue; const m = t.t === 'wald' ? 0.9 : (t.wood || 0); for (const k in t.sh) if (PLANTS[k] && PLANTS[k].form === 'baum') { const v = t.sh[k] * m; anteil[k] = (anteil[k] || 0) + v; summe += v; } }
    T.forEach((t, i) => {
      const frei = jungeBaeume(t, world); if (!frei || !t.sh) return;
      const schutz = t.fegeschutz != null && world.year - t.fegeschutz < 6 ? 0.1 : 1, dorn = hedgeInfo(t).thorn;
      let schaden = 0, wen = null, wenD = 0;
      for (const k in t.sh) {
        const p = PLANTS[k]; if (!p || p.form !== 'baum' || !(t.sh[k] > 0)) continue;
        const selten = 1 + 2 * clamp(1 - (summe ? anteil[k] / summe : 0) / 0.05), harz = p.nadel ? 1.5 : 1;
        const d = clamp(bock * frei * (1 - 0.7 * dorn) * schutz * 0.12 * selten * harz, 0, 0.5);
        t.sh[k] *= 1 - (p.nadel ? d : 0.3 * d);                                     // Laubbäume treiben oft vom Stock wieder aus, Nadelbäume sterben meist
        schaden += d * t.sh[k]; if (d * t.sh[k] > wenD) { wenD = d * t.sh[k]; wen = k; }
      }
      if (t.t !== 'wald') t.wood = clamp(t.wood - 0.03 * schaden);
      if (wenD > 0.015) { t.gefegt = { jahr: world.year, k: wen }; (world.gefegtJ = world.gefegtJ || []).push(i); }
    });
  }
  function stepTiles(world, browse) {
    const T = world.tiles;
    const ctx = T.map((_, i) => ctxOf(world, i));
    woodInit(world); const wsrc = woodSources(world);
    T.forEach((t, i) => {
      const c = ctx[i];
      t.age++;
      if (t.t === 'acker') { t.fl = 0.04; t.wood = 0; t.seed = clamp(t.seed - 0.01); }
      else if (t.t === 'wiese') {
        stepHerbs(world, i); t.wood = 0;
      } else if (t.t === 'brache') {
        stepHerbs(world, i);
        // Wie schnell Gehölze aufwachsen, hängt am Boden, am Wasser, an den Samen ringsum und an denen, die junge Triebe fressen. Dornen schützen.
        const site = clamp(0.35 + 0.65 * Math.min(clamp((t.nIdx != null ? t.nIdx : t.n * 1.8) / 0.4), clamp((t.water || 0.5) * 1.6))), dorn = hedgeInfo(t).thorn;
        const bl = clamp(browse + (t.biss || 0) * 0.6, 0, 0.9); t.koBiss = t.fence ? 0 : +clamp((bl + (t.wis || 0) / 25) * (1 - 0.6 * dorn)).toFixed(3);
        t.wood = clamp(t.wood + (t.age > 1 ? 0.05 + 0.06 * c.woodNb : 0.01) * site * clamp(1 - (t.fence ? 0 : (browse * 1.2 + (t.biss || 0) * 1.5 + (t.wis || 0) / 25) * (1 - 0.6 * dorn)) - (t.tritt || 0) * 0.3) * (t.garten ? { jaeten: 0, mulchen: 0.15, wild: 0.5 }[t.garten.pflege || 'mulchen'] : 1));  // in einer gepflegten Pflanzung kommen kaum Gehölze auf
        { const G = 1.5 * (t.biss || 0) + (world.pops.rothirsch || 0) / 25 * 0.6 * (world.pops.wolf >= 1 ? 0.8 : 1) + (t.wis || 0) / 25;   // Rinder, Pferde und viele Hirsche fressen Gehölze zurück, Dornen schützen
          if (G > 0.25 && !t.fence && !t.garten) t.wood = clamp(t.wood - 0.02 * clamp((G - 0.25) / 0.35) * (1 - 0.7 * dorn)); }
        if (t.wood > 0.05) stepWoody(world, i, bl, wsrc);
        if (t.wood > 0.6) schattenStrauch(world, i);
        if (t.wood > 0.75) { t.t = 'wald'; t.age = 0; t.changed = 'succession'; t.lichtung = null; if (!t.sh || Object.values(t.sh).reduce((a, b) => a + b, 0) < 0.2) t.sh = { birke: 0.3, salweide: 0.2, holunder: 0.2, weissdorn: 0.15, hasel: 0.15 }; }
      } else if (t.t === 'hecke') {
        if (t.benjes) { // Vögel bringen Samen in den Totholzwall
          const birds = ((world.pops.rotkehlchen || 0) + (world.pops.neuntoeter || 0) * 2) / 10;
          const tot = Object.values(t.sh).reduce((a, b) => a + b, 0);
          if (tot < 1 && rng(world) < clamp(0.15 + birds * 0.1, 0, 0.55)) { const k = ['holunder', 'weissdorn', 'hundsrose', 'schlehe'][(rng(world) * 4) | 0]; t.sh[k] = (t.sh[k] || 0) + 0.15; t.newShrub = k; }
        }
        stepWoody(world, i, browse, wsrc);
        const h = hedgeInfo(t); t.koBiss = t.fence ? 0 : +clamp(browse * (1 - 0.5 * h.thorn)).toFixed(3);
        const myk = 1 + 0.4 * (t.fungi || 0) * (1 - t.n); // Mykorrhiza hilft auf magerem Boden
        t.wood = clamp(t.wood + (t.benjes ? 0.08 : 0.16) * myk * (1 - (t.fence ? 0 : browse) * (1 - 0.5 * h.thorn)), 0, 0.85); // Dornen und Zäune schützen vor Verbiss
        t.fl = t.age >= 2 ? clamp(0.1 + 0.05 * h.n + 0.25 * woodBees(t)) : 0.1;
      } else if (t.t === 'wald') { t.wood = 0.9;
        // Alte Bäume sterben einzeln, Lücken entstehen. Ob junge nachwachsen, hängt an großen Pflanzenfressern: Rinder, Pferde und viele Rothirsche fressen jeden Keimling, Rehe allein lichten keinen Wald. In Dornen wachsen junge Bäume geschützt auf.
        const gross = t.fence ? 0 : 0.4 * browse + (world.pops.rothirsch || 0) / 30 * (world.pops.wolf >= 1 ? 0.8 : 1) + (t.wis || 0) / 30 + 1.6 * (t.biss || 0), dornW = hedgeInfo(t).thorn;   // hinter einem Zaun frisst kein großer Pflanzenfresser
        const regen = Math.max(clamp(1 - (gross - 0.3) / 0.35), 0.5 * dornW), luecke0 = t.luecke || 0;
        t.regen = +regen.toFixed(3); t.koBiss = t.fence ? 0 : +clamp((1 - regen) * 0.8 + 0.3 * browse * (1 - 0.7 * dornW)).toFixed(3);   // wie viele junge Bäume abgebissen werden
        t.luecke = clamp(luecke0 + 0.005 * clamp((t.age || 60) / 150, 0.3, 1.6) * (1 - luecke0) - 0.08 * regen * luecke0);
        t.verbissW = regen < 0.5 ? (t.verbissW || 0) + 1 : 0;
        if ((t.wisW || 0) > 0.5) { t.luecke = clamp(t.luecke + 0.004 * clamp(t.wisW / 10)); t.dead = clamp((t.dead || 0) + 0.005 * clamp(t.wisW / 10)); }   // im Winter schälen Wisente Rinde, einzelne Bäume sterben
        if (t.luecke > 0.6 && !t.forst) { lichtung(world, t, i, clamp(0.9 * (1 - t.luecke)), 'verbiss'); (world.gelichtet = world.gelichtet || []).push(i); return; }   // vom Wald zum lichten Hain
        stepHerbs(world, i); stepWoody(world, i, clamp(browse + (t.biss || 0) * 0.6, 0, 0.9), wsrc); schattenStrauch(world, i); t.fl = clamp(0.05 + 0.25 * woodBees(t)); }
      else if (t.t === 'bach') { t.water = Math.max(t.water || 0, 0.95); if (!t.sh) t.sh = { erle: 0.7, weide: 0.3 };
        if (t.wood == null) t.wood = 0.2;
        else if (t.wood < 0.2) { t.wood = Math.min(0.2, t.wood + 0.02); t.sh.erle = Math.min(0.7, (t.sh.erle || 0) + 0.07); t.sh.weide = Math.min(0.3, (t.sh.weide || 0) + 0.03); }   // Erlen und Weiden schlagen aus dem Stock wieder aus
        stepHerbs(world, i); }   // am Ufer stehen Erlen und Weiden, darunter Hochstauden, Röhricht, Bachbunge und Brunnenkresse   // am Ufer wachsen Hochstauden, Röhricht, Bachbunge und Brunnenkresse
      else if (t.t === 'feucht') { if (!t.biberNass && !(t.w0 >= 0.95)) { t.w0 = 0.95; t.water = Math.max(t.water, 0.85); } stepHerbs(world, i); }
      if ((t.t === 'hof' || t.t === 'hecke') && t.garten) stepHerbs(world, i);   // auch im Garten am Hof oder in der Hecke keimen Wildkräuter und Ackerbegleiter
    });
    raender(world);
    nCycle(world);
    sprayMap(world);
  }

  // ---------- Das Tal formt sich selbst ----------
  // Kein Wald steht für immer: Stürme werfen Bäume, Käfer und Dürre töten Fichten, alte Bäume brechen zusammen. In der Lichtung beginnt ein neuer Wald.
  // Hochwasser legt Schlamm in die Aue, der Biber staut den Bach. Der Spieler und das Erbe sind formende Kräfte unter vielen.
  function lichtung(world, t, i, rest, grund) {
    bioInit(t, i);
    const Ho = { t, pool: 'holz' }, To = { t, pool: 'tot' };
    for (const e of ELEMENTS) fluss(world, Ho, To, e, amount(world, Ho, e) * (1 - rest) * 0.8, 'zerfall');   // das Holz bleibt als Totholz liegen
    if (grund === 'kaefer') t.sh.fichte = (t.sh.fichte || 0) * 0.1;
    if (grund === 'sturm') { for (const k in t.sh) if (PLANTS[k] && PLANTS[k].form === 'baum') t.sh[k] *= 0.6; t.sh.fichte = (t.sh.fichte || 0) * 0.5; }
    if (grund === 'alter') for (const k in t.sh) if (PLANTS[k] && PLANTS[k].form === 'baum') t.sh[k] *= 0.7;
    if (grund === 'verbiss') for (const k in t.sh) if (PLANTS[k] && PLANTS[k].form !== 'baum') t.sh[k] *= 0.5;   // das Unterholz ist abgefressen, die alten Bäume stehen noch
    t.t = 'brache'; t.wood = rest; t.age = 2; t.lichtung = { grund, jahr: world.year };
  }
  function wandel(world, events, silent) {
    const T = world.tiles, WT = wetter(world), P = world.pops, say = (kind, title, cause) => { if (!silent) events.push({ kind, title, cause, mag: 6 }); };
    T.forEach(t => { if ((!t.pond || t.t !== 'feucht') && (t.teich || (t.st && t.st.wasser && (t.st.wasser.N > 0 || t.st.schlamm.N > 0)))) teichEnde(world, t); });   // umgenutzte Teiche: Wasser und Schlamm werden Boden
    for (const t of T) { if (t.lichtung && t.t !== 'brache') t.lichtung = null; if (t.biberNass && t.t !== 'feucht') t.biberNass = false; if (t.biberTeich && !t.pond) t.biberTeich = false; }   // wer umgenutzt wurde, verliert die alte Geschichte
    const geworfen = [], kaefer = [], alt = [];
    T.forEach((t, i) => {
      if (t.t !== 'wald') return;
      const sh = t.sh || {}, fi = sh.fichte || 0, rand = NB[i].some(j => T[j].t !== 'wald' && T[j].t !== 'bach') ? 1.5 : 1, flach = ['kalk', 'sand'].includes(geoOf(i)) ? 1.2 : 1;
      if (WT.art === 'sturm' && rng(world) < 0.06 * (1 + 2.5 * fi) * rand * flach * clamp((t.age || 0) / 60, 0.3, 1.5)) { lichtung(world, t, i, 0.15 + 0.2 * rng(world), 'sturm'); geworfen.push(i); }
      else if (WT.regen < 0.82 && fi > 0.4 && rng(world) < 0.3 * fi * clamp((0.85 - WT.regen) / 0.2)) { lichtung(world, t, i, 0.3, 'kaefer'); kaefer.push(i); }
      else if ((t.age || 0) > 120 && rng(world) < 0.004 * clamp(((t.age || 0) - 120) / 100, 0, 2)) { lichtung(world, t, i, 0.35, 'alter'); alt.push(i); }
    });
    // Der Forst des Erbes: alle acht Jahre durchforsten, mit etwa 85 Jahren ernten, Sturm- und Käferholz abfahren, neu pflanzen.
    // Stämme verlassen das Tal, Äste und Reisig bleiben liegen. Habitatbäume bleiben stehen.
    const durch = [], kahl = [], raeum = [];
    T.forEach((t, i) => {
      if (!t.forst || !t.forst.ernte) return;
      bioInit(t, i); const Ho = { t, pool: 'holz' }, To = { t, pool: 'tot' }, hb = clamp((t.habitat || 0) / 16);
      if (t.t === 'brache' && t.lichtung && t.lichtung.jahr === world.year && t.lichtung.grund !== 'ernte') {   // Schadholz räumen
        for (const e of ELEMENTS) abfluss(world, To, e, amount(world, To, e) * 0.6 * (1 - hb), 'holzernte');
        t.sh.fichte = Math.max(t.sh.fichte || 0, 0.4); t.dead = clamp(t.st.tot.N / 0.8); raeum.push(i); return; }
      if (t.t !== 'wald') return;
      const a = t.age || 0;
      if (a >= 85) {
        for (const e of ELEMENTS) { const m = amount(world, Ho, e) * (1 - hb); abfluss(world, Ho, e, m * 0.8, 'holzernte'); fluss(world, Ho, To, e, m * 0.15, 'reisig'); }
        for (const k in t.sh) if (PLANTS[k] && PLANTS[k].form === 'baum') t.sh[k] *= 0.1 + 0.9 * hb;
        t.sh.fichte = Math.max(t.sh.fichte || 0, 0.5);                       // neu gepflanzt
        t.t = 'brache'; t.wood = 0.1 + 0.5 * hb; t.age = 0; t.lichtung = { grund: 'ernte', jahr: world.year }; kahl.push(i); // Habitatbäume bleiben stehen, auch in ihren Zellen
      } else if (a >= 20 && a % 8 === 0) {
        for (const e of ELEMENTS) { const m = amount(world, Ho, e) * 0.18 * (1 - hb); abfluss(world, Ho, e, m * 0.75, 'holzernte'); fluss(world, Ho, To, e, m * 0.25, 'reisig'); }
        for (const k in t.sh) if (k !== 'fichte' && PLANTS[k] && PLANTS[k].form === 'baum') t.sh[k] *= 0.6;   // beim Durchforsten fallen zuerst die Bäume, die nicht gepflanzt wurden
        t.luecke = clamp((t.luecke || 0) + 0.15); durch.push(i);
      }
      t.dead = clamp(t.st.tot.N / 0.8);
    });
    if ((durch.length || kahl.length) && !(world.year - (world.holzJ != null ? world.holzJ : -9) < 3)) { world.holzJ = world.year;
      say('land', kahl.length ? 'Kahlschlag im Forst' : 'Der Holzlaster kommt', kahl.length ? 'Die Fichten sind erntereif. Maschinen fällen das ganze Waldstück, die Stämme fahren aus dem Tal, Äste und Reisig bleiben liegen. Mit dem Holz verlassen Kalium, Phosphor und Stickstoff das Tal. Dann werden junge Fichten gepflanzt.' : 'Im Forst wird durchforstet. Ein Lastwagen holt die Stämme ab, mit ihnen die Stoffe, die darin gebunden sind, und das Totholz von morgen. In den Rückegassen ist der Boden für Jahrzehnte verdichtet.'); }
    if (raeum.length) say('land', 'Schadholz wird abgefahren', 'Nach Sturm und Käfern räumt der Forst die toten Fichten, damit sich die Käfer nicht weiter ausbreiten. Mit dem Holz gehen Lebensraum und Nährstoffe. Dann wird neu gepflanzt.');
    // Wege: genutzt bleiben sie, ungenutzt wachsen sie zu. Wo du oft gehst und wo Herden ziehen, entstehen Pfade.
    const ackerN = T.filter(t => t.t === 'acker').length;
    for (const t of T) { if (!isStock(t)) continue;
      const i0 = T.indexOf(t), nutzt = u => u.t === 'acker' || (u.forst && u.forst.ernte) || u.t === 'hof';   // das Erbe fährt dort, wo es Äcker bestellt und Holz holt
      const pflege = t.erbeWeg && (nutzt(t) || NB[i0].some(j => nutzt(T[j]))) && ackerN >= 1, oft = t.besucheJ >= world.year - 1 && (t.besuche || 0) >= 2;
      if (oft) t.weg = Math.max(t.weg || 0, Math.min(0.12, (t.weg || 0) + 0.03));
      if (t.hd) t.weg = Math.max(t.weg || 0, 0.06);
      if (!pflege && !oft && !t.hd && (t.weg || 0) > 0) t.weg = Math.max(0, t.weg - 0.02);   // Gras, Kräuter und Gehölze holen sich den Weg zurück
    }
    // Höhlen: alte Bäume, Totholz und Spechte machen sie, Ernte nimmt sie
    const specht = clamp((P.buntspecht || 0) / 8);
    T.forEach((t, i) => { if (!isStock(t)) return;
      const wc = woodCover(t), alt = t.altbaum ? 1 : t.t === 'wald' ? clamp(((t.age || 0) - 80) / 100) : 0, tot = t.st && t.st.tot ? clamp(t.st.tot.N / 0.8) : 0;
      const ziel = clamp(0.5 * (t.altbaum ? 1 : 0) + wc * (0.4 * alt + 0.25 * tot + 0.3 * specht) + 0.4 * clamp((t.habitat || 0) / 4) * wc);
      t.hoehlen = (t.hoehlen || 0) + (ziel - (t.hoehlen || 0)) * 0.15; });
    if (world.gefegtJ && world.gefegtJ.length) { const arten = [...new Set(world.gefegtJ.map(j => world.tiles[j].gefegt && world.tiles[j].gefegt.k).filter(Boolean))].map(k => PLANTS[k].name);
      if (!(world.year - (world.fegeMeld != null ? world.fegeMeld : -99) < 5)) { world.fegeMeld = world.year; say('animal', 'Fegeschäden an jungen Bäumen', `Rehböcke haben auf ${world.gefegtJ.length === 1 ? 'einer Fläche' : world.gefegtJ.length + ' Flächen'} ihr Geweih an jungen Stämmchen gerieben, am meisten an ${arten.slice(0, 3).join(', ')}. Es trifft frei stehende Bäumchen und Arten, die im Tal selten sind. Laubbäume treiben oft vom Stock wieder aus, Nadelbäume sterben meist. Dornsträucher ringsum oder ein Fegeschutz aus ein paar Pfählen halten die Böcke fern.`); }   // nicht jedes Jahr: Fegen gehört dazu, beim Lauschen sieht man es vor Ort
      world.gefegtJ = null; }
    if (world.gelichtet && world.gelichtet.length) { const n = world.gelichtet.length;
      say('land', n > 1 ? `Hutewald: ${n} Waldstücke haben sich gelichtet` : 'Hutewald: ein Waldstück hat sich gelichtet', 'Alte Bäume sind gestorben, und kein junger ist nachgewachsen: Rinder, Pferde oder viele Hirsche haben jeden Keimling gefressen. Zwischen den verbliebenen Bäumen wächst Gras. Wo Dornensträucher stehen, wachsen junge Bäume in ihrem Schutz wieder auf.'); world.gelichtet = null; }
    if (geworfen.length) say('land', geworfen.length > 1 ? `Sturm: ${geworfen.length} Waldstücke geworfen` : 'Sturm: ein Waldstück geworfen', 'Ein Wintersturm hat Bäume umgeworfen, flach wurzelnde Fichten zuerst, und am Waldrand mehr als innen. Im Licht keimen Birken, Weiden und was schon im Schatten wartete. Das Holz bleibt liegen und wird Lebensraum für Käfer, Pilze und Spechte.');
    if (kaefer.length) say('land', 'Käferlöcher im Fichtenwald', 'Im trockenen Jahr konnten die Fichten kein Harz gegen die Borkenkäfer bilden. Wo sie standen, ist jetzt Licht.');
    if (alt.length) say('land', 'Ein alter Wald bricht zusammen', 'Die alten Bäume sind am Ende ihres Lebens. Wo sie fallen, kommt Licht auf den Boden, und ein neuer Wald beginnt zwischen dem Totholz.');
    // Hochwasser in der Aue: Schlamm und Nährstoffe von oben, junge Gehölze ertrinken, Fische kommen in die Teiche
    if (rng(world) < (WT.art === 'nass' ? 0.9 : WT.art === 'starkregen' ? 0.5 : WT.regen > 1.12 ? 0.25 : 0)) {
      const flut = []; let fisch = false;
      T.forEach((t, i) => {
        if (t.t === 'bach' || t.t === 'hof' || geoOf(i) !== 'aue' || !NB[i].some(j => T[j].t === 'bach')) return;
        flut.push(i); soilInit(t, i);
        const ziel = { t, pool: t.pond && t.st && t.st.schlamm ? 'schlamm' : 'hum' };   // im Teich setzt sich der Schlamm am Grund ab
        zufluss(world, ziel, 'N', 0.02, 'hochwasser'); zufluss(world, ziel, 'P', 0.004, 'hochwasser'); zufluss(world, ziel, 'K', 0.01, 'hochwasser'); zufluss(world, ziel, 'C', 0.2, 'hochwasser');
        if (t.t === 'brache' && t.wood < 0.4 && t.sh) { for (const k in t.sh) t.sh[k] *= 1 - 0.4 * (1 - (NASSFEST[k] || 0)); t.wood *= 0.85; }
        if (t.pond) { fisch = true; const K = teichInit(t); K.fisch = true; K.mineral = (K.mineral || 0) + 0.01; K.f = K.f || { rotfeder: 0, schleie: 0, hecht: 0 }; K.f.rotfeder = Math.max(K.f.rotfeder, 1.5); K.f.schleie = Math.max(K.f.schleie, 0.8); }
        t.flut = world.year;
      });
      if (fisch) { world.fischeDa = true; fischSumme(world); }
      if (flut.length) say('land', 'Hochwasser in der Aue', `Der Bach ist über die Ufer getreten. Auf ${flut.length} Flächen hat er Schlamm abgelegt, voller Nährstoffe von weiter oben. Junge Gehölze, die keine Nässe vertragen, sind ertrunken, Weiden und Erlen nicht.${T.some((t, i) => flut.includes(i) && t.t === 'acker') ? ' Auf den Äckern in der Aue stand das Wasser.' : ''}${fisch ? ' Mit dem Wasser kamen Fische in den Teich.' : ''}`);
    }
    // Der Biber: Weichholz am Bach messen, stauen, fällen, vernässen
    const WEICH = { weide: 1, salweide: 1, pappel: 1, erle: 0.4, esche: 0.3, birke: 0.3 };
    T.forEach((t, i) => { if (t.t === 'bach') t.weich = NB[i].reduce((a, j) => a + Object.entries(T[j].sh || {}).reduce((b, [k, v]) => b + v * (WEICH[k] || 0), 0) * woodCover(T[j]), 0); });
    const B = world.biber || (world.biber = {}), da = (P.biber || 0) >= 0.8, aufgegeben = [], nassNeu = [];
    if (B.damm != null && (!T[B.damm] || !T[B.damm].damm)) B.damm = null;
    if (B.damm != null && WT.art === 'starkregen' && rng(world) < 0.3) { T[B.damm].damm = false; B.damm = null; say('land', 'Der Biberdamm ist gebrochen', 'Das Gewitterwasser hat den Damm mitgerissen. Das Wasser fällt, und wenn der Biber noch da ist, baut er neu.'); }
    if (da && B.damm == null) {
      let best = -1, bw = 0.2; T.forEach((t, i) => { if (t.t === 'bach' && (t.weich || 0) > bw) { bw = t.weich; best = i; } });
      if (best >= 0) { B.damm = best; B.seit = world.year; T[best].damm = true; say('land', 'Ein Biberdamm', 'Aus Ästen, Schlamm und Steinen staut ein Biber den Bach. Oberhalb steigt das Wasser, das Ufer wird nass.'); }
    }
    if (da && B.damm != null && (T[B.damm].weich || 0) < 0.12) {                    // das Weichholz am Damm ist aufgebraucht: weiter am Bach neu bauen
      let best = -1, bw = 0.35; T.forEach((t, i) => { if (t.t === 'bach' && !t.damm && Math.abs(Math.floor(i / W) - Math.floor(B.damm / W)) > 1 && (t.weich || 0) > bw) { bw = t.weich; best = i; } });
      if (best >= 0) { T[B.damm].damm = false; T[B.damm].rohr = false; B.damm = best; B.seit = world.year; T[best].damm = true; say('land', 'Der Biber zieht am Bach weiter', 'Am alten Damm sind Weiden und Pappeln abgefressen. Ein Stück weiter staut der Biber neu. Der alte Teich läuft langsam leer und verlandet.'); }
    }
    if (!da) B.ohne = (B.ohne || 0) + 1; else B.ohne = 0;
    if (B.damm != null && B.ohne >= 2) { T[B.damm].damm = false; B.damm = null; say('land', 'Der Biberdamm verfällt', 'Seit zwei Jahren hat niemand den Damm ausgebessert. Das Weichholz am Ufer ist aufgebraucht, der Biber ist weitergezogen. Der Teich wird langsam zur Wiese.'); }
    const nahDamm = new Set(); if (B.damm != null) for (const j of NB[B.damm]) nahDamm.add(j);
    T.forEach((u, j) => {
      if (u.t === 'bach' || u.t === 'hof') return;
      if (nahDamm.has(j)) {
        const rohr = T[B.damm].rohr;
        if (u.w0orig == null) u.w0orig = u.w0 != null ? u.w0 : u.water;
        u.nass = clamp((u.nass || 0) + (rohr ? 0.04 : 0.1), 0, rohr ? 0.15 : 0.5); u.w0 = clamp(u.w0orig + u.nass);
        if (u.sh) for (const k of ['weide', 'salweide', 'pappel', 'erle']) if (u.sh[k]) u.sh[k] = Math.max(0, u.sh[k] - (k === 'erle' ? 0.03 : 0.08));   // gefällt und gefressen
        if (u.st && u.st.holz) for (const e of ELEMENTS) fluss(world, { t: u, pool: 'holz' }, { t: u, pool: 'tot' }, e, amount(world, { t: u, pool: 'holz' }, e) * 0.03, 'biber');
        if (u.nass >= 0.25) {
          if (u.t === 'acker') { u.t = 'brache'; u.age = 0; u.dung = false; u.spray = 0; aufgegeben.push(j); }
          else if ((u.t === 'wiese' && !u.weide) || (u.t === 'brache' && !u.garten)) { u.t = 'feucht'; u.age = 0; u.biberNass = true; nassNeu.push(j); }
          else if (u.t === 'wald' && u.sh) for (const k in u.sh) u.sh[k] *= 1 - 0.25 * (1 - (NASSFEST[k] || 0));   // was Nässe nicht verträgt, stirbt ab
        }
        if (u.t === 'feucht' && !u.pond && !rohr && !T.some(x => x.biberTeich)) { u.pond = true; u.biberTeich = true; u.teich = null; teichInit(u, 0.6); }
      } else if ((u.nass || 0) > 0) {                                                   // ohne Damm fällt das Wasser wieder
        u.nass = Math.max(0, u.nass - 0.05); u.w0 = clamp((u.w0orig != null ? u.w0orig : u.w0) + u.nass);
        if (u.biberTeich && u.nass < 0.15) teichEnde(world, u);   // der Teich verlandet
        if (u.biberNass && u.nass < 0.08 && u.t === 'feucht') { u.t = 'brache'; u.age = 2; u.wood = Math.min(u.wood || 0, 0.1); u.biberNass = false; u.biberwiese = world.year; }
      }
    });
    const tev = new Set(world.teichEv || []); world.teichEv = [];
    if (tev.has('trueb')) say('land', 'Der Teich wird trüb', 'Algen haben den Teich grün gefärbt. Den Wasserpflanzen fehlt jetzt das Licht, und ohne sie bleibt das Wasser trüb: Der Zustand hält sich selbst. Phosphor aus Dünger und Erde, ein heißer Sommer und viele kleine Fische, die die Wasserflöhe fressen, schieben dorthin. Zurück geht es erst mit deutlich weniger Phosphor, wenn der Schlamm ausgehoben wird oder wenn Hechte die kleinen Fische knapp halten. Schleien kommen mit dem trüben Wasser gut zurecht.');
    if (tev.has('klar')) say('land', 'Der Teich wird wieder klar', 'Das Wasser ist wieder klar bis zum Grund. Wasserpflanzen breiten sich aus, binden Nährstoffe und geben Wasserflöhen Verstecke, die die Algen abweiden. Auch dieser Zustand hält sich selbst.');
    if (tev.has('fischsterben')) say('loss', 'Fischsterben im Teich', fischTotText(world, world.teichTot));
    delete world.teichTot;
    if (tev.has('blau')) say('land', 'Blaualgen im Teich', 'Auf dem Wasser treibt ein blaugrüner Film. Blaualgen holen sich Stickstoff aus der Luft, wenn er im Wasser knapp wird, und manche bilden Gifte. Baden ist jetzt keine gute Idee.');
    if (tev.has('verlandet')) say('land', 'Ein Teich ist verlandet', 'Schlamm und Laub haben den Teich über die Jahre aufgefüllt. Wo Wasser war, wachsen jetzt Seggen und Mädesüß. Der Schlamm ist nährstoffreicher Boden geworden.');
    if (aufgegeben.length) say('land', 'Die Maschinen geben einen Acker auf', 'Hinter dem Biberdamm ist der Boden so nass geworden, dass die Maschinen nicht mehr auf den Acker kommen. Er fällt brach.');
    if (nassNeu.length) say('land', 'Biberwiese', 'Wo der Biber das Wasser staut, wird aus Wiese und Brache eine nasse Fläche mit Seggen, Mädesüß und Fröschen.');
  }

  function stepYear(world, silent) {
    const prev = { ...world.pops }, prevDown = world.downN;
    if (!silent) world.prevPops = prev;
    const events = [];
    // Wo gejagt wird, bleiben Rehe nicht lange an einer Stelle: Sie verbeißen weniger
    const browse = clamp((world.pops.reh || 0) / 40 + (world.pops.rothirsch || 0) / 25, 0, 0.6) * (1 - 0.4 * (world.angst || 0)) * (world.pops.wolf >= 1 ? 0.8 : 1);
    world.angst = (world.angst || 0) * 0.6; world.angelDruck = (world.angelDruck || 0) * 0.5;
    if (!silent) for (const t of world.tiles) if (t.trust && !(t.lastVisit >= world.year * 4)) for (const g in t.trust) t.trust[g] *= 0.75; // Vertrautheit verblasst
    if (!silent && !world.wetter) drawWetter(world);
    if (!silent) hofInit(world);                                         // das Erbe kommt mit dem ersten echten Jahr
    wasserJahr(world, events, silent);
    wisentRevier(world);
    fegen(world);
    stepTiles(world, browse);
    wegeJahr(world);
    wandel(world, events, silent);
    updateWater(world);
    closeLedger(world);
    // Neue Gehölze im Tal, und was sie hergebracht hat
    if (!silent) for (const { k, i } of (world.woodNew || []).slice(0, 3)) events.push({ kind: 'gain', title: `Neu im Tal: ${PLANTS[k].name}`, cause: (DISPWHY[PLANTS[k].disp] || '') + ' ' + (PLANTS[k].herkunft || ''), mag: 7, tile: i });
    world.woodNew = [];
    if (!silent && world.baumTod) {
      if (world.baumTod.fichte) events.push({ kind: 'loss', title: 'Fichten: Tod und Verderben', cause: 'Im trockenen Jahr fehlt den Fichten das Wasser, um Harz gegen Borkenkäfer zu bilden. Die Käfer vermehren sich in den geschwächten Bäumen. Das tote Holz bleibt stehen, Spechte und Pilze kommen.', mag: 6 });
      if (world.baumTod.ulme) events.push({ kind: 'loss', title: 'Ulmen: Tod und Verderben', cause: 'Borkenkäfer tragen einen Pilz von Ulme zu Ulme, der die Wasserleitungen verstopft. Aus den Wurzeln treiben junge Ulmen neu aus.', mag: 5 });
    }
    world.baumTod = null;
    const succ = world.tiles.filter(t => t.changed === 'succession');
    succ.forEach(t => delete t.changed);
    if (succ.length) world.sawSuccession = true;
    if (succ.length) events.push({ kind: 'land', title: succ.length > 1 ? `${succ.length} Brachen werden zu Wald` : 'Eine Brache wird zu Wald', cause: 'Ohne Mahd und Beweidung kommen Gehölze auf. Aus Gebüsch wird mit den Jahren junger Wald.', mag: 5 });

    if (!silent) { stepHof(world, events, silent); stepHerden(world, events, silent); }
    teichFische(world);
    const sm = suitMap(world), K = capacities(world, sm), told = {};
    if (!world.k5) { for (const id of ['feldgrille', 'heupferd', 'maikaefer']) if (!(world.pops[id] >= 0.5) && K[id] >= 1.5) world.pops[id] = K[id] * 0.6; world.k5 = 1; world.k5Jahr = world.year; }
    if (!world.k5b) { for (const id of ['baummarder', 'wildkatze', 'dachs', 'habicht', 'sperber', 'rotmilan', 'waldkauz']) if (!(world.pops[id] >= 0.5) && K[id] >= 0.8) world.pops[id] = Math.max(1, K[id] * 0.6); world.k5b = 1; world.k5bJahr = world.year; }   // der Luchs kommt nur, wenn einer durchzieht   // die neuen Arten waren immer schon im Tal, der Kern kannte sie nur noch nicht
    world.seuche = world.seuche || {};
    for (const s of SPECIES) {
      if (TEICHFISCH.includes(s.id)) continue;                                // Teichfische zählt jeder Teich selbst
      if (s.id === 'wisent') { world.pops.wisent = world.wisent || 0; continue; }   // die Herde gehört der Gegend, sie ist da oder nicht
      let P = world.pops[s.id] || 0, k = K[s.id];
      if (s.id === 'maikaefer') { maikaeferJahr(world, k, events, silent, sm.m.maikaefer); continue; }   // Engerlinge in Jahrgängen
      // Futter: Wer nicht satt wird, vermehrt sich weniger, und bei großem Hunger sterben mehr
      const satt = world.satt && world.satt[s.id] != null ? world.satt[s.id] : 1, hunger = 1 - satt;
      if (s.plant) P += (k - P) * s.r;
      else if (P >= 0.5) {
        if (P <= k) P += s.r * P * (1 - P / Math.max(k, 0.01)) * satt * alterF(world, s);
        else P -= (P - k) * 0.6;
        P -= P * 0.6 * Math.pow(Math.max(0, hunger - 0.2), 1.5);
        P *= 1 + (rng(world) - 0.5) * 0.12;
      }
      if (P >= 0.5 && WETTER_TIER[s.group]) P *= clamp(WETTER_TIER[s.group](wetter(world)), 0.8, 1.2); // gute und schlechte Jahre
      const before = world.pops[s.id] || 0;
      if (!silent && hunger > 0.35 && before >= 2 && P < before * 0.8) {
        const prey = TIER[s.id] ? TIER[s.id].food.filter(f => SP[f]).map(f => SP[f].name) : [];
        events.push({ kind: 'loss', id: s.id, title: `${s.name}: zu wenig Futter`, cause: prey.length ? `Es gibt zu wenig ${prey.join(', ').replace(/, ([^,]*)$/, ' und $1')}. Fressen Räuber mehr, als nachwächst, werden sie selbst weniger, bis sich die Beute erholt.` : 'Es wächst zu wenig von dem, was sie fressen.', mag: 5 });
        told[s.id] = 1; world.hungerSeen = (world.hungerSeen || 0) + 1;
      }
      // Tod und Verderben: je dichter, desto wahrscheinlicher; danach ein paar Jahre Ruhe, weil auch die Erreger knapp werden
      const SE = SEUCHE[s.id], d = P / Math.max(k, 0.01);
      if (SE && P >= 3 && !(world.year - (world.seuche[s.id] || -99) < 3)) {
        const feucht = s.group === 'Insekt' ? 1 + 0.5 * (wetter(world).regen - 1) : 1;   // Pilze mögen feuchte Jahre
        const druck = world.druck && world.druck[s.id] || 0;                              // viele Gegenspieler halten den Bestand locker
        const p = (0.01 + clamp((d - 1.02) * 2.5, 0, 0.6) + (hunger > 0.3 ? 0.08 : 0)) * feucht * (1 - 0.8 * druck) * (1 + 1.5 * Math.max(0, altAnteil(world, s) - 0.15));   // viele Alte: Krankheiten haben es leichter
        if (rng(world) < p) {
          P *= 1 - SE[0]; world.seuche[s.id] = world.year; told[s.id] = 1;
          if (!silent) world.seucheSeen = (world.seucheSeen || 0) + 1;
          if (!silent) events.push({ kind: 'loss', id: s.id, title: `${s.name}: Tod und Verderben`, cause: SE[1] + ' Die Toten werden Futter für andere und Streu.', mag: 6 });
        }
      }
      const umF = s.sporen || s.ueberall ? 1 : world.umland ? (s.mobile ? 0.15 : 0.05) + (s.mobile ? 0.85 : 0.95) * ((world.umland.t || {})[s.id] || 0) : 1;   // mit Nachbartälern: Wer einwandert, kommt meist von nebenan; Sporen kommen von überall
      if (P < 1 && k >= (s.selten ? 0.8 : 1.5) && rng(world) < (s.id === 'grasfrosch' || s.id === 'neuntoeter' ? 0.5 : s.selten ? 0.3 : 0.7) * umF) P = Math.max(1, Math.min(k, 1.2 + k * 0.15));
      if (P < 0.5) P = 0;
      alterJahr(world, s, before, P);
      world.pops[s.id] = P;
    }

    let wirkung = 0;
    for (const s of SPECIES) {
      const a = prev[s.id] || 0, b = world.pops[s.id];
      const pa = a >= 1, pb = b >= 1;
      if (s.id === 'maikaefer' && pa && pb) continue;   // Maikäfer schwanken mit den Flugjahren; davon erzählt das Maikäferjahr
      if ((world.k5Jahr === world.year && ['feldgrille', 'heupferd', 'maikaefer'].includes(s.id)) || (world.k5bJahr === world.year && ['baummarder', 'wildkatze', 'dachs', 'habicht', 'sperber', 'rotmilan', 'waldkauz'].includes(s.id))) continue;   // sie waren schon immer da
      if (a < 0.5 && pb) { const von = world.umland && world.umland.von && world.umland.von[s.id]; events.push({ kind: 'gain', id: s.id, title: `${s.name}: neu im Tal`, cause: s.gain + (von ? ` Eingewandert aus ${von}.` : ''), mag: 10 }); wirkung++; }
      else if (pa && b < 0.5) events.push({ kind: 'loss', id: s.id, title: `${s.name}: verschwunden`, cause: s.loss, mag: 9 });
      else if (pa && pb && b > a * 1.5 && b - a > 1.5) { events.push({ kind: 'gain', id: s.id, title: `${s.name}: deutlich mehr`, cause: s.gain, mag: 4 + Math.log(b / a) }); wirkung++; }
      else if (pa && pb && b < a * 0.6 && a - b > 1.5 && !told[s.id]) events.push({ kind: 'loss', id: s.id, title: `${s.name}: deutlich weniger`, cause: s.loss, mag: 4 + Math.log(a / b) });
    }
    if (!silent && world.base) for (const s of SPECIES) { // langsame Veränderungen seit Beginn
      const b0 = world.base[s.id] || 0, b = world.pops[s.id];
      if (b0 >= 1 && b >= 2 * b0 && !world.marks[s.id + '+']) { world.marks[s.id + '+'] = 1; events.push({ kind: 'gain', id: s.id, title: `${s.name}: doppelt so viele wie zu Beginn`, cause: s.gain, mag: 6 }); wirkung++; }
      if (b0 >= 2 && b <= 0.5 * b0 && b >= 1 && !world.marks[s.id + '-']) { world.marks[s.id + '-'] = 1; events.push({ kind: 'loss', id: s.id, title: `${s.name}: nur noch halb so viele wie zu Beginn`, cause: s.loss, mag: 6 }); }
    }
    // Der Bach schwankt mit dem Wetter; Veränderungen werden am gleitenden Mittel gemessen
    world.downAvg = world.downAvg == null ? world.downN : world.downAvg * 0.6 + world.downN * 0.4;
    if (world.waterMark == null) world.waterMark = world.downAvg;
    const dN = world.downAvg - world.waterMark, Wx = wetter(world);
    if (!silent && Math.abs(dN) > 0.1 && (world.waterMark = world.downAvg, true)) events.push({
      kind: dN < 0 ? 'gain' : 'loss', title: dN < 0 ? 'Der Bach wird klarer' : 'Der Bach wird trüber',
      cause: dN < 0 ? (Wx.regen < 0.87 ? 'Wenig Regen, wenig Auswaschung. Was im Boden geblieben ist, kann ein nasses Jahr später mitnehmen.' : 'Weniger Dünger gelangt ins Wasser, Feuchtflächen und Säume halten Nitrat zurück. Flussabwärts kommt weniger an.')
        : (Wx.regen > 1.13 || Wx.art === 'starkregen' ? 'Viel Regen hat Nitrat und Erde aus den Böden gewaschen. Flussabwärts kommt mehr an.' : 'Mehr Dünger erreicht das Wasser. Flussabwärts kommt mehr an.'), mag: 7
    });
    events.sort((x, y) => y.mag - x.mag);

    for (let i = 0; i < world.tiles.length; i++) staemmeFuehren(world, i);   // liegende Stämme: Alter, Baumart, mehrjährige Konsolen
    { const da = (world.pops.bodenmoos || 0) >= 1, db = (world.pops.baummoos || 0) >= 1; if (da || db || world.tiles.some(t => t.moos)) for (let i = 0; i < world.tiles.length; i++) { const t = world.tiles[i], c = ctxOf(world, i), m = (da ? SP.bodenmoos.suit(t, c, world) : 0) + 0.4 * (db ? SP.baummoos.suit(t, c, world) : 0); if (m > 0.01) t.moos = +clamp(m).toFixed(3); else delete t.moos; } }   // wie dicht die Moospolster eine Fläche bedecken (für das Wasser)
    // Wachstum: Wirkung und Achievements
    const ach = [];
    let xp = 0;
    if (world.acted) xp += wirkung * 4;
    const award = (id, title, text) => { if (!world.ach[id]) { world.ach[id] = world.year; ach.push({ id, title, text }); xp += 10; } };
    const inseln = world.tiles.filter(t => t.insel).length; for (const t of world.tiles) if (t.insel) t.insel = false;
    if (silent) { world.year++; return { events: [], ach: [] }; }
    const W = wetter(world), WW = world.wetterWirkung || {};
    const wrec = { regen: W.regen, licht: W.licht, art: W.art, name: wetterName(W), wachs: WW.wachs, leach: WW.leach, ero: WW.ero };
    world.wetterHist = [{ year: world.year, ...wrec }].concat(world.wetterHist || []).slice(0, 30);
    if (world.acted && wirkung > 0) award('wirkung', 'Erste Wirkung', 'Etwas, das du getan hast, hat im Tal eine Antwort gefunden.');
    if (events.some(e => e.id === 'grasfrosch' && e.kind === 'gain')) award('frosch', 'Froschkonzert', 'Im Frühjahr murmelt es im Wasser.');
    if (world.acted && world.downAvg < 0.5) award('klar', 'Klarer Bach', 'Flussabwärts kommt weniger Dünger an.');
    const has = k => world.tiles.some(t => t.t === k);
    if (has('hecke') && has('brache') && has('feucht') && wirkung >= 3) award('verbund', 'Verbund', 'Hecke, Brache und Feuchtfläche wirken zusammen stärker als jede für sich.');
    if (events.some(e => e.id === 'neuntoeter' && e.kind === 'gain')) award('neuntoeter', 'Dornen und Käfer', 'Der Neuntöter hat Hecke und offenes Land zugleich gefunden.');
    // Weitere Wirkungen: was im Tal aus dem Zusammenspiel entstehen kann
    if (inseln && (world.pops.kiebitz || 0) >= 0.5) award('insel', 'Insel im Gras', 'Ein markiertes Kiebitzgelege hat das Mähen überstanden.');
    if (world.tiles.some(t => t.garten && ((t.pl || {}).kornrade || 0) > 0.02)) award('ackerblumen', 'Alte Ackerblumen', 'Zwischen den Halmen blüht wieder die Kornrade.');
    if (world.tiles.some(t => { const n = tileName(t); return n === 'Lichter Hain' || n === 'Hutewald'; })) award('hain', 'Lichter Hain', 'Tiere haben einen Wald so licht gefressen, dass Gras und Blumen unter den alten Bäumen wachsen.');
    if (world.tiles.some(t => t.pferch && fettOf(t) > 0.8 && ((t.pl || {}).brennnessel || 0) > 0.04)) award('laeger', 'Lägerflur', 'Wo die Herde die Nächte verbringt, sammeln sich Nährstoffe. Brennnesseln zeigen es an.');
    if (world.tiles.some(t => t.t === 'wiese' && !t.weide && t.extY != null && world.year - t.extY >= 3 && fettOf(t) < 0.15 && Object.keys(t.pl || {}).filter(k => k !== 'gras' && t.pl[k] > 0.02).length >= 8)) award('mager', 'Magere Wiese', 'Auf einer Wiese ohne Dünger blühen viele Arten nebeneinander, keine wächst den anderen davon.');
    if (events.some(e => e.title === 'Der Teich wird wieder klar')) award('teich', 'Klares Wasser', 'Ein trüber Teich ist wieder klar geworden. Beide Zustände halten sich selbst, der Wechsel braucht Zeit.');
    if (events.some(e => e.kind === 'gain' && (e.cause || '').includes('Eingewandert aus'))) award('grenze', 'Über die Grenze', 'Eine Art ist aus einem Nachbartal zu dir gekommen.');
    if ((world.pops.wisent || 0) >= 1) award('heimkehr', 'Heimkehr', 'Wisente ziehen durch dein Tal.');

    const lvlBefore = world.level;
    gainXP(world, xp);
    const newSh = world.tiles.filter(t => t.newShrub).map(t => { const k = t.newShrub; delete t.newShrub; return k; });
    if (inseln && (world.pops.kiebitz || 0) >= 0.5) events.unshift({ kind: 'gain', id: 'kiebitz', title: inseln > 1 ? `${inseln} Kiebitzgelege markiert` : 'Ein Kiebitzgelege markiert', cause: 'Um die Stäbe blieb beim Mähen und Pflügen eine Insel stehen. Dort hat die Brut die Maschinen überstanden. Ob die Küken groß werden, hängt danach an Insekten im feuchten Boden, an Deckung und daran, ob Fuchs und Krähe sie finden.' });
    if (newSh.length) events.unshift({ kind: 'gain', title: 'In der Benjeshecke keimt ein Strauch', cause: 'Vögel haben auf dem Totholzwall gerastet und Samen hinterlassen. Im Schutz der Äste wächst ' + PLANTS[newSh[0]].name + ' heran.', mag: 8 });
    const rec = { year: world.year, events: events.slice(0, 7), ach, xp, levelUp: world.level > lvlBefore ? world.level : 0, aussen: world.aussenYear || 0, nb: world.nBudget, wetter: wrec, tiere: world.tierFluss };
    world.aussenJ = world.aussenYear || 0; world.aussenYear = 0;
    rec.zus = unlockZus(world);
    world.zusEv = world.zusEv || {}; // was die Rückblicke über einzelne Arten erzählt haben
    for (const e of rec.events) if (e.id && SP[e.id] && (e.kind === 'gain' || e.kind === 'loss')) {
      const k = e.id + ':' + e.kind;
      if (!world.zusEv[k]) { const neu = !world.zusEv[e.id + ':gain'] && !world.zusEv[e.id + ':loss']; world.zusEv[k] = { t: SP[e.id].name + ' im Tal', x: e.cause, y: world.year }; if (neu) rec.zus.push(world.zusEv[k].t); }
    }
    world.chronicle.unshift(rec);
    world.chronicle = world.chronicle.slice(0, 30);
    world.year++;
    drawWetter(world);
    resetBudgets(world);
    return rec;
  }

  function tileName(t) {
    if (t.pferch) { const n = tileName(Object.assign({}, t, { pferch: false })); return n + (n.includes(',') ? ', mit Pferch' : ' mit Pferch'); }
    if (t.garten && t.t !== 'hof') return gartenName(t);
    if (t.t === 'brache' && t.lichtung && !(t.age > 15 && t.wood < 0.3)) return t.wood > 0.45 ? (t.forst && t.forst.ernte ? 'Junger Forst' : 'Junger Wald') : { sturm: 'Windwurf', kaefer: 'Käferloch', alter: 'Lichtung im alten Wald', ernte: 'Kahlschlag', verbiss: t.wood < 0.15 ? 'Hutweide' : 'Lichter Hain' }[t.lichtung.grund] || 'Lichtung';
    if (t.t === 'wald' && t.forst) { const fi = (t.sh && t.sh.fichte) || 0, tot = Object.entries(t.sh || {}).reduce((a, [k, v]) => a + (PLANTS[k] && PLANTS[k].form === 'baum' ? v : 0), 0) || 1;
      return fi / tot > 0.5 ? (t.forst.ernte ? 'Fichtenforst' : 'Fichtenforst, sich selbst überlassen') : t.forst.ernte ? 'Mischforst' : 'Werdender Wald im alten Forst'; }
    if (t.t === 'brache' && (t.biss || 0) > 0.25 && !t.garten && !t.lichtung) return t.wood < 0.3 ? 'Hutweide' : 'Weidegebüsch';
    if (t.t === 'wald' && (t.biss || 0) > 0.25) return 'Hutewald';
    if (t.t === 'feucht' && t.biberTeich) return 'Biberteich';
    if (t.t === 'feucht' && t.pond && t.teich && t.teich.tiefe < 0.3) return 'Verlandender Teich';
    if (t.t === 'feucht' && t.biberNass) return 'Biberwiese';
    if (t.t === 'bach' && t.damm) return 'Bach mit Biberdamm';
    return {
      acker: 'Acker', wiese: t.dung ? 'Wiese, gedüngt und gemäht' : 'Wiese, gemäht, ungedüngt', hecke: t.benjes ? `Benjeshecke, ${t.age + 1}. Jahr` : t.age < 1 ? 'Junge Hecke' : `Hecke, ${t.age}. Jahr`,
      brache: t.wood > 0.4 ? 'Gebüsch' : `Brache, ${t.age + 1}. Jahr`, wald: 'Wäldchen', bach: 'Bach', feucht: t.pond ? 'Teich' : 'Feuchtwiese', hof: 'Hof'
    }[t.t];
  }
  const sideOf = i => { const x = i % W, y = (i / W) | 0, b = bachX(y), g = geoOf(i); return x === b ? 'Talgrund' : g === 'aue' ? 'Talgrund mit Auelehm' : `${x < b ? 'Nordhang' : 'Südhang'} über ${g === 'kalk' ? 'Kalkstein' : 'Sandstein'}, ${x < b ? 'kühl' : 'warm'} und ${g === 'kalk' ? 'trocken' : 'sauer'}`; };

  const WIRKUNGEN = { wirkung: 'Erste Wirkung', frosch: 'Froschkonzert', klar: 'Klarer Bach', verbund: 'Verbund', neuntoeter: 'Dornen und Käfer', geflecht: 'Geflecht', insel: 'Insel im Gras', ackerblumen: 'Alte Ackerblumen', hain: 'Lichter Hain', laeger: 'Lägerflur', mager: 'Magere Wiese', teich: 'Klares Wasser', grenze: 'Über die Grenze', heimkehr: 'Heimkehr' };
  g.TalSim = { schritt, sporenStart,  keimbett,  moosFlechten,  stammInfo,  pfade: pfadListe, wegIntern: { wegKosten, wegSuchen, zelleVon, zellOrt, GX, GZ }, wasser: wasserBericht, wasserIntern: { bodenKap, lebWasser, wasserVorrat }, TIER, alter: alterZahl, maikaefer: w => w.mk ? { c: w.mk.c.slice(), flug: w.mk.flug, flugJahr: !!w.mk.fj } : null, setHeu, bewuchs, zellArten, erkannt, hofGebaeude, gartenLage, gartenAn, setAnordnung, WIRKUNGEN, rolleText, MONATE, MONATNAME, ERSTER, monateOf, wisentStatus, wisentHeim, wisentRaum, kostenOf, lassenFrei, zweitOf, ZWEIT, talVon, nbOrt, mitspielerGeben, mitspielerZurueck, briefSchreiben, antwortLesen, gastAusBrief, antwortSchreiben, WERTE, MUT, PRAXIS, hochrechnung, besuchen, zieheWerte, seeZustand, NACHBARN, gegendNeu, nachbarNeu, gegendJahr, nachbarJahr, gegendAbschluss, gegendText, seeText, umlandAlle, mitTal, hangOf, GARTEN, PFLEGE, setBeet, standort, kornReif, saatDa, setPflege, setEigenSaat, KOST, NAEHR, GEWOHNHEIT, KRANK, kobaltF, setMahd, cutsOf, zeitOf, MAHDZEIT, PILZE, ESSBAR, HERDE, woodFit, zOfW, VERSION: KERN, drawWetter, wetterName, wetterKurz, CN, ZUS, unlockZus, RATIO, BIO, ELEMENTS, stockOf, ledger, closeLedger, lager, deutung, GEO, geoOf, texName, pAvail, fungiTarget, ARMS, learn, canLearn, hintTiles, sk, PLANTS, HERBS, SHRUBS, hedgeInfo, zoomCells, zoomEncounters, startWork, cellOptions, cellAction, seeZoom, plantHedge, trustOf, W, H, SEASONS, SPECIES, SP, ACTIONS, LEVELS, kraftMax, createWorld, applyAction, actionState, listen, stepYear, stepSeason, tileName, sideOf, capacities, suitMap };
  // Wer von außen ruft, ruft für ein bestimmtes Tal: dessen Gestein gilt für den Aufruf
  for (const k in g.TalSim) { const f = g.TalSim[k]; if (typeof f === 'function' && !['mitTal', 'gegendJahr', 'nachbarNeu', 'gegendNeu', 'umlandAlle', 'nachbarJahr', 'gegendAbschluss', 'gegendText', 'seeText', 'hochrechnung', 'besuchen'].includes(k)) g.TalSim[k] = function (a) { if (a && a.tiles) mitTal(a); return f.apply(this, arguments); }; }
})(typeof window !== 'undefined' ? window : globalThis);
