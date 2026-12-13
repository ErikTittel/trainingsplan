# Trainingsplan

Mobile Web-App (PWA) für einen 12-Wochen-Trainingsplan – gebaut für das iPhone im Fitnessstudio.
Sie zeigt die heutige Einheit mit allen Planangaben auf einen Blick und protokolliert pro Übung
Wiederholungen, Gewicht bzw. Zeit, Power und einen Kommentar – nur auf dem Gerät, offline, ohne Konto.

Reines HTML, CSS und JavaScript: keine Frameworks, kein Build, keine Abhängigkeiten.

## Starten

```
python -m http.server 8000
```

Dann `http://localhost:8000` öffnen. Über `file://` funktioniert die App nicht (Module werden per
HTTP geladen). Die App bringt keinen Plan mit: Jeder lädt seinen eigenen Plan als Datei mit „Plan
laden“ (auf dem iPhone aus der Dateien-App); er bleibt auf dem Gerät. Wer noch keinen Plan hat,
lässt ihn sich mit „Plan mit KI erstellen“ von einer KI erstellen. Veröffentlichen: Dateien auf ein statisches Hosting legen,
z. B. GitHub Pages – alle Pfade sind relativ.

## Aufbau

```text
index.html            Seitengerüst
style.css             Gestaltung (Farbvariablen, Dark Mode)
js/                   JavaScript-Module (Einstieg: js/app.js)
plan-anleitung.md     Regeln zum Bearbeiten des Plans, Aufträge an KI-Agenten (Plan optimieren, neuen Plan erstellen)
beispielplan.json     Beispielplan: Muster für Format und Aufbau (für die KI und als Prüfplan)
sw.js                 Service Worker (Offline-Betrieb)
manifest.webmanifest  PWA-Angaben, icons/ App-Symbole
docs/                 Verfassung und technische Dokumentation (docs/spezifikationen/: Feature-Spezifikationen als Arbeitsaufträge, nach Umsetzung nicht gepflegt)
.claude/              Claude-Code-Agenten und /feature-Ablauf
daten/                Plandateien und Leistungsdaten für KI-Agenten (nicht im Repository, siehe .gitignore)
```

## Welches Dokument gilt wofür?

Jede Information steht an genau einer maßgeblichen Stelle; die anderen Dokumente verweisen dorthin.

| Frage | Dokument |
|---|---|
| Welche Regeln gelten immer? (Vorrang vor allem anderen) | [Verfassung](docs/verfassung.md) |
| Was zeigt die App, wie verhält sie sich? | [SPEC.md](SPEC.md) |
| Wie ist der Code aufgebaut, wo ändere ich was? | [docs/architektur.md](docs/architektur.md) |
| Wie sehen die Plandatei und das Protokoll aus? | [docs/datenformate.md](docs/datenformate.md) |
| Was prüfe ich vor einem Commit? | [docs/pruefung.md](docs/pruefung.md) |
| Was steht im Trainingsplan? | in der Plandatei des Nutzers (im Repository nur der Beispielplan `beispielplan.json`); lesbar in der App („Plan & Progression“ und die Einheiten) |
| Wie erstelle, ändere oder optimiere ich einen Plan (auch mit KI) und lade ihn in die App? | [plan-anleitung.md](plan-anleitung.md) |
| Hinweise für Claude Code | [CLAUDE.md](CLAUDE.md) |

## Neue Funktionen

Maßstab ist die [Verfassung](docs/verfassung.md); geänderte Oberfläche, Formate oder Struktur
werden im selben Commit in `SPEC.md` bzw. `docs/` nachgezogen. Größere Funktionen entstehen in
Claude Code mit `/feature <Wunsch>`: Der Agent `spezifikation` schreibt eine Feature-Spezifikation
unter `docs/spezifikationen/`, `implementierung` setzt sie um, `evaluation` prüft unabhängig und
bewertet die Architektur (Agenten unter `.claude/agents/`, Ablauf in
`.claude/skills/feature/SKILL.md`). Spec Kit wird nicht verwendet; wie frühere Features damit
entstanden sind, zeigt die Git-Historie.
