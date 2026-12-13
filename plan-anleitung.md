# Anleitung: Trainingsplan erstellen, bearbeiten und optimieren

Diese Anleitung gilt für Menschen und KI-Agenten. Der Trainingsplan steht vollständig in einer
Plandatei (JSON) – das ist die einzige Quelle. Jeder Nutzer hat seine eigene Plandatei und lädt sie
in der App mit „Plan laden“; die App zeigt den Plan an. Für eine Änderung am Plan muss die App
nicht angepasst werden. Im Repository liegt nur ein Beispielplan (`beispielplan.json`) als Muster
für Format und Aufbau, kein Plan eines Nutzers.

## Auftrag: Plan optimieren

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

## Auftrag: Neuen Plan erstellen

Der Trainierende hat noch keinen Plan. Du erstellst mit ihm einen fundierten Plan, der zu seiner
Erfahrung, seiner Zeit, seiner Ausstattung, seinen Zielen und seinen Einschränkungen passt.

### Ablauf

1. **Erst fragen, dann planen.** Stelle die Fragen aus dem Fragebogen, sofern die erste Nachricht
   sie nicht schon beantwortet. Frage gezielt nach, was fehlt oder unklar ist – höchstens in zwei
   bis drei Runden. Freiwillige Angaben darf der Trainierende auslassen.
2. **Zusammenfassen.** Fasse die Angaben kurz zusammen, nenne offensichtliche Konflikte (z. B. Ziel
   und verfügbare Zeit passen nicht zusammen) und deine wichtigsten Annahmen. Warte auf die
   Bestätigung.
3. **Plan erstellen** nach den fachlichen Grundsätzen und im Format des Beispielplans (siehe
   „Format“), dann die Selbstprüfung, dann die Antwort.

### Fragebogen

- **Person:** Alter; Geschlecht, Größe und Gewicht (freiwillig).
- **Trainingshistorie:** Seit wann und wie regelmäßig trainierst du? Welche Sportarten? Welche
  Übungen machst du aktuell, mit ungefähr welchen Gewichten und Wiederholungen? Längste Pause im
  letzten Jahr?
- **Umfang:** Wie viele Trainings pro Woche möchtest du machen (1 bis 7), und an welchen
  Wochentagen? Wie lange darf eine Einheit dauern? Wie viele Wochen soll der Plan laufen
  (Vorschlag: 12)? Ab wann (Datum)? Welche anderen Sportarten machst du an anderen Tagen?
- **Ausstattung:** Studio oder zu Hause? Welche Geräte gibt es?
- **Ziele:** Hauptziel (z. B. Kraft, Muskelaufbau, allgemeine Fitness und Gesundheit,
  Vorbereitung auf eine Sportart, Abnehmen unterstützen) und bis zu zwei Nebenziele; was möchtest
  du am Ende messbar erreicht haben?
- **Gesundheit und Einschränkungen:** Verletzungen, Schmerzen, Operationen, ärztliche Vorgaben;
  Übungen, die nicht gehen oder die du nicht magst.
- **Vorlieben:** Lieblingsübungen; was möchtest du erfassen (Gewicht, Wiederholungen, Zeit)?

### Fachliche Grundsätze

- **Periodisierung:** Phasen mit klarer Steigerung (progressive Überlastung), z. B. erst Technik
  und Grundlage, dann mehr Umfang, dann mehr Last. 2–4 Phasen; Entlastungswochen etwa alle 4–6
  Wochen bzw. am Phasenende.
- **Umfang passend zur Erfahrung:** Einsteiger mit wenigen Grundübungen und moderatem Umfang je
  Muskelgruppe, Fortgeschrittene mehr. Die angegebene Dauer je Einheit einhalten, einschließlich
  Aufwärmen und Pausen.
- **Intensität:** über Wiederholungsbereiche und RPE steuern; Einsteiger eher RPE 6–8; bei
  Grundübungen (Kniebeuge, Kreuzheben, Bankdrücken …) nicht bis zum Muskelversagen.
- **Übungsauswahl:** ausgewogen (Beugen, Hüftstreckung, Drücken, Ziehen, Rumpf; ggf. einseitige
  Übungen), bewährte und verbreitete Übungen, nur mit der vorhandenen Ausstattung, Einschränkungen
  berücksichtigen. Je Einheit ein passendes Aufwärmen.
- **Sicherheit:** `safetyRules` sind Pflicht – abgeleitet aus den Gesundheitsangaben, dazu
  allgemeine Abbruchregeln (Gelenkschmerz statt Belastungsgefühl, Schwindel, Taubheit). Bei ernsten
  oder anhaltenden Beschwerden eine Abklärung durch Arzt oder Physiotherapie empfehlen. Stelle keine
  Diagnosen.
- **Transparenz:** Annahmen in `assumptions`, messbare Ziele in `metrics`, eine Regel für schlechte
  Tage in `badDayTrafficLightRules`.

### Trainingstage (1 bis 7 pro Woche)

- Lege **genau so viele Einheiten** (`workouts`) an, wie der Trainierende Trainings pro Woche
  gewählt hat, jede an einem der gewählten Wochentage (`day`), in der Reihenfolge der Woche. Die App
  zeigt für jede Einheit eine Kachel – nicht mehr.
- `weeklySchedule` nennt alle sieben Wochentage, auch freie Tage und andere Sportarten.
- 1 Tag: Ganzkörper mit den wichtigsten Grundübungen. 2–3 Tage: Ganzkörper. 4 Tage: z. B. Ober-
  und Unterkörper im Wechsel. 5–7 Tage: Aufteilung nach Muskelgruppen mit kleinerem Umfang je
  Einheit; dieselbe Muskelgruppe nicht an zwei Tagen hintereinander schwer belasten. Bei 6–7 Tagen
  mindestens eine leichte Einheit (z. B. Mobilität, Rumpf) und ein Hinweis auf Erholung.

### Format

Halte dich an Format, Feldnamen und Schreibweisen des **Beispielplans** (`beispielplan.json`; im
KI-Paket am Ende angehängt). Übernimm aber nicht seine Inhalte (Übungen, Tage, Phasen, Texte),
sondern leite alles aus den Angaben des Trainierenden ab. Beginne die IDs der Einheiten mit `e1`,
die der Phasen mit `phase1`; `retiredExercises` ist bei einem neuen Plan leer (`[]`).

### Selbstprüfung vor der Antwort

- Gültiges JSON (keine Kommentare, keine Platzhalter), alle Pflichtfelder wie im Beispielplan.
- Jede `id` nur aus `a–z`, `0–9`, `-` und im ganzen Plan eindeutig.
- Je Wochentag höchstens eine Einheit; Zahl der Einheiten = gewählte Trainings pro Woche.
- Phasenwochen lückenlos ab Woche 1; jede Entlastungswoche innerhalb ihrer Phase.
- Jeder phasenabhängige Wert (Objekt) hat einen Eintrag für jede Phasen-`id`.
- `log.fields` nach den Regeln unten; Vorgaben in der Form „3×8–10“ (siehe Regeln).
- Keine Supersätze; jede Übung steht für sich.
- Die Einheiten passen in die angegebene Dauer.

### Antwort

- Kurze Begründung des Aufbaus: Phasen, Aufteilung der Woche, wie gesteigert wird.
- Die **vollständige** Plandatei als JSON (UTF-8, zwei Leerzeichen Einrückung). Kannst du Dateien
  erzeugen, gib sie zusätzlich als Datei `plan.json` aus – das erleichtert das Speichern auf dem
  iPhone.
- Der Hinweis: Datei als `.json` speichern (z. B. in der Dateien-App) und in der App mit „Plan
  laden“ laden. Meldet die App einen Fehler, schickt der Trainierende dir die Meldung; dann
  korrigierst du nur diesen Fehler und lieferst wieder die vollständige Datei.

Arbeitest du direkt im Repository, lege den neuen Plan nur unter `daten/` ab (z. B.
`daten/plan-neu.json`), nie im Repository.

## Regeln für Änderungen

Die Leistungsdaten hängen an der `id` einer Übung, nicht an Name, Nummer oder Position.
**Die `id` steht für die Bewegung, nicht für den Text.**

| Änderung | So geht es | Leistungsdaten |
|---|---|---|
| Beschreibung ändern (`name`, `why`, `instructions`, `instructionsNote`, `phaseProgression`, `tempo`, `rpe`, `rest`) | Text ändern, `id` unverändert lassen | bleiben erhalten |
| Texte des Plans ändern (Grundidee, Annahmen, Hinweise der Phasen, weitere Themen, Kennzahlen …) | Text ändern | nicht betroffen |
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
- Angaben zu einer Phase (Umfang, Intensität, Besonderheiten) stehen als freie Texte in
  `notes` der Phase; Wochen und Entlastungswoche zeigt die App selbst aus `firstWeek`, `lastWeek`
  und `deloadWeek`. Weitere Themen des Plans (z. B. verpasste Einheiten, Erholung) stehen in
  `notes` auf oberster Ebene: `[{ "title": "…", "items": ["…"] }]`. Kennzahlen:
  `{ "metric", "start", "goal", "ifStalled" }`.
- Die Plandatei enthält nie erfasste Trainingswerte.

Alle Felder im Einzelnen: [docs/datenformate.md](docs/datenformate.md), Teil A. Im Zweifel an
vorhandenen Einträgen im bisherigen Plan bzw. am Beispielplan orientieren.

## Änderung prüfen

1. Die App öffnen (lokal: `python -m http.server 8000`, `http://localhost:8000`) und die neue
   Plandatei mit „Plan laden“ laden. Verstößt sie gegen eine Regel, nennt die App den Grund und
   ändert nichts. Fehlt eine Übung, zu der es Einträge gibt, fragt die App vorher nach; die Einträge
   bleiben in jedem Fall gespeichert.
2. Die geänderten Einheiten in allen Phasen durchsehen.
3. Ist alles gut, bleibt der Plan geladen – er gilt sofort, auch offline. Ein Commit oder
   Veröffentlichen ist nicht nötig. Gefällt das Ergebnis nicht, stellt „Vorherigen Plan
   wiederherstellen“ (Karte „Mein Plan“) den Stand davor wieder her.
