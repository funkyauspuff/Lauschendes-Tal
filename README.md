# Lauschendes Tal

*Ein Ökosystem-Spiel im Browser: Du lebst in einem Tal und siehst, was daraus wird.*

> **English summary.** *Lauschendes Tal* ("Listening Valley") is a browser game about living inside an ecosystem rather than ruling it. A deterministic simulation core models a Central European valley of 140 tiles (2,240 cells of 6 m): soils on limestone, sandstone and floodplain loam, closed mass balances for nitrogen, phosphorus, potassium and carbon, a water cycle through soil, plants, animals, ponds, groundwater and the brook, forests grown from tree cohorts, 99 plant species, 88 animal species with a food web, age classes, predators, beavers and wisent, and paths worn by people and animals. You play in a 2D map view or walk through the valley in 3D. There is no win condition and no opponent: the game shows consequences, gains and losses alike, without judging. The code is in German; the model is documented in plain language. MIT licensed, made to be read, learned from and built upon.

## Worum es geht

Das Spiel beginnt nicht auf einem leeren Planeten, sondern in einem Tal, wie es heute sein könnte: Äcker und Wiesen aus einem Erbe, etwas Wald, ein Bach, ein Hof. Was du tust, verändert Boden, Wasser, Pflanzen und Tiere, und die verändern sich gegenseitig. Jede Runde sieht am Ende anders aus.

Es gibt keinen Gegner und kein festes Ziel. Die Spannung entsteht aus dem System selbst, aus Verzögerungen, Rückkopplungen und Kipppunkten. Das eigentliche Ziel liegt beim Menschen, der spielt: danach mit offenen Augen und Ohren hinauszugehen.

## Haltung

Diese Grundsätze tragen das Spiel mehr als jede Mechanik:

- **Mittendrin statt darüber.** Du bist Teil der Landschaft, keine Hand von oben.
- **Zeigen statt bewerten.** Das Spiel macht Folgen sichtbar, Gewinne wie Verluste, ohne zu urteilen.
- **Magisch, nicht mystisch.** Die Zusammenhänge sind erstaunlich genug.
- **Kein Idealzustand.** Es gibt viele lebendige Möglichkeiten, jede mit ihren Verlusten und Gewinnen.
- **Modelle bleiben Modelle.** Das Spiel nähert sich der Welt an und gibt zu, dass es Lücken hat.
- **Neugier statt Zwang.** Nichts muss, vieles kann.
- **Kein Podest.** Der Mensch ist ein wahrnehmendes Wesen unter vielen.
- **Tiere sind Beziehungen**, keine Ressourcen.

## Spielen

**2D (Karte und Nahansicht):** `index.html` im Browser öffnen. Der Spielstand liegt im Browser (localStorage).

**3D (zu Fuß):** Die 3D-Ansicht nutzt ES-Module und braucht deshalb einen kleinen Webserver, zum Beispiel:

```
python3 -m http.server 8000
```

Dann `http://localhost:8000/index.html` öffnen und von dort zu Fuß ins Tal gehen, oder direkt `zu-fuss.html`.

Am einfachsten für alle anderen: **GitHub Pages** einschalten (Settings → Pages → Deploy from branch, `main`, Ordner `/`). Dann ist das Spiel unter einer eigenen Adresse spielbar.

## Was im Tal steckt

- **Boden:** drei Untergründe (Kalk, Sandstein, Auelehm) mit Körnung, pH, Kalkvorrat, Humus und Regenwürmern. Kalkstein liefert Kalk nach, Sand versauert unter Wald.
- **Stoffe:** Stickstoff, Phosphor, Kalium und Kohlenstoff als Vorräte und Flüsse. Jede Veränderung hat Herkunft, Ziel und Grund, und die Jahresbilanz geht auf (Fehler um 10⁻¹⁰).
- **Wasser:** Regen, Interzeption, Verdunstung, Bodenwasser, Wasser in Pflanzen und Tieren, Teiche, Grundwasser, Quellen und ein Bach mit Pegel. Insekten trinken Wasser von den Blättern, Tiere aus Teich und Bach.
- **Pflanzen:** 99 Arten. Wälder wachsen aus Kohorten mit Licht, Ausdünnung und Verbiss; Stürme reißen Lichtungen. Wiesen hängen an Mahdzeit, Tritt und Nährstoffen. Viele sind essbar: Blätter, Blüten, Früchte, Maiwipfel, Sprosse und Wurzelstöcke, manche mit giftigen Doppelgängern.
- **Tiere:** 88 Arten, davon 75 in einem Nahrungsnetz mit Altersklassen. Räuber fressen kompensatorisch aus dem, was ohnehin stirbt. Biber stauen, Wisente halten offen, der Maikäfer hat seine Flugjahre.
- **Pilze:** ein Pilznetz, das Phosphor aus dem Gestein löst und mit den Bäumen tauscht. 21 Arten zum Bestimmen und Sammeln, jede in ihrer Jahreszeit: im Herbst Steinpilz und Parasol, im Winter Austernseitling, Judasohr und Samtfußrübling, das ganze Jahr Trameten und Porlinge am Holz.
- **Menschen:** Hof, Garten, Herden, Heu, Mahdkalender, Hecken, Holz, Jagd und Angeln, dein Körper und deine Ernährung. Wege entstehen, wo du gehst, und vergehen, wo niemand mehr geht.
- **Nachbartäler:** Briefe zwischen Tälern, ein See am Ende der Gegend.
- **3D:** Gelände, Bach, Teiche, Bäume, Sträucher und Kräuter Zelle für Zelle aus dem Kern, Tiere mit Verhalten und Stimmen, Klänge, Jahreszeiten, Pfade. Stämme und Sträucher halten dich auf.

## Aufbau

| Datei | Inhalt |
|---|---|
| `sim-0.89.js` | **Der Kern.** Die ganze Simulation, ohne Oberfläche. Rein und deterministisch, damit er sich nach Python übertragen lässt. Der Name trägt die Version, damit Browser keine alte Fassung aus dem Zwischenspeicher nehmen. |
| `index.html` | Die 2D-Oberfläche: Karte, Nahansicht, Feldbuch, Briefe. |
| `zu-fuss.html` | Die Seite für die 3D-Ansicht. |
| `tal3d.js` | 3D: Gelände, Wasser, Pfade, Gehölze, Bewegung, Hindernisse. |
| `kraeuter.js`, `baeume.js`, `straeucher.js`, `pilze.js` | 3D-Formen der Pflanzen und Pilze. |
| `tiere.js`, `klang.js` | Tiere in 3D und ihre Stimmen, Klänge des Tals. |
| `weitung.js` | Der Blick über das Tal hinaus. |
| `tests/` | Kern-Tests, Bilanztest, Langzeit- und Mosaik-Test. |
| `docs/` | Das Modell in Klartext (siehe unten). |

three.js (MIT) und die Schriften (Google Fonts, SIL OFL) werden aus dem Netz geladen.

## Den Kern lesen

Für Menschen und KI-Systeme, die verstehen wollen, wie das Tal rechnet, ein paar Einstiegspunkte in `sim-0.89.js`:

- `createWorld(seed)` legt ein Tal an, mit Vorlauf, damit es schon gelebt hat.
- `stepSeason(world)` rechnet eine Jahreszeit; am Übergang zum Frühling läuft `stepYear(world)`.
- `fluss(world, von, nach, stoff, menge, grund)` ist der einzige Weg, wie sich Stoffe bewegen. Daraus entsteht die Bilanz.
- `wasserJahr` ist der Wasserkreislauf, `stepTiles` Pflanzen und Böden je Fläche, `alterJahr` die Altersklassen, `wegeJahr` die Pfade.
- `SPECIES`, `PLANTS` und `TIER` sind die Arten mit ihren Ansprüchen, Texten und Rollen im Nahrungsnetz.

Der Kern ist in sich geschlossen: `require('./sim-0.89.js')` in Node, dann liegt alles unter `globalThis.TalSim`.

## Tests

Mit Node 18 oder neuer:

```
node tests/run.js
```

Das läuft alle Kern-Tests nacheinander (einige Minuten): Bewuchs je Zelle, Waldkohorten, Ufer und Wasserpflanzen, Altersklassen, Räuber, Wasserkreislauf, Wege, essbare Kräuter, Winterpilze, „Lassen ist leichter als Tun“, der Rothirsch als Tier halboffener Landschaften, ganze Herden abgeben, das Futter des Kuckucks, der Wolf als Habitatgeneralist, Rissmeldungen, die nennen, wer es war, die Hochrechnung „Was wäre, wenn alle so handelten wie du?“, Pilze an liegenden Stämmen, Moose und Flechten und wer mit ihnen lebt, mehrere Pilzarten an einem Stamm, Schwalbenschwanz und Dill, gefährdete Arten des offenen Landes, gefährdete Arten in Wald und Wasser, ein Rückblick aufs Fischsterben, der nur die Fische nennt, die im Teich lebten, Zäune, die junge Gehölze an Hecken, auf Brachen und im Wald vor Verbiss schützen, ein Werkzeugbaum ohne unerreichbaren Bagger und richtig gezählte Küken, Langzeitprüfungen und die Stoffbilanz mit vielen zufälligen Handgriffen. Grundlage ist ein gespieltes Beispieltal in `tests/fixtures/`.

**Mosaik-Test über Jahrhunderte:** `node tests/mosaik_alle.js` rechnet vier Szenarien mit je vier Startwelten über 400 Jahre: verwildert, geerbt, halb aufgegeben, und verwildert mit einer Wisentherde. Die Ergebnisse des letzten Laufs liegen in `tests/ergebnisse/`. Kurz gesagt: Ein aufgegebenes Tal wächst erst gleichförmig zu, dann reißen Stürme es zu einem Mosaik aller Altersklassen auf, das sich hält. Mit Wisenten bleibt rund ein Sechstel offen, und dort leben die meisten Arten.

## Das Modell in Klartext

Während der Entwicklung ist ein langes Dokument entstanden, das jede Regel des Modells in Worten beschreibt, mit einem Abschnitt „Neu in …“ für jede Version. Es gehört nach `docs/IDEEN.md`.

## Weiterentwickeln

Ausdrücklich erwünscht. Ein paar Gewohnheiten, die sich bewährt haben:

- Jede Änderung am Kern bekommt einen Test, der am alten Kern scheitert und am neuen besteht, und eine neue Versionsnummer im Dateinamen.
- Die Bilanz muss aufgehen. Stoffe bewegen sich nur über `fluss`.
- Der Kern bleibt rein und deterministisch, ohne Zufall im Layout und mit ganzzahligen Hashes (`Math.imul`).
- Keine Gesetze und keine Politik im Spiel, keine eingebaute Ohnmacht, keine harten Sperren für Entscheidungen, keine wertenden Etiketten.
- Das Spiel bleibt allein vollständig spielbar.

## Entstehung

Entwickelt im Winter 2026 von Tizzle gemeinsam mit Claude (Anthropic), Schritt für Schritt, im Gespräch.

Vielleicht waren wir nur kurz der Punkt, an dem sich diese Strömung ausgedrückt hat.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
