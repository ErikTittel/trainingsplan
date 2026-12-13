# CLAUDE.md

Hinweise für Claude Code in diesem Repository. Überblick und Dokumentenlandkarte: [README.md](README.md).

## Projekt

Mobile Trainingsplan-PWA (iPhone, im Fitnessstudio) für einen 12-Wochen-Plan mit lokalem
Trainingsprotokoll. Reines HTML/CSS/JavaScript (ES-Module unter `js/`) – keine Frameworks, kein
Build, keine Paketabhängigkeiten, keine CDN-Skripte, keine Test-Toolchain.

Sprache: Oberfläche, Inhalte, Dokumentation, Commit-Nachrichten und Erklärungen an den Nutzer auf
Deutsch; Erklärungen verständlich für Grundkenntnisse. Bezeichner im Code englisch.

## Maßgebliche Dokumente (nicht hier duplizieren – dort nachlesen und dort ändern)

- [docs/verfassung.md](docs/verfassung.md) – verbindliche Regeln, Vorrang vor allem anderen
- [SPEC.md](SPEC.md) – Oberfläche und Verhalten
- [docs/architektur.md](docs/architektur.md) – Module, Zustand, Abhängigkeitsregeln, „wo ändere ich was?“
- [docs/datenformate.md](docs/datenformate.md) – Plandatei, Protokoll, Migration, Sicherungsdatei
- [docs/pruefung.md](docs/pruefung.md) – manuelle Prüfung vor dem Commit

Ändert sich Verhalten, Aufbau oder Format, im selben Commit das zuständige Dokument nachziehen.

## Starten und prüfen

```
python -m http.server 8000
```

Nie über `file://`. Der Service Worker liefert cache-first aus – beim Testen DevTools „Update on
reload“ nutzen. Prüfumfang je Art der Änderung: [docs/pruefung.md](docs/pruefung.md).

## Regeln, die leicht übersehen werden

- **`CACHE_NAME` in `sw.js` hochzählen** bei jeder Änderung an einer ausgelieferten Datei; neue
  Dateien in `APP_SHELL` aufnehmen. Ausnahme: `plan-anleitung.md` (network-first).
- **IDs nie umbenennen oder wiederverwenden** (Übungen, Einheiten, Phasen) – daran hängt das
  Protokoll.
- Keine Trainingsinhalte und keine Planstruktur (Phasen, Wochen, Entlastungswochen, Trainingstage)
  im Code – alles in der Plandatei des Nutzers (einzige Quelle). Im Repository liegt nur der
  Beispielplan `beispielplan.json` (Muster für die KI und Prüfplan, keine Daten eines Nutzers; bei
  Formatänderungen mitziehen). Die App lädt Pläne mit „Plan laden“. Planänderungen nach
  [plan-anleitung.md](plan-anleitung.md): entfernte Übungen in `retiredExercises`, keine Supersätze;
  Agenten legen Plandateien nur unter `daten/` ab, nie im Repository, nie in Commit-Nachrichten.
- Formatänderung an der Plandatei → Prüfung in `js/plan.js` und `beispielplan.json` im selben Commit.
- Formatänderung am Protokoll → `LOG_SCHEMA` erhöhen und Schritt in `MIGRATIONS` (`js/log.js`);
  vorhandene Daten nie verwerfen.
- Nur `js/log-storage.js` greift auf `localStorage` zu; Fachmodule ohne DOM; Oberfläche nur über
  `makeElement` (kein `innerHTML`).
- Alle Pfade relativ (Deployment unter `/<repo-name>/`).
- Erfasste Trainingswerte und Pläne des Nutzers gehören nie ins Repository (Sicherungs- und
  Plandateien für Agenten nur unter `daten/`, von Git ignoriert).

## Neue Funktionen

Direkt umsetzen, ohne Spec Kit: vorher gegen die Verfassung prüfen, die bestehende Struktur
beibehalten (`js/`, `docs/`; kein `src/`, kein `tests/`, kein Test-Framework), `CACHE_NAME`
hochzählen und den neuen Stand im selben Commit in `SPEC.md` und `docs/` übernehmen.

Größere Funktionen mit `/feature <Wunsch>`: Agenten `spezifikation` → `implementierung` →
`evaluation` (`.claude/agents/`), Feature-Spezifikationen unter `docs/spezifikationen/`. Eine
Feature-Spezifikation ist ein Arbeitsauftrag und wird nach der Umsetzung nicht weiter gepflegt;
maßgeblich bleiben `SPEC.md` und `docs/`.

Widerspricht ein Wunsch einem Prinzip der Verfassung, die Verfassung im selben oder einem
vorherigen Commit ändern (Änderungsnotiz am Dateianfang). Reine Gestaltungsfragen regelt `SPEC.md`.
