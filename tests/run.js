// Alle Kern-Tests nacheinander: node tests/run.js
// Jeder Test meldet am Ende „alles gut“ oder die Zahl seiner Fehler. Der Bilanztest meldet den größten Bilanzfehler.
const { spawnSync } = require('child_process'), path = require('path');
const TESTS = ['k1_zellen', 'k2_bewuchs', 'k3_kohorten', 'k4_ufer', 'k5_altersklassen', 'k5b_raeuber', 'k6_wasser', 'k7_wege', 'essbar', 'winterpilze', 'lassen', 'rothirsch', 'herde', 'kuckuck', 'wolf', 'riss', 'hochrechnung', 'stammpilze', 'moose', 'moosleben', 'mehrpilze', 'schwalbenschwanz', 'offenland', 'waldwasser', 'fischsterben', 'zaun', 'kanten', 'langzeit', 'bilanz'];
let schlecht = 0; const t0 = Date.now();
for (const t of TESTS) {
  const s = Date.now(), r = spawnSync(process.execPath, [path.join(__dirname, t + '.js')], { encoding: 'utf8', maxBuffer: 64 << 20 });
  const out = (r.stdout || '') + (r.stderr || ''), zeilen = out.trim().split('\n'), letzte = zeilen[zeilen.length - 1] || '';
  let ok;
  if (t === 'bilanz') { const m = out.match(/max Bilanzfehler ([0-9.e+-]+) negative Vorräte (\d+)/); ok = !!m && +m[1] < 1e-8 && +m[2] === 0; }
  else ok = r.status === 0 && letzte.trim() === 'alles gut';
  if (!ok) schlecht++;
  console.log((ok ? 'ok   ' : 'FEHL ') + t.padEnd(18) + ((Date.now() - s) / 1000).toFixed(0).padStart(4) + ' s   ' + (ok ? '' : '\n' + zeilen.filter(z => z.startsWith('FEHL')).concat(t === 'bilanz' || !zeilen.some(z => z.startsWith('FEHL')) ? zeilen.slice(-3) : []).map(z => '       ' + z).join('\n')));
}
console.log(schlecht ? schlecht + ' Tests mit Fehlern' : 'alle Tests gut', '(' + ((Date.now() - t0) / 60000).toFixed(1) + ' min)');
process.exit(schlecht ? 1 : 0);
