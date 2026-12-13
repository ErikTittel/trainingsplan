# Prüfung vor dem Commit

Es gibt keine automatisierten Tests (Verfassung I). Jede Änderung wird lokal im Browser geprüft;
welche Abschnitte nötig sind, steht jeweils dabei.

## Vorbereitung

```
python -m http.server 8000
```

`http://localhost:8000` öffnen (nicht über `file://` – dort scheitern die Module).
DevTools → Application → Service Workers → „Update on reload“, sonst liefert der
Service Worker den alten Stand aus dem Cache. Protokoll ansehen/leeren: DevTools → Application →
Local Storage → `trainingsplan.log.v1`. Gespeicherten Plan ansehen/entfernen: ebenfalls im Local
Storage (Schlüssel: [datenformate.md](datenformate.md), B1). „Protokoll leeren“ heißt unten: nur
`trainingsplan.log.v1` löschen, der Plan bleibt; „Speicher leeren“: alle Schlüssel.

**Prüfplan:** Die App bringt keinen Plan mit. Für die Abschnitte A und B zuerst mit „Plan laden“
den Beispielplan `beispielplan.json` laden (im Repository; Übungsnamen unten beziehen sich auf
ihn). Die Referenz für B2 und die Felder `[]`, `["seconds", "weight"]` und `["reps", "seconds"]` in B7
gibt es nur im eigenen Plan unter `daten/` (falls vorhanden) bzw. in einem Testplan. Testpläne für
A7, A8, B19 und die Abschnitte E und F als Kopien unter `daten/` anlegen und nur dort ändern; außer
`beispielplan.json` kommen Plandateien nie ins Repository.

Ein „früheres Training“ ohne Warten: Einträge erfassen, dann im Local Storage bei dem Training
`date` und `id` auf einen früheren Tag und `updatedAt` auf einen Zeitpunkt vor mehr als 6
Stunden setzen, neu laden.

## A. Immer

| # | Prüfen | Erwartung |
|---|---|---|
| A1 | Hell- und Dark Mode | gut lesbar, ausreichender Kontrast, keine sichtbare Schrift unter 0,85 rem |
| A2 | Breite 320 px und 390 px | kein horizontales Scrollen, Kennzahlenzeile bricht um, Tagesleiste, Phasenleiste und Power-Knöpfe passen |
| A3 | Alle Einheiten × alle Phasen durchschalten | Nummern 1, 2, 3 … lückenlos in Planreihenfolge (keine Buchstaben); Karten vollständig (Name, Vorgabe, Tempo, RPE, Pause, Zweck, Ablauf, Hinweis – dieser eingeklappt einzeilig, Antippen zeigt ihn ganz und öffnet nicht das Protokoll), leere Angaben fehlen ganz, Werte wechseln mit der Phase |
| A4 | Infokarte „Kürzel & Bedienung“ | erklärt ↓/↑, X, P, /S., Wdh. (pro Satz, bei /S. pro Seite; bei abweichenden Sätzen abgerundeter Durchschnitt), RPE, ✓/+, Power-Symbole, Entl., Bedienung; keine Legende über den Übungen |
| A4a | Aufwärmen | „Aufwärmen · N Min“, nummerierte Schritte mit Unterpunkten, offen beim Laden und nach Einheitenwechsel, zuklappbar |
| A5 | Wochensteuerung: „−“/„+“ im Kopf, u. a. über die Phasengrenzen 4↔5 und 8↔9; vorher eine andere Phase in der Leiste wählen | „Woche N von 12“, darunter „Phase N“ (+ „Entlastungswoche“); jeder Wechsel wählt die Phase der neuen Woche, offene Übung bleibt; in Woche 1 ist „−“, in Woche 12 „+“ deaktiviert; Neuladen und Folgetag (Systemdatum) behalten die Woche; vorgewählt sind heutiger bzw. nächster Trainingstag und die Phase der Woche; 320 px: Knöpfe 44 × 44 px, kein Querscrollen |
| A6 | „Sicherheit zuerst“ und „Plan & Progression“ öffnen | vollständig, aufklappbar; „Plan & Progression“ zeigt Grundidee, Annahmen, Wochenverteilung, Phasen („1 Grundlage · W1–4 · Entlastung W4“ mit ihren Hinweisen), Progression, Ampelregel, die weiteren Themen mit eigener Überschrift („Verpasste Einheiten“, „Erholung“), Kennzahlen („Start: … · Ziel: …“, „Bei Stagnation: …“) und Schlussbemerkung; nirgends „undefined“ oder eine leere Überschrift |
| A7 | Testplan mit Fehler mit „Plan laden“ laden (z. B. doppelte `id`; eine `id` aus `retiredExercises` bei einer Übung; `metrics` als Text; `notes` einer Phase als Text; `log.fields` mit doppeltem `"reps"` oder unbekanntem Feld) | verständliche Meldung, die von „der Plandatei“ spricht; geltender Plan unverändert |
| A8 | Testplan, in dem zwei Übungen getauscht bzw. eine in eine andere Einheit verschoben ist, mit „Plan laden“ laden | neue Reihenfolge und Nummern sofort sichtbar; Angaben hinter dem Namen (jüngster Eintrag) bleiben an der Übung |
| A9 | „Mit KI optimieren“: Anweisung eingeben, „Für KI kopieren“, in einen Texteditor einfügen | Meldung „Kopiert …“; Text enthält Kopf mit Woche/Phase und Hinweis auf „Auftrag: Plan optimieren“, die Anweisung, die Anleitung, den geltenden Plan unverändert (ohne `number`) und alle Trainings; ohne Anweisung „keine“. Ohne Zwischenablage (z. B. `http://` über die Netzwerk-IP): Datei `ki-paket-…md`. Die Erklärung der Karte nennt „Plan laden“ |

## B. Bei Änderungen am Protokoll

| # | Schritte | Erwartung |
|---|---|---|
| B1 | Protokoll leeren, laden | keine Angaben hinter den Namen, alle Nummernfelder „+“, Zähler „0 / N“, erste Karte als nächste markiert, keine Meldung |
| B2 | Höhe von `#exercise-list` mit leerem Protokoll messen | gleich den Referenzwerten unten (Karten ohne Eintrag sind so hoch wie ohne Protokoll) |
| B3 | „Rumänisches Kreuzheben“ antippen | drei Power-Knöpfe, keiner gedrückt, „ok“ gestrichelt; Status „Noch nicht erfasst – Power wählen zum Speichern“ |
| B3a | Gewicht 80, Feld verlassen | Bereich bleibt offen; hinter dem Namen „8 Wdh. · 80 kg 🙂“ (Wdh. vorbelegt mit der unteren Soll-Grenze der Phase, z. B. 8), Nummernfeld gefüllt „✓“ (leuchtet kurz auf), Zähler +1, nächste Karte markiert, Status „✓ Heute erfasst“, „ok“ gedrückt |
| B4 | „+“ beim Gewicht, „stark“ antippen, Kommentar | „8 Wdh. · 82,5 kg 💪“ hinter dem Namen, Kommentar hinter dem Zweck; erneutes Antippen von „stark“ ändert nichts |
| B4a | Neue Übung öffnen, nur „ok“ antippen | sofort gespeichert (mit vorbelegten Werten) |
| B4b | „Weiter →“ | Bereich zu, nächste nicht erfasste Übung offen und im Bild; ist keine mehr offen, wird nur geschlossen |
| B5 | „abc“ bzw. Zeit „12,5“ bzw. Wdh. „10,5“ oder „101“ eingeben, dann Power antippen | Feld markiert, Meldung, nichts gespeichert, keine Stufe gedrückt |
| B6 | Bereich A öffnen, dann B; Phase wechseln; Einheit wechseln | nur B offen; bleibt beim Phasenwechsel offen; nach Einheitenwechsel alles zu, Aufwärmen offen |
| B6a | Übung öffnen, Aufwärmen zuklappen, scrollen, neu laden | gleiche Einheit/Phase, gleiche Übung offen, Aufwärmen zu, gleiche Scrollposition. `date` in `trainingsplan.view` auf gestern setzen, neu laden → heutige Einheit, alles zu |
| B7 | Klimmzug; Unterarmstütz (Plank); Kniebeuge; im eigenen Plan bzw. Testplan je eine Übung mit `["seconds", "weight"]`, `["reps", "seconds"]` und `[]` | Wdh. **und** „Zusatzlast (kg)“ / nur Zeit / Wdh. **und** Gewicht / Zeit **und** Gewicht, kein Wdh.-Feld / Wdh. **und** Zeit / kein Zahlenfeld, nur Power und Kommentar |
| B7a | Wdh.-Stepper bei 390 px und 320 px: „−“/„+“, Tastatureingabe 12 + Enter, „−“ bei 1, leeres Feld + „+“ | 390 px: Wdh. links, Gewicht/Zeit rechts in einer Zeile; 320 px: untereinander, Wdh. zuerst; Knöpfe mindestens 48 px hoch, Werte ganz lesbar, kein Querscrollen; jeder Schritt sofort gespeichert; nicht unter 1; „+“ in leerem Feld = untere Soll-Grenze. Ohne heutigen und ohne früheren Eintrag mit Wdh. ist das Feld mit der unteren Soll-Grenze vorbelegt (ohne Soll leer); Wdh. leeren und Power antippen, Bereich schließen und wieder öffnen → Feld bleibt leer (heutiger Eintrag ohne Wdh.) |
| B7b | Alle Übungen mit Wdh. in allen Phasen öffnen; Wdh. 10 speichern | Beschriftung „Wdh./Satz · Soll …“ passt zur Vorgabe (z. B. „3×10–12“ → 10–12, „4×5–6 mit Zusatzlast“ → 5–6, „3×8–10/Seite“ → 8–10; im eigenen Plan „3×15–20 s + 3 Wdh./Seite“ → 3); Phasenwechsel ändert den Sollwert; nach dem Speichern „· Ist 10“ ohne Neuaufbau (Fokus bleibt); ohne ableitbaren Sollwert nur „Wdh./Satz“; keine Bewertung oder Färbung |
| B8 | Früheres Training erzeugen (siehe oben), neu laden, Bereich öffnen, nur Power antippen | vorher: Werte vom letzten Mal hinter Name/Zweck (Wdh. zuerst), „+“, Felder vorbelegt (auch Wdh.), „Letztes Mal (W… · Datum): …“ mit Wdh. schon sichtbar; danach: für heute gespeichert, „Letztes Mal“ bleibt. Ein früherer Eintrag ohne Wdh. erscheint ohne Wdh.; das Feld ist dann mit der unteren Soll-Grenze vorbelegt |
| B9 | „Eintrag löschen“ | kein Dialog; Eintrag weg, „+“, hinter dem Namen wieder das letzte Training, unten „Eintrag gelöscht · Rückgängig“; Rückgängig → Eintrag unverändert zurück; ohne Antippen nach ca. 6 s verschwunden; verschwindet auch beim nächsten Speichern und bei Einheiten-/Phasenwechsel |
| B10 | Neu laden; App-Update (`CACHE_NAME` hochzählen, zweimal laden) | alle Werte erhalten |
| B11 | DevTools → Network → Offline, Wert ändern, neu laden | gespeichert |
| B12 | Nummernfeld per Tastatur (Tab, Enter) | öffnet/schließt, `aria-expanded` wechselt |
| B13 | „Sichern“, Protokoll leeren, „Wiederherstellen“ | alle Trainings wieder da, Meldung „… neu“ |
| B14 | Nach dem Sichern einen Wert ändern, ältere Datei wiederherstellen | neuerer Gerätestand bleibt („unverändert“) |
| B15 | Prüfplan als Sicherung wählen | Fehlermeldung, Daten unverändert |
| B16 | Dokument im alten Format (Schema 1 mit `sets`) in den Local Storage legen, laden | umgewandelt (höchstes Gewicht, längste Zeit, Kommentar, Power ok); alter Stand unter `trainingsplan.log.backup` |
| B16a | Dokument mit Schema 2 (ohne `currentWeek`) in den Local Storage legen, laden | Schema 3, `currentWeek` = aus `startDate` berechnete Woche mit `changedAt: null`, Kopf zeigt diese Woche; Trainings unverändert; alter Stand unter `trainingsplan.log.backup` |
| B16b | Woche einstellen, „Sichern“, Local Storage leeren, „Wiederherstellen“; danach am Gerät eine Woche weiter und dieselbe Datei erneut; zuletzt eine Sicherung mit Schema 2 | erst „… Woche N übernommen.“ samt Phase; dann bleibt die Gerätewoche; Schema 2: Trainings übernommen, Woche unverändert |
| B16c | In Woche 4 eine Power antippen, dann „+“ | heutiges Training mit `week: 4`, `deload: true`; es behält Woche 4 nach dem Wechsel |
| B16d | Dokument mit Schema 3 in den Local Storage legen, laden; danach eine Sicherung mit Schema 3 wiederherstellen | Schema 4, Trainings und Einträge unverändert (ohne `reps`), alter Stand unter `trainingsplan.log.backup`; Anzeige wie vorher; Import ohne Fehler |
| B16e | Nur nach der einmaligen Umwandlung (Feature 001): umgewandelte Sicherung aus `daten/` mit „Wiederherstellen“ einlesen; `git status` | Durchsicht-Tabelle lag vor; Meldung „… aktualisiert“ für die geänderten Trainings; übernommene Wdh. hinter dem Namen bzw. in „Letztes Mal“, Kommentare unverändert; die Datei erscheint nicht in `git status` |
| B17 | `schema` auf 99 setzen, laden, Wert ändern bzw. „+“ antippen | Hinweis „neuere App-Version“, Woche bleibt, nichts wird überschrieben |
| B18 | Unlesbaren Text unter `trainingsplan.log.v1` ablegen, laden | Meldung, Stand unter `trainingsplan.log.defekt`, App läuft leer weiter |
| B19 | Testplan mit geändertem Namen einer Übung (`id` gleich) laden | Angaben hinter dem Namen bleiben |
| B20 | Prüfplan laden, Trainings erfassen, „Sichern“; Datei ansehen. Dann Speicher leeren (Ladeansicht), dort „Wiederherstellen“ | Datei enthält den geltenden Plan unverändert (nicht den vorherigen); in der Ladeansicht ohne Rückfrage Trainings und Plan zurück, Meldung „… neu. Plan „Titel“ übernommen.“, danach sofort die Einheitenansicht mit der gesicherten Woche |
| B21 | Speicher leeren, nur einen Plan laden (keine Trainings), „Sichern“; danach dieselbe Sicherung bei gleichem Plan wiederherstellen; dann einen anderen Plan laden und die Sicherung erneut wiederherstellen (einmal „Abbrechen“, einmal „Ja“) | „Sichern“ ist ohne Trainings möglich; gleicher Plan: keine Rückfrage, Plan unverändert; anderer Plan: Rückfrage mit beiden Titeln und Ständen, Abbrechen → Plan bleibt, „Plan nicht übernommen.“, Trainings trotzdem zusammengeführt; Ja → Plan ersetzt, bisheriger als vorheriger Plan |
| B22 | In einer Sicherung den Plan ungültig machen (z. B. doppelte Übungs-`id`), wiederherstellen – einmal mit geltendem Plan, einmal in der Ladeansicht | Trainings übernommen, Plan nicht; Meldung nennt den Grund; geltender Plan unverändert bzw. Ladeansicht bleibt |
| B23 | Sicherung ohne Plan (Schema 4 sowie Schema 2/3) wiederherstellen – mit Plan und in der Ladeansicht; danach Protokoll im Local Storage ansehen | ohne Fehler eingelesen, kein Planschritt, keine Plan-Meldung; Ladeansicht bleibt (dort „Sichern“ jetzt möglich); Protokoll bleibt `schema: 4` ohne neues Feld |

### Referenz für B2

Höhe von `#exercise-list` in px mit leerem Protokoll und dem eigenen Plan (`daten/`; die Umstellung
auf das Format mit `notes` im Dezember 2026 ändert die Übungskarten nicht), Chrome (headless), neu gemessen am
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
laden → App vollständig (auch Plan und „Für KI kopieren“), Protokoll und gespeicherter Plan
unverändert. DevTools → Network: Es wird kein `plan.json` angefordert, auch nicht beim
Service-Worker-Install. `plan-anleitung.md` ändern und online neu laden → neuer Text ohne
Hochzählen; Network-Throttling „Offline“ bzw. sehr langsam → nach höchstens 4 s der zuletzt
geladene Stand. Normaler Start: Der Hinweis „Die App konnte nicht starten …“ blitzt nicht auf.
DevTools → Sources: in `js/app.js` einen Syntaxfehler einbauen (nur lokal, nicht committen),
„Update on reload“, neu laden → nach etwa 3 s erscheint der Hinweis; Fehler zurücknehmen.

## D. Auf dem iPhone (vor dem ersten echten Training mit einer neuen Version)

1. Safari → Teilen → „Zum Home-Bildschirm“.
2. Zwei Einträge erfassen, App aus dem App-Umschalter wischen, öffnen → Einträge da, offene
   Übung und Scrollposition wie vorher.
2a. App 2 Minuten offen liegen lassen → Bildschirm bleibt an (ab iOS 18.4 in der
   Home-Bildschirm-App; ältere Versionen sperren wie gewohnt).
3. Flugmodus: Eintrag erfassen → gespeichert.
4. „Sichern“ → Teilen-Dialog, „In Dateien sichern“; Datei per „Wiederherstellen“ wieder einlesbar.
5. „Für KI kopieren“ → „Kopiert …“; in Notizen einfügen → vollständiger Text.
6. Plandatei (per iCloud Drive oder AirDrop) in die Dateien-App legen; in der Home-Bildschirm-App
   in der Ladeansicht bzw. unter „Mein Plan“ „Plan laden“ → Datei wählbar, Plan gilt sofort;
   vorhandene Trainings erscheinen an ihren Übungen.
7. App aus dem App-Umschalter wischen, Flugmodus, öffnen → Plan gilt weiter; „Sichern“ → Datei
   enthält den Plan.

## E. Bei Änderungen am Laden und Speichern des Plans

| # | Schritte | Erwartung |
|---|---|---|
| E1 | Speicher leeren, laden (Network-Tab offen) | Ladeansicht: App-Name, Erklärung, „Plan laden“, „Plan mit KI erstellen“, „Protokoll sichern“ („Sichern“ gesperrt, „Wiederherstellen“ verfügbar); keine Woche, Einheit, Übung, kein „Sicherheit zuerst“, „Kürzel & Bedienung“, „Plan & Progression“, „Mein Plan“, „Mit KI optimieren“, kein „Vorherigen Plan wiederherstellen“; `plan.json` wird nicht angefordert; 320 und 390 px ohne Querscrollen, Knöpfe mindestens 44 × 44 px, Hell/Dunkel lesbar; Local Storage danach ohne Protokoll |
| E2 | In E1 den Prüfplan laden; dann Woche 6 einstellen, eine Einheit wählen, Übung öffnen; Testplan mit geändertem Titel und geändertem Text einer Sicherheitsregel laden (ohne Trainings) | erster Plan: ohne Rückfrage, sofort Einheitenansicht mit der aus `startDate` berechneten Woche, „Sicherheit zuerst“ vorhanden, „Mein Plan“ ohne „Vorherigen Plan wiederherstellen“. Zweiter Plan: keine Rückfrage; sofort (ohne Neuladen) neuer Titel im Kopf, neue Sicherheitsregel, „Plan & Progression“ aus dem neuen Plan; Woche 6, Phase der Woche, gleiche Einheit, kein Protokollbereich offen, Aufwärmen offen; Meldung „Plan „Titel“ geladen.“; „geladen am …“; „Vorherigen Plan wiederherstellen“ mit dem Titel des Prüfplans. Testplan mit nur 8 Wochen bei eingestellter Woche 10 → „Woche 8 von 8“, gespeicherte Woche bleibt 10 |
| E3 | Als Plan laden (in der Ladeansicht und unter „Mein Plan“): Textdatei ohne JSON; Plan mit doppelter `id`; Plan mit `log.fields` `["weight", "addedWeight"]`; eine Protokoll-Sicherung; Dateiauswahl abbrechen | jeweils verständliche Meldung in der Meldungszeile („Plandatei“; bei der Sicherung Hinweis auf „Wiederherstellen“); geltender Plan bzw. Ladeansicht und Protokoll unverändert; Abbrechen ohne Meldung |
| E4 | Trainings zu Übung X erfassen. Testplan ohne X laden (Abbrechen, dann erneut und bestätigen); Testplan, in dem X in `retiredExercises` steht, mit gleichem Titel; Testplan mit allen Übungen, aber anderem Titel | ohne X: Rückfrage nennt X mit Namen und Zahl der Trainings und „Die Einträge bleiben gespeichert.“; Abbrechen ändert nichts; nach Bestätigen bleiben die Einträge zu X im Local Storage; X in `retiredExercises`: keine Rückfrage; anderer Titel: Rückfrage „Anderer Plan …“ |
| E5 | Nach E2 „Vorherigen Plan wiederherstellen“, dann erneut; danach zwei Pläne nacheinander laden; neu laden | erst Prüfplan (Knopf nennt den Testplan), dann wieder der Testplan; Meldung „Plan „Titel“ wiederhergestellt.“; nur der zuletzt ersetzte ist als vorheriger angeboten; Neuladen behält geltenden und vorherigen Plan; es gibt keinen Weg zurück zur Ladeansicht |
| E6 | Plan laden; neu laden; offline neu laden; App-Update (`CACHE_NAME` hochzählen, zweimal laden) | Plan gilt jedes Mal, ohne Netz; Protokoll unverändert |
| E7 | Speichern verhindern (z. B. `setItem` in der Konsole überschreiben), Plan laden, neu laden | Plan gilt bis zum Neuladen; Meldung „Plan nur bis zum Schließen der App geladen …“; danach wieder der vorher gespeicherte Plan bzw. die Ladeansicht |
| E8 | Nach E5 den gespeicherten Plan im Local Storage unlesbar machen bzw. eine doppelte `id` einbauen, neu laden | Ladeansicht mit Meldung (Grund, Bitte um korrigierten Plan); der Stand liegt beiseitegelegt im Local Storage (nicht gelöscht); „Vorherigen Plan wiederherstellen“ wird angeboten und stellt den vorherigen Plan her; Protokoll unverändert |
| E9 | Protokoll mit Trainings, aber ohne gespeicherten Plan (Plan-Schlüssel löschen, Stand vorher notieren), laden; „Sichern“; dann Prüfplan laden | Ladeansicht; Protokoll im Local Storage vor „Sichern“ byte-gleich (keine Woche gesetzt, kein `updatedAt` geändert), nach „Sichern“ nur `lastExportAt` und `updatedAt` verändert; „Sichern“ liefert eine Datei mit allen Trainings ohne Plan; nach dem Laden: Trainings erscheinen an ihren Übungen, eingestellte Woche aus dem Protokoll; fehlt eine Übungs-ID, Rückfrage mit der ID |
| E10 | `git ls-files`, `git status`; `sw.js`, plan-anleitung.md, docs/datenformate.md, docs/architektur.md, README.md, CLAUDE.md durchsehen | als einzige Plandatei `beispielplan.json` im Repository (ohne Angaben aus `daten/`); `daten/plan.json` vorhanden, aber nicht in `git status`; `sw.js` nennt `plan.json` weder in `APP_SHELL` noch in `NETWORK_FIRST`; kein Dokument verweist auf einen Nutzerplan im Repository oder auf Planänderungen per Commit; Agenten-Arbeitsweise über `daten/` beschrieben |

## F. Bei Änderungen an „Plan mit KI erstellen“, an der Tages- und Phasenleiste oder am Format der Plantexte

| # | Schritte | Erwartung |
|---|---|---|
| F1 | Speicher leeren, laden; „Plan mit KI erstellen“ öffnen, „Für KI kopieren“, in einen Texteditor einfügen. Danach einen Plan laden | Meldung „Kopiert …“; Text beginnt mit „# Neuen Trainingsplan erstellen“, enthält die Anleitung (mit „Auftrag: Neuen Plan erstellen“, Fragebogen mit 1–7 Trainings pro Woche) und am Ende `beispielplan.json` unverändert als JSON-Block; keine Trainings, auch wenn welche im Protokoll stehen. Ohne Zwischenablage: Datei `ki-auftrag-plan-…md`. Mit Plan ist die Karte nicht sichtbar |
| F2 | Offline beim allerersten Start (Cache leer, z. B. Service Worker abmelden, Offline, laden) „Für KI kopieren“ in „Plan mit KI erstellen“ | Meldung „… konnte nicht geladen werden … Bitte mit Netz erneut versuchen.“ |
| F3 | Testpläne mit 1, 2, 4, 5, 6 und 7 Einheiten (Kopien von `beispielplan.json` unter `daten/`) laden; jeweils 320 und 390 px, hell und dunkel | genau so viele Tagesknöpfe wie Einheiten, nach Wochentag sortiert: 1, 2 bzw. 3 in einer Zeile über die ganze Breite; 4 → 2 + 2; 5 → 3 + 2; 6 → 3 + 3; 7 → 3 + 3 + 1 (letzter Knopf über die ganze Breite); kein Querscrollen, Knöpfe mindestens 44 × 44 px, Kurznamen lesbar; Auswahl und „Heute“ funktionieren |
| F4 | Testpläne mit 1, 2, 4 und 5 Phasen laden (Wochen lückenlos) | 1–4 Phasen: alle Knöpfe in einer Zeile, gleich breit; 5 Phasen: 4 + 1; kein Querscrollen; der Beispielplan (3 Einheiten, 3 Phasen) sieht aus wie vorher |
| F5 | Alten Plan mit `weeks`, `volume`, `intensityAndTempo`, `kneeDepth`, `jumpAndSpeed`, `jumpAndSpeedProgression`, `missedTrainingAndSittingNotes` und `metrics` mit `week6`/`week12` laden; danach die umgestellte Fassung (`notes`, `goal`) | alter Plan lädt ohne Fehler, die entfallenen Texte fehlen, kein „undefined“; Kennzahlen zeigen „Start“ und „Bei Stagnation“. Umgestellter Plan: keine Rückfrage zu fehlenden Übungen, alle Texte wieder sichtbar, alle Einträge an ihren Übungen |
| F6 | Auftrag aus F1 in mindestens zwei KI-Chats testen (Profile: Einsteiger 2 Tage/45 min zu Hause; Fortgeschrittener 4 Tage im Studio, Ziel Kraft; Person mit Knieproblem; 1 und 6 Trainingstage) | Die KI fragt nach, fasst zusammen und wartet auf Bestätigung; der Plan hat genau so viele Einheiten wie gewählte Tage, passende Sicherheitsregeln und Entlastungswochen, hält die Dauer ein und übernimmt nicht einfach den Beispielplan; „Plan laden“ nimmt ihn an (höchstens eine Korrekturrunde). Ergebnisse nur unter `daten/` |
