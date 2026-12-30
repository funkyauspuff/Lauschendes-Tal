// Lauschendes Tal zu Fuß – Tiere zum Sehen (Stufe 3)
// Jedes Tier ist ein Einzelwesen aus dem Modell: Art und Zahl kommen aus dem Bestand, der Ort aus der Eignung je Feld.
// Dasselbe Tier, das man hört, sieht man auch. Jungtiere leitet diese Ebene aus der Jahreszeit ab;
// das Modell selbst kennt (außer bei den Herden) keine Altersklassen.
import * as THREE from 'three';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const winkel = a => Math.atan2(Math.sin(a), Math.cos(a));
function grauer(hex, f) { const c = parseInt(String(hex).slice(1), 16); if (isNaN(c)) return hex; const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255, m = (r + g + b) / 3 * 0.9 + 25; const q = v => Math.round(v + (m - v) * f).toString(16).padStart(2, '0'); return '#' + q(r) + q(g) + q(b); }
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = Math.random;

// ---------- Arten: Gestalt, Farben, Ort, Verhalten ----------
// f: [Rumpf, Brust, Kopf, Flügel, Schwanz, Schnabel]; gr: Körperlänge in m; flucht: Fluchtdistanz in m
const V = (gr, f, o = {}) => Object.assign({ form: 'vogel', gr, f, flucht: 8, wo: 'krone', sf: 1, bf: 1, spann: 1 }, o);
const ARTEN = {
  amsel: V(0.25, ['#1c1a19', '#1f1d1c', '#1c1a19', '#262322', '#1c1a19', '#e9a321'], { jungF: ['#5b4535', '#7a5d44', '#5b4535', '#4e3b2d', '#4e3b2d', '#6a5a3a'], alarm: 1, boden: 0.4, huepft: 1 }),
  singdrossel: V(0.22, ['#7a6248', '#efe3c8', '#7a6248', '#6e573f', '#7a6248', '#3a3028'], { punkte: '#4a3a2a', boden: 0.3, huepft: 1 }),
  buchfink: V(0.15, ['#8a7b6a', '#c98d7a', '#6f7f96', '#3b3a36', '#3a3a34', '#8d9aa8'], { boden: 0.25, huepft: 1 }),
  zaunkoenig: V(0.1, ['#7a5a3a', '#b0906a', '#7a5a3a', '#6a4c30', '#6a4c30', '#2a2018'], { wo: 'strauch', flucht: 3, neugier: 0.6, boden: 0.5, huepft: 1 }),
  rotkehlchen: V(0.14, ['#7d6b4f', '#e0743a', '#7d6b4f', '#6f5f45', '#7a6649', '#2a2522'], { wo: 'strauch', flucht: 4, neugier: 1, boden: 0.3, huepft: 1, jungF: ['#7a6448', '#a08a66', '#7a6448', '#6a5a40', '#6a5a40', '#2a2522'], gesicht: '#e0743a' }),
  moenchsgrasmuecke: V(0.14, ['#8f8c80', '#c9c6bc', '#8f8c80', '#77746a', '#77746a', '#2a2a2a'], { wo: 'strauch', kappe: '#1a1a1a' }),
  feldlerche: V(0.18, ['#8c7453', '#d9cbb0', '#8c7453', '#7a6447', '#7a6447', '#6a5a4a'], { wo: 'lerche', haube: 1, flucht: 12 }),
  kuckuck: V(0.33, ['#6d7378', '#d8d6cf', '#6d7378', '#5e6468', '#4d5357', '#3a3a30'], { sf: 1.5, flucht: 25 }),
  kiebitz: V(0.3, ['#2f4a3a', '#f4f2ec', '#1b1d1c', '#2b3b33', '#f4f2ec', '#1a1a1a'], { wo: 'boden', haube: 2, flucht: 30, alarm: 1, beine: 0.3 }),
  braunkehlchen: V(0.13, ['#7a5a3a', '#e8a060', '#5a4028', '#5e4630', '#4e3c2a', '#1a1a1a'], { wo: 'strauch', flucht: 12 }),   // v0.85: sitzt oben auf Stauden und Büschen
  rebhuhn: V(0.3, ['#8a8478', '#9a948a', '#c87a4a', '#7a6450', '#a05a3a', '#6a6a60'], { wo: 'boden', flucht: 18, beine: 0.25, alarm: 1 }),
  wendehals: V(0.17, ['#8a7a68', '#d8c8a0', '#8a7a68', '#7a6a58', '#8a7a68', '#5a5048'], { boden: 0.5, flucht: 8 }),
  star: V(0.21, ['#22262b', '#2a2e33', '#1e2226', '#2a2e33', '#22262b', '#e2c33c'], { sf: 0.7, punkte: '#d8d0b0', boden: 0.5, beine: 0.22, beinF: '#c8806a', jungF: ['#7c7569', '#8a8377', '#7c7569', '#6c665c', '#6c665c', '#3a3a3a'] }),
  haussperling: V(0.15, ['#7d5f43', '#b9b0a2', '#7a7f84', '#6c4e34', '#5e4a36', '#2a2622'], { wo: 'dach', flucht: 6, boden: 0.6, huepft: 1 }),
  hausrotschwanz: V(0.14, ['#3a3b3e', '#2a2a2c', '#3a3b3e', '#343538', '#c4562c', '#1a1a1a'], { wo: 'dach', flucht: 8 }),
  ringeltaube: V(0.4, ['#8f97a3', '#b99aa2', '#7e8794', '#7a828e', '#6c737d', '#e7d9c0'], { flucht: 20, alarm: 0, boden: 0.35, beine: 0.2, beinF: '#c86a6a' }),
  rabenkraehe: V(0.46, ['#111214', '#141517', '#111214', '#141517', '#111214', '#151515'], { flucht: 30, boden: 0.4, alarm: 1, bf: 1.3, beine: 0.25 }),
  dohle: V(0.33, ['#1d1e22', '#24252a', '#6e7277', '#1d1e22', '#1d1e22', '#151515'], { flucht: 20, boden: 0.3 }),
  elster: V(0.45, ['#101214', '#f3f3f0', '#101214', '#1b2230', '#13212e', '#111'], { sf: 2, flucht: 20, boden: 0.3, alarm: 1 }),
  eichelhaeher: V(0.34, ['#b49a88', '#c8ab97', '#b49a88', '#2c3240', '#1c1d22', '#222'], { flucht: 25, alarm: 1 }),
  stieglitz: V(0.13, ['#a88b6b', '#e8dfd2', '#c8302a', '#20201f', '#1e1e1e', '#e8dccb'], { flucht: 7 }),
  neuntoeter: V(0.17, ['#9c5c3c', '#ecd8d0', '#8d98a3', '#7a4a32', '#222222', '#1a1a1a'], { wo: 'strauch', flucht: 12 }),
  mauersegler: V(0.17, ['#2a2622', '#2e2a26', '#2a2622', '#2a2622', '#2a2622', '#111'], { form: 'segler', wo: 'segler', spann: 1.6 }),
  stockente: V(0.55, ['#9a8f82', '#6a3e2e', '#1f5a3a', '#6a6258', '#2a2a2a', '#e3c947'], { form: 'wasser', wo: 'wasser', flucht: 18, weibF: ['#8a6a48', '#8a6a48', '#7a5c3e', '#6e5640', '#6e5640', '#c8902a'], alarm: 1, hals: 0.25 }),
  graugans: V(0.8, ['#8a857c', '#a8a39a', '#7f7a72', '#7a756c', '#e8e6e0', '#e8823a'], { form: 'wasser', wo: 'wasser', flucht: 35, alarm: 1, hals: 0.5 }),
  graureiher: V(0.9, ['#9aa1a6', '#e8eaea', '#f0f0f0', '#808a90', '#9aa1a6', '#e0b23a'], { form: 'stelz', wo: 'ufer', flucht: 40, hals: 0.6, beine: 0.75, beinF: '#b09a60', bf: 2.4 }),
  storch: V(1.0, ['#f4f4f2', '#f4f4f2', '#f4f4f2', '#121212', '#f4f4f2', '#d4321e'], { form: 'stelz', wo: 'storch', flucht: 30, hals: 0.45, beine: 0.8, beinF: '#d4321e', bf: 2.4 }),
  maeusebussard: V(0.52, ['#6b4e36', '#d8c8b0', '#6b4e36', '#5a412e', '#7a5c40', '#e8c040'], { form: 'greif', wo: 'kreisen', spann: 2.1, flucht: 50 }),
  turmfalke: V(0.34, ['#a85c32', '#e2c8a4', '#8d96a0', '#a05a34', '#8d96a0', '#e8c040'], { form: 'greif', wo: 'ruetteln', spann: 2, flucht: 40 }),
  baumfalke: V(0.32, ['#3e4048', '#e8e0d8', '#2c2e34', '#3a3c44', '#3e4048', '#e8c040'], { form: 'greif', wo: 'kreisen', spann: 2.2 }),
  buntspecht: V(0.23, ['#141414', '#efe9e0', '#141414', '#1a1a1a', '#141414', '#2a2a2a'], { kappe: '#c8202a', flucht: 15 }),
  kleiber: V(0.14, ['#6f8399', '#d7a676', '#6f8399', '#5e7187', '#5e7187', '#3a3a3a'], { flucht: 8 }),
  lachmoewe: V(0.38, ['#f2f2f2', '#f8f8f8', '#3a2c2a', '#c9cfd4', '#f2f2f2', '#a8302a'], { form: 'greif', wo: 'kreisen', spann: 2.4, winterKopf: '#f2f2f2' }),
  bekassine: V(0.26, ['#6a5038', '#e4dccb', '#5a4430', '#614a34', '#8a5a30', '#5a4a3a'], { wo: 'boden', bf: 2.6, flucht: 15 }),
  habicht: V(0.5, ['#5a5c60', '#e8e4dc', '#4a4c50', '#4a4c50', '#5a5c60', '#e8a020'], { form: 'greif', wo: 'kreisen', spann: 1.9, flucht: 50 }),
  sperber: V(0.32, ['#5e6670', '#e8c8a8', '#4e5660', '#4e5660', '#5e6670', '#e8c040'], { form: 'greif', wo: 'kreisen', spann: 1.8, flucht: 35 }),
  rotmilan: V(0.6, ['#a0522d', '#c8a080', '#d8d0c8', '#8a4628', '#b0582c', '#e8c040'], { form: 'greif', wo: 'kreisen', spann: 2.5, flucht: 60 }),
  waldkauz: V(0.45, ['#7a5a3c', '#a88a64', '#6e5234', '#5e4630', '#6e5234', '#1a1a1a'], { form: 'eule', flucht: 20, ohneOhren: 1, augen: '#1a1410' }),
  uhu: V(0.65, ['#8a6a44', '#b8925e', '#7a5c3a', '#6e5232', '#6e5232', '#2a2a2a'], { form: 'eule', flucht: 30 }),
  huhn: V(0.4, ['#9a5a2e', '#a8683a', '#9a5a2e', '#8a5028', '#6a3a20', '#e8c060'], { form: 'huhn', wo: 'hof', flucht: 3, beine: 0.32, beinF: '#e8c060', weibF: ['#efe9e0', '#f2eee6', '#efe9e0', '#e8e2d8', '#e8e2d8', '#e8c060'] }),
  gans: V(0.85, ['#f4f2ee', '#f6f4f0', '#f4f2ee', '#ece9e2', '#ece9e2', '#e8862a'], { form: 'wasser', wo: 'hof', flucht: 4, hals: 0.55, beine: 0.25, beinF: '#e8862a' }),
  // Säugetiere
  reh: { form: 'reh', gr: 1, f: ['#8c5a34', '#a8784e', '#8c5a34', '#6a4a30', '#f2eee6', '#1a1a1a'], winterF: ['#6e6458', '#7e7466', '#6e6458', '#5a5248', '#f2eee6', '#1a1a1a'], wo: 'waldrand', flucht: 45, alarm: 1, sicht: 'daemmerung' },
  feldhase: { form: 'hase', gr: 1, f: ['#8a7052', '#b09878', '#8a7052', '#7a6046', '#f2f0ea', '#1a1a1a'], wo: 'feld', flucht: 14, sicht: 'immer' },
  igel: { form: 'igel', gr: 1, f: ['#5a4a3a', '#8a7a6a', '#8a7a6a', '#3a2e24', '#5a4a3a', '#111111'], wo: 'hecke', flucht: 2, sicht: 'nacht' },
  fuchs: { form: 'fuchs', gr: 1, f: ['#c8662a', '#f2ece0', '#c8662a', '#2a2220', '#f4f0ea', '#1a1a1a'], jungF: ['#6e5a48', '#8a7a6a', '#6e5a48', '#3a3028', '#8a7a6a', '#1a1a1a'], wo: 'waldrand', flucht: 35, sicht: 'daemmerung' },   // Füchse sieht man oft in der Dämmerung, manchmal am Tag
  wildschwein: { form: 'schwein', gr: 1, f: ['#3a332c', '#4a4238', '#3a332c', '#2a2520', '#3a332c', '#5a4a40'], jungF: ['#8a6a48', '#d8c49a', '#8a6a48', '#6a5038', '#8a6a48', '#5a4a40'], wo: 'wald', flucht: 40, sicht: 'nacht' },
  eichhoernchen: { form: 'hoernchen', gr: 1, f: ['#a0431e', '#f0e6d8', '#a0431e', '#8a3a1a', '#a0431e', '#1a1a1a'], wo: 'krone', flucht: 10, sicht: 'tag' },
  kuh: { form: 'kuh', gr: 1, f: ['#f2efe8', '#1c1c1c', '#f2efe8', '#e6e2da', '#e8a8a0', '#e8e0cc'], braunF: ['#8a5a3a', '#f2efe8', '#8a5a3a', '#7a4e32', '#e8a8a0', '#e8e0cc'], wo: 'weide', flucht: 0, sicht: 'immer' },
  hausschwein: { form: 'schwein', gr: 1, f: ['#eab4a2', '#f0c2b2', '#eab4a2', '#dca090', '#eab4a2', '#c88878'], weibF: ['#e2a896', '#e8b8a6', '#dea492', '#d49a88', '#e2a896', '#c88878'], wo: 'herde', flucht: 0, sicht: 'immer' },
  schaf: { form: 'schaf', gr: 1, f: ['#ece6d6', '#e4dccb', '#3a3230', '#3a3230', '#ece6d6', '#2a2422'], wo: 'herde', flucht: 0, sicht: 'immer' },
  ziege: { form: 'ziege', gr: 1, f: ['#8a6a4a', '#efe6d8', '#8a6a4a', '#5a4a3a', '#8a6a4a', '#2a2422'], weibF: ['#efe9df', '#f4efe6', '#efe9df', '#d8d0c4', '#efe9df', '#2a2422'], wo: 'herde', flucht: 0, sicht: 'immer' },
  pferd: { form: 'pferd', gr: 1, f: ['#6a4228', '#2a1e18', '#6a4228', '#4a2e1c', '#6a4228', '#1a1a1a'], weibF: ['#b8b2a8', '#e8e4dc', '#b8b2a8', '#8a847a', '#b8b2a8', '#1a1a1a'], wo: 'herde', flucht: 0, sicht: 'immer' },
  abendsegler: { form: 'fledermaus', gr: 1, f: ['#6a4a32', '#6a4a32', '#5a3e2a', '#3a2a22', '#3a2a22', '#111'], wo: 'jagd', sicht: 'nacht' },
  grasfrosch: { form: 'frosch', gr: 1, f: ['#7a6040', '#c8b088', '#7a6040', '#6a5236', '#6a5236', '#111'], wo: 'teichrand', flucht: 4, sicht: 'immer' },
  laubfrosch: { form: 'frosch', gr: 1, f: ['#4a9a3a', '#e8e4c8', '#4a9a3a', '#3e8a32', '#3e8a32', '#111'], wo: 'teichrand', flucht: 3, sicht: 'immer' },   // v0.86
  mopsfledermaus: { form: 'fledermaus', gr: 1, f: ['#2a2420', '#2a2420', '#1e1a18', '#181412', '#181412', '#111'], wo: 'jagd', sicht: 'nacht' },
  ringelnatter: { form: 'natter', gr: 1, f: ['#4a5040', '#e8e0c8', '#3a4034', '#4a5040', '#e8d040', '#111'], wo: 'teich', flucht: 5, sicht: 'tag' },
  // nur zu hören: Fische, Mäuse, Marder, Wolf, Sumpfschrecke
  bachforelle: { form: 'unsichtbar', wo: 'bach' }, rotfeder: { form: 'unsichtbar', wo: 'teich' }, schleie: { form: 'unsichtbar', wo: 'teich' }, barsch: { form: 'unsichtbar', wo: 'teich' }, hecht: { form: 'unsichtbar', wo: 'teich' },
  feldmaus: { form: 'unsichtbar', wo: 'feld', geht: 0.5 }, feldhamster: { form: 'unsichtbar', wo: 'feld', geht: 0.3 }, sumpfschrecke: { form: 'unsichtbar', wo: 'boden' },
  // seltene und große Tiere
  steinmarder: { form: 'fuchs', gr: 1, skal: 0.55, f: ['#4a3a2e', '#e8e0c8', '#4a3a2e', '#2a221c', '#3a2e24', '#1a1a1a'], wo: 'hof', flucht: 10, sicht: 'nacht' },
  luchs: { form: 'fuchs', gr: 1, P: [0.95, 0.62, 0.27, 0.2, 0.16, 0.52, 0.18], f: ['#b08a5a', '#e8dcc4', '#a8824e', '#5a4a38', '#1a1816', '#1a1a1a'], tupfen: '#5a4030', pinsel: 1, schwanz: 'kurz', wo: 'wald', flucht: 60, sicht: 'nacht' },
  wildkatze: { form: 'fuchs', gr: 1, P: [0.55, 0.36, 0.2, 0.16, 0.12, 0.28, 0.14], f: ['#8a8070', '#c8bca8', '#8a8070', '#5a5248', '#1a1816', '#1a1a1a'], schwanz: 'ringe', wo: 'waldrand', flucht: 30, sicht: 'nacht' },
  baummarder: { form: 'fuchs', gr: 1, skal: 0.55, f: ['#3a2616', '#e8c060', '#3a2616', '#1e140c', '#2a1c10', '#1a1a1a'], latz: '#e8c060', wo: 'wald', flucht: 15, sicht: 'nacht' },
  dachs: { form: 'fuchs', gr: 1, P: [0.75, 0.34, 0.32, 0.1, 0.17, 0.17, 0.14], f: ['#8a8a84', '#2a2826', '#f0eee8', '#1e1c1a', '#8a8a84', '#111111'], kopfStreifen: 1, schwanz: 'stummel', wo: 'waldrand', flucht: 15, sicht: 'nacht' },
  wolf: { form: 'fuchs', gr: 1, skal: 1.55, f: ['#7a746a', '#d8d2c6', '#7a746a', '#5a544c', '#4a443c', '#1a1a1a'], wo: 'waldrand', flucht: 80, sicht: 'nacht' },
  rothirsch: { form: 'reh', gr: 1, skal: 1.5, geweih: 1, f: ['#8a4a2a', '#a8683a', '#8a4a2a', '#5a3a24', '#e8d8b8', '#1a1a1a'], winterF: ['#6a5848', '#7a6656', '#6a5848', '#4a3e34', '#e8d8b8', '#1a1a1a'], wo: 'waldrand', flucht: 70, alarm: 1, sicht: 'daemmerung' },
  wisent: { form: 'wisent', gr: 1, f: ['#4a3422', '#3a2818', '#3a2818', '#2a1e14', '#4a3422', '#d8ccb0'], wo: 'feld', flucht: 30, sicht: 'immer' },
  biber: { form: 'biber', gr: 1, f: ['#5a3a22', '#6a4a30', '#5a3a22', '#2a2420', '#5a3a22', '#e86a1a'], wo: 'biber', flucht: 18, alarm: 1, sicht: 'daemmerung' }
};
// Wie ein Tier aussieht, solange man es noch nicht kennt
const AUSSEHEN = {
  amsel: 'ein schwarzer Vogel mit gelbem Schnabel', singdrossel: 'ein brauner Vogel mit gefleckter Brust', buchfink: 'ein kleiner Vogel mit rosa Brust und blaugrauem Kopf', rotkehlchen: 'ein kleiner, runder Vogel mit orangeroter Brust',
  moenchsgrasmuecke: 'ein grauer Vogel mit schwarzer Kappe', feldlerche: 'ein brauner Vogel mit kleiner Haube', kuckuck: 'ein grauer Vogel mit langem Schwanz', kiebitz: 'ein schwarzweißer Vogel mit langer Haube',
  star: 'ein dunkler, schillernder Vogel mit hellen Tupfen', haussperling: 'ein kleiner brauner Vogel mit grauem Scheitel', hausrotschwanz: 'ein dunkler Vogel mit rostrotem Schwanz', ringeltaube: 'eine große graue Taube',
  rabenkraehe: 'ein großer, ganz schwarzer Vogel', dohle: 'ein schwarzer Vogel mit grauem Nacken', elster: 'ein schwarzweißer Vogel mit langem Schwanz', eichelhaeher: 'ein rosabrauner Vogel mit blauem Flügelfleck',
  stieglitz: 'ein kleiner Vogel mit rotem Gesicht', neuntoeter: 'ein Vogel mit rotbraunem Rücken und grauem Kopf', mauersegler: 'ein dunkler Vogel mit sichelförmigen Flügeln', stockente: 'eine Ente', graugans: 'eine graue Gans',
  graureiher: 'ein großer grauer Vogel mit langem Hals', storch: 'ein großer weißer Vogel mit rotem Schnabel', maeusebussard: 'ein großer brauner Greifvogel', turmfalke: 'ein rotbrauner Greifvogel, der in der Luft steht',
  baumfalke: 'ein dunkler, schneller Falke', buntspecht: 'ein schwarzweißer Vogel mit rotem Fleck', kleiber: 'ein blaugrauer Vogel mit orangem Bauch', lachmoewe: 'eine Möwe', bekassine: 'ein brauner Vogel mit sehr langem Schnabel',
  uhu: 'eine große Eule mit Federohren', waldkauz: 'eine runde braune Eule ohne Federohren, mit dunklen Augen', luchs: 'eine große gefleckte Katze mit Pinselohren und kurzem Schwanz', wildkatze: 'eine grau getigerte Katze mit buschigem, geringeltem Schwanz', baummarder: 'ein schlankes braunes Tier mit gelbem Latz', dachs: 'ein graues, breites Tier mit schwarz-weiß gestreiftem Kopf', habicht: 'ein großer grauer Greifvogel mit gebänderter Brust', sperber: 'ein kleiner Greifvogel mit langem Schwanz', rotmilan: 'ein rostroter Greifvogel mit gegabeltem Schwanz', reh: 'ein schlankes braunes Tier mit hellem Spiegel', feldhase: 'ein Tier mit langen Ohren', igel: 'ein kleines stacheliges Tier', fuchs: 'ein rotes Tier mit buschigem Schwanz',
  wildschwein: 'ein dunkles, borstiges Tier', eichhoernchen: 'ein kleines rotes Tier mit buschigem Schwanz', abendsegler: 'ein flatterndes Tier in der Dämmerung', grasfrosch: 'ein brauner Frosch', laubfrosch: 'ein kleiner, blattgrüner Frosch', mopsfledermaus: 'ein fast schwarzes, flatterndes Tier dicht über den Kronen', lungenflechte: 'große, lappige grüne Blätter am Stamm, netzartig gerippt', ringelnatter: 'eine Schlange mit gelbem Halsfleck',
  steinmarder: 'ein schlankes dunkles Tier mit hellem Latz', wolf: 'ein großes graues Tier, wie ein Hund', rothirsch: 'ein großes rotbraunes Tier', wisent: 'ein mächtiges dunkles Rind mit Buckel', biber: 'ein Tier mit flachem Schwanz im Wasser',
  aurorafalter: 'ein weißer Falter mit orangen Spitzen', braunkehlchen: 'ein kleiner brauner Vogel mit hellem Augenstreif und orange Kehle, oben auf einer Staude', rebhuhn: 'ein rundlicher grauer Vogel mit orange Gesicht, der am Boden läuft', wendehals: 'ein rindenfarbener Vogel, der den Kopf hin und her dreht', feldhamster: 'ein senkrechtes Erdloch mit heller, ausgeworfener Erde', schwalbenschwanz: 'ein großer gelber Falter mit schwarzen Adern und zwei Schwänzchen', blutbaer: 'ein schwarzer Falter mit roten Flecken', ameisenblaeuling: 'ein kleiner blauer Falter', scheckenfalter: 'ein orange gescheckter Falter',
  hummel: 'eine pelzige, brummende Biene', wildbiene: 'eine kleine Biene', schwebfliege: 'eine gestreifte Fliege, die in der Luft steht', libelle: 'eine Libelle', hirschkaefer: 'ein großer Käfer mit geweihartigen Zangen', maikaefer: 'ein brauner Käfer mit gefächerten Fühlern', feldgrille: 'eine schwarze Grille mit dickem Kopf', heupferd: 'eine große grüne Heuschrecke mit langen Fühlern',
  laufkaefer: 'ein schwarz glänzender Käfer, der schnell läuft', marienkaefer: 'ein roter Käfer mit schwarzen Punkten', ameise: 'Ameisen', blattlaus: 'winzige grüne Tiere an einem Stängel', regenwurm: 'ein Wurm',
  zecke: 'ein winziges dunkles Tier an einer Grasspitze', schnecke: 'eine Schnecke mit Gehäuse', feldmaus: 'eine kleine Maus', kreuzspinne: 'eine Spinne in ihrem Netz', maulwurf: 'frisch aufgeworfene Erde',
  bachforelle: 'ein Fisch, der aus dem Wasser springt', rotfeder: 'ein Fisch, der aus dem Wasser springt', schleie: 'ein Fisch, der aus dem Wasser springt', barsch: 'ein Fisch, der aus dem Wasser springt', hecht: 'ein großer Fisch, der aus dem Wasser springt',
  zaunkoenig: 'ein winziger brauner Vogel mit steil aufgestelltem Schwanz', springschwanz: 'etwas Winziges, das im Moos davonspringt',
  bodenmoos: 'ein weiches grünes Polster am Boden', baummoos: 'grüner Pelz aus Moos auf Holz und Stein', bartflechte: 'ein graugrüner Bart an einem Ast', gelbflechte: 'leuchtend gelbe Flecken auf der Rinde',
  pilze: 'Pilze, die aus totem Holz wachsen', mykorrhiza: 'Pilze am Fuß der Bäume', saftlinge: 'kleine bunte Pilze im Gras', heuschrecke: 'eine Heuschrecke', sumpfschrecke: 'eine Heuschrecke im nassen Gras'
};
const SPURNAME = { feldhamster: 'Feldhamsterbau', maulwurf: 'Maulwurfshügel', ameise: 'Ameisenhaufen', wildschwein: 'Wühlstelle der Wildschweine' };
// Wo Herden fressen und ruhen. Gespiegelt aus dem Kern (herdTiles, depositWeights), weil er diese Gewichte nicht nach außen gibt.
const FREIW = { pferd: { wiese: 1, brache: 0.9, feucht: 0.7, wald: 0.2, hecke: 0.2, acker: 0.15 }, kuh: { wiese: 1, brache: 0.9, feucht: 0.8, wald: 0.3, hecke: 0.2, acker: 0.15 }, schaf: { wiese: 1, brache: 0.8, feucht: 0.3, hecke: 0.2, wald: 0.1, acker: 0.1 },
  ziege: { hecke: 1, brache: 0.9, wald: 0.5, wiese: 0.4, feucht: 0.2, acker: 0.05 }, schwein: { wald: 1, feucht: 0.8, brache: 0.5, wiese: 0.4, acker: 0.3, hecke: 0.3 }, gans: { wiese: 1, feucht: 1, brache: 0.3, acker: 0.2 } };
const HERDE = { kuh: 'kuh', schwein: 'hausschwein', schaf: 'schaf', ziege: 'ziege', pferd: 'pferd', gans: 'gans' };
const HERDENTIERE = new Set(Object.values(HERDE));
const SZ = { steinmarder: 0.5, wolf: 1, rothirsch: 1.5, wisent: 2.5, biber: 0.6, hausschwein: 1, schaf: 1, ziege: 0.9, pferd: 2, reh: 1, feldhase: 0.5, igel: 0.25, fuchs: 0.7, wildschwein: 1, eichhoernchen: 0.2, kuh: 2, abendsegler: 0.3, mopsfledermaus: 0.22, grasfrosch: 0.07, laubfrosch: 0.045, ringelnatter: 0.4 };
const FALTER = {
  aurorafalter: { v: '#f4f2ea', h: '#d8e0c8', spitze: '#e86a1a', gr: 0.045 },
  schwalbenschwanz: { v: '#f0d860', h: '#d8c050', spitze: '#2a2622', gr: 0.06 },
  blutbaer: { v: '#2a2a2e', h: '#c8202a', gr: 0.04 },
  ameisenblaeuling: { v: '#6a8ad0', h: '#7a96d4', gr: 0.038 },
  scheckenfalter: { v: '#d8752a', h: '#c86a24', gr: 0.042 }
};

// ---------- Grundformen ----------
const PRIM = {
  kugel: new THREE.IcosahedronGeometry(1, 1),
  kegel: (() => { const g = new THREE.ConeGeometry(1, 1, 6); g.translate(0, 0.5, 0); return g; })(),
  stab: (() => { const g = new THREE.CylinderGeometry(1, 1, 1, 5); g.translate(0, 0.5, 0); return g; })(),
  blatt: (() => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.translate(0.5, 0, 0); return g; })(),
  kiste: new THREE.BoxGeometry(1, 1, 1),
  ring: (() => { const g = new THREE.RingGeometry(0.85, 1, 24); g.rotateX(-Math.PI / 2); return g; })()
};
const KAP = { kugel: 5000, kegel: 1500, stab: 3000, blatt: 3000, kiste: 600, ring: 200 };

export function machTierwelt(env) {
  const gruppe = new THREE.Group();
  const mats = {
    kugel: new THREE.MeshLambertMaterial({ flatShading: false }), kegel: new THREE.MeshLambertMaterial({ flatShading: true }),
    stab: new THREE.MeshLambertMaterial({}), blatt: new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }),
    kiste: new THREE.MeshLambertMaterial({}), ring: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false })
  };
  const IM = {}, n = {};
  for (const k of Object.keys(PRIM)) {
    const m = new THREE.InstancedMesh(PRIM[k], mats[k], KAP[k]); m.count = 0; m.frustumCulled = false;
    m.castShadow = k === 'kugel' || k === 'kiste'; m.receiveShadow = k !== 'ring';
    m.setColorAt(0, new THREE.Color(1, 1, 1)); IM[k] = m; gruppe.add(m);
  }
  // Mückenschwärme als Punkte
  const SCHWARM = 90, schwarmPos = new Float32Array(SCHWARM * 3), schwarmGeo = new THREE.BufferGeometry();
  schwarmGeo.setAttribute('position', new THREE.BufferAttribute(schwarmPos, 3));
  const schwarm = new THREE.Points(schwarmGeo, new THREE.PointsMaterial({ color: 0x2a2620, size: 0.035, transparent: true, opacity: 0.85 }));
  schwarm.frustumCulled = false; schwarm.visible = false; gruppe.add(schwarm);

  const W = { liste: [], falter: [], flieger: [], ringe: [], version: 0 };
  let schluessel = '', jetzt = 0, z0 = null;
  const farbCache = new Map();
  const C = h => { let c = farbCache.get(h); if (!c) { c = new THREE.Color(h); farbCache.set(h, c); } return c; };

  // ---------- Zeichnen in Teilen ----------
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _m = new THREE.Matrix4();
  const rahmenPool = []; let rp = 0;
  function rahmen(eltern, x, y, z, rx = 0, ry = 0, rz = 0) {
    const r = rahmenPool[rp] || (rahmenPool[rp] = new THREE.Matrix4()); rp++;
    _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); _v.set(x, y, z); _s.set(1, 1, 1); r.compose(_v, _q, _s);
    return eltern ? r.premultiply(eltern) : r;
  }
  function teil(prim, farbe, eltern, x, y, z, rx, ry, rz, sx, sy, sz) {
    const im = IM[prim], i = n[prim]; if (i >= KAP[prim]) return;
    _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); _v.set(x, y, z); _s.set(sx, sy, sz); _m.compose(_v, _q, _s);
    if (eltern) _m.premultiply(eltern);
    im.setMatrixAt(i, _m); im.setColorAt(i, typeof farbe === 'string' ? C(farbe) : farbe); n[prim] = i + 1;
  }

  // Vogel: Ursprung an den Füßen, vorn ist +z
  function zeichneVogel(e) {
    const a = e.a, f = e.farben, L = a.gr * e.gr * (a.gr < 0.3 ? 1.25 : 1), beinL = (a.beine || 0) * (a.form === 'stelz' ? 1 : 0.6);
    const lauf = e.lauf || 0, ph = e.schritt || 0, wipp = lauf * Math.abs(Math.sin(ph)) * 0.025 * (a.form === 'stelz' ? 0.5 : 1);
    const wurzel = rahmen(null, e.x, e.y + wipp * L, e.z, e.pitch || 0, e.yaw, e.roll || 0); _skal(wurzel, L);
    const nick = (a.form === 'huhn' || e.id === 'ringeltaube' || e.id === 'dohle' || e.id === 'gans' || e.id === 'graugans' || a.form === 'stelz') ? lauf * Math.sin(ph) * 0.06 : 0; // Kopfnicken beim Gehen
    const hoch = 0.26 + beinL, sing = e.singtBis > jetzt ? 1 : 0, puls = sing ? Math.sin(jetzt * 26) * 0.5 + 0.5 : 0;
    const schwimmt = e.zustand === 'schwimmt';
    teil('kugel', f[0], wurzel, 0, hoch, 0, 0, 0, 0, 0.26, 0.24, 0.5);
    teil('kugel', f[1], wurzel, 0, hoch - 0.04, 0.13, 0, 0, 0, 0.23 * (1 + puls * 0.08), 0.21 * (1 + puls * 0.1), 0.27);
    if (a.punkte && !e.jung) for (let i = 0; i < 4; i++) teil('kugel', a.punkte, wurzel, (i % 2 ? 0.08 : -0.08), hoch - 0.06 - (i >> 1) * 0.06, 0.3, 0, 0, 0, 0.03, 0.03, 0.02);
    // Hals und Kopf
    let kopf;
    if (a.hals) {
      const hl = a.hals * (a.form === 'stelz' ? 1 : 0.9), neig = e.zustand === 'fliegt' ? 1.1 : (e.pickt > 0 ? 1.3 : 0.2);
      const halsR = rahmen(wurzel, 0, hoch + 0.05, 0.22, neig, 0, 0);
      teil('stab', a.form === 'wasser' && e.id !== 'graugans' && e.id !== 'gans' ? f[2] : f[1], halsR, 0, 0, 0, 0, 0, 0, 0.06, hl, 0.06);
      kopf = rahmen(halsR, 0, hl, 0, -neig + (e.pickt > 0 ? 0.8 : 0) + (e.kopfP || 0) * 0.3, e.kopfY || 0, 0);
    } else kopf = rahmen(wurzel, 0, hoch + 0.2, 0.28 + nick, (e.kopfP || 0) - sing * 0.35, e.kopfY || 0, 0);
    const kg = a.form === 'eule' ? 0.24 : 0.16;
    teil('kugel', f[2], kopf, 0, 0, 0, 0, 0, 0, kg, kg * 0.95, kg * 1.05);
    if (a.gesicht && !e.jung) teil('kugel', a.gesicht, kopf, 0, -0.02, 0.06, 0, 0, 0, kg * 0.85, kg * 0.75, kg * 0.8);
    if (a.kappe && !e.jung) teil('kugel', a.kappe, kopf, 0, kg * 0.55, -0.02, 0, 0, 0, kg * 0.85, kg * 0.45, kg * 0.85);
    if (a.haube) teil('blatt', f[2], kopf, 0, kg * 0.7, -0.04, 0, Math.PI / 2, a.haube === 2 ? 0.5 : 0.8, 0.12 * a.haube, 1, 0.04);
    if (a.form === 'eule') { for (const s of [-1, 1]) { teil('kugel', a.augen || '#e88a1a', kopf, s * 0.09, 0.03, kg * 0.85, 0, 0, 0, 0.045, 0.045, 0.02); if (!a.ohneOhren) teil('kegel', f[2], kopf, s * 0.12, kg * 0.75, 0, 0, 0, s * -0.3, 0.04, 0.14, 0.03); } }
    const sch = rahmen(kopf, 0, -0.01, kg * 0.85, Math.PI / 2 + (sing ? Math.sin(jetzt * 40) * 0.08 : 0), 0, 0);
    teil('kegel', f[5], sch, 0, 0, 0, 0, 0, 0, 0.04, 0.13 * a.bf, 0.035);
    // Schwanz
    if (!schwimmt || a.form !== 'wasser') teil('blatt', f[4], wurzel, 0, hoch + 0.02, -0.2, 0, Math.PI / 2, (e.schwanz || 0) + (a.form === 'huhn' ? 0.9 : 0.15), 0.42 * a.sf * (e.jung ? 0.5 : 1), 1, 0.17);
    else teil('blatt', f[4], wurzel, 0, hoch + 0.03, -0.22, 0, Math.PI / 2, 0.3, 0.2, 1, 0.16);
    if (a.form === 'huhn' && e.kamm) teil('blatt', '#c8201e', kopf, 0, kg * 0.6, 0.02, 0, -Math.PI / 2, Math.PI / 2, 0.1, 1, 0.12);
    // Flügel
    const fo = e.fluegel || 0, sp = (a.spann || 1) * (e.jung ? 0.8 : 1), fph = e.schlag || 0;
    for (const s of [1, -1]) {
      const ry = s > 0 ? lerp(1.45, 0, fo) : lerp(Math.PI - 1.45, Math.PI, fo);
      const rz = lerp(-0.15, Math.sin(fph) * (a.form === 'greif' && e.gleitet ? 0.05 : 0.9) + 0.12, fo);
      teil('blatt', f[3], wurzel, s * 0.1, hoch + 0.1, 0.04, 0, ry, rz, lerp(0.42, 0.7 * sp, fo), 1, lerp(0.22, 0.3 * (a.form === 'segler' ? 0.6 : 1), fo));
    }
    // Beine: im Gehen abwechselnd vor und zurück, beim Scharren wird nach hinten gekratzt
    if (beinL > 0 && !schwimmt && e.zustand !== 'fliegt') for (const s of [1, -1]) {
      const sw = e.scharrt ? (s > 0 ? Math.max(0, Math.sin(jetzt * 9)) * -0.9 : 0) : Math.sin(ph + (s > 0 ? 0 : Math.PI)) * 0.55 * lauf;
      const br = rahmen(wurzel, s * 0.06, hoch - 0.08, 0.02, Math.PI + sw, 0, 0);
      teil('stab', a.beinF || '#3a3028', br, 0, 0, 0, 0, 0, 0, 0.015, hoch - 0.08, 0.015);
    }
  }
  function _skal(m, s) { _s.set(s, s, s); _m.makeScale(s, s, s); m.multiply(_m); }

  // Vierbeiner und Kleine: Maße in Metern
  function zeichneTier(e) {
    const a = e.a, f = e.farben, g = e.gr, ph = e.schritt || 0, lauf = e.lauf || 0;
    const wurzel = rahmen(null, e.x, e.y + (e.huepf || 0), e.z, e.pitch || 0, e.yaw, 0); _skal(wurzel, g);
    switch (a.form) {
      case 'reh': case 'fuchs': case 'schwein': case 'kuh': case 'schaf': case 'ziege': case 'pferd': case 'wisent': {
        const P = { wisent: [2.4, 1.6, 0.8, 0.15, 0.5, 0.8, 0.36], schaf: [1.1, 0.72, 0.55, 0.18, 0.24, 0.5, 0.17], ziege: [1.0, 0.75, 0.32, 0.3, 0.24, 0.55, 0.15], pferd: [2.1, 1.6, 0.5, 0.75, 0.55, 1.2, 0.24], reh: [1.0, 0.75, 0.32, 0.3, 0.3, 0.6, 0.2], fuchs: [0.65, 0.38, 0.22, 0.2, 0.14, 0.32, 0.15], schwein: [1.1, 0.72, 0.45, 0.18, 0.4, 0.52, 0.28], kuh: [2.0, 1.35, 0.7, 0.35, 0.5, 1.02, 0.3] }[a.form];
        const P2 = a.P || P;
        const [len, hoehe, breite, halsL, kopfL, beinL, kopfH] = P2, liegt = e.zustand === 'liegt' ? 1 : 0, yb = hoehe * 0.78 - liegt * beinL * 0.9;
        teil('kugel', f[0], wurzel, 0, yb, 0, 0, 0, 0, breite / 2, hoehe * 0.27, len / 2);
        if (a.form === 'kuh') { teil('kugel', f[1], wurzel, breite * 0.2, yb + 0.06, 0.25, 0, 0, 0, breite * 0.33, hoehe * 0.2, len * 0.22); teil('kugel', f[1], wurzel, -breite * 0.2, yb + 0.02, -0.4, 0, 0, 0, breite * 0.33, hoehe * 0.21, len * 0.18); teil('kugel', f[1], wurzel, 0, yb + hoehe * 0.12, 0.62, 0, 0, 0, breite * 0.4, hoehe * 0.16, len * 0.1); if (!liegt) teil('kugel', f[4], wurzel, 0, yb - hoehe * 0.26, -len * 0.22, 0, 0, 0, 0.12, 0.08, 0.14); }
        if (a.form === 'reh') teil('kugel', f[4], wurzel, 0, yb + 0.06, -len * 0.47, 0, 0, 0, 0.1, 0.12, 0.05);
        if (e.flecken) for (let i = 0; i < 8; i++) teil('kugel', '#f2eee6', wurzel, (i % 2 ? 1 : -1) * breite * 0.48, yb + 0.06 - (i % 3) * 0.05, -0.25 + (i >> 1) * 0.15, 0, 0, 0, 0.018, 0.018, 0.022);
        if (a.tupfen) for (let i = 0; i < 12; i++) teil('kugel', a.tupfen, wurzel, (i % 2 ? 1 : -1) * breite * 0.47, yb + 0.07 - (i % 3) * 0.05, -len * 0.3 + (i >> 1) * len * 0.11, 0, 0, 0, 0.014, 0.016, 0.018);   // Luchs: dunkle Tupfen
        if (e.streifen) for (let i = 0; i < 3; i++) teil('kiste', f[1], wurzel, (i - 1) * breite * 0.28, yb + hoehe * 0.2, 0, 0, 0, 0, 0.05, 0.05, len * 0.85);
        const graz = e.aest || 0;
        const nk = ({ schwein: 1.4, reh: 0.85, schaf: 1.2, ziege: 0.7, pferd: 0.8, wisent: 1.5 }[a.form] ?? 0.6) + graz * 1.5 - (e.sichert || 0) * 0.35;
        const hals = rahmen(wurzel, 0, yb + hoehe * 0.12, len * 0.4, nk, e.kopfY || 0, 0);
        if (a.form !== 'schwein') teil('stab', f[2], hals, 0, 0, 0, 0, 0, 0, a.form === 'kuh' ? 0.16 : 0.06, halsL, a.form === 'kuh' ? 0.2 : 0.08);
        const kopf = rahmen(hals, 0, a.form === 'schwein' ? 0.1 : halsL, 0, -nk + graz * 1.3 + (a.form === 'schwein' ? 0.3 : 0), 0, 0);
        teil('kugel', f[2], kopf, 0, 0, kopfL * 0.3, 0, 0, 0, kopfH * 0.55, kopfH * 0.6, kopfL * 0.55);
        teil('kegel', f[2], kopf, 0, -0.01, kopfL * 0.6, Math.PI / 2, 0, 0, kopfH * 0.35, kopfL * 0.6, kopfH * 0.35);
        teil('kugel', f[5], kopf, 0, -0.01, kopfL * 1.18, 0, 0, 0, kopfH * 0.14, kopfH * 0.12, kopfH * 0.1);
        if (a.kopfStreifen) for (const s of [1, -1]) teil('kiste', '#161412', kopf, s * kopfH * 0.24, kopfH * 0.18, kopfL * 0.45, 0, 0, 0, kopfH * 0.14, kopfH * 0.12, kopfL * 1.05);   // Dachs: zwei schwarze Streifen über den Augen
        if (a.latz) teil('kugel', a.latz, hals, 0, halsL * 0.4, 0.035, 0, 0, 0, 0.045, 0.06, 0.03);   // Marder: heller Kehlfleck
        if (a.form === 'kuh') for (const s of [1, -1]) teil('kegel', f[5], kopf, s * kopfH * 0.5, kopfH * 0.45, kopfL * 0.05, 0, 0, s * -1.1, 0.03, 0.14, 0.03);
        const ohr = a.form === 'fuchs' ? 0.09 : a.form === 'reh' ? 0.13 : a.form === 'kuh' ? 0.12 : 0.08;
        for (const s of [1, -1]) teil(a.form === 'fuchs' ? 'kegel' : 'blatt', a.form === 'fuchs' ? f[3] : f[2], kopf, s * kopfH * 0.35, kopfH * 0.45, kopfL * 0.05, a.form === 'fuchs' ? 0 : -0.3, a.form === 'fuchs' ? 0 : -Math.PI / 2, a.form === 'fuchs' ? s * -0.2 : Math.PI / 2 - s * 0.5 + Math.sin(jetzt * 3 + e.seed) * 0.05, a.form === 'fuchs' ? 0.04 : ohr, a.form === 'fuchs' ? ohr : 1, a.form === 'fuchs' ? 0.03 : ohr * 0.55);
        if (a.pinsel) for (const s of [1, -1]) teil('stab', '#141210', kopf, s * kopfH * 0.38, kopfH * 0.45 + ohr * 0.95, kopfL * 0.05, 0, 0, s * -0.2, 0.006, 0.05, 0.006);   // Luchs: Pinsel an den Ohren
        if (!liegt) for (const [sx, sz, p] of [[1, 1, 0], [-1, 1, Math.PI], [1, -1, Math.PI], [-1, -1, 0]]) {
          const br = rahmen(wurzel, sx * breite * 0.3, yb - hoehe * 0.05, sz * len * 0.33, Math.PI + Math.sin(ph + p) * 0.5 * lauf, 0, 0);
          teil('stab', f[3], br, 0, 0, 0, 0, 0, 0, a.form === 'kuh' ? 0.07 : 0.03, beinL, a.form === 'kuh' ? 0.07 : 0.035);
        }
        if (a.form === 'fuchs') { const sw = rahmen(wurzel, 0, yb + 0.02, -len * 0.48, (a.schwanz === 'stummel' ? -1.6 : -2.3) + lauf * 0.5, Math.sin(jetzt * 2 + e.seed) * 0.2, 0);
          if (a.schwanz === 'kurz') { teil('kugel', f[0], sw, 0, 0.06, 0, 0, 0, 0, 0.04, 0.07, 0.04); teil('kugel', f[4], sw, 0, 0.13, 0, 0, 0, 0, 0.035, 0.03, 0.035); }   // Luchs: kurz, mit schwarzer Spitze
          else if (a.schwanz === 'stummel') teil('kugel', f[0], sw, 0, 0.04, 0, 0, 0, 0, 0.04, 0.06, 0.035);
          else if (a.schwanz === 'ringe') { teil('kugel', f[0], sw, 0, 0.15, 0, 0, 0, 0, 0.055, 0.17, 0.055); for (let k = 0; k < 3; k++) teil('kugel', '#2a2622', sw, 0, 0.1 + k * 0.07, 0, 0, 0, 0, 0.058, 0.014, 0.058); teil('kugel', f[4], sw, 0, 0.31, 0, 0, 0, 0, 0.05, 0.035, 0.05); }   // Wildkatze: buschig, dunkle Ringe, stumpfe schwarze Spitze
          else { teil('kugel', f[0], sw, 0, 0.18, 0, 0, 0, 0, 0.07, 0.2, 0.07); teil('kugel', f[4], sw, 0, 0.37, 0, 0, 0, 0, 0.045, 0.05, 0.045); } }
        if (a.form === 'pferd') { teil('blatt', f[1], hals, 0, 0, -0.07, 0, 0, Math.PI / 2, halsL * 1.05, 1, 0.14); const sw = rahmen(wurzel, 0, yb + hoehe * 0.12, -len * 0.5, Math.PI - 0.25 + Math.sin(jetzt * 1.1 + e.seed) * 0.12, Math.sin(jetzt * 0.8 + e.seed) * 0.2, 0); teil('stab', f[1], sw, 0, 0, 0, 0, 0, 0, 0.05, 0.75, 0.05); }
        if (a.form === 'ziege') { for (const s of [1, -1]) teil('kegel', '#8a7a6a', kopf, s * kopfH * 0.2, kopfH * 0.5, kopfL * 0.05, -0.9, 0, s * 0.15, 0.025, 0.2, 0.025); teil('kegel', f[3], kopf, 0, -kopfH * 0.45, kopfL * 0.55, Math.PI, 0, 0, 0.03, 0.12, 0.03); teil('kegel', f[0], wurzel, 0, yb + hoehe * 0.2, -len * 0.5, -0.5, 0, 0, 0.04, 0.12, 0.03); }
        if (a.form === 'schaf') teil('kugel', f[0], wurzel, 0, yb, -len * 0.5, 0, 0, 0, 0.07, 0.1, 0.06);
        if (a.form === 'wisent') { teil('kugel', f[1], wurzel, 0, yb + hoehe * 0.2, len * 0.22, 0, 0, 0, breite * 0.5, hoehe * 0.3, len * 0.28); teil('kegel', f[1], kopf, 0, -kopfH * 0.5, kopfL * 0.35, Math.PI, 0, 0, 0.08, 0.2, 0.06); if (!e.jung) for (const s of [1, -1]) teil('kegel', f[5], kopf, s * kopfH * 0.45, kopfH * 0.35, kopfL * 0.1, 0, 0, s * -1.2, 0.035, 0.16, 0.035); }
        if (a.form === 'reh' && !e.weib && !e.jung && (a.geweih || e.s <= 1)) { // Geweih: beim Hirsch groß und verzweigt, beim Rehbock klein
          const gw = a.geweih ? 1 : 0.35; for (const s of [1, -1]) { const st = rahmen(kopf, s * kopfH * 0.3, kopfH * 0.45, kopfL * 0.05, -0.35, 0, s * -0.45); teil('kegel', '#d8c8a8', st, 0, 0, 0, 0, 0, 0, 0.022, 0.42 * gw, 0.022);
            for (let k = 1; k <= (a.geweih ? 3 : 1); k++) teil('kegel', '#d8c8a8', st, 0, 0.12 * k * gw, 0, 0.9, 0, 0, 0.014, 0.14 * gw, 0.014); }
        }
        if (e.id === 'hausschwein') teil('kugel', f[0], wurzel, 0, yb + hoehe * 0.1, -len * 0.52, 0, 0, 0, 0.04, 0.04, 0.04);
        if (a.form === 'kuh') { const sw = rahmen(wurzel, 0, yb + hoehe * 0.15, -len * 0.5, -2.9 + Math.sin(jetzt * 1.3 + e.seed) * 0.25, Math.sin(jetzt * 0.9 + e.seed) * 0.3, 0); teil('stab', f[0], sw, 0, 0, 0, 0, 0, 0, 0.02, 0.75, 0.02); }
        break;
      }
      case 'hase': {
        const sitz = e.lauf > 0.2 ? 0 : 1;
        teil('kugel', f[0], wurzel, 0, 0.17, -0.03, -0.35 * sitz, 0, 0, 0.11, 0.14, 0.2);
        const kopf = rahmen(wurzel, 0, 0.27 + sitz * 0.04, 0.16, 0, e.kopfY || 0, 0);
        teil('kugel', f[2], kopf, 0, 0, 0, 0, 0, 0, 0.065, 0.07, 0.09);
        for (const s of [1, -1]) teil('blatt', f[3], kopf, s * 0.03, 0.04, -0.02, -0.25 - (e.lauf || 0) * 0.8, -Math.PI / 2, Math.PI / 2 - s * 0.15, 0.17, 1, 0.045);
        teil('kugel', f[4], wurzel, 0, 0.17, -0.22, 0, 0, 0, 0.04, 0.04, 0.03);
        break;
      }
      case 'biber': {
        teil('kugel', f[0], wurzel, 0, 0.1, 0, 0, 0, 0, 0.15, 0.12, 0.3); teil('kugel', f[2], wurzel, 0, 0.14, 0.3, 0, 0, 0, 0.09, 0.08, 0.1);
        teil('kugel', '#111', wurzel, 0, 0.13, 0.4, 0, 0, 0, 0.025, 0.02, 0.02);
        teil('blatt', f[3], wurzel, 0, 0.08, -0.25, 0, Math.PI / 2, 0.05 + Math.sin(jetzt * 1.5 + e.seed) * 0.08, 0.3, 1, 0.13);
        break;
      }
      case 'igel': teil('kugel', f[0], wurzel, 0, 0.08, 0, 0, 0, 0, 0.12, 0.09, 0.15); teil('kegel', f[1], wurzel, 0, 0.06, 0.12, Math.PI / 2, 0, 0, 0.05, 0.09, 0.04); teil('kugel', f[5], wurzel, 0, 0.06, 0.21, 0, 0, 0, 0.012, 0.012, 0.012); break;
      case 'hoernchen': {
        teil('kugel', f[0], wurzel, 0, 0.07, 0, 0, 0, 0, 0.045, 0.06, 0.09); teil('kugel', f[2], wurzel, 0, 0.12, 0.08, 0, 0, 0, 0.035, 0.035, 0.04);
        for (const s of [1, -1]) teil('kegel', f[2], wurzel, s * 0.02, 0.145, 0.07, 0, 0, s * -0.2, 0.01, 0.03, 0.01);
        const sw = rahmen(wurzel, 0, 0.08, -0.08, -0.6 + Math.sin(jetzt * 4 + e.seed) * 0.15, 0, 0); teil('kugel', f[0], sw, 0, 0.1, -0.02, 0, 0, 0, 0.045, 0.12, 0.05);
        break;
      }
      case 'fledermaus': {
        teil('kugel', f[0], wurzel, 0, 0, 0, 0, 0, 0, 0.025, 0.025, 0.05);
        for (const s of [1, -1]) teil('blatt', f[3], wurzel, s * 0.01, 0, 0, 0, s > 0 ? 0 : Math.PI, Math.sin(e.schlag || 0) * 0.8, 0.18, 1, 0.09);
        break;
      }
      case 'frosch': {
        teil('kugel', f[0], wurzel, 0, 0.025, 0, 0.3 - (e.huepf ? 0.4 : 0), 0, 0, 0.035, 0.025, 0.045);
        teil('kugel', f[2], wurzel, 0, 0.04, 0.035, 0, 0, 0, 0.025, 0.02, 0.025);
        for (const s of [1, -1]) teil('kugel', f[3], wurzel, s * 0.035, 0.015, -0.025, 0, 0, 0, 0.018, 0.014, 0.035);
        break;
      }
      case 'natter': {
        for (let i = 0; i < 8; i++) { const ph2 = jetzt * 3 + i * 0.7; teil('kugel', i === 0 ? f[2] : f[0], wurzel, Math.sin(ph2) * 0.08 * (i / 8), 0.02, -i * 0.11, 0, 0, 0, 0.025, 0.02, 0.07); }
        teil('kugel', f[4], wurzel, 0, 0.022, -0.06, 0, 0, 0, 0.026, 0.021, 0.02);
        break;
      }
    }
  }
  function zeichneFalter(b) {
    const wurzel = rahmen(null, b.x, b.y, b.z, 0, b.yaw, 0); _skal(wurzel, b.gr / 0.045);
    teil('stab', '#2a2622', wurzel, 0, 0, -0.012, Math.PI / 2, 0, 0, 0.003, 0.03, 0.003);
    const auf = b.sitzt ? 0.4 + Math.sin(jetzt * 2 + b.seed) * 0.4 : Math.sin(b.schlag) * 1.1;
    for (const s of [1, -1]) {
      const ry = s > 0 ? 0 : Math.PI;
      teil('blatt', b.k.v, wurzel, 0, 0, 0.002, 0, ry - s * 0.25, auf, 0.028, 1, 0.024);
      teil('blatt', b.k.h, wurzel, 0, 0, -0.012, 0, ry + s * 0.35, auf * 0.9, 0.022, 1, 0.018);
      if (b.k.spitze) { const fr = rahmen(wurzel, 0, 0.0005, 0.002, 0, ry - s * 0.25, auf); teil('blatt', b.k.spitze, fr, 0.017, 0, 0.002, 0, 0, 0, 0.011, 1, 0.014); }
    }
  }
  function zeichneLibelle(l) {
    const wurzel = rahmen(null, l.x, l.y, l.z, 0, l.yaw, 0);
    teil('stab', l.farbe, wurzel, 0, 0, -0.03, Math.PI / 2, 0, 0, 0.004, 0.07, 0.004);
    teil('kugel', l.farbe, wurzel, 0, 0, 0.01, 0, 0, 0, 0.008, 0.008, 0.012);
    const fl = Math.sin(jetzt * 60) * 0.25;
    for (const s of [1, -1]) for (const dz of [0.012, -0.002]) teil('blatt', '#e4eef4', wurzel, 0, 0.002, dz, 0, s > 0 ? 0 : Math.PI, fl, 0.045, 1, 0.01);
  }
  function zeichneBiene(b) {
    const wurzel = rahmen(null, b.x, b.y, b.z, 0, b.yaw, 0);
    const F = { hummel: ['#2a2420', '#e8c030', 0.012], wildbiene: ['#6a5a3a', '#3a3026', 0.008], schwebfliege: ['#e0b030', '#2a2420', 0.007], hirschkaefer: ['#3a2418', '#5a3420', 0.03], maikaefer: ['#2a2420', '#8a5a2a', 0.014] }[b.art];
    teil('kugel', F[0], wurzel, 0, 0, 0, 0, 0, 0, F[2], F[2] * 0.9, F[2] * 1.4); teil('kugel', F[1], wurzel, 0, 0, -F[2] * 0.9, 0, 0, 0, F[2] * 0.8, F[2] * 0.75, F[2]);
    for (const s of [1, -1]) teil('blatt', '#dfe6ea', wurzel, 0, F[2] * 0.6, 0, 0, s > 0 ? 0.3 : Math.PI - 0.3, Math.sin(jetzt * 90) * 0.4, F[2] * 1.6, 1, F[2] * 0.9);
  }

  // ---------- Orte ----------
  const kronen = () => env.kronen();
  function krone(x, z, nahDran, hoch) {
    let best = null, bd = 1e9;
    for (const c of kronen()) { if (hoch ? c.h < 5 : c.h > 8) continue; const d = Math.hypot(c.x - x, c.z - z) + R() * 12; if (d < bd && d < nahDran) { bd = d; best = c; } }
    return best;
  }
  function imHaus(x, z, rand = 1.5) { for (const h of env.haeuser()) if (Math.abs(x - h.x) < h.bw / 2 + rand && Math.abs(z - h.z) < h.bw * 0.45 + rand) return true; for (const p of env.teiche()) if (Math.hypot(x - p.x, z - p.z) < 8.5) return true; return false; }
  // Wo Vögel am Boden Futter suchen: kurzes Gras, Hof, Acker außerhalb des Sommers, Laub im Wald
  function bodenZiel(e) {
    const w = env.w(), s = w.season; let best = null, bs = -1;
    for (let k = 0; k < 10; k++) {
      const x = e.ox + (R() - 0.5) * 50, z = e.oz + (R() - 0.5) * 50, i = env.tileAt(x, z); if (i < 0 || imHaus(x, z)) continue;
      const t = w.tiles[i], b = Math.hypot(env.bachPunkt(x, z).x - x, env.bachPunkt(x, z).z - z); if (b < 4) continue;
      let q = { hof: e.id === 'haussperling' ? 1.6 : 1, wald: e.id === 'amsel' || e.id === 'rotkehlchen' || e.id === 'singdrossel' ? 0.8 : 0.3, acker: s === 1 ? 0.2 : 0.8, wiese: [0.8, 0.35, 0.6, 0.8][s], brache: 0.3, feucht: 0.3, hecke: 0.6, bach: 0.3 }[t.t] ?? 0.4;
      if (t.weide) q = 1; q -= Math.hypot(x - e.x, z - e.z) / 120;
      if (q > bs) { bs = q; best = { x, z, y: env.hoehe(x, z), boden: true }; }
    }
    return best;
  }
  function bodenPunkt(i, r) { const T = env.T, tx = (i % env.W) * T, tz = Math.floor(i / env.W) * T; const x = tx + 2 + r() * (T - 4), z = tz + 2 + r() * (T - 4); return { x, z, y: env.hoehe(x, z) }; }
  function feldZiehen(gew, r) { let s = 0; for (const v of gew) s += v || 0; if (s <= 0) return -1; let x = r() * s; for (let i = 0; i < gew.length; i++) { x -= gew[i] || 0; if (x <= 0) return i; } return -1; }
  function warte(e, nahe = 45) {
    const a = e.a;
    if (a.wo === 'dach') { const h = env.haeuser(); if (h.length) { const d = h[Math.floor(R() * h.length)]; return { x: d.x + (R() - 0.5) * d.bw * 0.8, y: d.first, z: d.z }; } }
    const c = krone(e.ox + (R() - 0.5) * 30, e.oz + (R() - 0.5) * 30, nahe, a.wo === 'strauch');
    if (c) return a.wo === 'strauch' ? { x: c.x + (R() - 0.5) * 1.2, y: c.top - 0.3 - R() * 0.8, z: c.z + (R() - 0.5) * 1.2 } : { x: c.x, y: c.top, z: c.z };
    const x = e.ox + (R() - 0.5) * 20, z = e.oz + (R() - 0.5) * 20; return { x, y: env.hoehe(x, z), z, boden: true };
  }
  function wasserPunkt(e) {
    const tp = env.teiche(); let p = null;
    if (tp.length) p = tp.reduce((b, t) => Math.hypot(t.x - e.ox, t.z - e.oz) < Math.hypot(b.x - e.ox, b.z - e.oz) ? t : b, tp[0]);
    if (p && Math.hypot(p.x - e.ox, p.z - e.oz) < 60) { const a = R() * 6.28, d = R() * 5; return { x: p.x + Math.cos(a) * d, z: p.z + Math.sin(a) * d, y: p.lvl, teich: p }; }
    const b = env.bachPunkt(e.ox + (R() - 0.5) * 30, e.oz + (R() - 0.5) * 30); return { x: b.x, z: b.z, y: env.wasserY(b.x, b.z), bach: true };
  }

  function herdenGewicht(w, art) {
    const T = w.tiles, H = (w.herden || {})[art], Wd = env.W, xy = i => [i % Wd, Math.floor(i / Wd)];
    const nb = i => { const [x, y] = xy(i), o = []; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && nx < Wd && ny >= 0 && ny < T.length / Wd) o.push(ny * Wd + nx); } return o; };
    const nahHof = i => { const [x, y] = xy(i); return T.some((u, j) => u.t === 'hof' && Math.max(Math.abs(j % Wd - x), Math.abs(Math.floor(j / Wd) - y)) <= 2); };
    const norm = a => { const s2 = a.reduce((p, q) => p + q, 0); return s2 > 0 ? a.map(v => v / s2) : null; };
    let fress;
    if (H && H.frei) fress = T.map((t, i) => { if (t.fence && !t.weide) return 0; let v = (FREIW[art] || {})[t.t] || 0; if (t.garten) v = Math.min(v, 0.1); if (!v) return 0; const wasser = t.pond || nb(i).some(j => T[j].t === 'bach' || T[j].pond); if (art === 'gans' && !wasser) v *= 0.2; else if (!wasser) v *= 0.75; return v * (0.3 + 0.7 * clamp((t.growth || 0) / 0.3)); });
    else fress = T.map((t, i) => { if (t.weide && !t.ruht) return 1; if (!w.freilauf || !nahHof(i)) return 0; if (t.t === 'wiese' || t.t === 'brache') return 0.6; if (t.t === 'hecke') return art === 'ziege' ? 0.8 : art === 'schwein' ? 0.3 : 0.1; if (t.t === 'wald') return art === 'schwein' ? 0.6 : art === 'ziege' ? 0.3 : 0; return 0; });
    let g = norm(fress);
    if (g && H && H.frei) { const ruh = norm(T.map(t => t.t === 'wald' || t.t === 'hecke' || (t.t === 'brache' && (t.wood || 0) > 0.4) ? 1 : 0)); if (ruh) g = g.map((v, i) => 0.6 * v + 0.4 * ruh[i]); }
    return g || norm(T.map(t => t.t === 'hof' ? 1 : 0)) || T.map(() => 1);
  }
  const hofGewicht = w => w.tiles.map(t => t.t === 'hof' ? 1 : t.auslauf ? 2 : 0); // wo die Hühner scharren: Hof und Auslauf

  // ---------- Einsetzen ----------
  function einsetzen() {
    const w = env.w(), s = w.season, SP = env.S.SP, m = env.eignung(), rr = rng(((w.seed || 1) % 1e6) * 13 + w.year * 101 + s * 7 + env.tag() * 3);
    const L = [];
    // Altersklassen aus dem Kern: mehr Junge, wenn viele geboren wurden; Alte, so viele es gibt
    const WILD_ALTER = id => !!(SP[id] && (SP[id].group === 'Säugetier' || SP[id].group === 'Vogel') && env.S.alter);
    const jungFaktor = id => { const A = env.S.alter(w, id), P = (w.pops || {})[id] || 0; return A && P > 0 ? clamp(A.jung / P / 0.3, 0.3, 1.6) : 1; };
    const altAnteil = id => { if (!WILD_ALTER(id)) return 0; const A = env.S.alter(w, id), P = (w.pops || {})[id] || 0; return A && P > 0 ? clamp(A.alt / P) : 0; };
    const neu = (id, a, x, y, z, extra = {}) => {
      const e = Object.assign({ id, a, x, y, z, ox: x, oz: z, yaw: rr() * 6.28, seed: (Math.floor(rr() * 1e9) ^ (id.length * 7919)) >>> 0, p: 1 + (rr() - 0.5) * 0.12, v: 1 + (rr() - 0.5) * 0.2, s, gr: (0.92 + rr() * 0.16) * (a.skal || 1), zustand: 'sitzt', zt: rr() * 20, fluegel: 0, schlag: 0 }, extra);
      if (extra.gr) e.gr = extra.gr * (a.skal || 1);
      if (!e.farben && a.braunF && (e.seed % 3 === 0)) e.farben = a.braunF;
      if (!e.farben && a.f) e.farben = (e.jung && a.jungF) ? a.jungF : (e.weib && a.weibF) ? a.weibF : (s === 3 && a.winterF) ? a.winterF : a.f;
      if (a.winterKopf && s === 3) e.farben = [e.farben[0], e.farben[1], a.winterKopf, e.farben[3], e.farben[4], e.farben[5]];
      if (!e.jung && !extra.herde && e.farben && rr() < altAnteil(id)) { e.alt = true; e.farben = e.farben.map(c => grauer(c, 0.2)); }   // Alte: Fell und Gefieder etwas grauer
      L.push(e); return e;
    };
    for (const [id, a] of Object.entries(ARTEN)) {
      if (HERDENTIERE.has(id) && w.herden) continue; // Herden kommen unten aus dem Modell
      const pops = (w.pops || {})[id] || 0, sp = SP[id];
      if (pops < 0.3) continue;
      if (sp && sp.when && !sp.when.includes(s)) continue;
      let anz;
      if (id === 'kuh') { const hd = (w.herden || {}).kuh; anz = hd ? Math.round(hd.n) : Math.round(pops); }
      else if (id === 'huhn' || id === 'gans') anz = Math.min(6, Math.round(pops));
      else if (id === 'grasfrosch') anz = clamp(Math.round(Math.sqrt(pops) * 0.8), 1, 6);
      else if (id === 'abendsegler') anz = clamp(Math.round(Math.sqrt(pops) * 0.6), 1, 4);
      else if (id === 'feldmaus') anz = Math.min(10, Math.round(Math.sqrt(pops) / 2));
      else if (id === 'wisent' || id === 'wolf') anz = clamp(Math.round(pops), 1, id === 'wisent' ? 12 : 6);
      else if (id === 'rothirsch') anz = clamp(Math.round(Math.sqrt(pops) * 1.2), 1, 6);
      else if (a.wo === 'teich' && a.form === 'unsichtbar' || a.wo === 'bach') anz = Math.min(4, Math.ceil(Math.sqrt(pops) / 2));
      else anz = clamp(Math.round(Math.sqrt(pops) * 0.7), 1, 5);
      const gew = m[id] || [];
      for (let j = 0; j < anz; j++) {
        let i = -1;
        if (a.wo === 'weide') { const ws = w.tiles.map((t, ii) => t.weide ? ii : -1).filter(ii => ii >= 0); if (!ws.length) break; i = ws[Math.floor(rr() * ws.length)]; }
        else if (id === 'huhn') i = feldZiehen(hofGewicht(w), rr);
        else if (a.wo === 'hof' || a.wo === 'dach' && !gew.some(v => v > 0)) { const hs = w.tiles.map((t, ii) => t.t === 'hof' ? ii : -1).filter(ii => ii >= 0); if (!hs.length) break; i = hs[Math.floor(rr() * hs.length)]; }
        else i = feldZiehen(gew, rr);
        if (i < 0) continue;
        let b = bodenPunkt(i, rr); for (let tr = 0; tr < 12 && imHaus(b.x, b.z, 2); tr++) b = bodenPunkt(i, rr);
        const e = neu(id, a, b.x, b.y, b.z, { weib: rr() < 0.5, kamm: rr() < 0.25, gew: id === 'huhn' ? hofGewicht(w) : undefined });
        // Startort je nach Lebensweise
        if (a.form === 'vogel' || a.form === 'eule') { if (a.wo !== 'boden' && a.wo !== 'lerche') { const p = warte(e, 30); Object.assign(e, { x: p.x, y: p.y, z: p.z }); } else e.zustand = 'geht'; if (a.wo === 'lerche') e.zustand = 'boden'; }
        if (a.form === 'wasser' && a.wo === 'wasser') { const p = wasserPunkt(e); Object.assign(e, { x: p.x, y: p.y, z: p.z, zustand: 'schwimmt', ox: p.x, oz: p.z }); }
        if ((a.form === 'wasser' && a.wo === 'hof') || a.form === 'huhn') e.zustand = 'geht';
        if (a.wo === 'ufer') { const p = wasserPunkt(e), d = 3 + R() * 2, an = R() * 6.28; Object.assign(e, { x: p.x + Math.cos(an) * (p.teich ? 8.5 : d), z: p.z + Math.sin(an) * (p.teich ? 8.5 : d), zustand: 'steht' }); e.y = env.hoehe(e.x, e.z); e.ox = e.x; e.oz = e.z; }
        if (a.wo === 'storch') { const h = env.haeuser().find(h => h.haus); if (j === 0 && h) Object.assign(e, { x: h.x, y: h.first + 0.3, z: h.z, zustand: 'nest' }); else e.zustand = 'geht'; }
        if (a.wo === 'kreisen' || a.wo === 'ruetteln' || a.wo === 'segler') { e.zustand = 'kreist'; e.kr = { r: a.wo === 'segler' ? 20 + rr() * 20 : 30 + rr() * 30, h: a.wo === 'segler' ? 30 + rr() * 30 : a.wo === 'ruetteln' ? 22 : 50 + rr() * 40, w: rr() * 6.28, v: (a.wo === 'segler' ? 0.5 : 0.12) * (rr() < 0.5 ? 1 : -1) };  e.y = env.hoehe(e.ox, e.oz) + e.kr.h; }
        if (a.form === 'fledermaus') { e.zustand = 'jagt'; e.kr = { r: 10 + rr() * 15, h: 6 + rr() * 14, w: rr() * 6.28, v: 1.2 }; }
        if (a.form === 'unsichtbar' && (a.wo === 'teich' || a.wo === 'bach')) { if (a.wo === 'teich' && !env.teiche().length) { L.pop(); continue; } const p = a.wo === 'teich' ? (() => { const t = env.teiche()[Math.floor(rr() * env.teiche().length)]; return { x: t.x + (rr() - 0.5) * 9, z: t.z + (rr() - 0.5) * 9, y: t.lvl }; })() : (() => { const b2 = env.bachPunkt(e.x, e.z); return { x: b2.x, z: b2.z, y: env.wasserY(b2.x, b2.z) }; })(); Object.assign(e, p, { ox: p.x, oz: p.z, zustand: 'still' }); }
        if (a.form === 'unsichtbar' && a.geht) e.zustand = 'geht';
        if (a.form === 'natter') { const p = wasserPunkt(e); if (p.teich) Object.assign(e, { x: p.x, y: p.y, z: p.z, ox: p.x, oz: p.z, zustand: 'schwimmt' }); else e.zustand = 'geht'; }
        if (a.form === 'frosch') { const p = wasserPunkt(e); const an = R() * 6.28; Object.assign(e, { x: p.x + Math.cos(an) * (p.teich ? 8.2 : 3), z: p.z + Math.sin(an) * (p.teich ? 8.2 : 3) }); e.y = env.hoehe(e.x, e.z); e.ox = e.x; e.oz = e.z; e.wasser = p; e.zustand = 'sitzt'; }
        if (a.form === 'hoernchen') { const c = krone(e.x, e.z, 40, false); if (c) Object.assign(e, { x: c.x + 0.4, z: c.z, y: c.top - c.h * 0.4, baum: c, zustand: 'baum' }); }
        if (['reh', 'fuchs', 'schwein', 'hase', 'igel', 'kuh', 'wisent'].includes(a.form)) e.zustand = 'geht';
        if (a.form === 'biber') { const p = wasserPunkt(e); Object.assign(e, { x: p.x, z: p.z, y: p.y, ox: p.x, oz: p.z, zustand: 'schwimmt', wz: p }); }
        if (id === 'rothirsch') e.weib = j % 3 !== 0;
        // Jungtiere je nach Jahreszeit
        const kinder = (anz2, extra) => { if (WILD_ALTER(id)) anz2 = Math.round(anz2 * jungFaktor(id)); for (let k = 0; k < anz2; k++) { const c = neu(id, a, e.x + (R() - 0.5) * 2, e.y, e.z + (R() - 0.5) * 2, Object.assign({ jung: true, eltern: e, gr: extra.gr, zustand: e.zustand, abstand: 1.2 + k * (extra.reihe || 0.8) }, extra)); c.reihe = k; } };
        if (id === 'reh' && (s === 1 || s === 2) && j % 2 === 0) kinder(rr() < 0.4 ? 2 : 1, { gr: s === 1 ? 0.55 : 0.75, flecken: s === 1 });
        if (id === 'wildschwein' && s <= 1 && j === 0) kinder(3 + Math.floor(rr() * 3), { gr: 0.4, streifen: true, reihe: 0.6 });
        if (id === 'fuchs' && s <= 1 && j === 0) kinder(2 + Math.floor(rr() * 2), { gr: 0.5, welpe: true });
        if (id === 'feldhase' && s <= 1 && rr() < 0.4) kinder(1, { gr: 0.6 });
        if (id === 'stockente' && s <= 1 && e.weib && j === 0) kinder(5 + Math.floor(rr() * 4), { gr: 0.32, farben: ['#5a4a32', '#e8d070', '#4a3a28', '#4a3a28', '#4a3a28', '#3a3028'], reihe: 0.45 });
        if (id === 'graugans' && s === 0 && j === 0) kinder(3 + Math.floor(rr() * 3), { gr: 0.35, farben: ['#b8b070', '#d0c890', '#a8a060', '#a8a060', '#a8a060', '#3a3a30'], reihe: 0.55 });
        if (id === 'huhn' && s === 0 && j === 0) kinder(4, { gr: 0.35, farben: ['#f2d05a', '#f4d868', '#f2d05a', '#e8c450', '#e8c450', '#e8a030'], reihe: 0.3 });
        if (id === 'kuh' && j === 0) { const hd = (w.herden || {}).kuh; if (hd && hd.jung > 0) kinder(Math.round(hd.jung), { gr: 0.55 }); }
        if ((id === 'amsel' || id === 'star' || id === 'rotkehlchen') && s === 1 && j % 2 === 0) kinder(1 + Math.floor(rr() * 2), { gr: 0.92, bettelt: true });
        if (id === 'igel' && s === 2 && j === 0) kinder(2, { gr: 0.6 });
        if (id === 'rothirsch' && e.weib && (s === 1 || s === 2) && j % 2 === 1) kinder(1, { gr: s === 1 ? 0.5 : 0.65, flecken: s === 1 });
        if (id === 'wisent' && s <= 1 && j % 3 === 0) kinder(1, { gr: 0.45, farben: ['#8a6a44', '#7a5a38', '#7a5a38', '#5a4028', '#8a6a44', '#d8ccb0'] });
      }
    }
    for (const [art, H] of Object.entries(w.herden || {})) {
      const id = HERDE[art], a = ARTEN[id]; if (!a || !H) continue;
      const n = Math.round(H.n || 0), nj = Math.round(H.jung || 0); if (n + nj <= 0) continue;
      const gew = herdenGewicht(w, art);
      const alte = [];
      for (let j = 0; j < Math.max(n, nj ? 1 : 0); j++) {
        let i = feldZiehen(gew, rr); if (i < 0) { const hs = w.tiles.map((t, ii) => t.t === 'hof' ? ii : -1).filter(ii => ii >= 0); if (!hs.length) break; i = hs[0]; }
        let b = bodenPunkt(i, rr); for (let tr = 0; tr < 12 && imHaus(b.x, b.z, 2); tr++) b = bodenPunkt(i, rr);
        alte.push(neu(id, a, b.x, b.y, b.z, { herde: art, frei: !!H.frei, gew, weib: rr() < 0.4, zustand: 'geht' }));
      }
      for (let j = 0; j < nj && alte.length; j++) { const p = alte[j % alte.length]; const c = neu(id, a, p.x + (rr() - 0.5) * 2, p.y, p.z + (rr() - 0.5) * 2, { herde: art, gew, jung: true, eltern: p, gr: id === 'gans' ? 0.4 : 0.5, abstand: 1 + rr() * 1.5, zustand: 'geht', farben: id === 'gans' ? ['#e8dc8a', '#ece4a0', '#e0d47a', '#e0d47a', '#e0d47a', '#3a3a30'] : null }); c.p *= 1.35; c.reihe = 0; }
    }
    W.liste = L; W.version++;
    W.falter = []; W.libellen = []; W.flieger = [];
  }

  // ---------- Verhalten ----------
  function abflug(e, ziel, eilig) {
    e.start = { x: e.x, y: e.y, z: e.z }; e.ziel = ziel; e.zustand = 'fliegt';
    const d = Math.hypot(ziel.x - e.x, ziel.z - e.z, ziel.y - e.y), v = e.a.gr > 0.4 ? 10 : 8.5;
    e.fdauer = Math.max(0.6, d / v); e.fu = 0; e.bogen = Math.min(8, d * 0.18) + (eilig ? 1 : 0);
    if (eilig) env.flatter && env.flatter(e.x, e.y, e.z, e.a.gr);
    e.stumm = true;
  }
  function flieht(e, hier, ruhe, hockt) {
    if (!e.a.flucht) return false;
    const d = Math.hypot(e.x - hier.x, e.z - hier.z), dy = Math.abs(e.y - hier.y);
    const zahm = lerp(1, e.a.neugier ? 0.25 : 0.45, smooth(5, 40, ruhe)) * ((hockt === undefined ? z0 && z0.hockt : hockt) ? 0.7 : 1);
    return d < e.a.flucht * zahm * (e.jung ? 0.6 : 1) && dy < 25;
  }
  function wegVon(e, hier, weite) {
    let ax = e.x - hier.x, az = e.z - hier.z; const l = Math.hypot(ax, az) || 1; ax /= l; az /= l;
    const a = Math.atan2(az, ax) + (R() - 0.5) * 1.2; return { x: e.x + Math.cos(a) * weite, z: e.z + Math.sin(a) * weite };
  }
  function bewegeVogel(e, dt, z) {
    const a = e.a, nacht = z.tagF < 0.12 && a.form !== 'eule';
    e.zt -= dt;
    // Flug
    if (e.zustand === 'fliegt') {
      e.fu = Math.min(1, e.fu + dt / e.fdauer); const u = e.fu, s = e.start, g = e.ziel;
      const ox = e.x, oz = e.z;
      e.x = lerp(s.x, g.x, u); e.z = lerp(s.z, g.z, u); e.y = lerp(s.y, g.y, u) + Math.sin(u * Math.PI) * e.bogen + (a.gr < 0.25 ? Math.sin(u * 30) * 0.25 : 0);
      if (Math.hypot(e.x - ox, e.z - oz) > 1e-4) e.yaw = Math.atan2(e.x - ox, e.z - oz);
      e.fluegel = Math.min(1, e.fluegel + dt * 8);
      const fr = a.gr < 0.25 ? 16 : a.gr < 0.5 ? 9 : 5; const bursts = a.gr < 0.25 ? (Math.sin(u * 22) > -0.3 ? 1 : 0) : 1;
      e.schlag += dt * fr * bursts; if (!bursts) e.fluegel = 0.5;
      e.pitch = -0.15; if (u >= 1) { e.zustand = g.boden ? 'geht' : g.wasser ? 'schwimmt' : 'sitzt'; e.zt = g.boden ? 20 + R() * 50 : 15 + R() * 45; e.pitch = 0; e.stumm = false; if (g.boden) e.ziel2 = null; }
      return;
    }
    e.fluegel = Math.max(0, e.fluegel - dt * 4);
    // Kreisen, Rütteln, Segeln
    if (e.zustand === 'kreist') {
      const k = e.kr; k.w += k.v * dt * (a.wo === 'segler' ? 1 + Math.sin(jetzt * 0.7 + e.seed) * 0.5 : 1);
      const cx = e.ox, cz = e.oz, hh = env.hoehe(cx, cz) + k.h * (a.wo === 'segler' && z.daemm > 0.3 ? 0.5 : 1);
      const nx = cx + Math.cos(k.w) * k.r, nz = cz + Math.sin(k.w) * k.r;
      if (a.wo === 'ruetteln' && Math.sin(jetzt * 0.08 + e.seed) > 0.4) { e.schlag += dt * 14; e.fluegel = 1; e.gleitet = false; e.y = lerp(e.y, hh - 6, dt); e.pitch = -0.6; return; }
      e.yaw = Math.atan2(nx - e.x, nz - e.z); e.x = nx; e.z = nz; e.y = lerp(e.y || hh, hh + Math.sin(jetzt * 0.3 + e.seed) * 4, dt * 0.5);
      e.fluegel = 1; e.gleitet = a.form === 'greif' && Math.sin(jetzt * 0.5 + e.seed) > -0.6; e.schlag += dt * (e.gleitet ? 0 : a.wo === 'segler' ? 12 : 4);
      e.roll = -0.35 * Math.sign(k.v); e.pitch = 0;
      return;
    }
    // Lerche: steigt singend, steht in der Luft, sinkt
    if (a.wo === 'lerche') {
      const bodenY = env.hoehe(e.ox, e.oz), tagAktiv = z.tagF > 0.4 && z.regen < 0.5 && z.s <= 1;
      if (e.zustand === 'boden' || e.zustand === 'geht') { e.y = bodenY; e.x = e.ox; e.z = e.oz; e.stumm = true; if (e.zt < 0 && tagAktiv) { e.zustand = 'steigt'; e.zt = 25 + R() * 20; } return; }
      e.stumm = false; e.fluegel = 1; e.schlag += dt * 18; e.pitch = -0.4;
      if (e.zustand === 'steigt') { e.y = Math.min(bodenY + 55, e.y + dt * 2.4); if (e.y >= bodenY + 54 || e.zt < 0) { e.zustand = 'schwebt'; e.zt = 40 + R() * 60; } }
      else if (e.zustand === 'schwebt') { e.x = e.ox + Math.sin(jetzt * 0.1 + e.seed) * 6; e.z = e.oz + Math.cos(jetzt * 0.08 + e.seed) * 6; if (e.zt < 0 || !tagAktiv) { e.zustand = 'sinkt'; } }
      else if (e.zustand === 'sinkt') { e.y -= dt * 6; e.stumm = true; if (e.y <= bodenY + 0.1) { e.y = bodenY; e.zustand = 'boden'; e.zt = 20 + R() * 40; } }
      return;
    }
    // Jungvogel bettelt beim Elternteil
    if (e.jung && e.eltern && a.form === 'vogel') {
      const p = e.eltern; if (p.zustand === 'fliegt') { if (Math.hypot(p.ziel.x - e.x, p.ziel.z - e.z) > 3 && R() < dt * 0.5) abflug(e, { x: p.ziel.x + (R() - 0.5) * 1.5, y: p.ziel.y, z: p.ziel.z + (R() - 0.5) * 1.5, boden: p.ziel.boden }, false); }
      else if (Math.hypot(p.x - e.x, p.z - e.z) < 3) { e.fluegel = 0.35 + Math.sin(jetzt * 20) * 0.25; e.schlag = Math.sin(jetzt * 30) * 0.4; e.kopfP = -0.5; }
    }
    // Flucht
    if (e.zustand !== 'nest' && flieht(e, z.hier, z.ruhe)) {
      if (a.alarm && env.ruf) env.ruf(e);
      if (a.form === 'wasser' && e.zustand === 'schwimmt' && a.gr < 0.7 && R() < 0.5) { const w2 = wasserPunkt(e); abflug(e, { x: w2.x, y: w2.y, z: w2.z, wasser: true }, true); return; }
      const ww = wegVon(e, z.hier, 20 + R() * 25); const p = warte({ ...e, ox: ww.x, oz: ww.z }, 30); abflug(e, p, true); return;
    }
    // Ruhen in der Nacht: Kopf eingezogen
    if (nacht && e.zustand === 'geht' && a.boden && a.form === 'vogel') { abflug(e, warte(e), false); return; }
    if (nacht) { e.kopfP = 0.5; e.kopfY = 0.6; e.stumm = true; return; }
    e.stumm = false;
    // Kopf und Schwanz bewegen sich in kleinen Rucken
    if (R() < dt * 1.5) { e.kopfY = (R() - 0.5) * 1.6; e.kopfP = (R() - 0.5) * 0.4; }
    if (R() < dt * 0.8) e.schwanz = 0.4; e.schwanz = (e.schwanz || 0) * Math.exp(-dt * 6);
    if (e.zustand === 'schwimmt') {
      if (e.jung && e.eltern) { folge(e, dt, 0.5); e.y = e.eltern.y; return; }
      const t = e.wz || (e.wz = wasserPunkt(e)); const d = Math.hypot(t.x - e.x, t.z - e.z);
      if (d < 0.3 || R() < dt * 0.05) e.wz = wasserPunkt(e); else { e.yaw = winkel(e.yaw + winkel(Math.atan2(t.x - e.x, t.z - e.z) - e.yaw) * dt * 2); e.x += Math.sin(e.yaw) * dt * 0.35; e.z += Math.cos(e.yaw) * dt * 0.35; }
      const wy = t.teich ? t.teich.lvl : env.wasserY(e.x, e.z); e.y = wy - 0.06 * e.gr * a.gr;
      e.pitch = Math.sin(jetzt * 0.2 + e.seed) > 0.96 ? 1.3 : 0; // gründeln
      return;
    }
    if (e.zustand === 'geht' || e.zustand === 'steht') {
      e.y = env.hoehe(e.x, e.z);
      if (e.jung && e.eltern) { folge(e, dt, 0.8); return; }
      if (a.huepft) { // hüpfen, stehen, Kopf schief, picken
        if (a.boden && (e.zt < 0 || nacht)) { abflug(e, warte(e), false); return; }
        e.hT = (e.hT || 0) - dt;
        if (e.hT < 0) { if (R() < 0.6) { const an = e.yaw + (R() - 0.5) * 2, d = 0.2 + R() * 0.35, nx = e.x + Math.sin(an) * d, nz = e.z + Math.cos(an) * d; if (!imHaus(nx, nz, 0.3)) { e.hop = { x0: e.x, z0: e.z, x1: nx, z1: nz, u: 0 }; e.yaw = an; } } else e.pickt = 0.5; e.hT = 0.4 + R() * 1.2; }
        if (e.hop) { e.hop.u = Math.min(1, e.hop.u + dt * 5); e.x = lerp(e.hop.x0, e.hop.x1, e.hop.u); e.z = lerp(e.hop.z0, e.hop.z1, e.hop.u); e.y = env.hoehe(e.x, e.z) + Math.sin(e.hop.u * Math.PI) * 0.08; if (e.hop.u >= 1) e.hop = null; }
        e.pickt = (e.pickt || 0) - dt; e.kopfP = e.pickt > 0 ? 0.9 : Math.sin(jetzt * 0.7 + e.seed) * 0.3; if (R() < dt) e.kopfY = (R() - 0.5) * 1.2;
        return;
      }
      if (e.zustand === 'steht') { if (e.zt < 0) { e.zt = 20 + R() * 40; e.ziel2 = { x: e.ox + (R() - 0.5) * 4, z: e.oz + (R() - 0.5) * 4 }; } }
      let t = e.ziel2 || (e.ziel2 = { x: e.ox + (R() - 0.5) * 16, z: e.oz + (R() - 0.5) * 16 });
      if (e.gew) { const i = env.tileAt(t.x, t.z); if (i < 0 || !(e.gew[i] > 0)) t = e.ziel2 = { x: e.ox + (R() - 0.5) * 6, z: e.oz + (R() - 0.5) * 6 }; }
      const d = Math.hypot(t.x - e.x, t.z - e.z), v = a.form === 'stelz' ? 0.35 : a.form === 'huhn' ? 0.3 : 0.5;
      e.lauf = 0;
      if (d > 0.3 && !(e.pickt > 0) && !(e.halt > 0)) { e.yaw = Math.atan2(t.x - e.x, t.z - e.z); const nx = e.x + (t.x - e.x) / d * v * dt, nz = e.z + (t.z - e.z) / d * v * dt; if (imHaus(nx, nz, 0.5)) e.ziel2 = null; else { e.x = nx; e.z = nz; e.lauf = 1; e.schritt = (e.schritt || 0) + v * dt / (a.gr * 0.32) * Math.PI; } }
      else if (R() < dt * 0.3) e.ziel2 = { x: e.ox + (R() - 0.5) * 16, z: e.oz + (R() - 0.5) * 16 };
      e.halt = (e.halt || 0) - dt; if (R() < dt * 0.25) e.halt = 0.8 + R() * 2.5; // stehen bleiben, schauen
      e.scharrt = a.form === 'huhn' && e.halt > 0 && Math.sin(jetzt * 0.9 + e.seed) > 0.3; // Hühner scharren
      e.pickt = (e.pickt || 0) - dt; if (R() < dt * 0.4) e.pickt = 0.6; e.kopfP = e.pickt > 0 ? 1.0 + Math.sin(jetzt * 18) * 0.2 : e.kopfP;
      if (a.boden && e.zt < 0 && z.tagF > 0.3) { abflug(e, warte(e), false); }
      return;
    }
    if (e.zustand === 'nest') { e.kopfY = Math.sin(jetzt * 0.3 + e.seed) * 0.8; if (R() < dt * 0.02) e.kopfP = -1.2; return; }
    // Sitzen: ab und zu zu einer anderen Warte, Krähen gehen auch auf den Boden
    if (e.zt < 0 && !(e.singtBis > jetzt)) {
      if (a.boden && R() < a.boden && z.tagF > 0.3) { const p = bodenZiel(e); if (p) abflug(e, p, false); else abflug(e, warte(e), false); }
      else abflug(e, warte(e), false);
      // ein neugieriges Rotkehlchen kommt näher, wenn man still steht
      if (a.neugier && z.ruhe > 15 && Math.hypot(e.x - z.hier.x, e.z - z.hier.z) < 25) { const an = R() * 6.28; const x = z.hier.x + Math.cos(an) * 3, zz = z.hier.z + Math.sin(an) * 3; e.ziel = { x, y: env.hoehe(x, zz) + 0.05, z: zz, boden: true }; e.start = { x: e.x, y: e.y, z: e.z }; e.fdauer = Math.max(1, Math.hypot(x - e.x, zz - e.z) / 6); e.fu = 0; e.bogen = 1.5; }
    }
  }
  function folge(e, dt, v) {
    const p = e.eltern; if (!p) return;
    // Reihe hinter dem Elternteil, jedes in seinem Abstand
    const vor = e.reihe > 0 ? W.liste.find(o => o.eltern === p && o.reihe === e.reihe - 1) || p : p;
    const ab = e.reihe > 0 ? (e.a.form === 'wasser' || e.a.form === 'huhn' ? 0.45 : 0.8) : e.abstand || 1.2;
    const dx = vor.x - e.x, dz = vor.z - e.z, d = Math.hypot(dx, dz);
    if (d > ab) { const s = Math.min(d - ab, (v + (d > 6 ? 3 : 0)) * dt * 2); e.x += dx / d * s; e.z += dz / d * s; e.yaw = Math.atan2(dx, dz); e.lauf = clamp(s / dt / 2); e.schritt = (e.schritt || 0) + s * 9; }
    else e.lauf = 0;
    if (e.zustand !== 'schwimmt') e.y = env.hoehe(e.x, e.z); else e.y = vor.y;
    e.zustand = p.zustand === 'fliegt' ? e.zustand : p.zustand === 'versteckt' ? 'versteckt' : p.zustand === 'schwimmt' ? 'schwimmt' : e.zustand;
  }
  function sichtbarJetzt(a, z) {
    const nacht = z.tagF < 0.25, daemm = z.daemm > 0.2;
    switch (a.sicht) { case 'nacht': return nacht || daemm; case 'daemmerung': return nacht || daemm || z.tagF < 0.6; case 'tag': return z.tagF > 0.3; default: return true; }
  }
  function bewegeTier(e, dt, z) {
    const a = e.a; e.zt -= dt;
    const sicht = sichtbarJetzt(a, z);
    if (!sicht) { e.versteckt = true; return; } e.versteckt = false;
    if (a.form === 'fledermaus') {
      const k = e.kr; k.w += dt * k.v * (1 + Math.sin(jetzt * 1.7 + e.seed) * 0.6);
      e.x = e.ox + Math.cos(k.w) * k.r + Math.sin(jetzt * 2.3 + e.seed) * 3; e.z = e.oz + Math.sin(k.w * 1.3) * k.r; e.y = env.hoehe(e.x, e.z) + k.h + Math.sin(jetzt * 3.1 + e.seed) * 2;
      e.yaw = k.w + Math.PI / 2; e.schlag += dt * 14; return;
    }
    if (a.form === 'hoernchen' && e.baum && e.zustand === 'baum') {
      const c = e.baum; e.y = c.top - c.h * (0.3 + 0.3 * Math.sin(jetzt * 0.25 + e.seed)); e.x = c.x + Math.cos(jetzt * 0.4 + e.seed) * 0.35; e.z = c.z + Math.sin(jetzt * 0.4 + e.seed) * 0.35; e.yaw = jetzt * 0.4 + e.seed; e.pitch = -1.2;
      if (e.zt < 0) { const n2 = krone(e.x, e.z, 25, false); if (n2) { e.baum = n2; } e.zt = 20 + R() * 40; }
      return;
    }
    if (e.jung && e.eltern && !e.eltern.versteckt && a.form !== 'vogel') { folge(e, dt, a.form === 'kuh' ? 0.6 : 1); e.aest = e.eltern.aest * 0.8; return; }
    if (e.jung && e.flecken && z.tagF > 0.5) { e.zustand = 'liegt'; e.lauf = 0; return; } // das Kitz duckt sich tagsüber ins hohe Gras und bleibt
    // Flucht
    if (a.flucht && flieht(e, z.hier, z.ruhe) && e.zustand !== 'flieht') {
      e.zustand = 'flieht'; e.zt = 4 + R() * 3; e.fluchtZiel = wegVon(e, z.hier, 40); if (a.alarm && env.ruf) env.ruf(e);
      if (a.form === 'frosch') { e.zustand = 'springt'; e.fu = 0; e.start = { x: e.x, y: e.y, z: e.z }; const w2 = e.wasser; e.ziel = { x: lerp(e.x, w2.x, 0.3), z: lerp(e.z, w2.z, 0.3), y: w2.y }; }
    }
    if (e.zustand === 'springt') {
      e.fu = Math.min(1, e.fu + dt * 2.5); e.x = lerp(e.start.x, e.ziel.x, e.fu); e.z = lerp(e.start.z, e.ziel.z, e.fu); e.y = lerp(e.start.y, e.ziel.y, e.fu) + Math.sin(e.fu * Math.PI) * 0.5; e.huepf = 0.01;
      if (e.fu >= 1) { env.platsch && env.platsch(e.x, e.y, e.z, 0.4); ring(e.x, e.ziel.y + 0.02, e.z, 0.8); e.zustand = 'taucht'; e.zt = 25 + R() * 30; }
      return;
    }
    if (e.zustand === 'taucht') { e.versteckt = true; if (e.zt < 0 && !flieht(e, z.hier, 0)) { e.zustand = 'sitzt'; e.x = e.ox; e.z = e.oz; e.y = env.hoehe(e.x, e.z); e.huepf = 0; } return; }
    if (e.zustand === 'flieht') {
      const t = e.fluchtZiel, dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz), v = { reh: 9, hase: 10, fuchs: 8, schwein: 6, wisent: 5, igel: 0, kuh: 0, natter: 0.5 }[a.form] ?? 3;
      if (a.form === 'igel') { e.lauf = 0; e.y = env.hoehe(e.x, e.z); if (e.zt < 0) e.zustand = 'geht'; return; } // der Igel rollt sich nicht weg, er wartet
      if (d > 0.5 && e.zt > 0) { e.yaw = Math.atan2(dx, dz) + (a.form === 'hase' ? Math.sin(jetzt * 3) * 0.6 : 0); e.x += Math.sin(e.yaw) * v * dt; e.z += Math.cos(e.yaw) * v * dt; e.lauf = 1; e.schritt = (e.schritt || 0) + dt * v * 2.2; }
      else { e.zustand = 'geht'; e.ox = e.x; e.oz = e.z; }
      e.y = env.hoehe(e.x, e.z); e.huepf = (a.form === 'reh' || a.form === 'hase') ? Math.abs(Math.sin(e.schritt * 0.5)) * (a.form === 'reh' ? 0.5 : 0.25) : 0;
      return;
    }
    if (a.form === 'biber') {
      if (e.zustand === 'taucht') { e.versteckt = true; if (e.zt < 0) { e.zustand = 'schwimmt'; e.versteckt = false; } return; }
      if (flieht(e, z.hier, z.ruhe, z.hockt)) { env.platsch && env.platsch(e.x, e.y, e.z, 1.6); ring(e.x, e.y + 0.02, e.z, 1.6); e.zustand = 'taucht'; e.zt = 30 + R() * 30; e.versteckt = true; return; }
      const t = e.wz || (e.wz = wasserPunkt(e)); const d = Math.hypot(t.x - e.x, t.z - e.z);
      if (d < 0.3 || R() < dt * 0.04) e.wz = wasserPunkt(e); else { e.yaw = winkel(e.yaw + winkel(Math.atan2(t.x - e.x, t.z - e.z) - e.yaw) * dt * 1.5); e.x += Math.sin(e.yaw) * dt * 0.4; e.z += Math.cos(e.yaw) * dt * 0.4; }
      e.y = (t.teich ? t.teich.lvl : env.wasserY(e.x, e.z)) - 0.12; return;
    }
    if (e.zustand === 'schwimmt' && a.form === 'natter') { e.x = e.ox + Math.cos(jetzt * 0.15 + e.seed) * 4; e.z = e.oz + Math.sin(jetzt * 0.15 + e.seed) * 4; e.yaw = jetzt * 0.15 + e.seed + Math.PI; e.y = env.teiche()[0] ? env.teiche()[0].lvl - 0.01 : e.y; return; }
    if (a.form === 'frosch') { e.y = env.hoehe(e.x, e.z); return; }
    // Gehen, Äsen, Sichern, Liegen
    e.huepf = 0;
    if ((a.form === 'kuh' || a.form === 'schaf') && e.zustand !== 'liegt' && R() < dt * 0.003) { e.zustand = 'liegt'; e.zt = 60 + R() * 120; }
    if (e.zustand === 'liegt') { e.lauf = 0; e.y = env.hoehe(e.x, e.z); if (e.zt < 0 && !e.jung) e.zustand = 'geht'; return; }
    const t = e.ziel2 || (e.ziel2 = { x: e.ox + (R() - 0.5) * 30, z: e.oz + (R() - 0.5) * 30 }), dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz);
    const v = { reh: 0.35, hase: 0.6, igel: 0.18, fuchs: 0.9, schwein: 0.4, kuh: 0.25, schaf: 0.3, ziege: 0.35, pferd: 0.4, wisent: 0.3, natter: 0.2 }[a.form] ?? 0.3;
    e.aest = lerp(e.aest || 0, ['reh', 'kuh', 'schaf', 'ziege', 'pferd', 'schwein', 'wisent'].includes(a.form) && (e.pause > 0) ? 1 : 0, dt * 2);
    e.pause = (e.pause || 0) - dt; if (R() < dt * 0.15) e.pause = 3 + R() * 8;
    e.sichert = Math.max(0, (e.sichert || 0) - dt * 0.3); if (Math.hypot(e.x - z.hier.x, e.z - z.hier.z) < (a.flucht || 0) * 1.8 && a.form === 'reh') e.sichert = 1;
    if (d > 0.4 && !(e.pause > 0)) {
      const s = v * dt * (a.form === 'hase' ? (Math.sin(jetzt * 6 + e.seed) > 0.3 ? 3 : 0) : 1);
      e.yaw = winkel(e.yaw + winkel(Math.atan2(dx, dz) - e.yaw) * Math.min(1, dt * 3)); e.x += Math.sin(e.yaw) * s; e.z += Math.cos(e.yaw) * s; e.lauf = clamp(s / dt / (v * 1.5)); e.schritt = (e.schritt || 0) + s * 7;
      if (a.form === 'hase') e.huepf = s > 0 ? Math.abs(Math.sin(jetzt * 9)) * 0.12 : 0;
    } else { e.lauf = 0; if (d <= 0.4) e.ziel2 = { x: e.ox + (R() - 0.5) * 30, z: e.oz + (R() - 0.5) * 30 }; }
    if (e.herde && e.ziel2) { const i = env.tileAt(e.ziel2.x, e.ziel2.z); if (i < 0 || !(e.gew[i] > 0.002) || imHaus(e.ziel2.x, e.ziel2.z, 1)) e.ziel2 = { x: e.ox + (R() - 0.5) * 10, z: e.oz + (R() - 0.5) * 10 }; }
    if (false && a.form === 'kuh') { const i = env.tileAt(e.ziel2.x, e.ziel2.z); if (i < 0 || !env.w().tiles[i].weide) e.ziel2 = { x: e.ox + (R() - 0.5) * 10, z: e.oz + (R() - 0.5) * 10 }; }
    if (a.form === 'fuchs' && e.jung && e.welpe) e.huepf = Math.abs(Math.sin(jetzt * 7 + e.seed)) * 0.15; // Welpen spielen
    e.y = env.hoehe(e.x, e.z);
  }

  // Falter, Libellen, Bienen, Mücken rund um den Hörer
  function kleintiere(dt, z) {
    const w = env.w(), s = w.season, pops = w.pops || {}, hier = z.hier, warm = z.tagF * smooth(4, 14, z.el) * (1 - z.regen) * (1 - clamp(z.wind - 0.6, 0, 1));
    const ih = env.tileAt(hier.x, hier.z), th = ih >= 0 ? w.tiles[ih] : null, m = env.eignung();
    z.fl = th ? th.fl || 0 : 0; z.bienen = ih >= 0 ? clamp(((m.wildbiene || [])[ih] || 0) + ((m.hummel || [])[ih] || 0)) : 0; z.wald = th && (th.t === 'wald' || th.t === 'hecke') ? 1 : 0;
    // Falter über blühenden Flächen
    const arten = Object.keys(FALTER).filter(k => (pops[k] || 0) > 0.5 && (!env.S.SP[k] || !env.S.SP[k].when || env.S.SP[k].when.includes(s)));
    const ziel = warm > 0.3 && arten.length ? Math.min(10, 2 + arten.reduce((n2, k) => n2 + Math.sqrt(pops[k]), 0) * 0.5) : 0;
    W.falter = W.falter.filter(b => Math.hypot(b.x - hier.x, b.z - hier.z) < 45);
    while (W.falter.length < ziel && R() < dt * 2) {
      const an = R() * 6.28, d = 6 + R() * 25, x = hier.x + Math.cos(an) * d, zz = hier.z + Math.sin(an) * d, i = env.tileAt(x, zz);
      if (i < 0 || !(w.tiles[i].fl > 0.1) || w.tiles[i].t === 'wald') { if (R() < 0.7) break; continue; }
      const k = arten[Math.floor(R() * arten.length)];
      W.falter.push({ k: FALTER[k], id: k, x, z: zz, y: env.hoehe(x, zz) + 0.5, gr: FALTER[k].gr, yaw: R() * 6.28, schlag: 0, seed: R() * 100, sitzt: false, zt: R() * 5, vx: 0, vz: 0 });
    }
    if (warm < 0.2) W.falter = W.falter.filter(() => R() > dt * 0.5);
    for (const b of W.falter) {
      b.zt -= dt;
      if (b.sitzt) { if (b.zt < 0 || Math.hypot(b.x - hier.x, b.z - hier.z) < 1.2) { b.sitzt = false; b.zt = 3 + R() * 6; } continue; }
      // taumelnder Flug: kleine Sprünge in alle Richtungen, Neigung zu Blüten
      b.vx = b.vx * 0.9 + (R() - 0.5) * 3 * dt * 10; b.vz = b.vz * 0.9 + (R() - 0.5) * 3 * dt * 10;
      b.x += b.vx * dt; b.z += b.vz * dt; const by = env.hoehe(b.x, b.z); b.y = Math.max(by + 0.15, b.y + (R() - 0.5) * dt * 3 + Math.sin(jetzt * 7 + b.seed) * dt * 0.8); if (b.y > by + 2.5) b.y -= dt;
      b.yaw = Math.atan2(b.vx, b.vz); b.schlag += dt * 22;
      if (b.zt < 0 && R() < dt) { b.sitzt = true; b.y = by + 0.35 + R() * 0.25; b.zt = 2 + R() * 8; }
    }
    // Libellen über dem Wasser im Sommer
    W.libellen = W.libellen || [];
    const wasserNah = env.teiche().find(p => Math.hypot(p.x - hier.x, p.z - hier.z) < 30) || (Math.hypot(env.bachPunkt(hier.x, hier.z).x - hier.x, env.bachPunkt(hier.x, hier.z).z - hier.z) < 25 ? { ...env.bachPunkt(hier.x, hier.z), lvl: env.wasserY(env.bachPunkt(hier.x, hier.z).x, env.bachPunkt(hier.x, hier.z).z), bach: true } : null);
    const lz = s === 1 && warm > 0.3 && wasserNah && (pops.libelle || 0) > 1 ? 3 : 0;
    if (!wasserNah) W.libellen = [];
    while (W.libellen.length < lz) W.libellen.push({ x: wasserNah.x, z: wasserNah.z, y: wasserNah.lvl + 0.8, mitte: wasserNah, yaw: 0, zt: 0, farbe: R() < 0.5 ? '#2a6ad0' : '#3a8a3a', ziel: null });
    if (lz === 0) W.libellen.length = 0;
    for (const l of W.libellen) {
      l.zt -= dt;
      if (!l.ziel || l.zt < 0) { const an = R() * 6.28, d = R() * (l.mitte.bach ? 4 : 7); l.ziel = { x: l.mitte.x + Math.cos(an) * d, z: l.mitte.z + Math.sin(an) * d, y: l.mitte.lvl + 0.3 + R() * 1.2 }; l.zt = 0.6 + R() * 2.5; }
      const dx = l.ziel.x - l.x, dz = l.ziel.z - l.z, dy = l.ziel.y - l.y, d = Math.hypot(dx, dz, dy);
      if (d > 0.05) { const v = Math.min(d, dt * 7); l.x += dx / d * v; l.z += dz / d * v; l.y += dy / d * v; l.yaw = Math.atan2(dx, dz); } // schnelles Zucken, dann Stehen in der Luft
    }
    // Bienen, Hummeln, Schwebfliegen im Vorbeiflug: unruhiger Weg, man sieht und hört sie
    const flugA = warm * [0.7, 1, 0.4, 0][s] * clamp((z.fl || 0) * 3 + (z.bienen || 0) * 0.5);
    if (R() < 0.25 * dt * flugA) {
      const art = ['hummel', 'wildbiene', 'wildbiene', 'schwebfliege'].filter(k => (pops[k] || 0) > 1)[Math.floor(R() * 3)];
      if (art) W.flieger.push(neuerFlug(art, hier));
    }
    if (s === 1 && z.daemm > 0.3 && (pops.hirschkaefer || 0) > 1 && R() < 0.04 * dt) W.flieger.push(neuerFlug('hirschkaefer', hier));
    // Maikäfer: im Mai in der Dämmerung, am Waldrand und über Wiesen mit Bäumen; im Flugjahr schwärmen viele
    const mk = env.S.maikaefer ? env.S.maikaefer(w) : null, mkOrt = z.wald || (ih >= 0 && ((m.maikaefer || [])[ih] || 0) > 0.3);
    if (s === 0 && mk && mkOrt && z.daemm > 0.3 && R() < 2.5 * dt * clamp(mk.flug / 40)) W.flieger.push(neuerFlug('maikaefer', hier));
    W.flieger = W.flieger.filter(f => jetzt < f.t0 + f.dur);
    for (const f of W.flieger) {
      const u = clamp((jetzt - f.t0) / f.dur, 0, 0.9999), k = Math.min(f.pfad.length - 2, Math.floor(u * (f.pfad.length - 1))), uu = u * (f.pfad.length - 1) - k;
      const p0 = f.pfad[k], p1 = f.pfad[k + 1]; f.x = lerp(p0.x, p1.x, uu); f.y = lerp(p0.y, p1.y, uu); f.z = lerp(p0.z, p1.z, uu); f.yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
    }
    // Mückenschwarm in der Dämmerung am Wasser und an Hecken
    const mz = s === 1 && z.daemm > 0.25 && (pops.muecke || 0) > 5 && (wasserNah || (z.wald || 0) > 0.2);
    schwarm.visible = !!mz;
    if (mz) {
      if (!W.mitte || Math.hypot(W.mitte.x - hier.x, W.mitte.z - hier.z) > 25) { const an = R() * 6.28; W.mitte = { x: hier.x + Math.cos(an) * 5, z: hier.z + Math.sin(an) * 5 }; W.mitte.y = env.hoehe(W.mitte.x, W.mitte.z) + 2.2; }
      for (let i = 0; i < SCHWARM; i++) { const ph = jetzt * (2 + (i % 7) * 0.3) + i * 1.7; schwarmPos.set([W.mitte.x + Math.sin(ph) * 0.6 + Math.sin(ph * 2.3) * 0.2, W.mitte.y + Math.sin(ph * 1.7 + i) * 0.45, W.mitte.z + Math.cos(ph * 1.1) * 0.6], i * 3); }
      schwarmGeo.attributes.position.needsUpdate = true;
    }
  }
  function neuerFlug(art, hier) {
    // derselbe unruhige Weg für Bild und Klang
    const dur = 1.6 + R() * 2.8, N = Math.max(6, Math.round(dur * 7)), a = R() * 6.28, d = 1.5 + R() * 3, b = a + 2 + R() * 1.4, d1 = d + R() * 2;
    const x0 = hier.x + Math.cos(a) * d, z0 = hier.z + Math.sin(a) * d, x1 = hier.x + Math.cos(b) * d1, z1 = hier.z + Math.sin(b) * d1, y0 = hier.y - 1.1 + R() * 0.6;
    const v = Array.from({ length: N }, () => (art !== 'hummel') && R() < 0.22 ? 0.05 : 0.3 + R() * 1.4), vs = v.reduce((p, q) => p + q, 0);
    const nx = -(z1 - z0), nz = x1 - x0, nl = Math.hypot(nx, nz) || 1; let u = 0, quer = 0, hoch = 0;
    const pfad = [{ x: x0, y: y0, z: z0, schweben: false }];
    for (let k = 0; k < N; k++) { u += v[k] / vs; quer = quer * 0.75 + (R() - 0.5) * 0.9; hoch = hoch * 0.7 + (R() - 0.5) * 0.35; pfad.push({ x: lerp(x0, x1, u) + nx / nl * quer, z: lerp(z0, z1, u) + nz / nl * quer, y: y0 + hoch, schweben: v[k] < 0.1 }); }
    if (env.summFlug) env.summFlug(art, pfad, dur);
    return { art, pfad, dur, t0: jetzt + 0.05, x: x0, y: y0, z: z0, yaw: 0 };
  }
  // Heuschrecken: wer durchs Gras geht, scheucht sie auf. Manche fliegen mit farbigen Hinterflügeln ein Stück.
  W.hupfer = [];
  function schritt(x, z, yaw) {
    const w = env.w(), s = w.season, i = env.tileAt(x, z); if (!z0 || i < 0) return;
    const t = w.tiles[i]; if (!['wiese', 'brache', 'feucht', 'hecke'].includes(t.t) && !t.weide) return;
    const em = env.eignung(), pops = w.pops || {}, suG = ((em.feldgrille || [])[i] || 0) * ((pops.feldgrille || 0) > 5 ? 1 : 0), suH = ((em.heupferd || [])[i] || 0) * ((pops.heupferd || 0) > 5 ? 1 : 0);
    if (!(s === 1 || s === 2) && !(s === 0 && suG > 0.3)) return;   // im Frühling springen nur die Grillen vor ihre Röhren
    const warm = z0.tagF * smooth(8, 20, z0.el) * (1 - z0.regen) * (s === 1 ? 1 : 0.6); if (warm < 0.3) return;
    const reich = clamp((t.fl || 0) * 1.5 + 0.25 + ((t.water || 0) < 0.4 ? 0.2 : 0));
    for (let k = 0; k < 3; k++) {
      if (R() > 0.45 * reich * warm) continue;
      const vor = 2.6 + R() * 2.5, quer = (R() - 0.5) * 3, px = x - Math.sin(yaw) * vor + Math.cos(yaw) * quer, pz = z - Math.cos(yaw) * vor - Math.sin(yaw) * quer;
      const feucht = t.t === 'feucht' || (t.water || 0) > 0.75, art = feucht ? 'sumpfschrecke' : (s <= 1 && R() < 0.5 * suG) || s === 0 ? 'feldgrille' : s >= 1 && R() < 0.45 * suH ? 'heupferd' : 'heuschrecke';
      const weg = Math.atan2(px - x, pz - z) + (R() - 0.5) * 1.4, fliegt = art === 'heuschrecke' && (t.water || 0) < 0.5 && R() < 0.25, L = fliegt ? 2 + R() * 2.5 : art === 'feldgrille' ? 0.2 + R() * 0.3 : 0.5 + R() * 0.9;
      const gy = env.hoehe(px, pz) + 0.25;
      W.hupfer.push({ art, feucht, x: px, y: gy, z: pz, start: { x: px, y: gy, z: pz }, ziel: { x: px + Math.sin(weg) * L, z: pz + Math.cos(weg) * L }, fu: 0, dauer: fliegt ? 0.9 + R() * 0.5 : 0.35 + R() * 0.15, hoch: fliegt ? 0.5 : 0.25 + R() * 0.3, fliegt, yaw: weg, sitzt: 0,
        farbe: art === 'feldgrille' ? '#1e1a16' : art === 'heupferd' ? '#4f9a36' : R() < 0.6 ? '#6a8a3a' : '#8a7a52', fl: fliegt ? (R() < 0.6 ? '#3a7ad0' : '#d03a2a') : null, t0: jetzt + R() * 0.3 });
      env.schnarren && env.schnarren(px, gy, pz, fliegt);
    }
    if (W.hupfer.length > 40) W.hupfer.splice(0, W.hupfer.length - 40);
  }
  function hupferTakt(dt) {
    W.hupfer = W.hupfer.filter(h => h.sitzt < 3);
    for (const h of W.hupfer) {
      if (jetzt < h.t0) continue;
      if (h.fu < 1) { h.fu = Math.min(1, h.fu + dt / h.dauer); h.x = lerp(h.start.x, h.ziel.x, h.fu); h.z = lerp(h.start.z, h.ziel.z, h.fu); h.y = lerp(h.start.y, env.hoehe(h.ziel.x, h.ziel.z) + 0.25, h.fu) + Math.sin(h.fu * Math.PI) * h.hoch; }
      else h.sitzt += dt;
    }
  }
  function zeichneHupfer(h) {
    const wurzel = rahmen(null, h.x, h.y, h.z, h.fu < 1 ? -0.3 : 0, h.yaw, 0), sp = h.fu < 1 && h.fliegt; _skal(wurzel, h.art === 'heupferd' ? 2.6 : h.art === 'feldgrille' ? 1.8 : 1.6);
    if (h.art === 'heupferd') for (const s of [1, -1]) teil('stab', '#7aa850', wurzel, s * 0.003, 0.008, 0.06, -0.35, s * 0.25, 0, 0.0012, 0.06, 0.0012);   // lange Fühler
    if (h.art === 'feldgrille') teil('kugel', '#141210', wurzel, 0, 0.004, 0.03, 0, 0, 0, 0.011, 0.01, 0.01);   // der dicke Kopf // etwas größer gezeichnet, damit man sie sieht
    teil('stab', h.farbe, wurzel, 0, 0, -0.02, Math.PI / 2, 0, 0, 0.006, 0.045, 0.007);
    teil('kugel', h.farbe, wurzel, 0, 0.002, 0.028, 0, 0, 0, 0.007, 0.008, 0.008);
    for (const s of [1, -1]) {
      teil('blatt', h.farbe, wurzel, s * 0.004, 0.006, 0.0, 0, s > 0 ? 2.4 : Math.PI - 2.4, 0.9, 0.035, 1, 0.006);
      if (sp) teil('blatt', h.fl, wurzel, s * 0.003, 0.004, 0.005, 0, s > 0 ? 0 : Math.PI, Math.sin(jetzt * 70) * 0.7, 0.035, 1, 0.025);
    }
  }
  function ring(x, y, z, g = 1) { W.ringe.push({ x, y, z, t0: jetzt, g }); if (W.ringe.length > 60) W.ringe.shift(); }

  // ---------- Kleinwelt, Pilze, Netze, Spuren ----------
  // Feste Dinge rund um den Hörer, fest je Feld und Jahreszeit, damit sie beim Zurückkommen noch da sind.
  const netzGeo = new THREE.BufferGeometry(), netzMat = new THREE.LineBasicMaterial({ color: 0xe8eef2, transparent: true, opacity: 0.4, depthWrite: false });
  const netzLinien = new THREE.LineSegments(netzGeo, netzMat); netzLinien.frustumCulled = false; gruppe.add(netzLinien);
  const tropfTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(13, 13, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(220,235,245,0.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const tauGeo = new THREE.BufferGeometry(), tauMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.012, map: tropfTex, transparent: true, opacity: 0, depthWrite: false });
  const tau = new THREE.Points(tauGeo, tauMat); tau.frustumCulled = false; gruppe.add(tau);
  W.st = { mitte: null, schl: '', pilze: [], netze: [], netzPlan: [], huegel: [], holz: [], moos: [] }; let ankerMitte = null, ankerStand = ''; W.klein = []; W.spruenge = [];
  function statisch(z) {
    const w = env.w(), s = w.season, hier = z.hier, schl = w.year + ':' + s;
    if (W.st.mitte && W.st.schl === schl && Math.hypot(hier.x - W.st.mitte.x, hier.z - W.st.mitte.z) < 12) return;
    W.st = { mitte: { x: hier.x, z: hier.z }, schl, pilze: [], netze: [], netzPlan: [], huegel: [], holz: [], moos: [] }; ankerMitte = null;
    const m = env.eignung(), pops = w.pops || {}, T = env.T, kr = kronen(), net = [], tauP = [];
    for (let i = 0; i < w.tiles.length; i++) {
      const cx = (i % env.W + 0.5) * T, cz = (Math.floor(i / env.W) + 0.5) * T; if (Math.hypot(cx - hier.x, cz - hier.z) > 60) continue;
      const t = w.tiles[i], r = rng(((w.seed || 1) % 1e6) * 7 + i * 131 + w.year * 17 + s * 5), tx = cx - T / 2, tz = cz - T / 2, su = id => (m[id] || [])[i] || 0;
      const pt = () => { const x = tx + 1 + r() * (T - 2), zz = tz + 1 + r() * (T - 2); return { x, z: zz, y: env.hoehe(x, zz) }; };
      const ok = p => !imHaus(p.x, p.z, 0.5) && Math.hypot(env.bachPunkt(p.x, p.z).x - p.x, env.bachPunkt(p.x, p.z).z - p.z) > 4;
      if ((pops.maulwurf || 0) > 1 && ['wiese', 'brache', 'feucht'].includes(t.t)) { const n = Math.floor(su('maulwurf') * 7 * Math.min(1, pops.maulwurf / 30)); for (let k = 0; k < n; k++) { const p = pt(); if (ok(p)) W.st.huegel.push({ art: 'maulwurf', ...p, gr: 0.2 + r() * 0.15 }); } }
      if ((pops.feldhamster || 0) > 0.3 && (t.garten || ['acker', 'brache', 'wiese'].includes(t.t))) { const n = Math.floor(su('feldhamster') * 4 * Math.min(1, pops.feldhamster / 3) + r()); for (let k = 0; k < n; k++) { const p = pt(); if (ok(p)) W.st.huegel.push({ art: 'feldhamster', ...p, gr: 0.25 + r() * 0.1 }); } }   // v0.85: Baue mit Erde aus der Tiefe
      if ((pops.ameise || 0) > 50 && ['wald', 'brache', 'hecke', 'wiese'].includes(t.t) && r() < su('ameise') * (t.t === 'wiese' ? 0.3 : 0.8)) { const p = pt(); if (ok(p)) W.st.huegel.push({ art: 'ameise', ...p, gr: t.t === 'wald' ? 0.5 + r() * 0.4 : 0.2 + r() * 0.15, wald: t.t === 'wald' }); }
      if ((pops.wildschwein || 0) > 0.5 && ['wald', 'wiese', 'brache', 'feucht'].includes(t.t) && r() < su('wildschwein') * 0.8) { const p = pt(); if (ok(p)) W.st.huegel.push({ art: 'wildschwein', ...p, gr: 0.6 + r() * 0.8, yaw: r() * 6.28 }); }
      // Moose und Flechten (Kern 0.81): so viele, wie der Kern hier wachsen lässt, fest an ihrem Platz über die Jahreszeiten
      const mf = env.S.moosFlechten ? env.S.moosFlechten(w, i) : null;
      if (mf) { const rm = rng(((w.seed || 1) % 1e6) * 13 + i * 977 + 4242), ptM = () => { const x = tx + 1 + rm() * (T - 2), zz = tz + 1 + rm() * (T - 2); return { x, z: zz, y: env.hoehe(x, zz) }; };
        const gruen = () => ['#56762a', '#4a6a26', '#668a32', '#5e7e2c'][Math.floor(rm() * 4)], imFeld = c => c.x >= tx && c.x < tx + T && c.z >= tz && c.z < tz + T;
        if (mf.bodenmoos > 0.12) for (let k = 0, n = Math.round(mf.bodenmoos * 12); k < n; k++) { const p = ptM(), gr = 0.35 + rm() * 0.8, f = gruen(), yaw = rm() * 6.28; if (ok(p)) W.st.moos.push({ id: 'bodenmoos', art: 'teppich', ...p, gr, f, yaw }); }
        if (mf.baummoos > 0.25) {
          for (const o of (env.totholz ? env.totholz() : []).filter(o => o.i === i && o.typ === 'stamm')) for (let k = 0, n = Math.round(mf.baummoos * 6); k < n; k++) { const u = (rm() - 0.5) * o.len * 0.85, x = o.x + Math.cos(o.rot) * u, zz = o.z - Math.sin(o.rot) * u, gr = o.dick * (1 + rm() * 0.8), f = gruen(); W.st.moos.push({ id: 'baummoos', art: 'polster', x, z: zz, y: (o.y || env.hoehe(x, zz) + o.dick) + o.dick * 0.7, gr, f, yaw: -o.rot }); }
          if (mf.baummoos > 0.4) for (const b of kr.filter(c => c.h > 5 && imFeld(c))) { const ja = rm() < mf.baummoos * 0.6, a = rm() * 6.28, rad = 0.14 + b.h * 0.011, hh = rm(), gr = 0.18 + rm() * 0.12, f = gruen(); if (ja) W.st.moos.push({ id: 'baummoos', art: 'fuss', x: b.x + Math.cos(a) * rad, z: b.z + Math.sin(a) * rad, y: env.hoehe(b.x, b.z) + 0.25 + hh * 0.6 * mf.baummoos, gr, f, yaw: -a }); }
          if (t.t === 'bach') for (let k = 0, n = Math.round(mf.baummoos * 7); k < n; k++) { const p = ptM(), gr = 0.25 + rm() * 0.35, f = gruen(), yaw = rm() * 6.28, bp = env.bachPunkt(p.x, p.z), d = Math.hypot(bp.x - p.x, bp.z - p.z); if (d < 1.6 || d > 4.5 || imHaus(p.x, p.z, 0.5)) continue; W.st.moos.push({ id: 'baummoos', art: 'stein', ...p, gr, f, yaw }); }   // bemooste Steine am Ufer
        }
        if (mf.bartflechte > 0.3) for (const b of kr.filter(c => c.h > 6 && imFeld(c))) { const ja = rm() < mf.bartflechte * 0.5, n = 1 + Math.floor(rm() * 2); for (let k = 0; k < n; k++) { const a = rm() * 6.28, d = 0.6 + rm() * 1.2, hh = rm(), gr = 0.18 + rm() * 0.14; if (ja) W.st.moos.push({ id: 'bartflechte', art: 'bart', x: b.x + Math.cos(a) * d, z: b.z + Math.sin(a) * d, y: env.hoehe(b.x, b.z) + b.h * (0.35 + hh * 0.2), gr, f: '#b4c09c', yaw: a }); } }
        if (mf.lungenflechte > 0.2) for (const b of kr.filter(c => c.h > 8 && imFeld(c))) { const ja = rm() < mf.lungenflechte * 0.6, n = 2 + Math.floor(rm() * 3); for (let k = 0; k < n; k++) { const a = rm() * 6.28, rad = 0.14 + b.h * 0.011, hh = rm(), gr = 0.1 + rm() * 0.1; if (ja) W.st.moos.push({ id: 'lungenflechte', art: 'scheibe', x: b.x + Math.cos(a) * rad, z: b.z + Math.sin(a) * rad, y: env.hoehe(b.x, b.z) + 1 + hh * 2, gr, f: w.season === 1 && rm() < 0.4 ? '#8a7a4a' : '#6e8a44', yaw: -a }); } }   // v0.86: lappige Blätter an alten Stämmen; trocken braun
        if (mf.gelbflechte > 0.22) for (const b of kr.filter(c => c.h > 2 && imFeld(c))) { const ja = rm() < mf.gelbflechte, n = 2 + Math.floor(rm() * 3); for (let k = 0; k < n; k++) { const a = rm() * 6.28, rad = 0.1 + b.h * 0.011, hh = rm(), gr = 0.05 + rm() * 0.05; if (ja) W.st.moos.push({ id: 'gelbflechte', art: 'scheibe', x: b.x + Math.cos(a) * rad, z: b.z + Math.sin(a) * rad, y: env.hoehe(b.x, b.z) + 0.7 + hh * 1.3, gr, f: '#e0b024', yaw: -a }); } }
      }
      if (s === 2) {
        // Pilze an Bäumen und auf Holz zeigt das 3D dort, wo der Kern sie wachsen lässt (pilze.js), und das Totholz liegt in den Zellen, die der Kern dafür hat (tal3d.js). Hier bleiben nur die Saftlinge im Gras.
        if ((pops.saftlinge || 0) > 1 && ['wiese', 'brache'].includes(t.t) && su('saftlinge') > 0.05) { const n = Math.round(su('saftlinge') * 5); for (let k = 0; k < n; k++) { const p = pt(), farbe = ['#d8301e', '#e8782a', '#e8c030', '#6a9a3a'][Math.floor(r() * 4)]; for (let j = 0, c = 3 + Math.floor(r() * 5); j < c; j++) { const x = p.x + (r() - 0.5) * 0.8, zz = p.z + (r() - 0.5) * 0.8; W.st.pilze.push({ id: 'saftlinge', art: 'saft', farbe, x, z: zz, y: env.hoehe(x, zz), gr: 0.6 + r() * 0.6 }); } } }
      }
      if ((s === 1 || s === 2) && (pops.kreuzspinne || 0) > 10 && su('kreuzspinne') > 0.05) {
        const n = Math.min(4, Math.round(su('kreuzspinne') * 5 * (s === 2 ? 1.3 : 0.7))), str = kr.filter(c => c.h < 5 && c.x >= tx && c.x < tx + T && c.z >= tz && c.z < tz + T);
        for (let k = 0; k < n; k++) {
          // nur der Ort; woran das Netz hängt, entscheidet sich erst in der Nähe, wo die echten Pflanzen stehen
          let p; if (str.length && r() < 0.7) { const b = str[Math.floor(r() * str.length)], a = r() * 6.28; p = { x: b.x + Math.cos(a) * 1.1, z: b.z + Math.sin(a) * 1.1 }; } else p = pt();
          W.st.netzPlan.push({ x: p.x, z: p.z, seed: Math.floor(r() * 1e9) });
        }
      }
    }
  }
  // Netze zwischen echten Halmen, Stängeln und Zweigen: zwei Halte, dazwischen das Rad, Rahmenfäden bis an die Pflanze
  function netzeAnkern(z) {
    const hier = z.hier, st = env.pflStand ? env.pflStand() : '';
    if (!env.pflanzen || (ankerMitte && st === ankerStand && Math.hypot(hier.x - ankerMitte.x, hier.z - ankerMitte.z) < 1)) return;
    ankerMitte = { x: hier.x, z: hier.z }; ankerStand = st; let neu = false;
    for (const pl of W.st.netzPlan) {
      // einmal verankert, bleibt das Netz, wo es ist; wo nichts zu finden war, wird es aus der Nähe noch einmal versucht
      const d = Math.hypot(pl.x - hier.x, pl.z - hier.z); if (pl.netz || d > 9 || (pl.fehl !== undefined && d > pl.fehl - 3)) continue;
      pl.netz = netzFinden(pl); if (pl.netz) neu = true; else pl.fehl = d;
    }
    if (!neu) return;
    const net = [], tauP = []; W.st.netze = [];
    for (const pl of W.st.netzPlan) if (pl.netz) { const n = pl.netz; W.st.netze.push({ x: n.c.x, y: n.c.y, z: n.c.z, rad: n.rad, yaw: n.yaw }); netzBauen(net, tauP, n.c, n.rad, n.yaw, rng(pl.seed + 7), n.anker); }
    netzGeo.setAttribute('position', new THREE.Float32BufferAttribute(net, 3)); tauGeo.setAttribute('position', new THREE.Float32BufferAttribute(tauP, 3));
  }
  function netzFinden(pl) {
    const r = rng(pl.seed), boden = env.hoehe(pl.x, pl.z), H = [];
    for (const p of env.pflanzen(pl.x, pl.z, 1.3)) if (p.h >= 0.4) H.push({ k: p, x: p.x, z: p.z, lo: p.y + p.h * 0.45, hi: p.y + p.h * 0.95 });
    if (env.kerne) for (const c of env.kerne(pl.x, pl.z, 1.8)) if (c.y - boden < 2.2 && c.y - boden > 0.25) H.push({ c, x: c.x, z: c.z, lo: c.y - c.r * 0.5, hi: c.y + c.r * 0.3 });
    if (H.length < 2) return null; // nichts, woran es hängen könnte: hier spannt keine Spinne
    H.sort((a, b) => Math.hypot(a.x - pl.x, a.z - pl.z) - Math.hypot(b.x - pl.x, b.z - pl.z));
    const A = H[0]; let B = null, bw = -1;
    for (const h of H.slice(1)) { const d = Math.hypot(h.x - A.x, h.z - A.z), ueber = Math.min(A.hi, h.hi) - Math.max(A.lo, h.lo); if (d < 0.22 || d > (h.c || A.c ? 1.3 : 0.9) || ueber < 0.08) continue; const wert = ueber + r() * 0.15 - Math.abs(d - 0.5) * 0.3; if (wert > bw) { bw = wert; B = h; } }
    if (!B) return null;
    const mitte = { x: (A.x + B.x) / 2, y: (Math.max(A.lo, B.lo) + Math.min(A.hi, B.hi)) / 2, z: (A.z + B.z) / 2 };
    const halt = (h, u0, u1) => { if (h.k) return env.punktAuf(h.k, u0, u1, r, mitte); const dx = mitte.x - h.x, dy = mitte.y - h.c.y, dz = mitte.z - h.c.z, d = Math.hypot(dx, dy, dz) || 1; return { x: h.x + dx / d * h.c.r * 0.7, y: h.c.y + dy / d * h.c.r * 0.7, z: h.z + dz / d * h.c.r * 0.7 }; };
    const a = halt(A, 0.5, 0.95), b = halt(B, 0.5, 0.95); if (!a || !b) return null;
    const ab = Math.hypot(b.x - a.x, b.z - a.z), rad = Math.min(0.26, ab * 0.36); if (rad < 0.07) return null;
    const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - rad * 0.15, z: (a.z + b.z) / 2 }, yaw = Math.atan2(-(b.z - a.z), b.x - a.x);
    const unten = halt(r() < 0.5 ? A : B, 0.15, 0.45) || { x: c.x, y: env.hoehe(c.x, c.z), z: c.z };
    return { c, rad, yaw, anker: [a, b, unten] };
  }
  function netzBauen(net, tauP, c, rad, yaw, r, anker) {
    const ux = Math.cos(yaw), uz = -Math.sin(yaw), N = 14 + Math.floor(r() * 6), lang = Array.from({ length: N }, () => 0.8 + r() * 0.35);
    const fak = a => { const u = ((a / 6.283) % 1 + 1) % 1 * N, k = Math.floor(u) % N; return lerp(lang[k], lang[(k + 1) % N], u - Math.floor(u)); }; // unregelmäßiger Rahmen
    const P = (a, d) => { d *= fak(a); return [c.x + ux * Math.cos(a) * d, c.y + Math.sin(a) * d - (d / rad) * (d / rad) * 0.02, c.z + uz * Math.cos(a) * d]; };
    for (let k = 0; k < N; k++) { const a = k / N * 6.283 + (r() - 0.5) * 0.12, a2 = (k + 1) / N * 6.283; net.push(...P(a, rad * 0.06), ...P(a, rad), ...P(a, rad), ...P(a2, rad)); }
    const W2 = 8 + Math.floor(r() * 4); let prev = null;
    for (let k = 0; k <= N * W2; k++) { const a = k / N * 6.283 + 0.2, q = P(a, rad * (0.14 + 0.82 * k / (N * W2))); if (prev) net.push(...prev, ...q); if (prev && r() < 0.45) { const t = r(); tauP.push(lerp(prev[0], q[0], t), lerp(prev[1], q[1], t) - 0.002, lerp(prev[2], q[2], t)); } prev = q; }
    for (const h of anker) { const u = (h.x - c.x) * ux + (h.z - c.z) * uz, a = Math.atan2(h.y - c.y, u), q = P(a, rad); net.push(...q, h.x, h.y, h.z); } // Rahmenfäden bis an die Pflanze
  }
  function zeichneStatisch(z) {
    const hier = z.hier, w = env.w();
    for (const h of W.st.huegel) {
      if (Math.hypot(h.x - hier.x, h.z - hier.z) > 55) continue;
      if (h.art === 'maulwurf') teil('kugel', w.season === 3 ? '#e8ecee' : '#4a3a2a', null, h.x, h.y - h.gr * 0.15, h.z, 0, 0, 0, h.gr, h.gr * 0.45, h.gr);
      else if (h.art === 'feldhamster') { teil('kugel', w.season === 3 ? '#e8ecee' : '#b8a078', null, h.x, h.y - h.gr * 0.2, h.z, 0, 0, 0, h.gr, h.gr * 0.25, h.gr); teil('kugel', '#1a140e', null, h.x + h.gr * 0.45, h.y + 0.004, h.z, 0, 0, 0, 0.05, 0.012, 0.05); }
      else if (h.art === 'ameise') teil('kegel', h.wald ? '#6a5236' : '#7a6a4a', null, h.x, h.y - 0.05, h.z, 0, 0, 0, h.gr * 1.1, h.gr, h.gr * 1.1);
      else teil('kugel', '#3a2a1e', null, h.x, h.y - 0.08, h.z, 0, h.yaw, 0, h.gr, 0.1, h.gr * 0.6);
    }
    for (const L of W.st.holz) { if (Math.hypot(L.x - hier.x, L.z - hier.z) > 50) continue; teil('stab', '#5a4a3a', null, L.x - Math.sin(L.yaw) * L.L / 2, L.y + L.r * 0.7, L.z - Math.cos(L.yaw) * L.L / 2, Math.PI / 2, L.yaw, 0, L.r, L.L, L.r); }
    for (const p of W.st.pilze) {
      if (Math.hypot(p.x - hier.x, p.z - hier.z) > 30) continue; const g = p.gr;
      switch (p.art) {
        case 'fliegen': teil('stab', '#f2eee4', null, p.x, p.y, p.z, 0, 0, 0, 0.012 * g, 0.12 * g, 0.012 * g); teil('kugel', '#d82a1a', null, p.x, p.y + 0.12 * g, p.z, 0, 0, 0, 0.06 * g, 0.03 * g, 0.06 * g); for (let k = 0; k < 4; k++) teil('kugel', '#f4f0e8', null, p.x + Math.cos(k * 1.7) * 0.03 * g, p.y + 0.145 * g, p.z + Math.sin(k * 1.7) * 0.03 * g, 0, 0, 0, 0.007 * g, 0.004 * g, 0.007 * g); break;
        case 'stein': teil('kugel', '#e8dcc0', null, p.x, p.y + 0.04 * g, p.z, 0, 0, 0, 0.025 * g, 0.05 * g, 0.025 * g); teil('kugel', '#7a4a28', null, p.x, p.y + 0.1 * g, p.z, 0, 0, 0, 0.065 * g, 0.035 * g, 0.065 * g); break;
        case 'pfiffer': teil('kegel', '#e8b040', null, p.x, p.y + 0.06 * g, p.z, Math.PI, 0, 0, 0.035 * g, 0.06 * g, 0.035 * g); teil('kugel', '#e8b040', null, p.x, p.y + 0.06 * g, p.z, 0, 0, 0, 0.035 * g, 0.008 * g, 0.035 * g); break;
        case 'saft': teil('stab', p.farbe, null, p.x, p.y, p.z, 0, 0, 0, 0.004 * g, 0.04 * g, 0.004 * g); teil('kugel', p.farbe, null, p.x, p.y + 0.04 * g, p.z, 0, 0, 0, 0.018 * g, 0.012 * g, 0.018 * g); break;
        default: teil('kugel', p.art === 'schwefel' ? '#e8c030' : '#b89870', null, p.x, p.y, p.z, 0, p.yaw || 0, 0, 0.09 * g, 0.022 * g, 0.06 * g);
      }
    }
    for (const m of W.st.moos) {   // Moose und Flechten
      if (Math.hypot(m.x - hier.x, m.z - hier.z) > ({ teppich: 35, stein: 35, polster: 28, fuss: 25, bart: 18, scheibe: 15 }[m.art] || 25)) continue; const g = m.gr;
      if (m.art === 'teppich') teil('kugel', m.f, null, m.x, m.y - 0.02, m.z, 0, m.yaw, 0, g, 0.06, g * 0.75);
      else if (m.art === 'stein') { teil('kugel', '#7c7a72', null, m.x, m.y + g * 0.2, m.z, 0, m.yaw, 0, g, g * 0.6, g * 0.8); teil('kugel', m.f, null, m.x, m.y + g * 0.45, m.z, 0, m.yaw, 0, g * 0.95, g * 0.4, g * 0.75); }
      else if (m.art === 'polster') teil('kugel', m.f, null, m.x, m.y, m.z, 0, m.yaw, 0, g * 0.9, g * 0.35, g * 0.8);
      else if (m.art === 'fuss') teil('kugel', m.f, null, m.x, m.y, m.z, 0, m.yaw, 0, g * 0.6, g, g * 0.6);
      else if (m.art === 'bart') teil('stab', m.f, null, m.x, m.y - g * 0.5, m.z, 0.08, m.yaw, 0, 0.018, g, 0.012);
      else if (m.art === 'scheibe') teil('kugel', m.f, null, m.x, m.y, m.z, 0, m.yaw, 0, 0.012, g, g);
    }
    for (const nz of W.st.netze) { if (Math.hypot(nz.x - hier.x, nz.z - hier.z) > 12) continue; const wu = rahmen(null, nz.x, nz.y, nz.z, 0, nz.yaw, 0); teil('kugel', '#8a6a3a', wu, 0, -0.006, 0.002, 0, 0, 0, 0.006, 0.008, 0.005); teil('kugel', '#6a4a2a', wu, 0, 0.004, 0.002, 0, 0, 0, 0.003, 0.003, 0.003); for (let k = 0; k < 8; k++) teil('stab', '#5a3a1a', wu, 0, 0, 0.002, 0, 0, (k < 4 ? 1 : -1) * (0.6 + (k % 4) * 0.45), 0.0006, 0.014, 0.0006); }
    const morgen = z.h < 10.5 && z.h > 5 && (z.s === 2 || z.s === 1), nass = z.regen > 0.05 || z.nebel > 0.2 || morgen;
    tau.visible = netzLinien.visible = W.st.netze.length > 0; tauMat.opacity = nass ? 0.9 : 0; netzMat.opacity = nass ? 0.55 : 0.3;
  }
  // Kleinwelt: nur wer sich hinhockt, sieht sie
  let kleinMitte = null, kleinT = 0;
  function kleinwelt(dt, z) {
    const w = env.w(), s = w.season, pops = w.pops || {}, hier = z.hier;
    if (!z.hockt) { W.klein = []; kleinMitte = null; return; }
    kleinT -= dt;
    if (!kleinMitte || Math.hypot(hier.x - kleinMitte.x, hier.z - kleinMitte.z) > 1.5 || kleinT < 0) {
      kleinMitte = { x: hier.x, z: hier.z }; kleinT = 25;
      const i = env.tileAt(hier.x, hier.z), t = i >= 0 ? w.tiles[i] : null, m = env.eignung(), su = id => i >= 0 ? ((m[id] || [])[i] || 0) : 0;
      const nass = z.regen > 0.05 || z.nebel > 0.2 || z.tagF < 0.3 || (t && (t.water || 0) > 0.7);
      const da = id => (pops[id] || 0) > 1 && (!env.S.SP[id] || !env.S.SP[id].when || env.S.SP[id].when.includes(s));
      const L = [], vor = () => { const a = Math.atan2(hier.fx, hier.fz) + (R() - 0.5) * 1.3, d = 0.5 + R() * 2; const x = hier.x + Math.sin(a) * d, zz = hier.z + Math.cos(a) * d; return { x, z: zz, y: env.hoehe(x, zz) }; };
      if (da('springschwanz') && t && ['wald', 'hecke', 'brache', 'feucht'].includes(t.t)) { const mf = env.S.moosFlechten ? env.S.moosFlechten(w, i) : null, moos = mf ? Math.max(mf.bodenmoos, mf.baummoos * 0.6) : 0; for (let k = 0, n = Math.round(2 + moos * 8 * (nass ? 1.3 : 0.8)); k < n; k++) L.push({ id: 'springschwanz', ...vor(), yaw: R() * 6.28, hupf: R() * 3, farbe: R() < 0.5 ? '#5a6a6e' : '#8a7a5a' }); }   // im Moos und in feuchter Streu springen Springschwänze
      if (da('laufkaefer')) for (let k = 0, n = 1 + Math.floor(R() * (z.tagF < 0.4 ? 4 : 2)); k < n; k++) L.push({ id: 'laufkaefer', ...vor(), yaw: R() * 6.28, v: 0.12 + R() * 0.1, farbe: R() < 0.3 ? '#2a4a3a' : '#16161a' });
      // wer klettert, sitzt auf einer echten Pflanze vor dir
      const pf = env.pflanzen ? env.pflanzen(hier.x + hier.fx * 1.4, hier.z + hier.fz * 1.4, 1.5).filter(p => Math.hypot(p.x - hier.x, p.z - hier.z) > 0.35) : [];
      const aufPflanze = (u0, u1, minH, lieber) => { let L2 = pf.filter(p => p.h >= minH); if (lieber) { const L3 = L2.filter(p => lieber.includes(p.id)); if (L3.length) L2 = L3; } if (!L2.length) return null; const p = L2[Math.floor(R() * L2.length)], q = env.punktAuf(p, u0, u1, R); return q && { ...q, pflanze: p }; };
      if (da('marienkaefer') && z.tagF > 0.4) for (let k = 0, n = R() < su('marienkaefer') + 0.3 ? 1 + Math.floor(R() * 2) : 0; k < n; k++) { const q = aufPflanze(0.45, 1, 0.12); if (q) L.push({ id: 'marienkaefer', x: q.x, y: q.y, z: q.z, yaw: R() * 6.28 }); }
      if (da('blattlaus') && R() < 0.6) { const q = aufPflanze(0.6, 0.92, 0.3, ['brennnessel', 'rainfarn', 'kohldistel', 'g_bohne', 'g_kohl', 'holunder']); if (q) { L.push({ id: 'blattlaus', x: q.x, y: q.y, z: q.z });
        if (da('ameise')) for (let k = 0; k < 2; k++) { const u = env.punktAuf(q.pflanze, 0.1, 0.4, R); if (u) L.push({ id: 'ameise', aufStengel: true, a: u, b: q, x: u.x, y: u.y, z: u.z, u: R(), v: 0.03 + R() * 0.02 }); } } }
      const hg = W.st.huegel.find(h => h.art === 'ameise' && Math.hypot(h.x - hier.x, h.z - hier.z) < 6);
      if (da('ameise')) { if (hg) { const a = R() * 6.28, zx = hg.x + Math.cos(a) * 3, zz = hg.z + Math.sin(a) * 3; for (let k = 0; k < 30; k++) L.push({ id: 'ameise', strasse: { x0: hg.x, z0: hg.z, x1: zx, z1: zz }, u: R(), richt: R() < 0.5 ? 1 : -1, v: 0.05 + R() * 0.03, quer: (R() - 0.5) * 0.06, x: hg.x, z: hg.z, y: hg.y }); } else for (let k = 0; k < 4; k++) L.push({ id: 'ameise', ...vor(), yaw: R() * 6.28, v: 0.04 + R() * 0.03 }); }
      if (da('regenwurm') && nass && t && ['wiese', 'acker', 'brache', 'feucht'].includes(t.t)) for (let k = 0, n = 1 + Math.floor(R() * 3); k < n; k++) L.push({ id: 'regenwurm', ...vor(), yaw: R() * 6.28, v: 0.01 });
      if (da('zecke') && ((t && ['wald', 'hecke', 'brache'].includes(t.t)) || su('zecke') > 0.5)) for (let k = 0, n = R() < 0.6 ? 1 + Math.floor(R() * 2) : 0; k < n; k++) { const q = aufPflanze(0.85, 1, 0.2); if (q) L.push({ id: 'zecke', x: q.x, y: q.y, z: q.z }); } // wartet ganz oben an der Spitze
      if (da('schnecke') && nass) for (let k = 0, n = 1 + Math.floor(R() * 2); k < n; k++) L.push({ id: 'schnecke', ...vor(), yaw: R() * 6.28, v: 0.004 });
      if (da('feldmaus') && R() < 0.35) { const p = vor(); L.push({ id: 'feldmaus', ...p, yaw: R() * 6.28, v: 1.2, t0: jetzt + R() * 8 }); }
      W.klein = L;
    }
    for (const k of W.klein) {
      if (k.strasse) { const S2 = k.strasse; k.u += k.richt * k.v * dt / 3; if (k.u > 1 || k.u < 0) { k.richt = -k.richt; k.u = clamp(k.u); } k.x = lerp(S2.x0, S2.x1, k.u) + Math.sin(k.u * 20 + k.quer * 50) * 0.04; k.z = lerp(S2.z0, S2.z1, k.u) + k.quer; k.y = env.hoehe(k.x, k.z) + 0.003; k.yaw = Math.atan2(S2.x1 - S2.x0, S2.z1 - S2.z0) + (k.richt < 0 ? Math.PI : 0); continue; }
      if (k.aufStengel) { k.u = (k.u + k.v * dt * 2) % 1; const f = 1 - Math.abs(k.u * 2 - 1); k.x = lerp(k.a.x, k.b.x, f); k.y = lerp(k.a.y, k.b.y, f); k.z = lerp(k.a.z, k.b.z, f); continue; } // hinauf zu den Läusen und wieder hinab
      if (k.id === 'feldmaus') { if (jetzt < k.t0) continue; k.weg = (k.weg || 0) + k.v * dt; k.x += Math.sin(k.yaw) * k.v * dt; k.z += Math.cos(k.yaw) * k.v * dt; k.y = env.hoehe(k.x, k.z); if (k.weg > 2.5) k.fort = true; continue; }
      if (k.v) { if (R() < dt * 0.5) k.yaw += (R() - 0.5) * 2; const sp = k.id === 'laufkaefer' && Math.sin(jetzt * 2 + k.yaw * 9) < -0.3 ? 0 : k.v; k.x += Math.sin(k.yaw) * sp * dt; k.z += Math.cos(k.yaw) * sp * dt; k.y = env.hoehe(k.x, k.z) + 0.003; }
    }
  }
  function zeichneKlein() {
    const S2 = 1.6; // etwas größer gezeichnet, sonst bleibt es unsichtbar
    for (const k of W.klein) {
      if (k.fort || (k.t0 && jetzt < k.t0)) continue;
      switch (k.id) {
        case 'laufkaefer': { const w0 = rahmen(null, k.x, k.y, k.z, 0, k.yaw, 0); teil('kugel', k.farbe, w0, 0, 0.004 * S2, 0, 0, 0, 0, 0.005 * S2, 0.003 * S2, 0.01 * S2); teil('kugel', k.farbe, w0, 0, 0.004 * S2, 0.011 * S2, 0, 0, 0, 0.003 * S2, 0.0025 * S2, 0.003 * S2); for (let j = 0; j < 6; j++) teil('stab', '#111', w0, (j % 2 ? 1 : -1) * 0.004 * S2, 0.002 * S2, (Math.floor(j / 2) - 1) * 0.005 * S2, 0, 0, (j % 2 ? -1 : 1) * (1.2 + Math.sin(jetzt * 30 + j) * 0.3), 0.0005 * S2, 0.008 * S2, 0.0005 * S2); break; }
        case 'springschwanz': { const u = ((jetzt + k.hupf) % 2.6) / 2.6, h = u < 0.12 ? Math.sin(u / 0.12 * Math.PI) * 0.05 : 0, dx = u < 0.12 ? (u / 0.12) * 0.05 : 0.05;   // ab und zu ein Sprung mit der Sprunggabel
          if (u >= 0.12 && u < 0.13 && !k.sprung) { k.x += Math.sin(k.yaw) * 0.05; k.z += Math.cos(k.yaw) * 0.05; k.yaw += (R() - 0.5) * 2; k.sprung = true; } if (u > 0.5) k.sprung = false;
          teil('kugel', k.farbe, null, k.x + Math.sin(k.yaw) * (u < 0.12 ? dx : 0), k.y + 0.002 + h, k.z + Math.cos(k.yaw) * (u < 0.12 ? dx : 0), 0, k.yaw, 0, 0.0012 * S2, 0.001 * S2, 0.0022 * S2); break; }
        case 'marienkaefer': teil('kugel', '#d8201a', null, k.x, k.y + 0.003, k.z, 0, k.yaw, 0, 0.0045 * S2, 0.003 * S2, 0.005 * S2); teil('kugel', '#111', null, k.x + Math.sin(k.yaw) * 0.006 * S2, k.y + 0.003, k.z + Math.cos(k.yaw) * 0.006 * S2, 0, 0, 0, 0.002 * S2, 0.002 * S2, 0.002 * S2); for (let j = 0; j < 4; j++) teil('kugel', '#111', null, k.x + Math.cos(j * 1.6 + k.yaw) * 0.0025 * S2, k.y + 0.0055 * S2, k.z + Math.sin(j * 1.6 + k.yaw) * 0.0025 * S2, 0, 0, 0, 0.0012 * S2, 0.0008 * S2, 0.0012 * S2); break;
        case 'blattlaus': for (let j = 0; j < 12; j++) teil('kugel', '#8ac04a', null, k.x + Math.cos(j * 2.4) * 0.0035, k.y + (j - 6) * 0.003, k.z + Math.sin(j * 2.4) * 0.0035, 0, 0, 0, 0.0015 * S2, 0.0012 * S2, 0.002 * S2); break;
        case 'ameise': { if (k.aufStengel) { teil('kugel', '#2a1a12', null, k.x + 0.003, k.y, k.z, 0, 0, 0, 0.0015 * S2, 0.004 * S2, 0.0015 * S2); break; } const w0 = rahmen(null, k.x, k.y, k.z, 0, k.yaw, 0); teil('kugel', '#2a1a12', w0, 0, 0.0015, -0.002 * S2, 0, 0, 0, 0.0015 * S2, 0.0012 * S2, 0.0022 * S2); teil('kugel', '#2a1a12', w0, 0, 0.0015, 0.002 * S2, 0, 0, 0, 0.001 * S2, 0.001 * S2, 0.0013 * S2); break; }
        case 'regenwurm': for (let j = 0; j < 7; j++) { const ph = jetzt * 1.5 + j * 0.6; teil('kugel', '#b87a6a', null, k.x + Math.sin(k.yaw) * j * 0.012 + Math.cos(k.yaw) * Math.sin(ph) * 0.004, k.y + 0.002, k.z + Math.cos(k.yaw) * j * 0.012 - Math.sin(k.yaw) * Math.sin(ph) * 0.004, 0, k.yaw, 0, 0.0035, 0.003, 0.008); } break;
        case 'zecke': teil('kugel', '#3a2418', null, k.x, k.y + 0.003, k.z, 0, 0, 0, 0.0018 * S2, 0.0012 * S2, 0.0025 * S2); for (const sd of [1, -1]) teil('stab', '#3a2418', null, k.x + sd * 0.001, k.y + 0.004, k.z, 0, 0, sd * (0.5 + Math.sin(jetzt * 6) * 0.4), 0.0004, 0.006, 0.0004); break;
        case 'schnecke': { const w0 = rahmen(null, k.x, k.y, k.z, 0, k.yaw, 0); teil('kugel', '#b8a888', w0, 0, 0.003, 0.006, 0, 0, 0, 0.004 * S2, 0.0025 * S2, 0.012 * S2); teil('kugel', '#8a5a2a', w0, 0, 0.009 * S2, 0, 0, 0, 0, 0.007 * S2, 0.007 * S2, 0.005 * S2); for (const sd of [1, -1]) teil('stab', '#a89878', w0, sd * 0.0015, 0.004, 0.016 * S2, -0.5, 0, sd * 0.3, 0.0006, 0.008, 0.0006); break; }
        case 'feldmaus': { const w0 = rahmen(null, k.x, k.y, k.z, 0, k.yaw, 0); teil('kugel', '#7a5e44', w0, 0, 0.02, 0, 0, 0, 0, 0.02, 0.018, 0.04); teil('kugel', '#7a5e44', w0, 0, 0.025, 0.04, 0, 0, 0, 0.014, 0.014, 0.016); teil('stab', '#8a6a5a', w0, 0, 0.015, -0.035, -1.4, 0, 0, 0.002, 0.05, 0.002); break; }
      }
    }
    // Fische, die springen
    W.spruenge = W.spruenge.filter(sp => jetzt < sp.t0 + 0.7);
    for (const sp of W.spruenge) { if (jetzt < sp.t0) continue; const u = (jetzt - sp.t0) / 0.7, wu = rahmen(null, sp.x + Math.sin(sp.yaw) * u * sp.gr * 2, sp.y + Math.sin(u * Math.PI) * sp.gr * 1.4, sp.z + Math.cos(sp.yaw) * u * sp.gr * 2, (u - 0.5) * 2.2, sp.yaw, 0); teil('kugel', sp.id === 'hecht' ? '#6a7a4a' : '#a8b0a8', wu, 0, 0, 0, 0, 0, 0, sp.gr * 0.12, sp.gr * 0.18, sp.gr * 0.5); teil('blatt', '#8a9488', wu, 0, 0, -sp.gr * 0.45, 0, Math.PI / 2, 0, sp.gr * 0.2, 1, sp.gr * 0.2); }
  }
  // Was gerade zu beobachten ist: Tiere, Kleine, Pilze, Netze, Spuren
  function beobachtbar() {
    const out = [];
    for (const e of W.liste) if (!e.weit && !e.versteckt && e.a.form !== 'unsichtbar') { const g = (SZ[e.id] || e.a.gr) * (e.gr || 1) * (!SZ[e.id] && e.a.gr < 0.3 ? 1.25 : 1); out.push({ ref: e, id: e.id, x: e.x, y: e.y + g * 0.35, z: e.z, gr: g }); }
    for (const b of W.falter) out.push({ ref: b, id: b.id, x: b.x, y: b.y, z: b.z, gr: 0.06 });
    for (const l of W.libellen || []) out.push({ ref: l, id: 'libelle', x: l.x, y: l.y, z: l.z, gr: 0.08 });
    for (const f of W.flieger) if (jetzt >= f.t0) out.push({ ref: f, id: f.art, x: f.x, y: f.y, z: f.z, gr: f.art === 'hirschkaefer' ? 0.08 : f.art === 'maikaefer' ? 0.05 : 0.035 });
    for (const h of W.hupfer) if (jetzt >= h.t0) out.push({ ref: h, id: h.art || (h.feucht ? 'sumpfschrecke' : 'heuschrecke'), x: h.x, y: h.y, z: h.z, gr: h.art === 'heupferd' ? 0.1 : 0.07 });
    for (const k of W.klein) if (!k.fort && !(k.t0 && jetzt < k.t0)) out.push({ ref: k, id: k.id, x: k.x, y: k.y + (k.stengel ? k.stengel * 0.7 : 0.01), z: k.z, gr: k.id === 'feldmaus' ? 0.09 : k.id === 'blattlaus' ? 0.03 : 0.025 });
    for (const p of W.st.pilze) out.push({ ref: p, id: p.id, x: p.x, y: p.y + 0.05, z: p.z, gr: p.art === 'konsole' || p.art === 'schwefel' ? 0.15 : 0.1 });
    for (const m of W.st.moos) out.push({ ref: m, id: m.id, x: m.x, y: m.y + (m.art === 'bart' ? -m.gr * 0.4 : 0.03), z: m.z, gr: m.art === 'teppich' || m.art === 'stein' ? m.gr * 0.9 : m.art === 'scheibe' ? 0.12 : m.art === 'bart' ? 0.2 : m.gr });
    for (const nz of W.st.netze) out.push({ ref: nz, id: 'kreuzspinne', x: nz.x, y: nz.y, z: nz.z, gr: nz.rad * 1.5 });
    for (const h of W.st.huegel) out.push({ ref: h, id: h.art, x: h.x, y: h.y + 0.05, z: h.z, gr: h.gr * 1.4, spur: true });
    for (const sp of W.spruenge) if (jetzt >= sp.t0) out.push({ ref: sp, id: sp.id, x: sp.x, y: sp.y + 0.2, z: sp.z, gr: 0.3 });
    return out;
  }

  // ---------- Takt ----------
  function update(dt, z) {
    jetzt = performance.now() / 1000; z0 = z;
    const w = env.w(), schl = w.year + ':' + w.season + ':' + env.tag();
    if (schl !== schluessel) { schluessel = schl; einsetzen(); }
    const hier = z.hier;
    for (const e of W.liste) {
      const d = Math.hypot(e.x - hier.x, e.z - hier.z);
      if (d > 260 && !(e.a.wo === 'kreisen' || e.a.wo === 'segler')) { e.weit = true; continue; } e.weit = false;
      if (e.fest) continue;
      if (e.a.form === 'unsichtbar') { if (e.a.geht) { e.x += (R() - 0.5) * e.a.geht * dt * 10; e.z += (R() - 0.5) * e.a.geht * dt * 10; if (Math.hypot(e.x - e.ox, e.z - e.oz) > 12) { e.x = lerp(e.x, e.ox, 0.05); e.z = lerp(e.z, e.oz, 0.05); } e.y = env.hoehe(e.x, e.z) + 0.15; } continue; }
      if (e.a.form === 'vogel' || e.a.form === 'greif' || e.a.form === 'segler' || e.a.form === 'wasser' || e.a.form === 'stelz' || e.a.form === 'huhn' || e.a.form === 'eule') bewegeVogel(e, dt, z);
      else bewegeTier(e, dt, z);
    }
    kleintiere(dt, z); hupferTakt(dt); statisch(z); netzeAnkern(z); kleinwelt(dt, z);
    // Regen malt Ringe auf den Teich
    if (z.regen > 0.05 && !z.schneefall) for (const p of env.teiche()) if (Math.hypot(p.x - hier.x, p.z - hier.z) < 40 && R() < dt * z.regen * 25) { const an = R() * 6.28, r = R() * 7.5; ring(p.x + Math.cos(an) * r, p.lvl + 0.02, p.z + Math.sin(an) * r, 0.35); }
    zeichnen(z);
  }
  function zeichnen(z) {
    for (const k in IM) n[k] = 0; rp = 0;
    const hier = z.hier, fx = z.hier.fx, fz = z.hier.fz;
    for (const e of W.liste) {
      if (e.weit || e.versteckt) continue;
      const dx = e.x - hier.x, dz = e.z - hier.z, d = Math.hypot(dx, dz);
      if (e.a.form === 'unsichtbar') continue;
      const gross = (SZ[e.id] || e.a.gr) * (e.gr || 1);
      if (d > 30 + gross * 260) continue;
      if (d > 6 && (dx * fx + dz * fz) / d < -0.35) continue; // hinter mir
      rp = 0;
      if (['vogel', 'greif', 'segler', 'wasser', 'stelz', 'huhn', 'eule'].includes(e.a.form)) zeichneVogel(e); else zeichneTier(e);
    }
    rp = 0; zeichneStatisch(z); rp = 0; zeichneKlein();
    for (const b of W.falter) { rp = 0; zeichneFalter(b); }
    for (const h of W.hupfer) if (jetzt >= h.t0) { rp = 0; zeichneHupfer(h); }
    for (const l of (W.libellen || [])) { rp = 0; zeichneLibelle(l); }
    for (const f of W.flieger) if (jetzt >= f.t0) { rp = 0; zeichneBiene(f); }
    W.ringe = W.ringe.filter(r => jetzt - r.t0 < 2.2);
    for (const r of W.ringe) { const u = (jetzt - r.t0) / 2.2; teil('ring', C('#ffffff').clone().lerp(C('#5a7a84'), u), null, r.x, r.y, r.z, 0, 0, 0, (0.1 + u * 1.4) * r.g, 1, (0.1 + u * 1.4) * r.g); }
    for (const k in IM) { IM[k].count = n[k]; IM[k].instanceMatrix.needsUpdate = true; if (IM[k].instanceColor) IM[k].instanceColor.needsUpdate = true; }
  }

  return {
    statischNeu: () => { W.st.schl = ''; }, // nach einer Tat im Tal: Pilze, Netze und Holz neu an die Pflanzen hängen
    gruppe, update, schritt, beobachtbar, AUSSEHEN, SPURNAME,
    liste: () => W.liste,
    singt(e, abJetzt, dauer) { e.singtBis = performance.now() / 1000 + abJetzt + dauer; if (e.a.form === 'unsichtbar' && (e.a.wo === 'teich' || e.a.wo === 'bach') && R() < 0.4) W.spruenge.push({ id: e.id, x: e.x, y: e.y, z: e.z, t0: performance.now() / 1000 + abJetzt, yaw: R() * 6.28, gr: e.id === 'hecht' ? 0.6 : 0.25 }); if (e.a.form === 'unsichtbar' && (e.a.wo === 'teich' || e.a.wo === 'bach')) setTimeout(() => ring(e.x, e.y + 0.03, e.z, e.id === 'hecht' ? 1.4 : 0.8), abJetzt * 1000); },
    ring, neu() { schluessel = ''; },
    aufstellen(ids, x, z, yaw) { // nur zum Prüfen der Gestalten
      const w = env.w(); ids.forEach((id, k) => { const a = ARTEN[id]; const e = { id, a, x: x + k * 1.4, z, y: env.hoehe(x + k * 1.4, z), ox: x, oz: z, yaw, seed: k * 77, p: 1, v: 1, s: w.season, gr: 1, zustand: 'nest', fest: true, zt: 1e9, fluegel: id === 'buchfink' ? 1 : 0, schlag: 0.6, farben: a.f, kamm: true }; if (id === 'amsel') e.singtBis = 1e12; W.liste.push(e); }); return ids.length; },
    info: () => ({ tiere: W.liste.length, falter: W.falter.length, libellen: (W.libellen || []).length, flieger: W.flieger.length, sichtbar: W.liste.filter(e => !e.weit && !e.versteckt).length })
  };
}
