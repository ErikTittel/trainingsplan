# Prüfung vor dem Commit

Es gibt keine automatisierten Tests (Verfassung I). Jede Änderung wird lokal im Browser geprüft;
welche Abschnitte nötig sind, steht jeweils dabei.

## Vorbereitung

```
python -m http.server 8000
```

`http://localhost:8000` öffnen (nicht über `file://` – dort scheitern `fetch("plan.json")` und
die Module). DevTools → Application → Service Workers → „Update on reload“, sonst liefert der
Service Worker den alten Stand aus dem Cache. Protokoll ansehen/leeren: DevTools → Application →
Local Storage → `trainingsplan.log.v1`.

Ein „früheres Training“ ohne Warten: Einträge erfassen, dann im Local Storage bei dem Training
`date` und `id` auf einen früheren Tag und `updatedAt` auf einen Zeitpunkt vor mehr als 6
Stunden setzen, neu laden.

## A. Immer

| # | Prüfen | Erwartung |
|---|---|---|
| A1 | Hell- und Dark Mode | gut lesbar, ausreichender Kontrast, keine sichtbare Schrift unter 0,85 rem |
| A2 | Breite 320 px und 390 px | kein horizontales Scrollen, Kennzahlenzeile bricht um, Phasenleiste und Power-Knöpfe passen |
| A3 | Alle Einheiten × alle Phasen durchschalten | Nummern 1, 2, 3 … lückenlos in Planreihenfolge (keine Buchstaben); Karten vollständig (Name, Vorgabe, Tempo, RPE, Pause, Zweck, Ablauf, Hinweis – dieser eingeklappt einzeilig, Antippen zeigt ihn ganz und öffnet nicht das Protokoll), leere Angaben fehlen ganz, Werte wechseln mit der Phase |
| A4 | Infokarte „Kürzel & Bedienung“ | erklärt ↓/↑, X, P, /S., Wdh. (pro Satz, bei /S. pro Seite; bei abweichenden Sätzen abgerundeter Durchschnitt), RPE, ✓/+, Power-Symbole, Entl., Bedienung; keine Legende über den Übungen |
| A4a | Aufwärmen | „Aufwärmen · N Min“, nummerierte Schritte mit Unterpunkten, offen beim Laden und nach Einheitenwechsel, zuklappbar |
| A5 | Wochensteuerung: „−“/„+“ im Kopf, u. a. über die Phasengrenzen 4↔5 und 8↔9; vorher eine andere Phase in der Leiste wählen | „Woche N von 12“, darunter „Phase N“ (+ „Entlastungswoche“); jeder Wechsel wählt die Phase der neuen Woche, offene Übung bleibt; in Woche 1 ist „−“, in Woche 12 „+“ deaktiviert; Neuladen und Folgetag (Systemdatum) behalten die Woche; vorgewählt sind heutiger bzw. nächster Trainingstag und die Phase der Woche; 320 px: Knöpfe 44 × 44 px, kein Querscrollen |
| A6 | „Sicherheit zuerst“ und „Plan & Progression“ öffnen | vollständig, aufklappbar; „Plan & Progression“ zeigt Grundidee, Annahmen, Wochenverteilung, Phasen, Progression, Ampelregel, verpasste Einheiten, Kennzahlen und Schlussbemerkung |
| A7 | Fehler in `plan.json` einbauen (z. B. doppelte `id`; eine `id` aus `retiredExercises` bei einer Übung; `metrics` als Text; `log.fields` mit doppeltem `"reps"` oder unbekanntem Feld) | verständliche Ladefehlermeldung |
| A8 | Zwei Übungen in `plan.json` tauschen bzw. eine in eine andere Einheit verschieben, neu laden (ohne `CACHE_NAME` zu ändern, Service Worker aktiv) | neue Reihenfolge und Nummern sofort sichtbar; Angaben hinter dem Namen (jüngster Eintrag) bleiben an der Übung |
| A9 | „Mit KI optimieren“: Anweisung eingeben, „Für KI kopieren“, in einen Texteditor einfügen | Meldung „Kopiert …“; Text enthält Kopf mit Woche/Phase, die Anweisung, die Anleitung, `plan.json` (ohne `number`) und alle Trainings; ohne Anweisung „keine“. Ohne Zwischenablage (z. B. `http://` über die Netzwerk-IP): Datei `ki-paket-…md` |

## B. Bei Änderungen am Protokoll

| # | Schritte | Erwartung |
|---|---|---|
| B1 | Local Storage leeren, laden | keine Angaben hinter den Namen, alle Nummernfelder „+“, Zähler „0 / N“, erste Karte als nächste markiert, keine Meldung |
| B2 | Höhe von `#exercise-list` mit leerem Protokoll messen | gleich den Referenzwerten unten (Karten ohne Eintrag sind so hoch wie ohne Protokoll) |
| B3 | „Rumänisches Kreuzheben“ antippen | drei Power-Knöpfe, keiner gedrückt, „ok“ gestrichelt; Status „Noch nicht erfasst – Power wählen zum Speichern“ |
| B3a | Gewicht 80, Feld verlassen | Bereich bleibt offen; hinter dem Namen „8 Wdh. · 80 kg 🙂“ (Wdh. vorbelegt mit der unteren Soll-Grenze der Phase, z. B. 8), Nummernfeld gefüllt „✓“ (leuchtet kurz auf), Zähler +1, nächste Karte markiert, Status „✓ Heute erfasst“, „ok“ gedrückt |
| B4 | „+“ beim Gewicht, „stark“ antippen, Kommentar | „8 Wdh. · 82,5 kg 💪“ hinter dem Namen, Kommentar hinter dem Zweck; erneutes Antippen von „stark“ ändert nichts |
| B4a | Neue Übung öffnen, nur „ok“ antippen | sofort gespeichert (mit vorbelegten Werten) |
| B4b | „Weiter →“ | Bereich zu, nächste nicht erfasste Übung offen und im Bild; ist keine mehr offen, wird nur geschlossen |
| B5 | „abc“ bzw. Zeit „12,5“ bzw. Wdh. „10,5“ oder „101“ eingeben, dann Power antippen | Feld markiert, Meldung, nichts gespeichert, keine Stufe gedrückt |
| B6 | Bereich A öffnen, dann B; Phase wechseln; Einheit wechseln | nur B offen; bleibt beim Phasenwechsel offen; nach Einheitenwechsel alles zu, Aufwärmen offen |
| B6a | Übung öffnen, Aufwärmen zuklappen, scrollen, neu laden | gleiche Einheit/Phase, gleiche Übung offen, Aufwärmen zu, gleiche Scrollposition. `date` in `trainingsplan.view` auf gestern setzen, neu laden → heutige Einheit, alles zu |
| B7 | Klimmzug, Liegestütz; Spanish Squat; Copenhagen Plank; Sprungblock, Drehsprung, Shuttle-Sprint; eine Gewichtsübung | Wdh. **und** „Zusatzlast (kg)“ / Zeit **und** Gewicht, kein Wdh.-Feld / Wdh. **und** Zeit / kein Zahlenfeld, nur Power und Kommentar / Wdh. **und** Gewicht |
| B7a | Wdh.-Stepper bei 390 px und 320 px: „−“/„+“, Tastatureingabe 12 + Enter, „−“ bei 1, leeres Feld + „+“ | 390 px: Wdh. links, Gewicht/Zeit rechts in einer Zeile; 320 px: untereinander, Wdh. zuerst; Knöpfe mindestens 48 px hoch, Werte ganz lesbar, kein Querscrollen; jeder Schritt sofort gespeichert; nicht unter 1; „+“ in leerem Feld = untere Soll-Grenze. Ohne heutigen und ohne früheren Eintrag mit Wdh. ist das Feld mit der unteren Soll-Grenze vorbelegt (ohne Soll leer); Wdh. leeren und Power antippen, Bereich schließen und wieder öffnen → Feld bleibt leer (heutiger Eintrag ohne Wdh.) |
| B7b | Alle Übungen mit Wdh. in allen Phasen öffnen; Wdh. 10 speichern | Beschriftung „Wdh./Satz · Soll …“ passt zur Vorgabe (z. B. „3×10–12“ → 10–12, „4×3–5 mit Zusatzlast“ → 3–5, „3×6/Seite, …“ → 6, „3×15–20 s + 3 Wdh./Seite“ → 3); Phasenwechsel ändert den Sollwert; nach dem Speichern „· Ist 10“ ohne Neuaufbau (Fokus bleibt); ohne ableitbaren Sollwert nur „Wdh./Satz“; keine Bewertung oder Färbung |
| B8 | Früheres Training erzeugen (siehe oben), neu laden, Bereich öffnen, nur Power antippen | vorher: Werte vom letzten Mal hinter Name/Zweck (Wdh. zuerst), „+“, Felder vorbelegt (auch Wdh.), „Letztes Mal (W… · Datum): …“ mit Wdh. schon sichtbar; danach: für heute gespeichert, „Letztes Mal“ bleibt. Ein früherer Eintrag ohne Wdh. erscheint ohne Wdh.; das Feld ist dann mit der unteren Soll-Grenze vorbelegt |
| B9 | „Eintrag löschen“ | kein Dialog; Eintrag weg, „+“, hinter dem Namen wieder das letzte Training, unten „Eintrag gelöscht · Rückgängig“; Rückgängig → Eintrag unverändert zurück; ohne Antippen nach ca. 6 s verschwunden; verschwindet auch beim nächsten Speichern und bei Einheiten-/Phasenwechsel |
| B10 | Neu laden; App-Update (`CACHE_NAME` hochzählen, zweimal laden) | alle Werte erhalten |
| B11 | DevTools → Network → Offline, Wert ändern, neu laden | gespeichert |
| B12 | Nummernfeld per Tastatur (Tab, Enter) | öffnet/schließt, `aria-expanded` wechselt |
| B13 | „Sichern“, Local Storage leeren, „Wiederherstellen“ | alle Trainings wieder da, Meldung „… neu“ |
| B14 | Nach dem Sichern einen Wert ändern, ältere Datei wiederherstellen | neuerer Gerätestand bleibt („unverändert“) |
| B15 | `plan.json` als Sicherung wählen | Fehlermeldung, Daten unverändert |
| B16 | Dokument im alten Format (Schema 1 mit `sets`) in den Local Storage legen, laden | umgewandelt (höchstes Gewicht, längste Zeit, Kommentar, Power ok); alter Stand unter `trainingsplan.log.backup` |
| B16a | Dokument mit Schema 2 (ohne `currentWeek`) in den Local Storage legen, laden | Schema 3, `currentWeek` = aus `startDate` berechnete Woche mit `changedAt: null`, Kopf zeigt diese Woche; Trainings unverändert; alter Stand unter `trainingsplan.log.backup` |
| B16b | Woche einstellen, „Sichern“, Local Storage leeren, „Wiederherstellen“; danach am Gerät eine Woche weiter und dieselbe Datei erneut; zuletzt eine Sicherung mit Schema 2 | erst „… Woche N übernommen.“ samt Phase; dann bleibt die Gerätewoche; Schema 2: Trainings übernommen, Woche unverändert |
| B16c | In Woche 4 eine Power antippen, dann „+“ | heutiges Training mit `week: 4`, `deload: true`; es behält Woche 4 nach dem Wechsel |
| B16d | Dokument mit Schema 3 in den Local Storage legen, laden; danach eine Sicherung mit Schema 3 wiederherstellen | Schema 4, Trainings und Einträge unverändert (ohne `reps`), alter Stand unter `trainingsplan.log.backup`; Anzeige wie vorher; Import ohne Fehler |
| B16e | Nur nach der einmaligen Umwandlung (Feature 001): umgewandelte Sicherung aus `daten/` mit „Wiederherstellen“ einlesen; `git status` | Durchsicht-Tabelle lag vor; Meldung „… aktualisiert“ für die geänderten Trainings; übernommene Wdh. hinter dem Namen bzw. in „Letztes Mal“, Kommentare unverändert; die Datei erscheint nicht in `git status` |
| B17 | `schema` auf 99 setzen, laden, Wert ändern bzw. „+“ antippen | Hinweis „neuere App-Version“, Woche bleibt, nichts wird überschrieben |
| B18 | Unlesbaren Text unter `trainingsplan.log.v1` ablegen, laden | Meldung, Stand unter `trainingsplan.log.defekt`, App läuft leer weiter |
| B19 | Namen einer Übung in `plan.json` ändern (`id` gleich) | Angaben hinter dem Namen bleiben |

### Referenz für B2

Höhe von `#exercise-list` in px mit leerem Protokoll, Chrome (headless), neu gemessen am
2026-11-15 nach der UX-Überarbeitung (Feature 003: größere Schrift, einzeiliger Hinweis). Die
Gesamtseite ist dabei in allen Fällen kürzer geworden. Die absoluten Werte hängen von Browser und
Schrift ab; entscheidend ist der Vergleich im selben Browser vor und nach einer Änderung.

| Einheit · Phase | 320 px | 390 px |
|---|---|---|
| Mo · Phase 1 | 1004 | 862 |
| Mo · Phase 2 | 1004 | 862 |
| Mo · Phase 3 | 1030 | 887 |
| Do · Phase 1 | 1505 | 1325 |
| Do · Phase 2 | 1662 | 1333 |
| Do · Phase 3 | 1643 | 1376 |
| Sa · Phase 1 | 1372 | 1164 |
| Sa · Phase 2 | 1347 | 1164 |
| Sa · Phase 3 | 1437 | 1273 |

## C. Bei Änderungen am Service Worker

`CACHE_NAME` hochgezählt, neue Dateien in `APP_SHELL`; einmal online laden, dann offline neu
laden → App vollständig (auch Plan und „Für KI kopieren“), Protokoll unverändert. `plan.json`
ändern und online neu laden → neuer Plan ohne Hochzählen; Network-Throttling „Offline“ bzw. sehr
langsam → nach höchstens 4 s der zuletzt geladene Plan.

## D. Auf dem iPhone (vor dem ersten echten Training mit einer neuen Version)

1. Safari → Teilen → „Zum Home-Bildschirm“.
2. Zwei Einträge erfassen, App aus dem App-Umschalter wischen, öffnen → Einträge da, offene
   Übung und Scrollposition wie vorher.
2a. App 2 Minuten offen liegen lassen → Bildschirm bleibt an (ab iOS 18.4 in der
   Home-Bildschirm-App; ältere Versionen sperren wie gewohnt).
3. Flugmodus: Eintrag erfassen → gespeichert.
4. „Sichern“ → Teilen-Dialog, „In Dateien sichern“; Datei per „Wiederherstellen“ wieder einlesbar.
5. „Für KI kopieren“ → „Kopiert …“; in Notizen einfügen → vollständiger Text.
