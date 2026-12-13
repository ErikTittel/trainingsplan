# Anleitung: Trainingsplan bearbeiten und optimieren

Diese Anleitung gilt für Menschen und KI-Agenten. Der Trainingsplan steht vollständig in einer
Plandatei (JSON) – das ist die einzige Quelle. Jeder Nutzer hat seine eigene Plandatei und lädt sie
in der App mit „Plan laden“; die App zeigt den Plan an. Für eine Änderung am Plan muss die App
nicht angepasst werden, und im Repository liegt kein Plan.

## Auftrag an einen KI-Agenten

Du bekommst den aktuellen Trainingsplan (die Plandatei), die Leistungsdaten (Trainingsprotokoll)
und zusätzliche Anweisungen des Trainierenden. Optimiere den Plan auf dieser Grundlage:

1. Lies die zusätzlichen Anweisungen zuerst; sie haben Vorrang vor allgemeinen Empfehlungen.
2. Werte die Leistungsdaten aus: Verlauf von Wiederholungen (`reps`, pro Satz, bei „/Seite“ pro
   Seite; vergleiche sie mit der Vorgabe `target`), Gewicht bzw. Zeit je Übung, Power
   (`weak` = schwach, `ok`, `strong` = stark) und Kommentare, jeweils mit Woche (`week`), Phase
   (`phase`) und Entlastungswoche (`deload`). `target` ist die Vorgabe, die beim Training galt.
3. Ändere nur, was sich begründen lässt. Behalte Sicherheitsregeln (`safetyRules`) und den
   Grundgedanken des Plans bei, es sei denn, die Anweisungen verlangen etwas anderes.
4. Halte die Regeln unten ein – sonst gehen Leistungsdaten verloren oder die App lädt den Plan
   nicht.
5. Antworte mit
   - einer kurzen Liste der Änderungen, jeweils mit Begründung aus den Leistungsdaten bzw.
     Anweisungen, und
   - der **vollständigen** neuen Plandatei als JSON (gültiges JSON, UTF-8, zwei Leerzeichen
     Einrückung, keine Kommentare). Der Trainierende speichert sie als `.json`-Datei (z. B. in der
     Dateien-App) und lädt sie in der App mit „Plan laden“.

Arbeitest du direkt im Repository (z. B. mit Claude Code), arbeite nur mit Dateien unter `daten/`
(von Git ignoriert): Der aktuelle Plan liegt dort als Plandatei (z. B. `daten/plan.json`) oder steht
im Feld `plan` einer Sicherungsdatei, die Leistungsdaten ebenfalls als Sicherungsdatei. Lege die
neue Plandatei nur unter `daten/` ab (z. B. `daten/plan-neu.json`); sie kommt nie ins Repository,
nie in eine Commit-Nachricht und nie in die Dokumentation, ebenso wenig Inhalte daraus oder
erfasste Trainingswerte. Nenne dem Trainierenden den Pfad der neuen Datei und die Änderungen.

## Regeln für Änderungen

Die Leistungsdaten hängen an der `id` einer Übung, nicht an Name, Nummer oder Position.
**Die `id` steht für die Bewegung, nicht für den Text.**

| Änderung | So geht es | Leistungsdaten |
|---|---|---|
| Beschreibung ändern (`name`, `why`, `instructions`, `instructionsNote`, `phaseProgression`, `tempo`, `rpe`, `rest`) | Text ändern, `id` unverändert lassen | bleiben erhalten |
| Reihenfolge ändern, auch in eine andere Einheit | Übungsobjekt in `exercises` verschieben; die Nummern (1, 2, 3 …) vergibt die App selbst | bleiben erhalten |
| Aufwärmen ändern | `warmup.duration` und `warmup.steps` bearbeiten | nicht betroffen |
| Übung hinzufügen | neues Objekt mit neuer, nie benutzter `id` (nur `a–z`, `0–9`, `-`) | beginnen neu |
| Übung entfernen | Objekt aus `exercises` löschen **und** in `retiredExercises` eintragen: `{ "id": "…", "name": "…", "retired": "JJJJ-MM-TT" }` | bleiben im Protokoll |
| Übung durch eine andere Bewegung ersetzen (z. B. Back Squat → Front Squat) | alte Übung entfernen (siehe oben), neue mit neuer `id` anlegen | alte Werte bleiben, getrennt von den neuen |

Außerdem:

- Eine `id` (Übung, Einheit, Phase) nie umbenennen und nie wiederverwenden – auch keine aus
  `retiredExercises`.
- Jede Übung ist eine eigene Karte; es gibt keine Supersätze oder kombinierten Übungen.
- Phasenabhängige Werte (`phaseProgression`, `tempo`, `instructions`) sind entweder ein Wert für
  alle Phasen oder ein Objekt mit einem Wert je Phasen-`id` (`phase1`, `phase2`, `phase3`).
- `log.fields` legt fest, was erfasst wird: `reps` (Wiederholungen pro Satz), `weight`,
  `addedWeight` und `seconds`, z. B. `[]`, `["reps", "weight"]`, `["reps", "addedWeight"]`,
  `["reps", "seconds"]` oder `["seconds", "weight"]`. `reps` lässt sich mit jedem Feld
  kombinieren oder steht allein; `weight` und `addedWeight` nie zusammen, kein Feld doppelt.
  `log.step` = Schrittweite in kg (Standard 2,5). Die App leitet den Sollwert der Wiederholungen
  aus `phaseProgression` ab (erstes „S×A“ bzw. „S×A–B“ ohne folgendes s/m/%/kg, sonst „A Wdh.“);
  schreibe die Vorgabe daher in dieser Form.
- Je Wochentag (`day`) höchstens eine Einheit; die Phasenwochen beginnen lückenlos bei Woche 1.
- Die Plandatei enthält nie erfasste Trainingswerte.

Alle Felder im Einzelnen: [docs/datenformate.md](docs/datenformate.md), Teil A. Im Zweifel an
vorhandenen Einträgen im bisherigen Plan orientieren.

## Änderung prüfen

1. Die App öffnen (lokal: `python -m http.server 8000`, `http://localhost:8000`) und die neue
   Plandatei mit „Plan laden“ laden. Verstößt sie gegen eine Regel, nennt die App den Grund und
   ändert nichts. Fehlt eine Übung, zu der es Einträge gibt, fragt die App vorher nach; die Einträge
   bleiben in jedem Fall gespeichert.
2. Die geänderten Einheiten in allen Phasen durchsehen.
3. Ist alles gut, bleibt der Plan geladen – er gilt sofort, auch offline. Ein Commit oder
   Veröffentlichen ist nicht nötig. Gefällt das Ergebnis nicht, stellt „Vorherigen Plan
   wiederherstellen“ (Karte „Mein Plan“) den Stand davor wieder her.
