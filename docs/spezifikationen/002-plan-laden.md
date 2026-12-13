# 002 – Plan als Datei laden

Status: umgesetzt

Grundlage: Verfassung 3.1.0 (Prinzip III: Plandaten im Format von datenformate.md Teil A, die App
ersetzt einen Plan höchstens als Ganzes; Prinzip IV und VI: ein selbst geladener Plan ist Datum
des Nutzers, im Repository liegt höchstens ein Beispielplan; VI: Export und Import immer möglich).
Zielzustand von Oberfläche und Verhalten: [SPEC.md](../../SPEC.md) (Ziel und Nutzung, Aufbau der
Seite, „Ohne Plan“, „Mein Plan“, „Protokoll sichern“, „Mit KI optimieren“, „Plan ändern“,
Meldungen); Prüfzeilen: [docs/pruefung.md](../pruefung.md) (Vorbereitung, Abschnitt E, B20–B23,
C, D6–D7).

## Ziel

Jede Person nutzt die App auf ihrem eigenen iPhone mit ihrem eigenen Plan. Ich lege meinen Plan als
Datei in die Dateien-App, lade ihn in der App mit „Plan laden“, und er bleibt dort – auch offline
und nach App-Updates. Die App zeigt nie einen fremden oder Beispielplan, den ich mit meinem
verwechseln könnte, und mein Plan mit Gesundheitsangaben liegt nicht im öffentlichen Repository.

## Anforderungen

### Ohne Plan

- **F1** Ist kein gültiger Plan gespeichert (erster Start, bestehender Nutzer mit Protokoll, aber
  ohne gespeicherten Plan, geleerter Speicher, ungültiger gespeicherter Plan), zeigt die App die
  **Ladeansicht**: App-Name, eine kurze Erklärung, den Knopf „Plan laden“, eine Meldungszeile und
  die Infokarte „Protokoll sichern“ (Sichern und Wiederherstellen). Keine Woche, keine Einheiten,
  keine Übungen und keine anderen Infokarten. Wortlaute: SPEC.md „Ohne Plan“.
- **F2** In der Ladeansicht bleibt das Protokoll unangetastet: Die App schreibt nichts von sich aus
  (auch keinen Startwert der Woche); Ausnahmen sind die Migration beim Laden (wie bisher) und die
  ausdrückliche Aktion „Wiederherstellen“. „Sichern“ ist möglich, sobald es Trainings gibt
  (Verfassung VI: Export immer möglich).
- **F3** Die App lädt `plan.json` nicht mehr und braucht für den Plan kein Netz. `plan.json` wird
  nicht mehr ausgeliefert (nicht im Cache des Service Workers, kein network-first mehr).

### Plan laden

- **F4** „Plan laden“ gibt es in der Ladeansicht und in der Infokarte „Mein Plan“. Es öffnet die
  Dateiauswahl des Systems (auf dem iPhone die Dateien-App) wie „Wiederherstellen“; das MUSS auch
  in der installierten Home-Bildschirm-App funktionieren. Abbrechen ändert nichts und zeigt keine
  Meldung.
- **F5** Die Datei wird geprüft: JSON, dann alle Regeln aus docs/datenformate.md A7. Die
  Fehlermeldungen sprechen von „der Plandatei“ statt von `plan.json`. Ist die Datei ungültig, steht
  der Grund in der Meldungszeile (Ladeansicht bzw. Karte) und nichts ändert sich. Ist die Datei eine
  Sicherung des Protokolls (`app: "trainingsplan-log"`), weist die Meldung auf „Wiederherstellen“
  hin.
- **F6** Prüfung gegen das Protokoll vor jedem Laden oder Ersetzen (F4, F9, F13 – außer bei der
  Übernahme aus einer Sicherung ohne gespeicherten Plan, F13):
  (a) Übungs-IDs, zu denen es Einträge gibt, die im neuen Plan weder unter den Übungen noch in
  `retiredExercises` stehen – gemeldet mit Namen (aus dem geltenden Plan bzw. seinen
  `retiredExercises`; ohne geltenden Plan die ID) und Zahl der Trainings; (b) gibt es einen
  geltenden Plan und Trainings und weicht der Titel des neuen Plans ab, wird das als „anderer Plan“
  genannt. Trifft (a) oder (b) zu, erscheint eine Rückfrage mit diesen Angaben und dem Hinweis,
  dass die Einträge gespeichert bleiben; „Abbrechen“ ändert nichts. Sonst ohne Rückfrage.
- **F7** Laden: Der Plan wird unverändert (Inhalt der Datei) auf dem Gerät gespeichert und gilt
  sofort, ohne Neuladen. Gab es schon einen geltenden Plan, wird er als „vorheriger Plan“
  beiseitegelegt; es gibt genau eine Stufe, ein älterer vorheriger Plan entfällt dabei. Meldung
  „Plan „Titel“ geladen.“
- **F8** Ansicht nach dem Laden: Gibt es noch keine eingestellte Woche, gilt der Startwert aus
  `startDate` wie beim bisherigen ersten Start; sonst bleibt die eingestellte Woche (auf den Plan
  begrenzt). Gewählt sind die Phase dieser Woche und die bisher gewählte Einheit, wenn es sie gibt,
  sonst die heutige bzw. nächste; kein Protokollbereich offen, Aufwärmen offen. Kopf, Leisten,
  Karten und alle Infokarten zeigen den neuen Plan, darunter „Sicherheit zuerst“ (Verfassung V).
  Kein Protokolleintrag wird verändert oder entfernt.

### Infokarte „Mein Plan“ und vorheriger Plan

- **F9** Neue Infokarte „Mein Plan“ (nur mit Plan) zwischen „Plan & Progression“ und „Protokoll
  sichern“: Titel, Stand (`created`), „geladen am TT.MM.JJJJ“, „Plan laden“ und – nur wenn ein
  vorheriger Plan beiseitegelegt ist – „Vorherigen Plan wiederherstellen“ mit dessen Titel.
  Dieser Knopf tauscht geltenden und vorherigen Plan (ein zweites Antippen tauscht zurück), mit
  Prüfung nach F6 und Ansicht nach F8; Meldung „Plan „Titel“ wiederhergestellt.“ Ein Zurück zu
  „kein Plan“ gibt es nicht.
- **F10** Geltender und vorheriger Plan bleiben über Neuladen, Offline-Betrieb und App-Updates
  erhalten.
- **F11** Kann der Plan nicht gespeichert werden (Speicher nicht verfügbar oder voll), gilt er nur
  bis zum Schließen der App; die Meldungszeile sagt das sichtbar. Der zuvor gespeicherte Stand
  bleibt unverändert.
- **F12** Ist der gespeicherte Plan beim Start unlesbar oder besteht er die Prüfung nicht (z. B.
  nach einem App-Update mit strengerer Prüfung), erscheint die Ladeansicht mit einer Meldung, die
  den Grund nennt und bittet, einen korrigierten Plan zu laden. Der gespeicherte Stand wird nicht
  gelöscht, sondern beiseitegelegt (wie ein unlesbares Protokoll, Verfassung VI); er gilt danach
  nicht mehr als geltender Plan. Ein vorheriger Plan bleibt erhalten; in der Ladeansicht wird dann
  zusätzlich „Vorherigen Plan wiederherstellen“ angeboten.

### Sicherung

- **F13** „Sichern“ schreibt den geltenden Plan unverändert mit in die Sicherungsdatei (der
  vorherige Plan nicht). „Sichern“ ist möglich, sobald es Trainings **oder** einen Plan gibt; die
  Karte nennt „mit Plan „Titel““, wenn ein Plan mitgesichert wird.
  „Wiederherstellen“ führt zuerst Trainings und Woche zusammen wie bisher. Danach der Plan aus der
  Datei: keiner enthalten → nichts; noch kein Plan gespeichert (Ladeansicht) → ohne Rückfrage
  übernehmen, die App zeigt danach den Plan (Gerätewechsel in einem Schritt); inhaltlich gleich dem
  geltenden → nichts; abweichend → Rückfrage mit beiden Titeln und Ständen, bei „Ja“ Laden nach
  F7/F8, sonst bleibt der Plan. Besteht der Plan der Datei die Prüfung nicht, werden die Trainings
  trotzdem übernommen und die Meldung nennt den Grund. Die Ergebnismeldung ergänzt „Plan „Titel“
  übernommen.“ bzw. „Plan nicht übernommen.“
- **F14** Sicherungen ohne Plan (alle bisherigen, Schema 1–4) bleiben gültig, auch in der
  Ladeansicht (danach bleibt die Ladeansicht). Protokollformat und `LOG_SCHEMA` ändern sich nicht;
  eine ältere App-Version liest eine Sicherung mit Plan und übernimmt nur die Trainings.

### KI-Paket und Anleitung

- **F15** „Mit KI optimieren“ gibt es nur mit Plan (in der Ladeansicht nicht sichtbar). Das
  KI-Paket enthält den geltenden Plan unverändert. Die Erklärung der Karte sagt, dass die neue
  Plandatei aus der KI-Antwort als `.json`-Datei gespeichert und mit „Plan laden“ geladen wird.
- **F16** `plan.json` wird aus dem Repository nach `daten/plan.json` verschoben (von Git
  ignoriert, Inhalt unverändert). Im Repository liegt danach **kein** Plan mehr, auch kein
  Beispielplan; `sw.js` führt `plan.json` weder in `APP_SHELL` noch in `NETWORK_FIRST`. Die frühere
  Fassung bleibt in der Git-Historie (vom Nutzer so entschieden). Der Nutzer überträgt die Datei
  einmalig von Hand aufs iPhone und lädt sie mit „Plan laden“ (D6). Das Verschieben erledigt die
  Implementierung im selben Commit.
- **F17** Agenten arbeiten künftig mit einer Plandatei unter `daten/` (z. B. `daten/plan.json`)
  bzw. mit dem Plan in einer Sicherungsdatei unter `daten/`; Ergebnisse (neue Plandatei) legen sie
  nur unter `daten/` ab, nie im Repository und nie in Commit-Nachrichten oder Dokumentation.
  Folgedokumente, die heute auf „`plan.json` im Repository“ verweisen, zieht die Implementierung
  nach:
  - `plan-anleitung.md`: Ergebnis ist eine Plandatei, die der Nutzer in der App lädt, statt eines
    Commits; Abschnitt „Änderung prüfen“ über „Plan laden“ statt Commit und Veröffentlichen;
    Arbeitsweise von Agenten mit `daten/`.
  - `docs/datenformate.md`: Übersicht („Ort“: Plandatei des Nutzers, im Gerät gespeichert; „Wer
    schreibt“: Mensch oder KI, geladen mit „Plan laden“), Teil A (Plandatei statt `plan.json`), B1
    (neue Speicherschlüssel), B7 (Plan in der Sicherung), B8, Teil C.
  - `docs/architektur.md`: Überblick und Modultabelle (Plan aus Datei bzw. Speicher statt `fetch`),
    Zustand, Service Worker (kein `plan.json` mehr), Tabelle „wo ändere ich was?“ (Planänderungen
    über eine Datei unter `daten/` und „Plan laden“, kein Commit).
  - `README.md`, `CLAUDE.md` (Hinweise „`plan.json` einzige Quelle“, Ausnahme `plan.json` beim
    Hochzählen von `CACHE_NAME`, Planänderungen per Commit) und der Erklärtext „Mit KI optimieren“
    in `index.html`.

## Abgrenzung

- Kein Beispielplan in der App, keine Vorschau eines Plans vor dem Laden.
- Kein Bearbeiten des Plans in der App, kein Zusammenführen zweier Pläne, keine Verwaltung
  mehrerer gespeicherter Pläne (nur geltender und ein vorheriger Plan), kein „Plan entfernen“.
- Kein „Plan aus der Zwischenablage einfügen“ (vom Nutzer ausdrücklich verworfen).
- Keine Planzugehörigkeit im Protokoll, keine Änderung des Protokollformats.
- Kein Laden per Adresse/URL, kein Server, keine Anmeldung, keine Synchronisation zwischen
  Geräten.
- Keine Formatänderung an der Plandatei.

## Auswirkungen auf Daten

- **`plan.json`:** verschoben nach `daten/plan.json` (nicht mehr im Repository, F16); die App lädt
  und liefert keinen Plan aus. Format der Plandatei unverändert (docs/datenformate.md Teil A wird
  sprachlich auf „Plandatei“ umgestellt, F17).
- **Gespeicherter Plan:** neu im Browserspeicher des Geräts: geltender Plan (unveränderter
  Dateiinhalt, Ladezeitpunkt), vorheriger Plan, beiseitegelegter unlesbarer bzw. ungültiger Plan.
  Zugriff an derselben gekapselten Stelle wie das Protokoll; Beschreibung in docs/datenformate.md
  B1 (neue Schlüssel).
- **Protokoll:** keine Formatänderung, `LOG_SCHEMA` bleibt 4, keine Migration. Ohne Plan schreibt
  die App nichts von sich aus (F2).
- **Sicherungsdatei:** neues freiwilliges Feld mit dem geltenden Plan (unveränderter Inhalt); eine
  Sicherung darf auch ohne Trainings, nur mit Plan, entstehen (docs/datenformate.md B7).
- **KI-Paket:** Abschnitt „Aktueller Trainingsplan“ = geltender Plan (docs/datenformate.md Teil C).
- **Service Worker:** `CACHE_NAME` hochzählen; `plan.json` aus `APP_SHELL` und aus
  `NETWORK_FIRST` entfernen (`plan-anleitung.md` bleibt network-first). Der gespeicherte Plan
  liegt nicht im Cache und bleibt von Updates unberührt. Alte Caches mit `plan.json` verschwinden
  mit dem Hochzählen.

## Abnahmekriterien

- **K1** Ohne gespeicherten Plan (leerer Speicher sowie vorhandenes Protokoll ohne Plan):
  Ladeansicht mit Erklärung, „Plan laden“ und „Protokoll sichern“; keine Woche, Einheit, Übung oder
  andere Infokarte; Protokoll im Speicher unverändert; `plan.json` wird nicht angefordert (E1, E9).
- **K2** Gültigen Plan laden: Plan sofort sichtbar samt „Sicherheit zuerst“; Woche aus `startDate`
  bzw. die eingestellte Woche bleibt; alle Einträge erhalten (E2).
- **K3** Ungültige Datei, keine JSON-Datei, Sicherungsdatei als Plan: verständliche Meldung, nichts
  geändert (E3).
- **K4** Fehlende Übungs-ID mit Einträgen bzw. abweichender Titel: Rückfrage mit Namen bzw. ID und
  Zahl der Trainings; Abbrechen ändert nichts; ID in `retiredExercises`: keine Rückfrage (E4).
- **K5** „Vorherigen Plan wiederherstellen“ nur mit vorherigem Plan; tauscht und tauscht zurück;
  kein Zurück zu „kein Plan“ (E5).
- **K6** Plan bleibt nach Neuladen, offline und nach App-Update erhalten; die App lädt `plan.json`
  nicht (E6, C).
- **K7** Speicher nicht verfügbar: Plan gilt bis zum Schließen, Meldung sichtbar (E7).
- **K8** Ungültiger gespeicherter Plan beim Start: Ladeansicht mit Meldung, Stand beiseitegelegt,
  vorheriger Plan angeboten (E8).
- **K9** Sicherung enthält den Plan; nur mit Plan ohne Trainings sicherbar; in der Ladeansicht
  stellt „Wiederherstellen“ Trainings und Plan in einem Schritt ohne Rückfrage her; gleicher Plan
  ohne Rückfrage; abweichender mit Rückfrage; ungültiger Plan: Trainings trotzdem übernommen
  (B20–B22).
- **K10** Alte Sicherungen (Schema 1–4, ohne Plan) lassen sich einlesen, auch in der Ladeansicht;
  das Protokoll bleibt Schema 4 (B23, B13, B16d).
- **K11** „Für KI kopieren“ enthält den geltenden Plan; ohne Plan ist die Karte nicht sichtbar
  (A9, E1).
- **K12** Auf dem iPhone in der Home-Bildschirm-App: Plandatei aus der Dateien-App laden; nach
  Beenden und Flugmodus gilt der Plan weiter (D6, D7).
- **K13** Hell/Dunkel, 320/390 px: Ladeansicht und Karte „Mein Plan“ ohne Querscrollen, Knöpfe
  mindestens 44 × 44 px; mit geladenem Prüfplan ist die Höhe von `#exercise-list` unverändert
  (A1, A2, B2).
- **K14** Im Repository liegt kein Plan: `git ls-files` enthält kein `plan.json` und keine andere
  Plandatei, `daten/plan.json` existiert lokal und erscheint nicht in `git status`; `sw.js` nennt
  `plan.json` nicht; plan-anleitung.md, docs/datenformate.md, docs/architektur.md, README.md und
  CLAUDE.md verweisen nicht mehr auf einen Plan im Repository (E10).

## Offene Fragen

Keine. Entschieden vom Nutzer:
- `plan.json` wird nach `daten/` verschoben (Variante b), im Repository liegt kein Plan mehr; dass
  die Inhalte in der Git-Historie bleiben, ist in Ordnung.
- Der Nutzer überträgt die Datei einmalig von Hand aufs iPhone (am besten vor dem Veröffentlichen,
  da das iPhone nach dem Update bis zum Laden die Ladeansicht zeigt; das Protokoll bleibt erhalten).
