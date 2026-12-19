// Der ganze Mosaik-Test: vier Szenarien, vier Startwelten, je 400 Jahre, dann die Auswertung.
// node tests/mosaik_alle.js [jahre]   (dauert je nach Rechner 30 bis 60 Minuten)
const { spawnSync } = require('child_process'), path = require('path'), fs = require('fs');
const J = process.argv[2] || '400', DIR = path.join(__dirname, 'ergebnisse'); fs.mkdirSync(DIR, { recursive: true });
for (const sz of ['verwildert', 'geerbt', 'halb', 'wild']) for (const seed of [7, 19, 42, 3])
  spawnSync(process.execPath, [path.join(__dirname, 'mosaik.js'), sz, String(seed), J, path.join(DIR, `mosaik_${sz}_${seed}.json`)], { stdio: 'inherit' });
spawnSync(process.execPath, [path.join(__dirname, 'mosaik_auswertung.js'), DIR], { stdio: 'inherit' });
