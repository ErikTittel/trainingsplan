# 001 – Wiederholungen erfassen

Status: umgesetzt

Grundlage: Verfassung 2.8.0 (Prinzip III und VII: Wiederholungen pro Satz, eine Zahl je Übung,
nur wo `plan.json` sie vorsieht). Zielzustand von Oberfläche und Verhalten: [SPEC.md](../../SPEC.md)
(Übungskarte, Protokollbereich); Prüfzeilen: [docs/pruefung.md](../pruefung.md).

## Ziel

Im Studio trage ich bei jeder Übung ein, wie viele Wiederholungen pro Satz ich geschafft habe –
genauso schnell wie das Gewicht und in derselben Zeile links daneben. Beim Erfassen sehe ich die
Vorgabe daneben („Soll 10–12 · Ist 10“) und erkenne, ob ich beim nächsten Mal mehr Last nehmen
kann. Wiederholungen, die ich bisher in Kommentare geschrieben habe, erscheinen nach einer
einmaligen Umwandlung meiner Sicherung im Protokoll.

## Anforderungen

### Plan und Erfassung

- **F1** `plan.json` kennt ein neues Erfassungsfeld `reps` in `log.fields` („Wdh. pro Satz“). Es
  ist mit jedem anderen Feld (`weight`, `addedWeight`, `seconds`) kombinierbar und darf allein
  stehen. Die Prüfung beim Laden lehnt doppelte und unbekannte Felder weiterhin ab.
- **F2** `reps` bekommen alle Übungen mit `weight` oder `addedWeight` sowie Copenhagen Plank
  (zusätzlich zu `seconds`, wegen der Wiederholungen in der Vorgabe). Kein `reps` bekommen reine
  Zeitübungen mit Gewicht (Spanish Squat) und die Blöcke ohne Felder (Sprungblock, Drehsprung,
  Shuttle-Sprint). Planinhalte (Vorgaben, Sätze) ändern sich nicht.
- **F3** Gespeichert wird **eine** Ganzzahl je Übung und Training: Wiederholungen pro Satz, bei
  einseitigen Übungen („/Seite“) pro Seite und Satz. Sätze werden nicht erfasst. Weichen die Sätze
  voneinander ab, wird der abgerundete Durchschnitt eingetragen, Einzelheiten kommen in den
  Kommentar (Bedienhinweis in SPEC.md).
- **F4** Gültig sind Ganzzahlen von 1 bis 100. Leer oder 0 bedeutet „nicht erfasst“, das Feld
  wird nicht gespeichert. Ungültige Eingaben (z. B. „10,5“, „abc“, 101) markieren das Feld, zeigen
  eine Meldung und speichern nichts – wie bei Gewicht und Zeit.

### Eingabe im Protokollbereich

- **F5** Das Feld „Wdh./Satz“ ist ein Zahlen-Stepper wie beim Gewicht: −/+ in Schritten von 1
  speichern sofort, Tastatureingabe speichert beim Verlassen bzw. mit Enter. „−“ geht nicht unter 1.
  „+“ in leerem Feld setzt die untere Soll-Grenze (F8), ohne Soll 1.
- **F6** Ab 360 px Breite stehen Wdh. (links) und das andere Wertfeld der Übung (Gewicht,
  Zusatzlast oder Zeit; rechts) in **einer** Zeile. Unter 360 px stehen sie untereinander, Wdh.
  zuerst. Gibt es neben Wdh. zwei weitere Wertfelder, kommen alle weiteren in die Zeilen darunter.
  Touch-Flächen bleiben mindestens 48 px hoch, Werte bis „100“ bzw. „112,5“ bleiben ganz lesbar,
  es gibt kein horizontales Scrollen.
- **F7** Vorbelegung: Gibt es heute schon einen Eintrag, kommt sie nur aus ihm – enthält er keine
  Wdh., bleibt das Feld leer (wie beim Gewicht). Ohne heutigen Eintrag: Wdh. des jüngsten Eintrags
  der Übung, der Wdh. enthält; gibt es keinen solchen, die untere Soll-Grenze der gewählten Phase,
  ohne Soll bleibt das Feld leer. Wie bei den anderen Werten speichert ein Antippen der Power den sichtbaren Stand
  samt vorbelegter Wdh.

### Soll/Ist-Vergleich

- **F8** Den Sollwert leitet die App aus der Vorgabe (`phaseProgression`) der gewählten Phase ab.
  Regel 1: das erste „S×A“ bzw. „S×A–B“ (`×` oder `x`, `–` oder `-`), dessen Zahl nicht direkt von
  `s`, `m`, `%` oder `kg` gefolgt wird – Soll = A bzw. A–B. Regel 2, falls Regel 1 nichts findet:
  das erste „A Wdh.“ bzw. „A–B Wdh.“. Findet keine Regel etwas, gibt es keinen Sollwert. Die Regel
  ist allgemein und enthält keine Planinhalte (Verfassung IV). Beispiele: „3×10–12“ → 10–12;
  „4×3–5 mit Zusatzlast“ → 3–5; „3×6/Seite, 12 kg …“ → 6; „3×15–20 s + 3 Wdh./Seite“ → 3.
- **F9** Bei Übungen mit `reps` steht im geöffneten Protokollbereich in der Beschriftung des
  Wdh.-Steppers der Sollwert, z. B. „Wdh./Satz · Soll 10–12“. Ist heute ein Eintrag mit Wdh.
  gespeichert, folgt „· Ist 10“. Ohne Sollwert entfällt „Soll …“, ohne heutige Wdh. entfällt
  „Ist …“. Die App bewertet nicht und schlägt keine Last vor (SPEC.md „Bewusst nicht enthalten“).
- **F10** „Letztes Mal“ zeigt die Wdh. des früheren Eintrags vor den anderen Werten, z. B.
  „10 Wdh. · 60 kg 🙂“.

### Anzeige in der geschlossenen Karte

- **F11** Hinter dem Namen stehen die Wdh. des jüngsten Eintrags vor Gewicht bzw. Zeit, getrennt
  durch „·“: „10 Wdh. · 60 kg 🙂“, „5 Wdh. · +5 kg 💪“, „4 Wdh. · 30 s 🙂“, nur Wdh.: „5 Wdh. 🙂“.
  Einträge ohne Wdh. erscheinen wie bisher. Für Screenreader gilt dieselbe Reihenfolge.
- **F12** Die Infokarte „Kürzel & Bedienung“ erklärt „Wdh.“ (Wiederholungen pro Satz, bei „/S.“
  pro Seite) und den Bedienhinweis aus F3.

### Protokoll und Sicherung

- **F13** Ein Eintrag erhält das freiwillige Feld `reps` (Ganzzahl 1–100). `LOG_SCHEMA` steigt
  von 3 auf 4. Der Migrationsschritt 3 → 4 ändert nur `schema`, Trainings und Einträge bleiben
  unverändert, vorher wird der alte Stand gesichert (wie bei bisherigen Migrationen).
- **F14** Sicherungen mit Schema 1–3 lassen sich weiter einlesen (Migration beim Import). Eine
  ältere App-Version, die ein Schema-4-Protokoll sieht, meldet „neuere App-Version“ und speichert
  nichts (bestehendes Verhalten, verhindert das Überschreiben ohne `reps`).
- **F15** Das KI-Paket enthält `reps` automatisch über die Trainingsdaten. Die Bearbeitungsregeln
  für KI und Mensch nennen das Feld `reps` in `log.fields` und die Auswertung der Wdh.
  gegenüber `target`.

## Einmalige Umwandlung der Kommentare (Agent-Schritt nach der Umsetzung)

Kein Bestandteil der App. Wird vom Agenten `implementierung` ausgeführt, **nachdem** die App mit
Schema 4 umgesetzt ist, und gilt nur für die Sicherungsdatei, die der Nutzer dafür unter `daten/`
ablegt (bevorzugt eine frische Sicherung nach dem Update).

**Ablauf**

1. Eingabe: `daten/trainingsprotokoll-JJJJ-MM-TT.json` (Schema 3 oder 4), wird nicht verändert.
2. Ausgabe: `daten/trainingsprotokoll-JJJJ-MM-TT-wdh.json` mit `schema: 4`, sonst gleicher Aufbau.
   Die Datei liegt nur unter `daten/` (von Git ignoriert) und kommt **nie** ins Repository, auch
   nicht in Commit-Nachrichten, Spezifikationen oder Dokumentation.
3. Für jeden Eintrag ohne `reps`, dessen `note` eine Wiederholungsangabe enthält, wird `reps`
   nach den Regeln unten gesetzt. Das gilt auch für Einträge entfernter Übungen und für
   Entlastungswochen.
4. `note` bleibt **unverändert**. Kein anderes Feld eines Eintrags ändert sich.
5. Bei jedem Training mit mindestens einem neuen `reps` wird `updatedAt` auf den Zeitpunkt der
   Umwandlung gesetzt (sonst gilt es beim Wiederherstellen als „unverändert“). Das Dokument erhält
   denselben `updatedAt`. `currentWeek` und `lastExportAt` bleiben unverändert.
6. Der Agent legt dem Nutzer eine **Durchsicht-Tabelle** vor (nur im Bericht, nicht als Datei im
   Repository): Datum, Übung, Kommentar, übernommene Wdh., angewandte Regel – auch für jeden
   Kommentar mit Zahlen, der nicht übernommen wurde, mit Grund. Danach liest der Nutzer die Datei
   in der App mit „Wiederherstellen“ ein.

**Regeln** (eine Angabe zählt nur, wenn ihre Zahl(en) direkt vor „Wdh.“ stehen, mit oder ohne
Leerzeichen; Groß-/Kleinschreibung egal)

| Form im Kommentar | Beispiel | `reps` |
|---|---|---|
| einzelne Zahl, auch mit Text davor/danach | „10 Wdh.“, „Entlastung 8 Wdh.“, „12 Wdh. Griff schwach“ | 10, 8, 12 |
| Spanne (zwei Zahlen mit `-`/`–`) | „8-10 Wdh.“, „8-10Wdh.“ | untere Grenze: 8 |
| Liste je Satz (drei oder mehr Zahlen) | „6-4-3 Wdh.“ | abgerundeter Durchschnitt: 4 |
| Sätze × Wdh. (`x`/`×`) | „4x3 Wdh.“, „Back-Squat 4x8 Wdh.“ | Zahl nach dem `x`: 3, 8 |
| nur ein Teil der Sätze | „6 Wdh. erster Satz“ | nicht übernehmen |
| Zahlen mit „kg“ oder ohne „Wdh.“ | „2 × 15 kg einseitig“, „3,75 - 6,25 kg“ | ignorieren |
| mehrere Wdh.-Angaben in einem Kommentar oder Ergebnis außerhalb 1–100 | – | nicht übernehmen, in der Tabelle melden |

## Abgrenzung

- Keine Eingabe der Sätze, keine Werte je Satz oder je Seite, keine RPE-Erfassung.
- Keine Bewertung des Vergleichs (keine Farben „erreicht/verfehlt“), keine automatischen
  Lastvorschläge, keine Verläufe in der Karte.
- Keine Auswertung von Kommentaren in der App, weder beim Laden noch beim Import.
- Keine Änderung von Vorgaben, Satzzahlen oder anderen Planinhalten in `plan.json`, außer `reps`
  in `log.fields`.
- Spanish Squat, Sprungblock, Drehsprung und Shuttle-Sprint bleiben ohne Wdh.-Feld.

## Auswirkungen auf Daten

- **`plan.json`:** neues Feld `reps` in `log.fields` (F1, F2); Prüfung in `js/plan.js`,
  Beschreibung in docs/datenformate.md A5/A7. Die erlaubten Kombinationen in plan-anleitung.md
  werden ergänzt (F15).
- **Protokoll:** Eintrag mit freiwilligem `reps`; `LOG_SCHEMA` 3 → 4, Migrationsschritt ohne
  Datenänderung (F13); docs/datenformate.md B2, B4, B5 (Vorbelegung), B6.
- **Sicherungsdatei:** Schema 4; ältere Schemata bleiben einlesbar (F14). Einmalige Umwandlung der
  Nutzerdatei unter `daten/` (Abschnitt oben), nie im Repository.
- **Service Worker:** `CACHE_NAME` hochzählen (geänderte JS/CSS/HTML); keine neuen Dateien
  erwartet.

## Abnahmekriterien

- **K1** Übungen mit Gewicht/Zusatzlast und Copenhagen Plank zeigen den Wdh.-Stepper,
  Spanish Squat und die Blöcke nicht (pruefung.md B7).
- **K2** Ab 360 px stehen Wdh. links und der andere Wert rechts in einer Zeile, bei 320 px
  untereinander; kein horizontales Scrollen, Hell/Dunkel lesbar (A1, A2, B7a).
- **K3** −/+ und Tastatureingabe speichern sofort; „10,5“, „abc“, 101 werden abgelehnt (B5, B7a).
- **K4** Vorbelegung: letzter Wdh.-Wert, sonst untere Soll-Grenze, ohne Soll leer; ein Antippen
  der Power speichert sie (B4a, B7a).
- **K5** Beschriftung „Wdh./Satz · Soll …“ gemäß F8 für alle Übungen mit `reps` in allen Phasen
  richtig, „· Ist N“ nach dem Speichern, ohne Neuaufbau des Bereichs (B7b).
- **K6** Hinter dem Namen und in „Letztes Mal“ stehen die Wdh. vor Gewicht bzw. Zeit (B3a, B8,
  B7b); die Legende erklärt „Wdh.“ (A4).
- **K7** Die Höhe ohne Einträge ist unverändert (B2).
- **K8** Ein Schema-3-Stand wird beim Laden zu Schema 4, Einträge bleiben unverändert, der alte
  Stand liegt unter `trainingsplan.log.backup`; eine Schema-3-Sicherung lässt sich einlesen
  (B16d, B13).
- **K9** `plan.json` mit doppeltem `reps` oder unbekanntem Feld ergibt eine Ladefehlermeldung (A7).
- **K10** Umgewandelte Sicherung: Durchsicht-Tabelle liegt vor, die Datei bleibt unter `daten/`
  (`git status` zeigt sie nicht), Kommentare sind unverändert; nach „Wiederherstellen“ steht
  „… aktualisiert“ für die geänderten Trainings, und die übernommenen Wdh. erscheinen hinter dem
  Namen bzw. in „Letztes Mal“ (B16e).
- **K11** Neu laden, App-Update, offline: Wdh. bleiben erhalten (B10, B11).

## Offene Fragen

- ~~Sollwert im geöffneten Bereich als doppelte Angabe?~~ **Erledigt:** Verfassung 2.8.1,
  Prinzip III, erlaubt „Soll …“ im Protokollbereich ausdrücklich als Ausnahme.
