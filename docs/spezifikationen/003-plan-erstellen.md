# 003 – Neuen Plan mit KI erstellen

Status: umgesetzt

Grundlage: Verfassung 3.1.0 (III: Plan nur als Daten im Format von datenformate.md Teil A;
V: Sicherheitsregeln; VI: Daten verlassen das Gerät nur durch ausdrückliche Aktion, im Repository
höchstens ein Beispielplan). Baut auf [002 – Plan als Datei laden](002-plan-laden.md) und
„Mit KI optimieren“ ([SPEC.md](../../SPEC.md)) auf. Ändert die Entscheidung aus 002 „kein
Beispielplan im Repository“ (vom Nutzer entschieden, durch Verfassung VI gedeckt).

## Ziel

Wer die App zum ersten Mal öffnet, hat noch keine Plandatei. Ich will mir ohne Fachwissen über das
Dateiformat einen fundierten, zu mir passenden Plan erstellen lassen: Ich nenne einer KI meine
Trainingshistorie, meinen möglichen Umfang (Tage, Dauer, Ausstattung), meine Ziele und
Einschränkungen – sie fragt nach, was fehlt, und gibt mir eine Plandatei, die ich mit „Plan laden“
lade.

## Lösungsidee (technisch möglichst einfach)

Derselbe Weg wie „Mit KI optimieren“, nur ohne vorhandenen Plan:

```text
Ladeansicht ──► „Plan mit KI erstellen“ ──► KI-Paket in Zwischenablage
                                                 │ (Auftrag mit Fragebogen und Grundsätzen,
                                                 │  Regeln, Beispielplan)
                                                 ▼
                                     KI-Chat: einfügen, Fragen beantworten
                                                 ▼
                                     KI liefert plan.json ──► Dateien-App ──► „Plan laden“
                                                 ▲                                │
                                                 └──── Fehlermeldung zurückgeben ◄┘ (falls ungültig)
```

- **Kein Formular in der App.** Die Fragen stellt die KI im Chat (Interview). Das ist einfacher
  umzusetzen, auf dem iPhone bequemer als lange Eingabefelder, und die KI kann gezielt nachfragen
  (z. B. bei Beschwerden). Wer mag, beantwortet den Fragebogen gleich in der ersten Nachricht.
- **Beispielplan statt Gerüst.** [`beispielplan.json`](../../beispielplan.json) im Repository zeigt
  das Format an einem vollständigen, einfachen Plan: 12 Wochen, 3 Phasen mit Entlastungswochen,
  3 Ganzkörper-Einheiten mit typischen Studio-Übungen, jede Formatvariante mindestens einmal
  (Phasenwert als Objekt und als Einzelwert, Aufwärmen mit Text und Gruppe, `instructions`,
  `instructionsNote`, `log.fields` mit Gewicht, Zusatzlast und Zeit, `log.step`). Er ist aus dem
  Aufbau des eigenen Plans abgeleitet, enthält aber keine persönlichen Angaben (keine Beschwerden,
  kein Lauftraining, keine Leistungswerte). `basicIdea` und `finalNote` sagen ausdrücklich, dass es
  ein Beispiel ist. Er besteht die Prüfung A7 und dient zugleich als **Prüfplan** für
  docs/pruefung.md (statt der privaten `daten/plan.json`).
- **Auftrag = Abschnitt in `plan-anleitung.md`.** Die Datei ist schon die einzige Quelle der
  Regeln und wird vorab geladen. Beide Dateien sind auch direkt über die Adresse der App erreichbar
  (`…/plan-anleitung.md`, `…/beispielplan.json`) – nutzbar auch am Rechner ohne App.
- **Die App bleibt Prüfer.** Ob der Plan formal stimmt, entscheidet wie bisher „Plan laden“ (A7).
  Die Fehlermeldung gibt der Nutzer an die KI zurück, die korrigiert.

## Anforderungen

### Oberfläche

- **F1** Die Ladeansicht erhält unter „Plan laden“ die Infokarte **„Plan mit KI erstellen“**
  (eingeklappt wie andere Infokarten): kurze Erklärung und Knopf **„Für KI kopieren“**.
  Erklärtext (Vorschlag): „Noch keinen Plan? Kopiere den Auftrag, füge ihn in einen KI-Chat ein und
  beantworte die Fragen. Die KI erstellt dir eine Plandatei. Speichere sie als `.json`-Datei (z. B.
  in der Dateien-App) und lade sie mit „Plan laden“. Gib nur Gesundheitsangaben weiter, die du teilen
  möchtest.“
- **F2** Verhalten des Knopfs wie „Für KI kopieren“ in „Mit KI optimieren“: Zwischenablage, sonst
  Datei `ki-auftrag-plan-JJJJ-MM-TT.md` über den Teilen-Dialog; Meldung „Kopiert. Jetzt in einen
  KI-Chat einfügen und absenden.“; konnten Anleitung oder Beispielplan nicht geladen werden (erster
  Start offline), Bitte, es mit Netz erneut zu versuchen.
- **F3** Nur in der Ladeansicht; mit geladenem Plan erscheint die Karte nicht (ein Folgeplan
  entsteht über „Mit KI optimieren“). Die App zeigt den Beispielplan nie an und bietet ihn nicht
  zum Laden an (keine Verwechslung mit dem eigenen Plan).

### KI-Paket „Neuen Plan erstellen“ (neu in datenformate.md Teil C)

- **F4** Aufbau: Kopf „Neuen Trainingsplan erstellen“ mit Datum und dem Satz „Arbeite nach dem
  Abschnitt ‚Neuen Plan erstellen‘ der Anleitung.“; `plan-anleitung.md` unverändert (Überschriften
  eine Ebene tiefer, wie heute); Abschnitt „Beispielplan (nur Muster, nicht übernehmen)“ mit
  `beispielplan.json` als JSON-Block. Keine Protokolldaten, auch wenn welche vorhanden sind;
  nichts wird gespeichert.
- **F5** Umsetzung als zweite Funktion in `js/ai-package.js` (z. B. `buildCreatePackage({ guide,
  examplePlan, date })`) neben `buildAiPackage`; Kopieren/Teilen nutzt den vorhandenen Weg.
  `beispielplan.json` wird wie `plan-anleitung.md` beim Start vorab geladen (Safari: Zwischenablage
  ohne Warten auf das Netz) und steht in `APP_SHELL` (offline verfügbar).

### Neuer Abschnitt in `plan-anleitung.md`: „Neuen Plan erstellen“

Der bisherige Auftrag heißt danach „Plan optimieren“. Inhalt des neuen Abschnitts (Wortlaut
entsteht bei der Umsetzung; hier die verbindlichen Punkte):

- **F6 Ablauf für die KI**
  1. Erst fragen, dann planen: Fragebogen (F7) stellen, sofern die erste Nachricht ihn nicht schon
     beantwortet; fehlende Pflichtangaben gezielt nachfragen, höchstens in zwei bis drei Runden.
  2. Die Angaben kurz zusammenfassen, offensichtliche Konflikte benennen (z. B. Ziel vs. verfügbare
     Zeit) und Bestätigung abwarten.
  3. Plan erstellen nach den Grundsätzen (F8) im Format des Beispielplans (F9), Antwort nach F10.
- **F7 Fragebogen** (auch zum direkten Ausfüllen durch den Nutzer)
  - *Person:* Alter, Geschlecht (freiwillig), Größe/Gewicht (freiwillig).
  - *Trainingshistorie:* wie lange, wie regelmäßig, welche Sportarten; aktuelle Übungen mit
    ungefähren Arbeitsgewichten; längste Pause im letzten Jahr.
  - *Umfang:* Zahl der Trainings pro Woche (**1 bis 7**) und an welchen Wochentagen, Dauer je
    Einheit, Planlänge (Vorschlag 12 Wochen), gewünschter Starttermin, weitere Sportarten an
    anderen Tagen (siehe F14).
  - *Ausstattung:* Studio, Heimtraining, vorhandene Geräte.
  - *Ziele:* Hauptziel (z. B. Kraft, Muskelaufbau, Fitness/Gesundheit, Sportart-Vorbereitung,
    Abnehmen unterstützen) und bis zu zwei Nebenziele; messbare Wünsche.
  - *Gesundheit und Einschränkungen:* Verletzungen, Schmerzen, Operationen, ärztliche Vorgaben;
    Übungen, die nicht gehen oder nicht gefallen.
  - *Vorlieben:* Lieblingsübungen, gewünschte Erfassung (Gewicht, Wiederholungen, Zeit).
- **F8 Fachliche Grundsätze** (damit der Plan fundiert ist)
  - Periodisierung in Phasen mit klarer Steigerung (progressive Überlastung) und Entlastungswochen
    (etwa alle 4–6 Wochen bzw. am Phasenende).
  - Umfang passend zur Erfahrung: Einsteiger mit wenigen Grundübungen und moderatem Umfang je
    Muskelgruppe, Fortgeschrittene mehr; Ganzkörper bei 2–3 Tagen, Aufteilung erst ab 4 Tagen;
    die angegebene Dauer je Einheit einhalten (inkl. Aufwärmen und Pausen).
  - Intensität über Wiederholungsbereiche und RPE steuern (Einsteiger eher RPE 6–8, kein
    Training bis zum Muskelversagen bei Grundübungen).
  - Ausgewogene Übungsauswahl (Beugen, Hüftstreckung, Drücken, Ziehen, Rumpf; ggf. einseitige
    Übungen), nur mit vorhandener Ausstattung, Einschränkungen berücksichtigen; je Einheit ein
    passendes Aufwärmen.
  - Sicherheitsregeln (`safetyRules`) immer, abgeleitet aus den Gesundheitsangaben, dazu
    allgemeine Abbruchregeln; bei ernsten Beschwerden Abklärung durch Arzt oder Physiotherapie
    empfehlen. Die KI stellt keine Diagnosen.
  - Annahmen offenlegen (`assumptions`), Messgrößen vorschlagen (`metrics`) und eine Regel für
    schlechte Tage (`badDayTrafficLightRules`).
- **F9 Beispielplan als Muster:** Format, Feldnamen und Schreibweisen wie im Beispielplan; Inhalte
  (Übungen, Tage, Phasen, Texte) nicht übernehmen, sondern aus den Angaben ableiten. Dazu eine
  **Selbstprüfung vor der Antwort**: IDs nur `a–z 0–9 -` und eindeutig, je Wochentag höchstens
  eine Einheit, Phasenwochen lückenlos ab 1, Entlastungswoche innerhalb der Phase, jeder
  Phasenwert für jede Phase-`id`, `log.fields` gültig, Vorgaben in der Form „3×8–10“
  (Sollwert-Regel), keine Supersätze, `retiredExercises` leer.
- **F10 Antwort der KI:** kurze Begründung des Aufbaus (Phasen, Aufteilung, wie gesteigert wird),
  dann die vollständige Plandatei als JSON-Block; wenn der Chat Dateien erzeugen kann, zusätzlich
  als Datei `plan.json` (erleichtert das Speichern auf dem iPhone). Meldet die App beim Laden einen
  Fehler, korrigiert die KI nur diesen und liefert wieder die vollständige Datei.

### Planneutrales Format für die übergreifenden Texte

Heute sind einige Felder auf den ersten Plan zugeschnitten (Knietiefe, Sprünge, Sitzen, Kennzahlen
für Woche 6 und 12), und die Anzeige setzt feste Wörter davor („Knietiefe:“, „Sätze“). Für fremde
Pläne werden diese Inhalte zu freiem Text:

- **F11 Phase:** `id`, `name`, `firstWeek`, `lastWeek`, `deloadWeek` (freiwillig) und neu `notes`
  (freiwillig, Textliste) – beliebige Angaben zur Phase. Die Felder `weeks`, `volume`,
  `intensityAndTempo`, `kneeDepth` und `jumpAndSpeed` entfallen; die Überschrift „1 Grundlage ·
  W1–4“ samt Entlastungswoche berechnet die App aus den Wochenzahlen.
- **F12 Oberste Ebene:** `jumpAndSpeedProgression` und `missedTrainingAndSittingNotes` entfallen;
  neu `notes` (freiwillig, `[{ title, items[] }]`) für beliebige weitere Themen, angezeigt als
  eigene Gruppen in „Plan & Progression“. `metrics` wird `{ metric, start, goal, ifStalled }`
  (`goal` frei, z. B. „W12: +10 % Last“) statt fester Werte für Woche 6 und 12.
- **F13 Übergang:** Entfallene Felder werden beim Laden ignoriert (wie heute `number`), nicht
  abgelehnt; ein alter Plan bleibt ladbar, zeigt diese Texte aber nicht mehr. Die Implementierung
  legt den eigenen Plan umgestellt als `daten/plan-neu.json` ab (Inhalte in die neuen Textfelder
  übertragen, alle IDs unverändert); der Nutzer lädt ihn mit „Plan laden“. Protokoll und Einträge
  sind nicht betroffen.

### Trainings pro Woche: 1 bis 7

Der neue Nutzer wählt die Zahl der Trainings pro Woche (1–7) und die Wochentage im Fragebogen
(F7). Die App braucht dafür keine eigene Auswahl: Je Einheit im Plan zeigt sie schon heute genau
eine Kachel (Einheit nach Wochentag, A3: je Wochentag höchstens eine Einheit, mindestens eine
Einheit). Die gewählte Zahl steckt also im Plan, und es erscheinen nie mehr Kacheln als
Trainingstage. Anzupassen sind nur die Anleitung und die Anordnung der Kacheln:

- **F14 Regeln für die KI** (Abschnitt „Neuen Plan erstellen“): genau so viele Einheiten
  (`workouts`) wie gewählte Trainingstage, jede mit einem der gewählten Wochentage, in der
  Reihenfolge der Woche (Mo → So); `weeklySchedule` nennt alle sieben Tage, auch die freien.
  Fachlich (F8): 1–3 Tage Ganzkörper; 4 Tage z. B. Ober-/Unterkörper; 5–7 Tage Aufteilung nach
  Muskelgruppen mit kleinerem Umfang je Einheit, sodass dieselbe Muskelgruppe nicht an zwei Tagen
  hintereinander schwer belastet wird; bei 6–7 Tagen mindestens eine leichte Einheit (z. B.
  Mobilität, Rumpf) und ein Hinweis auf Erholung. Bei 1 Tag: Ganzkörper mit den wichtigsten
  Grundübungen.
- **F15 Tagesleiste für 1–7 Kacheln:** Heute stehen die Kacheln fest in drei Spalten (bei 1–2
  Einheiten bleibt rechts Leerraum, ab 4 ist die Leiste ungleich verteilt). Neu: höchstens drei
  Kacheln je Zeile, gleichmäßig verteilt; die Kacheln der letzten Zeile füllen die Breite.
  Spalten = ⌈n / ⌈n/3⌉⌉, also 1 → 1, 2 → 2, 3 → 3, 4 → 2 + 2, 5 → 3 + 2, 6 → 3 + 3,
  7 → 3 + 3 + 1. Reihenfolge wie in `workouts`. Umsetzung nur in `style.css` und
  `js/ui-workout.js` (Spaltenzahl als CSS-Variable bzw. Klasse an der Leiste); Knöpfe mindestens
  44 × 44 px, ab 320 px kein Querscrollen.
- **F16 Phasenleiste:** gleiches Problem, ebenfalls fest drei Spalten. Neu: alle Phasen in einer
  Zeile mit gleich breiten Knöpfen (1–4 Phasen); die Anleitung empfiehlt der KI 2–4 Phasen. Bei
  mehr als 4 Phasen brechen die Knöpfe in eine zweite Zeile um (keine Ablehnung des Plans).

## Abgrenzung

- Kein Formular oder Assistent in der App, keine direkte Anbindung an einen KI-Dienst, kein
  Server.
- Der Beispielplan wird in der App weder angezeigt noch zum Laden angeboten.
- Kein „Plan aus der Zwischenablage einfügen“ (in 002 verworfen).
- Protokollformat und `LOG_SCHEMA` unverändert; Formatänderungen der Plandatei nur nach F11–F12.

## Auswirkungen

| Datei | Änderung |
|---|---|
| `beispielplan.json` (neu, liegt bereits vor) | Beispielplan im Format nach F11–F12 |
| `plan-anleitung.md` | Abschnitte „Plan optimieren“ und „Neuen Plan erstellen“ (F6–F10); Regeln zu den neuen Textfeldern |
| `js/ai-package.js`, Start/Vorabladen | `buildCreatePackage`, Beispielplan vorab laden (F5) |
| `index.html`, UI-Modul der Ladeansicht | Karte „Plan mit KI erstellen“ (F1–F3) |
| `js/plan.js`, `js/ui-info.js` | F11–F13 |
| `js/ui-workout.js`, `style.css` | Tages- und Phasenleiste für variable Anzahl (F15, F16) |
| `sw.js` | `beispielplan.json` in `APP_SHELL`, `CACHE_NAME` hochzählen |
| `SPEC.md` | „Ohne Plan“ (Skizze, Karte), „Plan & Progression“, „Plan ändern“ (Beispielplan im Repository) |
| `docs/datenformate.md` | Übersicht und Teil A (A1, A2, A7: neue Felder, Beispielplan als Muster), Teil C (zweites Paket) |
| `docs/pruefung.md` | Prüfplan = `beispielplan.json`; Prüfzeilen K1–K6 |
| `docs/architektur.md`, `README.md`, `CLAUDE.md` | „im Repository liegt kein Plan, auch kein Beispielplan“ → „nur `beispielplan.json`, keine Daten des Nutzers“ |
| `daten/plan-neu.json` (nicht im Repository) | umgestellter eigener Plan (F13) |

Verfassung: kein Widerspruch – VI erlaubt einen Beispielplan; keine Trainingsinhalte im Code; die
App überträgt nichts, Gesundheitsangaben gibt der Nutzer selbst in den Chat ein.

## Abnahmekriterien

- **K1** Ladeansicht zeigt „Plan mit KI erstellen“; „Für KI kopieren“ legt Kopf, Anleitung und
  Beispielplan in die Zwischenablage bzw. teilt die Datei; offline ohne geladene Dateien erscheint
  die Bitte um Netz. Mit Plan ist die Karte nicht sichtbar.
- **K2** Probelauf mit mindestens zwei KI-Chats und drei Profilen (Einsteiger 2 Tage/45 min zu
  Hause; Fortgeschrittener 4 Tage im Studio, Ziel Kraft; Person mit Knieproblem): Die KI fragt
  nach, fasst zusammen und liefert eine Plandatei, die „Plan laden“ ohne Korrektur oder nach
  höchstens einer Korrekturrunde annimmt; sie übernimmt nicht einfach den Beispielplan. Die
  Probepläne liegen nur unter `daten/`.
- **K3** Die erstellten Pläne enthalten Sicherheitsregeln passend zu den Angaben, Entlastungswochen
  und halten Tage und Dauer ein.
- **K4** `beispielplan.json` lädt fehlerfrei; „Plan & Progression“ zeigt Phasen mit „W1–4“ und
  ihren `notes`, die `notes`-Gruppen und Kennzahlen mit `goal`, nirgends „undefined“, „Knietiefe“
  oder leere Überschriften.
- **K5** Ein alter Plan mit den entfallenen Feldern lädt weiter; `daten/plan-neu.json` lädt ohne
  Rückfrage zu fehlenden Übungen, alle Einträge erscheinen an ihren Übungen.
- **K6** Testpläne mit 1, 2, 4, 5 und 7 Einheiten sowie mit 2 und 4 Phasen (abgeleitet aus
  `beispielplan.json`, nur unter `daten/`): Es erscheinen genau so viele Tageskacheln wie
  Einheiten, angeordnet nach F15; Phasenleiste nach F16; bei 320 und 390 px, hell und dunkel kein
  Querscrollen, Knöpfe mindestens 44 × 44 px, Kurznamen lesbar. Der Beispielplan (3 Einheiten,
  3 Phasen) sieht aus wie heute.
- **K7** Probelauf (K2) zusätzlich mit 1 und mit 6 Trainingstagen: Die KI legt genau so viele
  Einheiten an den gewählten Tagen an.
- **K8** `git ls-files` enthält als einzige Plandatei `beispielplan.json`; sie enthält keine
  Angaben aus `daten/`.

## Offene Fragen

Keine. Entschieden vom Nutzer:
- Statt Gerüst ein Beispielplan im Repository, abgeleitet aus dem eigenen Plan, ohne persönliche
  Angaben, mit typischen Übungen.
- Die Karte erscheint nur in der Ladeansicht.
- Vorhandene Protokolldaten gehen nicht in den Erstellungsauftrag.
- Plan-spezifische Felder (Knietiefe, Sprünge usw.) werden zu freiem Text (F11–F13).
- Der Nutzer wählt 1–7 Trainings pro Woche; die App zeigt genau so viele Tageskacheln (F14–F16).
  Die Wahl erfolgt im Fragebogen, nicht in der App, weil der Plan die Einheiten festlegt.
