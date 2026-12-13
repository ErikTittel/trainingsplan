<!--
Änderungsnotiz
- Version: 3.0.0 → 3.1.0 (MINOR: Prinzipien benennen Schutzziele statt Dateien und Abläufe)
- Begründung: Prinzip III band den Plan an die Datei `plan.json` im Repository; ein Plan, den
  der Nutzer selbst als Datei lädt, wäre damit unzulässig und als Nutzerdatum ungeschützt.
- Geändert: III – Plandaten im Format von datenformate.md Teil A statt „ausschließlich in
  plan.json“; die App ersetzt einen Plan höchstens als Ganzes; Arbeitsregel „Formatänderung im
  selben Commit in der Prüfung“ entfernt (steht in CLAUDE.md und docs/architektur.md).
  IV – ein App-Update berührt alle Daten des Nutzers nicht (Protokoll, selbst geladener Plan).
  V – „Sicherheitsregeln des Plans“ statt Dateiname. VI – gilt für alle Daten des Nutzers
  (erfasste Werte und selbst geladener Plan); im Repository höchstens ein Beispielplan;
  Begründung ohne Planlänge.
- Unverändert: I, II, Code-Aufbau, Governance
- Folgedokumente: mit der Umsetzung von „Plan als Datei laden“ (SPEC.md, docs/)

Vorherige Änderung
- Version: 2.8.1 → 3.0.0 (MAJOR: Prinzipien gestrafft, Oberflächen-Details entfernt)
- Begründung: Das frühere Prinzip III legte Kartenaufbau, Aufklappregeln und erfasste Felder
  fest; fast jedes Feature brauchte vorab eine Ausnahme (2.4.0, 2.5.0, 2.8.0, 2.8.1). Die
  Verfassung regelt künftig nur dauerhafte Grundsätze; Oberfläche und Verhalten regelt SPEC.md.
- Neu nummeriert: I Reines Web, II Im Studio bedienbar (vorher II + Kern von III), III Plan als
  Daten (vorher IV), IV Offline (vorher V), V Sicherheitsregeln (vorher VI), VI Protokoll
  (vorher VII)
- Verschoben: Kartenaufbau, Protokollbereich, erfasste Felder → SPEC.md; retiredExercises,
  Supersätze → plan-anleitung.md; network-first und CACHE_NAME → docs/architektur.md und
  CLAUDE.md; Prüfszenarien → docs/pruefung.md; Sprache, Commits, Feature-Spezifikationen →
  CLAUDE.md
- Governance: Verfassungsänderungen müssen nicht mehr als eigener Commit erfolgen
-->
# Verfassung der Trainingsplan-PWA

Die Verfassung legt nur fest, was unabhängig von einzelnen Funktionen dauerhaft gelten soll. Wie
die Oberfläche aussieht und sich verhält, regelt [SPEC.md](../SPEC.md); eine Änderung dort braucht
keine Verfassungsänderung, solange sie den Prinzipien unten nicht widerspricht.

## Prinzipien

### I. Reines Web ohne Build

- Die App besteht nur aus HTML, CSS und JavaScript (auch ES-Module), die der Browser direkt lädt.
- Es gibt KEINE Frameworks, Build-Tools, Transpiler, Paketabhängigkeiten oder externen Skripte.
- Statisches Hosting genügt: kein Server-Code, keine gehostete Datenbank, keine Anmeldung, keine
  laufenden Kosten.

**Begründung:** Die App muss ohne Toolchain verständlich und wartbar bleiben – auch mit
Grundkenntnissen.

### II. Im Studio bedienbar

- Mobile-first für iPhone-Breite (ab 320 px ohne horizontales Scrollen); große Touch-Flächen
  (mindestens 44 × 44 CSS-Pixel); auf Armlänge lesbar, Kontraste mindestens WCAG AA; Hell- und
  Dark Mode gleichwertig.
- Die Hauptansicht stellt die aktuelle Trainingseinheit in den Mittelpunkt; was man für die
  nächste Übung braucht, ist ohne Suchen erreichbar.
- Erfassen ist freiwillig und geht mit wenigen Antippern; das Training funktioniert auch ganz
  ohne Eingabe.

**Begründung:** Die App wird zwischen zwei Sätzen genutzt – mit verschwitzten Händen, wechselndem
Licht und wenig Aufmerksamkeit für Bedienung.

### III. Plan als Daten

- Trainingsinhalte und Planstruktur stehen nur in Plandaten im Format von
  `docs/datenformate.md` (Teil A), nie im Code. Planänderungen sind ohne Codeänderung möglich
  (Regeln: `plan-anleitung.md`).
- Der Plan beschreibt das Soll. Die App verändert einen Plan nie; sie ersetzt ihn höchstens als
  Ganzes. Erfasste Werte stehen nie im Plan.
- Übungen, Einheiten und Phasen tragen stabile, eindeutige IDs, die NIE umbenannt oder
  wiederverwendet werden. Ein Protokolleintrag gehört zu genau einer Übungs-ID.

**Begründung:** Der Plan soll sich ändern und austauschen lassen, ohne dass erfasste Trainings
ihren Bezug verlieren.

### IV. Offline und relativ deploybar

- Die App ist als PWA installierbar und nach dem ersten Laden offline nutzbar; alle Pfade sind
  relativ (Betrieb unter `/<repo-name>/`).
- Ein App-Update erreicht die Nutzer zuverlässig und berührt die Daten des Nutzers (Protokoll,
  selbst geladener Plan) nicht (Mechanik: `docs/architektur.md`).

**Begründung:** Im Studio ist der Empfang oft schlecht; veraltete Caches sind die häufigste
Fehlerquelle bei Service Workern.

### V. Sicherheitsregeln bleiben erreichbar

- Die Sicherheitsregeln des Plans sind in der App jederzeit an klarer Stelle erreichbar und
  werden durch keine Änderung entfernt oder versteckt.

**Begründung:** Hinweise, die im Training nicht auffindbar sind, schützen nicht.

### VI. Daten des Nutzers: lokal, robust, eigene Daten

- Daten des Nutzers – erfasste Werte und ein selbst geladener Plan – liegen nur im
  Browserspeicher des Geräts. Keine Tracker, keine Analytics.
- Sie verlassen das Gerät nur durch eine ausdrückliche Aktion des Nutzers; die App überträgt
  nichts selbst. Sie gelangen nie ins Repository; dort liegt höchstens ein Beispielplan.
- Jede Eingabe wird sofort gespeichert; Schließen, Neuladen oder ein App-Update kosten keine Werte.
- Export als Datei und Import daraus sind immer möglich (Sicherung und Gerätewechsel).
- Das gespeicherte Format ist versioniert; ältere Stände werden beim Laden migriert, nie
  verworfen. Einträge zu nicht mehr vorhandenen Übungen bleiben erhalten.
- Die App funktioniert ohne Protokolldaten; kann nicht gespeichert werden, meldet sie das
  sichtbar, statt Eingaben stillschweigend zu verlieren.

**Begründung:** Das Protokoll ist nur etwas wert, wenn es über den ganzen Plan lückenlos bleibt.
Lokale Speicherung ist an Gerät und Browser gebunden – deshalb sind sofortiges Speichern,
Export/Import und Migration Pflicht und kein Komfort.

## Code-Aufbau

Fachlogik ohne DOM, Speicherzugriff an genau einer Stelle gekapselt, Oberfläche in eigenen
Modulen. Einzelheiten und Abhängigkeitsregeln: `docs/architektur.md`.

## Governance

- Diese Verfassung hat Vorrang vor allen anderen Projektdokumenten. Jede Information hat genau ein
  maßgebliches Dokument (Übersicht in `README.md`); andere verweisen darauf, statt sie zu
  wiederholen.
- Vor einer neuen Funktion wird geprüft, ob sie einem Prinzip widerspricht. Nur dann ist die
  Verfassung zu ändern – vor oder zusammen mit der Umsetzung, mit Begründung in der Änderungsnotiz
  am Dateianfang. Gestaltungsfragen der Oberfläche sind kein Anlass für eine Verfassungsänderung.
- Versionierung nach SemVer: MAJOR für entfernte oder neu definierte Prinzipien, MINOR für neue
  Prinzipien oder Abschnitte, PATCH für Klarstellungen und Formulierungen.

**Version**: 3.1.0 | **Ratified**: 2026-11-14 | **Last Amended**: 2026-12-13
