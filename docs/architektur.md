# Architektur

Technischer Aufbau der App und Anleitung für Erweiterungen. Verbindliche Regeln:
[Verfassung](verfassung.md). Datenformate: [datenformate.md](datenformate.md).
Oberfläche und Verhalten: [SPEC.md](../SPEC.md).

## Überblick

Eine statische Seite ohne Build: Der Browser lädt `index.html`, `style.css` und die
JavaScript-Module unter `js/` direkt (ES-Module, `<script type="module">`). Die App bringt keinen
Plan mit: Der Nutzer lädt seine Plandatei mit „Plan laden“ (Dateiauswahl), `plan.js` prüft sie, und
`log-storage.js` speichert sie unverändert im `localStorage` – ebenso wie das Protokoll. Ohne
gespeicherten Plan zeigt die App nur die Ladeansicht. Ein Service Worker (`sw.js`) hält alle
App-Dateien für den Offline-Betrieb vor (den Plan nicht: er liegt im Gerät). `plan-anleitung.md`
(Regeln zum Bearbeiten des Plans, Auftrag an die KI) und `beispielplan.json` (Muster für einen
neuen Plan) liest die App nur für „Für KI kopieren“; den Beispielplan zeigt sie nie an.

```text
index.html ── js/app.js  (Einstieg + Steuerung: Zustand, Aktionen)
                 │
     ┌───────────┼──────────────────────────────┐
     ▼           ▼                              ▼
 Oberfläche   Fachlogik (ohne DOM)                    Speicher
 ui-workout   plan.js        ◄── Plandatei            log-storage.js ◄─► localStorage
 ui-exercise  calendar.js
 ui-log-panel log.js
 ui-info      format.js
 ui-backup    ai-package.js  ◄── plan-anleitung.md, beispielplan.json
 ui-plan
 ui-ai
 dom.js
```

## Module

| Datei | Aufgabe | darf benutzen |
|---|---|---|
| `js/app.js` | Einstieg: Service Worker registrieren, gespeicherten Plan und Protokoll laden (ohne gültigen Plan: Ladeansicht), Bildschirm wachhalten (Wake Lock). Hält den **Zustand** und die **Aktionen** (Plan laden, vorherigen Plan wiederherstellen, Woche weiter/zurück, Tag/Phase wählen, Protokollbereich öffnen, „Weiter“, Eintrag speichern/löschen/rückgängig, sichern, wiederherstellen samt Plan aus der Sicherung, für KI kopieren – Plan optimieren bzw. neuen Plan erstellen –, Anzeigezustand merken) und stößt das Neuzeichnen an. | alle |
| `js/plan.js` | Plandatei prüfen (`parsePlanFile`, `validatePlan`) und zum Plan-Modell aufbereiten (Phasenwerte immer als Objekt, Einheiten nach Wochentag sortiert, Übungsnummern aus der Reihenfolge, `totalWeeks`, `retiredExercises`, unveränderter Inhalt als `source`); Plan mit dem Protokoll vergleichen (`compareWithLog`: fehlende Übungen mit Einträgen, anderer Titel); Inhalte vergleichen (`samePlan`) | calendar, log |
| `js/calendar.js` | Datum, Wochentage, Woche begrenzen (`clampWeek`), Startwert der Woche aus `startDate` (`initialWeek`), Phase und Entlastungswoche einer Woche, Trainingstag von heute/als Nächstes | – |
| `js/log.js` | Protokoll-Regeln: Format, Grenzwerte, Prüfung, eingestellte Woche (`currentWeek`: prüfen, Startwert, setzen), Einträge setzen/löschen/wiederherstellen, jüngster Eintrag, Migration, Import/Zusammenführen (inkl. Woche) | calendar |
| `js/log-storage.js` | einzige Stelle mit `localStorage`: Protokoll laden (inkl. Migration, Beiseitelegen defekter Stände) und speichern; geltenden und vorherigen Plan laden/speichern (`loadPlans`, `savePlans`, `setAsidePlan`); Anzeigezustand laden/speichern | log |
| `js/ai-package.js` | KI-Pakete: `plan-anleitung.md` und `beispielplan.json` laden (`loadGuide`, `loadExamplePlan`); Paket „Plan optimieren“ aus Anleitung, geltendem Plan, Protokoll und Anweisungen (`buildAiPackage`); Auftrag „Neuen Plan erstellen“ aus Anleitung und Beispielplan (`buildCreatePackage`); Dateinamen | – |
| `js/format.js` | Anzeigetexte: Tempo, Kürzel, Zahlen, Einträge (Wdh. zuerst), Sollwert der Wdh. aus der Vorgabe (`repsTarget`), Woche/Phase, Power-Symbole, Rückfragetext zum Planwechsel (`describePlanChange`), Planzeile (`describePlanLine`), Ladedatum (`formatLoadedDate`) | calendar, log |
| `js/dom.js` | `makeElement`, `makeButton` | – |
| `js/ui-workout.js` | Wochensteuerung im Kopf („Woche N von 12“, „−“/„+“, Phase darunter), Tag- und Phasenknöpfe (Spaltenzahl nach Zahl der Einheiten bzw. Phasen: `dayColumns`, CSS-Variable `--columns`), Kopf der Einheit, Aufwärmliste, Übungsliste mit Fortschritt („x / y“, nächste Übung), Power-Legende, Rückgängig-Leiste | dom, calendar, format |
| `js/ui-exercise.js` | Übungskarte (inkl. einklappbarem Hinweis), Protokoll-Zusammenfassung, erledigt-Zustand, Speicher-Bestätigung | dom, format, ui-log-panel |
| `js/ui-log-panel.js` | Protokollbereich: „Letztes Mal“, Zahlen-Stepper (Wdh. zuerst, Beschriftung mit Soll/Ist), Power-Knöpfe, Kommentar, Status, „Weiter →“ | dom, log, format |
| `js/ui-info.js` | „Sicherheit zuerst“, „Plan & Progression“ (vollständiger übergreifender Plan: Grundidee, Wochenverteilung, Phasen mit ihren Hinweisen, Progression, Ampelregel, weitere Themen, Kennzahlen …) | dom, format |
| `js/ui-backup.js` | „Protokoll sichern“ (auch in der Ladeansicht): Stand, Datei teilen/herunterladen (`deliverFile`, auch für das KI-Paket), Datei wählen | – |
| `js/ui-plan.js` | Ladeansicht (ohne Plan), Infokarte „Mein Plan“, Dateiauswahl „Plan laden“, Meldungszeilen, Rückfrage (`askConfirm`), Umschalten zwischen Ladeansicht und Einheitenansicht (`showPlanMode`: alles mit `data-plan-only` erscheint nur mit Plan, alles mit `data-empty-only` nur in der Ladeansicht) | – |
| `js/ui-ai.js` | „Mit KI optimieren“: Eingabefeld für Anweisungen, Knopf „Für KI kopieren“; „Plan mit KI erstellen“: Knopf „Für KI kopieren“; Zwischenablage (`copyText`), Ergebnisse | – |

**Abhängigkeitsregeln**

- Fachlogik (`plan`, `calendar`, `log`, `format`, `ai-package`) kennt weder DOM noch `localStorage` – sie
  lässt sich in der Browser-Konsole oder mit Node prüfen (`import("./js/log.js")`).
- Nur `log-storage.js` greift auf `localStorage` zu.
- `ui-*.js` ändern keinen Zustand selbst; sie bekommen Daten und Rückruffunktionen
  (`onSelect`, `save`, `remove` …) von `app.js`. Jedes `ui-*`-Modul kennt nur seine eigenen
  Element-IDs aus `index.html`.
- Keine Trainingsinhalte und keine Planstruktur im Code: Phasen, Wochen, Entlastungswochen und
  Trainingstage kommen aus dem geladenen Plan (Plandatei des Nutzers).

## Zustand und Ablauf

`app.js` hält ein Objekt `state`:

| Feld | Bedeutung | gespeichert? |
|---|---|---|
| `plan` | Plan-Modell aus `plan.js`; `null` = kein gültiger Plan (Ladeansicht) | nein (wird beim Start aus `planRecord` aufbereitet) |
| `planRecord`, `previousRecord` | geltender und vorheriger Plan als gespeicherte Einträge `{ loadedAt, plan }` (`plan` = Inhalt der Plandatei) | ja, `trainingsplan.plan` bzw. `.previous` |
| `workoutId`, `phaseId` | gewählte Einheit und Phase; Start: heutiger/nächster Trainingstag, Phase der eingestellten Woche; jeder Wochenwechsel wählt die Phase der neuen Woche | für denselben Tag¹ |
| `openExerciseId` | Übung mit offenem Protokollbereich (höchstens eine; Einheitenwechsel schließt) | für denselben Tag¹ |
| `warmupOpen` | Aufwärmblock offen (Einheitenwechsel öffnet) | für denselben Tag¹ |
| `guide`, `examplePlan` | Text von `plan-anleitung.md` bzw. `beispielplan.json` (vorab geladen; `null` = noch nicht) | nein |
| `log`, `logWritable`, `logBlockedText`, `logNotice`, `logStatus` | Protokoll (samt eingestellter Woche `log.currentWeek`, gelesen über `currentWeek()`), ob gespeichert werden darf, Meldung beim Start (auch in der Ladeansicht gezeigt) und Ergebnis von `loadLog` | `log` ja |
| `undoTimer` | läuft, solange nach dem Löschen „Rückgängig“ angeboten wird | nein |

¹ Anzeigezustand unter `trainingsplan.view` (samt Scrollposition), siehe
[datenformate.md](datenformate.md) B1; `restoreView()` übernimmt ihn nur am selben Tag.

Ablauf einer Aktion: Oberfläche ruft Rückruf → `app.js` ändert `state` bzw. `state.log` →
speichert bei Protokolländerungen sofort (`commitLog`) → zeichnet neu. Zwei Arten des Neuzeichnens:

- `showWorkout()` baut die Einheit mit allen Karten neu (Woche/Tag/Phase wechseln, Bereich
  öffnen/schließen, Eintrag löschen, Wiederherstellen).
- `updateCardSummary()` aktualisiert nach dem Speichern nur die Angaben einer Karte, **ohne
  Neuaufbau** – so bleiben Fokus und Eingaben im offenen Bereich erhalten. Danach aktualisiert
  `showProgress()` Zähler und „nächste Übung“, `flashSaved()` zeigt die Bestätigung.

Schlägt Speichern fehl, lädt `commitLog` den gespeicherten Stand neu und zeigt eine Meldung in
`#log-message`.

**Plan laden:** `loadPlanFile` liest die Datei, `parsePlanFile` prüft sie, `confirmPlanChange` fragt
nach, wenn der Plan nicht zum Protokoll passt (`compareWithLog`), `putPlanIntoEffect` speichert
geltenden und vorherigen Plan (`savePlans`; scheitert das, gilt der Plan nur im Speicher der laufenden
App, der gespeicherte Stand bleibt) und `showPlan()` zeichnet alles neu – ohne Neuladen und ohne
Protokolleinträge anzufassen. Beim Start prüft `openStoredPlan` den gespeicherten Plan erneut;
ist er ungültig, legt `setAsidePlan` ihn beiseite und `showEmptyView()` zeigt die Ladeansicht, in der
nichts ins Protokoll geschrieben wird (auch kein Startwert der Woche; der steht in `showPlan()`).

## Service Worker und Updates

`sw.js` liefert cache-first aus `APP_SHELL` aus. **Jede Änderung an einer ausgelieferten Datei
erfordert ein Hochzählen von `CACHE_NAME`**, neue Dateien kommen in `APP_SHELL`. Ausnahme:
`plan-anleitung.md` (`NETWORK_FIRST`) holt der Service Worker bei Netz immer frisch (höchstens
`NETWORK_TIMEOUT_MS` = 4 s Wartezeit, sonst und offline aus dem Cache) – eine Änderung daran braucht
kein Hochzählen. `beispielplan.json` steht dagegen in `APP_SHELL` (cache-first): Sein Format muss
zum Code passen, eine Änderung braucht wie jede App-Datei ein Hochzählen. Einen Plan des Nutzers
liefert der Service Worker nicht aus: Er liegt als geladene Datei im
`localStorage`, nicht im Cache, und ist von Updates unberührt. Ändert sich das **Format** der
Plandatei, ändert sich auch Code, und `CACHE_NAME` muss hoch. Der Cache enthält
nur App-Dateien; Protokoll und Plan im `localStorage` bleiben bei Updates unberührt. `sw.js` muss im
Wurzelverzeichnis liegen (Geltungsbereich `./`).

Beim Install holt `sw.js` alle Dateien aus `APP_SHELL` mit `cache: "reload"` am HTTP-Cache des
Browsers vorbei. Sonst könnten alte und neue Module gemischt im neuen Cache landen; ein Modul ohne
eine erwartete Funktion bricht den Start aller Module stillschweigend ab. Für diesen Fall steht in
`index.html` der Hinweis `#start-failed` („Die App konnte nicht starten …“). `app.js` entfernt ihn
als Erstes beim Start, `style.css` blendet ihn erst nach 3 s ein, damit er nicht aufblitzt.

## Konventionen

- Alle Pfade relativ (Deployment unter `/<repo-name>/`, z. B. GitHub Pages).
- Oberfläche nur per DOM (`makeElement`), nie `innerHTML`.
- Farben nur über die Variablen in `:root` (`style.css`), Dark Mode über
  `prefers-color-scheme`; Touch-Flächen mindestens 44 × 44 px; `[hidden]` blendet immer aus.
- Bezeichner im Code englisch, Kommentare und Oberfläche deutsch.
- Keine Frameworks, keine Paketabhängigkeiten, keine Tests-Toolchain (Verfassung I); geprüft
  wird manuell nach [pruefung.md](pruefung.md).

## Erweiterungen – wo ändere ich was?

| Vorhaben | Änderungen |
|---|---|
| Übung hinzufügen, entfernen, ändern, verschieben; Aufwärmen ändern | nur die Plandatei (Kopie unter `daten/`) nach [plan-anleitung.md](../plan-anleitung.md) (neue `id` für neue Übungen, entfernte in `retiredExercises`), dann in der App „Plan laden“; kein Commit, kein `CACHE_NAME` |
| Phasen oder Wochen ändern, anderer Trainingstag | nur die Plandatei (Phasen in `periodization.phases`, Tag in `workouts[].day`); Phasen-`id`s nicht umbenennen; dann „Plan laden“. Die eingestellte Woche des Nutzers bleibt; liegt sie hinter dem Planende, gilt die letzte Woche |
| Neuen Plan mit KI erstellen | In der Ladeansicht „Plan mit KI erstellen“ → „Für KI kopieren“ und in einen KI-Chat einfügen; Auftrag und Fragebogen stehen in [plan-anleitung.md](../plan-anleitung.md), das Muster in `beispielplan.json`. Ergebnis: Plandatei, die der Nutzer mit „Plan laden“ lädt |
| Plan mit KI optimieren | In der App „Für KI kopieren“ und in einen KI-Chat einfügen – oder Sicherungsdatei bzw. Plandatei nach `daten/` (ignoriert von Git) legen und einen Agenten im Repository mit [plan-anleitung.md](../plan-anleitung.md) arbeiten lassen. Ergebnis: neue Plandatei unter `daten/` (nie im Repository), die der Nutzer mit „Plan laden“ lädt |
| Bearbeitungsregeln oder Auftrag an die KI ändern | nur `plan-anleitung.md` |
| Neues Feld in der Plandatei | Prüfung und Aufbereitung in `plan.js`, Anzeige im passenden `ui-*.js`, [datenformate.md](datenformate.md) Teil A, `beispielplan.json` (zeigt jede Formatvariante) – alles im selben Commit; `CACHE_NAME` hochzählen |
| Fragebogen oder fachliche Grundsätze für neue Pläne ändern | nur `plan-anleitung.md` („Auftrag: Neuen Plan erstellen“) |
| Neuer Erfassungswert (z. B. Distanz) | `LOG_FIELDS`, `LIMITS`, `validateEntry` in `log.js`; Stepper in `ui-log-panel.js`; `formatEntry` in `format.js`; ggf. `LOG_SCHEMA` + Migration; Legende; Doku |
| Protokollformat ändern | `LOG_SCHEMA` erhöhen und Schritt in `MIGRATIONS` ergänzen; [datenformate.md](datenformate.md) B6 |
| Anderer Speicher (z. B. IndexedDB) | nur `log-storage.js` (gleiche Funktionen `loadLog`, `saveLog`, `loadPlans`, `savePlans`, `setAsidePlan`) |
| Neue Infokarte | Gerüst in `index.html`, Darstellung in `ui-info.js` (oder neues `ui-*.js`), Aufruf in `app.js` |
| Neue Ansicht (z. B. Verlauf) | neues `ui-*.js`; Auswertung als reine Funktion in `log.js`; nicht in die Übungskarte ([SPEC.md](../SPEC.md)) |
| Neue Datei | in `APP_SHELL` aufnehmen, `CACHE_NAME` hochzählen |
| Neues Kürzel/Symbol | Infokarte „Kürzel & Bedienung“ in `index.html` bzw. Quelle in `format.js` (Power-Symbole: `POWER_DISPLAY`) |
