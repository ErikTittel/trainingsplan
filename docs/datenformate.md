# Datenformate

Maßgebliche Beschreibung beider Datenbestände der App. Die Regeln dahinter stehen in der
[Verfassung](verfassung.md) (Prinzipien III und VI).

| | **Plan (Soll)** | **Protokoll (Ist)** |
|---|---|---|
| Ort | Plandatei des Nutzers, im `localStorage` des Geräts gespeichert (B1); im Repository liegt nur der Beispielplan `beispielplan.json` (A9) | `localStorage` auf dem Gerät |
| Wer schreibt | Mensch oder KI ([plan-anleitung.md](../plan-anleitung.md)) als Datei; die App speichert sie unverändert beim Laden mit „Plan laden“ | App, bei jeder Eingabe |
| Inhalt | Phasen, Einheiten, Übungen, Hinweise | Trainings mit je einem Eintrag pro Übung |
| Code | [js/plan.js](../js/plan.js) (prüfen, aufbereiten, mit dem Protokoll vergleichen), [js/log-storage.js](../js/log-storage.js) (Speicher) | [js/log.js](../js/log.js) (Regeln), [js/log-storage.js](../js/log-storage.js) (Speicher) |
| Verbindung | – | über `workoutId` und Übungs-`id` |

```text
Plandatei                              Protokoll (localStorage)
─────────                              ────────────────────────
workouts[] (id: "e1")  ◄─────────────  session.workoutId
  └─ exercises[] (id: "rdl")  ◄──────  session.entries["rdl"]
       └─ log: { fields, step }             └─ { target, power, reps?, weight?, seconds?, note? }
          (was wird erfasst?)                  (was war heute?)
```

---

## Teil A – Plandatei

Die Plandatei (JSON, UTF-8) ist die einzige Quelle der Trainingsinhalte und der Planstruktur; es
gibt keine weitere Fassung des Plans (die Lesefassung zeigt die App selbst). Jeder Nutzer hat seine
eigene Datei; im Repository liegt nur der Beispielplan (A9). Die App liest sie nur: Der Nutzer lädt sie mit „Plan laden“, die App prüft sie (A7)
und speichert sie unverändert auf dem Gerät (B1). Wie Menschen und KI-Agenten den Plan ändern, ohne
Leistungsdaten zu verlieren: [plan-anleitung.md](../plan-anleitung.md). Der Dateiname ist
beliebig (üblich: `plan.json`); Agenten legen Plandateien nur unter `daten/` ab.

### A1. Oberste Ebene

| Feld | Pflicht | Verwendet für |
|---|---|---|
| `title` | ja | Überschrift (nichtleerer Text); an ihm erkennt die App „anderer Plan“ |
| `created` | ja | Stand des Plans (Text); angezeigt in „Mein Plan“ und in Rückfragen |
| `startDate` | nein | `JJJJ-MM-TT`, geplanter Beginn von Woche 1 – nur Startwert der aktuellen Woche, solange noch keine eingestellt ist (beim ersten Anzeigen eines Plans; daraus berechnete Woche, begrenzt auf den Plan; ohne Startdatum Woche 1). Danach stellt der Nutzer die Woche selbst ein (`currentWeek`, B2). |
| `safetyRules[]` | ja | „Sicherheit zuerst“: `title`, `text` (darf leer sein), `subItems[]` |
| `periodization.phases[]` | ja | Phasen, siehe A2 |
| `periodization.deloadNote`, `workoutGeneralNotes.breaks`, `workoutGeneralNotes.tempoNotation`, `phaseProgressionRules[]` | ja | „Plan & Progression“ |
| `workouts[]` | ja | Einheiten, siehe A3 |
| `retiredExercises[]` | nein | entfernte Übungen, siehe A6 |
| `basicIdea` (Text), `assumptions` (Textliste), `weeklySchedule` (`[{ day, content }]`, alle Wochentage), `weeklyScheduleNotes` (Textliste), `badDayTrafficLightRules` (`[{ level, condition, action }]`), `notes` (`[{ title, items[] }]`: weitere Themen mit eigener Überschrift, z. B. verpasste Einheiten, Erholung), `metrics` (`[{ metric, start?, goal?, ifStalled? }]`, alles Texte, `goal` frei, z. B. „W12: +10 % Last“), `finalNote` (Text) | nein | „Plan & Progression“ (vollständiger Plan); fehlende Teile werden weggelassen |

### A2. Phase (`periodization.phases[]`)

Die Reihenfolge bestimmt die Nummer („Phase 1“, „Phase 2“ …). Die Wochen müssen lückenlos bei 1
beginnen; die letzte `lastWeek` ist die Planlänge.

| Feld | Pflicht | Beschreibung |
|---|---|---|
| `id` | ja | Schlüssel für phasenabhängige Werte der Übungen (`phase1` …). Nur `a–z`, `0–9`, `-`. Steht auch in gespeicherten Trainings – nicht umbenennen. |
| `name` | ja | z. B. „Fundament“; angezeigt als „1 Fundament“ |
| `firstWeek`, `lastWeek` | ja | Ganzzahlen; Phasenknopf zeigt „W1–4“ |
| `deloadWeek` | nein | Entlastungswoche innerhalb der Phase („Entlastungswoche“ im Kopf, „Entl.“ im Protokoll) |
| `notes` | nein | Textliste: freie Angaben zur Phase (Umfang, Intensität, Besonderheiten) für „Plan & Progression“; die Überschrift „1 Grundlage · W1–4 · Entlastung W4“ bildet die App aus den Wochenzahlen |

Bis Dezember 2026 hatte eine Phase die Pflichttexte `weeks`, `volume`, `intensityAndTempo`,
`kneeDepth` und `jumpAndSpeed`, die oberste Ebene `jumpAndSpeedProgression` und
`missedTrainingAndSittingNotes` und `metrics` die Felder `week6`/`week12`. Diese Felder werden
ignoriert (nicht abgelehnt, aber nicht angezeigt); ihr Inhalt gehört in `notes` bzw. `goal`.

### A3. Einheit (`workouts[]`)

| Feld | Pflicht | Beschreibung |
|---|---|---|
| `id` | ja | Stabile Kennung (`e1` …). Nie umbenennen oder wiederverwenden. |
| `day` | ja | `Mo`, `Di`, `Mi`, `Do`, `Fr`, `Sa` oder `So`; je Tag höchstens eine Einheit. Nur Tage mit einer Einheit erscheinen in der Tagesauswahl (Lauf-/Recovery-Tage stehen nicht in `workouts`). |
| `title` | ja | „Einheit 1 – Zug und Hüfte“; der Tagesknopf zeigt den Teil nach „Einheit N –“ |
| `warmup` | ja | Aufwärmen: `{ "duration": "9 Min", "steps": [...] }`. Ein Schritt ist ein Text oder eine Gruppe `{ "title": "5 Min Mobility", "items": ["Open Book 8/Seite", …] }`. Angezeigt als „Aufwärmen · 9 Min“ mit nummerierten Schritten, Gruppen mit Unterpunkten. |
| `exercises[]` | ja | Übungen in Anzeigereihenfolge, siehe A4. Die Nummer (1, 2, 3 …) ergibt sich aus der Position. |

### A4. Übung (`exercises[]`)

Eine Übung = eine Karte. Es gibt keine Supersätze oder kombinierten Übungen: Jede Übung steht für
sich und lässt sich unabhängig verschieben. Die Nummer vergibt `plan.js` aus der Position in
`exercises` (ein Feld `number` gibt es nicht mehr; steht es noch in der Datei, wird es ignoriert).

| Feld | Pflicht | Phasenwert¹ | Beschreibung |
|---|---|---|---|
| `id` | ja | | Stabile Kennung, im ganzen Plan eindeutig, nur `a–z`, `0–9`, `-`. **Nie umbenennen oder wiederverwenden** – daran hängt das Protokoll. |
| `name` | ja | | Anzeigename |
| `rest` | nein | | Satzpause, z. B. „90 s“, „2 min“ → Kennzahl `P 90 s` |
| `phaseProgression` | ja | ja | Vorgabe (Sätze × Wdh., Last); „/Seite“ wird als „/S.“ angezeigt |
| `tempo` | nein | ja | `3-1-1`, `2-1-X` (3–4 Stellen) → `↓3 · 1 · ↑1`; andere Texte (z. B. „explosiv“) unverändert |
| `rpe` | nein | | z. B. „7 → 8“ |
| `why` | nein | | Zweck |
| `instructions` | nein | ja | Liste der Ablaufschritte (Blöcke) |
| `instructionsNote` | nein | | Hinweis unter den Ablaufschritten (eingeklappt einzeilig) |
| `log.fields` | ja | | Erfasste Werte, siehe A5; leere Liste = nur Power und Kommentar |
| `log.step` | nein | | Schrittweite der Gewichtsknöpfe in kg (Standard 2,5) |

¹ **Phasenwert:** entweder ein Wert für alle Phasen (`"tempo": "2-1-2"`) oder ein Objekt mit
einem Wert je Phasen-`id` (`"tempo": { "phase1": "3-1-1", "phase2": "3-0-1", "phase3": "2-1-X" }`).
`plan.js` macht daraus immer die Objektform.

### A5. Erfassungsfelder (`log.fields`)

| Feld | Eingabefeld | hinter dem Namen | gespeichert als |
|---|---|---|---|
| `reps` | „Wdh./Satz“ (Beschriftung mit Sollwert, siehe unten) | `10 Wdh.` (vor Gewicht bzw. Zeit) | `reps` |
| `weight` | „Gewicht (kg)“ | `80 kg` | `weight` |
| `addedWeight` | „Zusatzlast (kg)“, leer = ohne | `+5 kg` | `weight` |
| `seconds` | „Zeit (s)“ | `40 s` | `seconds` |

`reps` lässt sich mit jedem anderen Feld kombinieren und darf allein stehen; `weight` und
`addedWeight` schließen sich aus. Power und Kommentar gibt es bei jeder Übung.
Wiederholungen: eine Ganzzahl je Übung und Training, pro Satz (bei „/Seite“ pro Seite); weichen die
Sätze ab, der abgerundete Durchschnitt, Einzelheiten im Kommentar.

**Sollwert der Wdh.** (maßgebliche Regel; nur Anzeige, nicht gespeichert): `repsTarget` in `js/format.js` leitet ihn
aus `phaseProgression` der gewählten Phase ab – erstes „S×A“ bzw. „S×A–B“ (`×` oder `x`, `–` oder
`-`), dessen Zahl nicht direkt (auch mit Leerzeichen) von `s`, `m`, `%` oder `kg` gefolgt wird, sonst
das erste „A Wdh.“ bzw. „A–B Wdh.“, sonst kein Sollwert. Die Vorgabe sollte daher in dieser Form
stehen. Beschriftung im Protokollbereich: „Wdh./Satz · Soll 10–12 · Ist 10“.
Einseitige Übungen haben keine Seitenangabe. Kurzhantel = Gewicht einer Hantel, Langhantel =
Gesamtgewicht.

### A6. Entfernte Übungen (`retiredExercises[]`)

Wird eine Übung aus `exercises` gelöscht, kommt sie hierher: `{ "id": "…", "name": "…",
"retired": "JJJJ-MM-TT" }` (`retired` freiwillig). Die `id` ist damit gesperrt und kann nicht
versehentlich für eine andere Übung wiederverwendet werden; alte Protokolleinträge behalten so
einen lesbaren Namen (auch im KI-Paket, Teil C).

### A7. Prüfung beim Laden

`plan.js` lehnt eine Plandatei mit einer verständlichen Meldung ab (sie spricht von „der Plandatei“),
wenn: sie kein JSON-Objekt ist; `title` kein nichtleerer Text ist, `safetyRules` nicht aus
`{ title, text?, subItems }` (Texte, `subItems` Textliste) besteht, `periodization.deloadNote`,
`workoutGeneralNotes.breaks` oder `workoutGeneralNotes.tempoNotation` kein Text oder
`phaseProgressionRules` keine Textliste ist (alles, was „Sicherheit zuerst“ und „Plan &
Progression“ anzeigen); eine Einheit keinen `title` hat; keine Phasen oder Einheiten vorhanden
sind; Phasenwochen nicht lückenlos bei 1 beginnen oder eine Entlastungswoche außerhalb ihrer Phase
liegt; `notes` einer Phase keine Textliste ist; eine `id` fehlt, ungültig ist oder doppelt vorkommt; eine Übung eine `id` aus `retiredExercises`
benutzt; ein Eintrag in `retiredExercises` keine gültige `id` oder keinen `name` hat; ein
freiwilliger Planteil aus A1 nicht die angegebene Form hat; ein `day` ungültig ist oder doppelt
vorkommt; ein Name fehlt; `warmup` keine `duration` (Text) oder keine nichtleere `steps`-Liste hat
oder ein Schritt weder Text noch `{ title, items }` mit mindestens einem Punkt ist; `log.fields`
keine Liste ist, ein unbekanntes oder doppeltes Feld oder
`weight` und `addedWeight` zugleich enthält; `log.step` keine Zahl > 0 ist; ein Phasenwert für eine
Phase fehlt oder den falschen Typ hat. Dieselbe Prüfung gilt beim Start für den gespeicherten Plan
und für einen Plan aus einer Sicherung.

### A8. Prüfung gegen das Protokoll

Vor jedem Laden oder Ersetzen eines Plans (Datei, „Vorherigen Plan wiederherstellen“, Plan aus
einer Sicherung bei vorhandenem Plan) vergleicht `compareWithLog` (`plan.js`) den neuen Plan mit dem
Protokoll: (a) Übungs-IDs, zu denen es Einträge gibt und die im neuen Plan weder unter den Übungen
noch in `retiredExercises` stehen (mit Namen aus dem geltenden Plan bzw. seinen `retiredExercises`,
ohne geltenden Plan die ID, und Zahl der Trainings); (b) bei vorhandenem geltendem Plan und
Trainings: abweichender `title` = „anderer Plan“. Trifft eines zu, fragt die App nach; die Einträge
bleiben in jedem Fall gespeichert (B8).

### A9. Beispielplan (`beispielplan.json`)

Der einzige Plan im Repository: ein vollständiger, gültiger Plan mit typischen Studio-Übungen
(12 Wochen, 3 Phasen mit Entlastungswochen, 3 Ganzkörper-Einheiten), der jede Formatvariante
mindestens einmal zeigt (Phasenwert als Objekt und als Einzelwert, Aufwärmen mit Text und Gruppe,
`instructions`, `instructionsNote`, `log.fields` mit Gewicht, Zusatzlast und Zeit, `log.step`,
Phasen-`notes`, `notes`, `metrics`). Er ist ein **Muster** für die KI („Plan mit KI erstellen“,
Teil C) und Prüfplan für [pruefung.md](pruefung.md); er enthält keine Daten eines Nutzers. Die App
liefert ihn aus (Service Worker), zeigt ihn aber nie an und bietet ihn nicht zum Laden an. Ändert
sich das Format der Plandatei, wird er im selben Commit angepasst und muss die Prüfung A7 bestehen.

---

## Teil B – Protokoll

### B1. Speicherorte (`localStorage`)

| Schlüssel | Inhalt | geschrieben |
|---|---|---|
| `trainingsplan.log.v1` | Protokoll-Dokument (JSON) | bei jeder Eingabe und jedem Wochenwechsel; beim ersten Start mit dem Startwert der Woche |
| `trainingsplan.log.backup` | Stand vor der letzten Migration | bei Migration |
| `trainingsplan.log.defekt` | unlesbarer Stand | beim Laden, falls gefunden |
| `trainingsplan.view` | Anzeigezustand (kein Protokoll), siehe unten | bei Auswahl, Aufklappen, Scrollen, Verlassen der App |
| `trainingsplan.plan` | geltender Plan: `{ "loadedAt": Zeitstempel, "plan": <Inhalt der Plandatei, unverändert> }` | beim Laden eines Plans, beim Tauschen mit dem vorherigen Plan, beim Übernehmen aus einer Sicherung |
| `trainingsplan.plan.previous` | vorheriger Plan, gleiche Form; genau eine Stufe | wenn ein geltender Plan ersetzt wird |
| `trainingsplan.plan.defekt` | beiseitegelegter unlesbarer oder ungültiger Plan (Rohtext): beim Start gefunden, auch ein unlesbarer vorheriger Plan, oder weil die Anzeige direkt nach dem Laden scheiterte (dann nur, wenn der neue Plan gespeichert wurde, sonst bleibt der alte Stand). Liegt dort schon einer, bekommt der neue den Schlüssel `trainingsplan.plan.defekt.<Zeitstempel>` (Zeitstempel = Millisekunden) | beim Start bzw. nach dem Laden, falls nötig |

Der Schlüsselname des Protokolls bleibt „…v1“; die Formatversion steht im Dokument (`schema`).
Der Plan hat kein eigenes Schema: Er hat das Format von Teil A und wird bei jedem Start neu
geprüft (A7). Ist er unlesbar oder besteht er die Prüfung nicht, wird er unter
`trainingsplan.plan.defekt` beiseitegelegt (nicht gelöscht) und gilt nicht mehr als geltender Plan;
der vorherige Plan bleibt. Ohne Plan schreibt die App nichts ins Protokoll (auch keine Woche). Der
Service Worker berührt diese Schlüssel nie, der Plan liegt nicht im Cache.

**Anzeigezustand** `trainingsplan.view`: `{ date, workoutId, phaseId, openExerciseId,
warmupOpen, scrollY }`. Wird nur übernommen, wenn `date` der heutige Tag ist; unbekannte IDs
werden ignoriert. Er gehört nicht zum Protokoll und nicht zur Sicherungsdatei; Lese- und
Schreibfehler werden still ignoriert.

### B2. Protokoll-Dokument (Schema 4)

| Feld | Typ | Beschreibung |
|---|---|---|
| `app` | Text | immer `"trainingsplan-log"` |
| `schema` | Ganzzahl | Formatversion, aktuell `4` (`LOG_SCHEMA`) |
| `updatedAt` | Zeitstempel | letzte Änderung (ISO 8601, UTC) |
| `lastExportAt` | Zeitstempel / `null` | letzte Sicherung |
| `currentWeek` | Objekt / `null` | vom Nutzer eingestellte Planwoche: `number` (Ganzzahl ≥ 1; für Anzeige und Protokoll auf 1 … letzte Planwoche begrenzt) und `changedAt` (Zeitstempel der letzten Änderung durch den Nutzer, `null` = nur Startwert). `null` nur direkt nach der Migration; ein ungültiger Wert gilt als `null` |
| `sessions` | Objekt | Trainings, Schlüssel = `session.id` |

### B3. Training (`session`)

| Feld | Typ | Beschreibung |
|---|---|---|
| `id` | Text | `<date>_<workoutId>`, z. B. `2026-11-16_e1` |
| `date` | Text | Kalendertag in Ortszeit, `JJJJ-MM-TT` |
| `workoutId` | Text | `id` der Einheit |
| `planStart` | Text / `null` | `startDate` zum Zeitpunkt des Trainings (nur informativ) |
| `week` | Ganzzahl / `null` | beim Anlegen eingestellte Woche (`null` nur in alten Trainings ohne Startdatum) |
| `phase` | Text | gewählte Phase beim ersten Eintrag |
| `deload` | Wahr/Falsch | die beim Anlegen eingestellte Woche ist eine Entlastungswoche |
| `updatedAt` | Zeitstempel | letzte Änderung; entscheidet beim Zusammenführen |
| `entries` | Objekt | Einträge, Schlüssel = Übungs-`id` |

### B4. Eintrag – genau einer pro Übung und Training

| Feld | Typ | Pflicht | Gültig |
|---|---|---|---|
| `target` | Text | ja | Vorgabe der Phase zum Zeitpunkt des Trainings (zur Einordnung) |
| `power` | Text | ja | `"weak"`, `"ok"`, `"strong"`; Standard `"ok"` |
| `reps` | Ganzzahl | nein | 1–100 (Wiederholungen pro Satz); 0 und leer werden weggelassen |
| `weight` | Zahl (kg) | nein | 0 < Wert ≤ 999; Komma oder Punkt; 0 und leer werden weggelassen |
| `seconds` | Ganzzahl | nein | 1–3600 |
| `note` | Text | nein | höchstens 200 Zeichen; leer wird weggelassen |

Grenzwerte: `LIMITS` in `log.js`. Ein Eintrag entsteht bei der ersten Änderung im
Protokollbereich (auch beim Antippen einer Power-Stufe) und wird bei jeder weiteren vollständig
durch den sichtbaren Stand ersetzt. Ein Training ohne Einträge wird entfernt; „Rückgängig“ nach
dem Löschen legt es mit dem Eintrag wieder an (`restoreEntry`). Sätze, RPE und Seiten werden nicht erfasst; Wiederholungen nur als eine Zahl pro Satz (`reps`).

```json
{
  "app": "trainingsplan-log",
  "schema": 4,
  "updatedAt": "2026-11-19T18:42:10.000Z",
  "lastExportAt": null,
  "currentWeek": { "number": 6, "changedAt": "2026-11-17T06:30:00.000Z" },
  "sessions": {
    "2026-11-19_e2": {
      "id": "2026-11-19_e2", "date": "2026-11-19", "workoutId": "e2",
      "planStart": "2026-10-12", "week": 6, "phase": "phase2", "deload": false,
      "updatedAt": "2026-11-19T18:42:10.000Z",
      "entries": {
        "sprungblock": { "target": "Beidbeinig · 50–80 Kontakte", "power": "strong" },
        "spanish-squat": { "target": "2×40 s", "seconds": 40, "weight": 10, "power": "ok" },
        "kniebeuge-box": { "target": "4×6–8", "reps": 7, "weight": 70, "power": "weak", "note": "Box eine Stufe tiefer" }
      }
    }
  }
}
```

### B5. Abgeleitete Werte (berechnet, nicht gespeichert)

| Wert | Berechnung |
|---|---|
| Aktuelle Woche | `currentWeek.number`, begrenzt auf 1 … letzte Planwoche; Phase und Entlastung dazu aus dem Plan. Fehlt `currentWeek`, wenn ein Plan angezeigt wird (Start oder Laden), setzt die App `{ number: <Startwert aus startDate>, changedAt: null }` (A1) |
| Aktuelles Training | `sessions[heute_workoutId]`; sonst das jüngste Training derselben Einheit, das vor weniger als 6 Stunden geändert wurde (Training über Mitternacht); sonst wird es beim ersten Eintrag angelegt |
| Jüngster Eintrag (hinter Name/Zweck) | heutiger Eintrag, sonst der des Trainings mit dem spätesten `date`; Einträge ohne `reps` erscheinen ohne Wdh. |
| Letztes Mal (im offenen Bereich) | jüngster Eintrag ohne das aktuelle Training; gezeigt, sobald es ihn gibt |
| Fortschritt | Zahl der Übungen der Einheit mit Eintrag im aktuellen Training; „nächste Übung“ = erste ohne Eintrag |
| Vorbelegung | Werte des heutigen, sonst des jüngsten Eintrags; Wdh.: besteht heute ein Eintrag, dessen Wdh. (ein leeres Feld bleibt leer), sonst die des jüngsten Eintrags, der Wdh. enthält, sonst die untere Soll-Grenze der gewählten Phase (ohne Soll leer); Power heutige, sonst `ok`; Kommentar nur vom heutigen Eintrag |

### B6. Versionen und Migration

- `schema` steigt, sobald alte Daten sonst nicht mehr richtig gelesen würden. Dann `LOG_SCHEMA`
  erhöhen **und** in `MIGRATIONS` (`log.js`) einen Schritt von der alten zur neuen Version
  ergänzen. Vorhandene Daten werden nie verworfen.
- Beim Laden und beim Import wird schrittweise auf die aktuelle Version gebracht; vor einer
  Umwandlung im Speicher wird der alte Stand unter `trainingsplan.log.backup` abgelegt.
- Schritt 1 → 2: pro Eintrag höchstes `weight` und längste `seconds` der Sätze, `note` bleibt,
  `power` = `"ok"`; Wiederholungen, RPE, Seiten, `done`, `count` entfallen.
- Schritt 2 → 3: `currentWeek: null` ergänzen, Trainings unverändert; den Startwert setzt die App
  beim nächsten Start (B5).
- Schritt 3 → 4: nur `schema` ändert sich; Trainings und Einträge bleiben unverändert (ab Version 4
  kann ein Eintrag `reps` enthalten). Eine ältere App-Version, die ein Schema-4-Protokoll sieht,
  meldet „neuere App-Version“ und speichert nichts.
- Ein Dokument mit höherem `schema`, als die App kennt, wird nicht verändert; die App meldet das
  und speichert nichts. Unlesbare Stände werden unter `trainingsplan.log.defekt` beiseitegelegt.

### B7. Sicherungsdatei

- Name `trainingsprotokoll-JJJJ-MM-TT.json`, Typ `application/json`, Inhalt = Protokoll-Dokument
  (eingerückt) und – wenn ein Plan geladen ist – das freiwillige Feld `plan` mit dem geltenden Plan
  (unveränderter Inhalt der Plandatei; der vorherige Plan kommt nicht hinein). `schema` bleibt 4;
  ältere App-Versionen ignorieren `plan`. Eine Sicherung ist möglich, sobald es Trainings oder einen
  Plan gibt.
- Gültig, wenn JSON, `app` stimmt, `schema` Ganzzahl ≥ 1 und jedes Training `id`, `date`
  (`JJJJ-MM-TT`), `workoutId`, `updatedAt` und `entries` hat. Sonst Ablehnung ohne Änderung am
  Speicher. Höheres `schema` → Hinweis, die App zu aktualisieren.
- Zusammenführen pro ganzem Training: fehlt es auf dem Gerät → übernehmen; Datei-Stand neuer
  (`updatedAt`) → ersetzen; sonst bleibt der Gerätestand.
- Woche (`currentWeek`): übernommen, wenn sie in der Datei vom Nutzer eingestellt wurde
  (`changedAt` gesetzt) und auf dem Gerät nur ein Startwert steht (`changedAt: null`) oder die
  Gerätewoche älter ist. Fehlt sie in der Datei (Schema 2) oder ist sie ungültig, bleibt die
  Gerätewoche; die Trainings werden trotzdem übernommen.
- Plan (`plan`): wird erst nach dem Zusammenführen der Trainings behandelt. Fehlt er → nichts.
  Besteht er die Prüfung (A7) nicht → Trainings bleiben übernommen, Plan nicht (Meldung mit Grund).
  Ist noch kein Plan gespeichert (Ladeansicht) → ohne Rückfrage übernommen (ohne Prüfung gegen das
  Protokoll, A8). Gleicher Inhalt wie der geltende Plan → nichts. Sonst Rückfrage mit beiden
  Titeln und Ständen (`created`); bei „Ja“ wie „Plan laden“ (A8, vorheriger Plan).

### B8. Planänderungen

Ein Plan wird als Datei geändert ([plan-anleitung.md](../plan-anleitung.md)) und mit „Plan laden“
als Ganzes ersetzt (der bisherige Plan wird zum vorherigen). Wirkung auf das Protokoll:
Name, Beschreibung oder Reihenfolge ändern, auch Verschieben in eine andere Einheit: keine Wirkung
(die `id` bleibt; „Letztes Mal“ sucht über alle Einheiten). Plan kürzer als die
eingestellte Woche: gespeicherte Zahl bleibt, angezeigt und vermerkt wird die letzte Planwoche. Geänderte `log.fields`:
alte Einträge bleiben, angezeigt wird, was sie enthalten. Entfernte Übung: Einträge bleiben im
Speicher und in der Sicherung; der Name steht in `retiredExercises` (A6).

---

## Teil C – KI-Pakete („Für KI kopieren“)

Texte (Markdown), die die App zusammensetzt ([js/ai-package.js](../js/ai-package.js)). Sie gehen
in die Zwischenablage; ist sie nicht verfügbar, werden sie als Datei (`text/markdown`) wie die
Sicherung weitergegeben. Die App speichert sie nicht; die Anweisungen im Eingabefeld werden nicht
gemerkt.

### C1. Plan optimieren („Mit KI optimieren“, Datei `ki-paket-JJJJ-MM-TT.md`)

| Abschnitt | Inhalt |
|---|---|
| Kopf | „Trainingsplan optimieren“, Datum, eingestellte Woche, Phase (Nummer und Name, ggf. Entlastungswoche), Zahl der Trainings; Hinweis auf den Abschnitt „Auftrag: Plan optimieren“ der Anleitung |
| Zusätzliche Anweisungen | Text aus dem Eingabefeld, leer = „keine“ |
| Anleitung | [plan-anleitung.md](../plan-anleitung.md) unverändert, Überschriften eine Ebene tiefer |
| Aktueller Trainingsplan | der geltende Plan unverändert (wie geladen, ohne berechnete Felder) als JSON-Block; ohne Plan gibt es die Karte „Mit KI optimieren“ nicht |
| Leistungsdaten | `{ currentWeek, sessions }` aus dem Protokoll (B2, B3), Trainings nach Datum sortiert, als JSON-Block |

### C2. Neuen Plan erstellen („Plan mit KI erstellen“, Datei `ki-auftrag-plan-JJJJ-MM-TT.md`)

| Abschnitt | Inhalt |
|---|---|
| Kopf | „Neuen Trainingsplan erstellen“, Datum, Bitte, nach dem Abschnitt „Auftrag: Neuen Plan erstellen“ der Anleitung zu arbeiten (erst Fragen, dann Zusammenfassung, Plan erst nach Bestätigung) |
| Anleitung | [plan-anleitung.md](../plan-anleitung.md) unverändert, Überschriften eine Ebene tiefer |
| Beispielplan | `beispielplan.json` unverändert als JSON-Block, Überschrift „nur Muster für Format und Aufbau – Inhalte nicht übernehmen“ (A9) |

Keine Protokolldaten, auch wenn welche vorhanden sind; nur in der Ladeansicht verfügbar.

`plan-anleitung.md` und `beispielplan.json` lädt die App beim Start vorab (für Safari muss das
Schreiben in die Zwischenablage ohne Warten auf das Netz geschehen). `plan-anleitung.md` ist die
einzige Quelle der Bearbeitungsregeln und des Auftrags an die KI – für beide Pakete und für
Agenten, die im Repository mit Dateien unter `daten/` arbeiten.
