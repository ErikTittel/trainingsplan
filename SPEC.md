# SPEC – Trainingsplan-App

Maßgebliche Beschreibung, **was** die App zeigt und wie sie sich verhält. Dauerhafte Grundsätze
(kein Build, im Studio bedienbar, Plan als Daten, lokales Protokoll …) stehen in der
[Verfassung](docs/verfassung.md) und werden hier nicht wiederholt; alles Übrige darf hier ohne
Verfassungsänderung angepasst werden. Datenformate:
[docs/datenformate.md](docs/datenformate.md). Technischer Aufbau: [docs/architektur.md](docs/architektur.md).

## Ziel und Nutzung

Eine mobile Trainingsplan-App für das iPhone im Fitnessstudio. Jede Person nutzt sie auf ihrem
eigenen Gerät mit ihrem eigenen Plan, den sie als Datei lädt (siehe „Ohne Plan“ und „Mein Plan“;
Format: [docs/datenformate.md](docs/datenformate.md), Teil A). Wer noch keinen Plan hat, lässt ihn
sich von einer KI erstellen (siehe „Plan mit KI erstellen“). Die App zeigt nur den eigenen Plan –
keinen Beispielplan – und ist zugleich seine Lesefassung. Zwischen zwei Sätzen soll in Sekunden ablesbar sein, was als Nächstes kommt
und was beim letzten Mal geschafft wurde; das Erfassen kostet wenige Antipper.

## Aufbau der Seite

Ohne Großbuchstaben-Überschriften und ohne Erklärtexte über den Übungen; Texte mindestens
0,85 rem. Mit geladenem Plan (ohne Plan: siehe „Ohne Plan“):

1. **Kopf** – Plantitel klein und gedämpft; darunter groß die Woche („Woche 6 von 12“), rechts
   daneben die Knöpfe **−** und **+**, darunter die Phase („Phase 2“, ggf. „· Entlastungswoche“).
   Siehe „Woche und Phase“.
2. **Einheit** – ein Knopf je Trainingstag (Wochentag und Kurzname der Einheit), also so viele
   Knöpfe, wie der Plan Einheiten hat (1–7), in der Reihenfolge der Woche. Höchstens drei Knöpfe
   je Zeile, gleichmäßig verteilt; die Knöpfe der letzten Zeile füllen die Breite (1, 2, 3 in
   einer Zeile; 4 → 2 + 2; 5 → 3 + 2; 6 → 3 + 3; 7 → 3 + 3 + 1). Darunter Titel der Einheit,
   daneben „Heute“ bzw. der Wochentag („· nächste Einheit“ an Tagen ohne Krafttraining).
   Vorgewählt: heutiger oder nächster Trainingstag.
3. **Aufwärmen** – aufklappbarer Block „Aufwärmen · 9 Min“ mit nummerierten Schritten; Gruppen
   („5 Min Mobility“) mit Unterpunkten. Offen beim Laden und nach einem Wechsel der Einheit.
4. **Übungen** – nummeriert 1, 2, 3 … in der Reihenfolge des Plans (keine Supersätze); Zähler
   „erfasst / gesamt“ (z. B. „3 / 8“); Phasenleiste mit gleich breiten Knöpfen („Phase 1 W1–4“ …,
   bis zu vier in einer Zeile, mehr brechen um; vorgewählt die Phase der aktuellen Woche) für
   Vorgabe, Tempo und Ablauf; Meldungszeile des Protokolls; Karten.
5. **Infokarten** (aufklappbar) – „Sicherheit zuerst“ (alle Sicherheitsregeln), „Kürzel &
   Bedienung“ (Legende aller Kürzel und Symbole, Bedienhinweise), „Plan & Progression“ (der
   vollständige übergreifende Plan: Bedienhinweis zur Woche, Grundidee, Annahmen, Wochenverteilung,
   Phasen – Überschrift „1 Grundlage · W1–4 · Entlastung W4“ mit den Hinweisen der Phase –,
   Progression mit Entlastung, Pausen und Tempo-Schreibweise, Ampelregel, weitere Themen des Plans
   mit ihren eigenen Überschriften, Kennzahlen („Start: … · Ziel: …“, „Bei Stagnation: …“),
   Schlussbemerkung; Teile, die nicht im Plan stehen, fehlen; die Inhalte stammen alle aus dem
   Plan), „Mein Plan“, „Protokoll sichern“, „Mit KI optimieren“.

**Woche und Phase:** Die aktuelle Woche stellt der Trainierende selbst ein – der Kalender zählt
nicht mit. „+“ startet die nächste Woche, wenn die Leistung es erlaubt; „−“ kehrt zur vorherigen
zurück. Ein Antippen, keine Rückfrage; die Gegenrichtung nimmt einen Wechsel vollständig zurück.
Nach jedem Wechsel ist die Phase gewählt, zu der die neue Woche laut Plan gehört (auch wenn vorher
eine andere Phase angesehen wurde); Karten zeigen sofort deren Werte, Einheit, offene Übung und
Aufwärmen bleiben. Bereich 1 bis letzte Planwoche; an der Grenze ist der Knopf deaktiviert. Die
Woche bleibt dauerhaft erhalten (Neuladen, folgende Tage, App-Update), ist Teil der Sicherung und
wird bei einem neuen Training im Protokoll vermerkt (ein schon angelegtes Training behält seine
Woche). Gibt es beim Laden eines Plans noch keine eingestellte Woche, gilt die aus `startDate`
berechnete Woche (begrenzt auf den Plan), ohne Startdatum Woche 1. Wird ein anderer Plan geladen,
bleibt die eingestellte Woche (auf den neuen Plan begrenzt). Kann nicht gespeichert werden, bleibt die Woche und es erscheint die
Meldung über der Übungsliste.

**Am selben Tag wieder geöffnet** (z. B. nachdem iOS die App beendet hat): gewählte Einheit und
Phase, offene Übung, Zustand des Aufwärmens und Scrollposition werden wiederhergestellt. Am
nächsten Tag beginnt die App neu (heutige Einheit, Phase der eingestellten Woche, alles geschlossen).

**Bildschirm:** Solange die App sichtbar ist, bleibt der Bildschirm an (wo das Gerät es erlaubt;
sonst ohne Hinweis nichts).

## Ohne Plan

Ist kein gültiger Plan gespeichert (erster Start, Protokoll ohne gespeicherten Plan, geleerter
Speicher, ungültiger gespeicherter Plan), zeigt die App nur die **Ladeansicht**:

```text
┌────────────────────────────────────────────┐
│ Trainingsplan                              │
│ Noch kein Plan geladen. Lade deinen Plan   │
│ als Datei, z. B. aus der Dateien-App.      │
│ [              Plan laden                ] │
│ (Meldungszeile)                            │
│ ▸ Plan mit KI erstellen                    │
│ ▸ Protokoll sichern                        │
└────────────────────────────────────────────┘
```

- Keine Woche, keine Einheiten, keine Übungen; keine Infokarten außer „Plan mit KI erstellen“
  (nur hier) und „Protokoll sichern“ (Sichern, sobald es Trainings gibt; Wiederherstellen – eine
  Sicherung mit Plan richtet das Gerät in einem Schritt ein). Sicherheitsregeln stammen aus dem
  Plan und erscheinen mit ihm.
- „Plan laden“ wie unter „Mein Plan“; danach erscheint sofort die Einheitenansicht.
- Ist ein vorheriger Plan vorhanden (nur nach einem ungültigen gespeicherten Plan möglich), steht
  zusätzlich „Vorherigen Plan wiederherstellen“ „Titel“ darunter.
- Ohne Plan schreibt die App nichts ins Protokoll (auch keinen Startwert der Woche); vorhandene
  Trainings bleiben unverändert.
- Die App lädt keinen Plan aus dem Netz oder aus dem Repository.

## Übungskarte

```text
┌────────────────────────────────────────────┐
│ 3   Rumänisches Kreuzheben 8 Wdh. · 80 kg 🥵│  Nummernfeld · Name · jüngster Eintrag
│ +   4×8  ↓2 · 1 · ↑1  RPE 7 → 8  P 2 min    │  Kennzahlen: Vorgabe, Tempo, RPE, Pause
│     Hüftstrecker für Sprint … „Straps, gut“ │  Zweck · Kommentar des jüngsten Eintrags
│     • Ablaufschritt …                       │  nur bei Blöcken
│     Hinweis ▸ Aufstieg in die nächste …     │  nur bei Blöcken; eine Zeile, antippen = ganz
└────────────────────────────────────────────┘
```

- Die Planangaben der gewählten Phase stehen sofort und ohne Antippen da und sind nicht
  aufklappbar; einzige Ausnahme ist der lange Hinweis (siehe unten). Name, Kennzahlenzeile, Zweck
  und Ablaufschritte sind immer sichtbar. Kompaktheit entsteht durch festes Layout und Kürzel,
  nicht durch Verstecken.
- Feste Reihenfolge; die Vorgabe ist das kräftigste Element der Kennzahlenzeile; die Zeile bricht
  auf schmalen Geräten um. Jede Angabe einmal, leere Angaben fehlen ganz. Bewusste Ausnahmen, weil
  dort der Vergleich fällt: „Letztes Mal“ und der Sollwert der Wdh. im geöffneten Protokollbereich.
- Ohne Protokolleintrag ist die Karte so hoch wie ohne Protokollfunktion.
- Eine Karte steht für genau eine Übung (keine kombinierten Karten); Auswertungen über mehrere
  Wochen gehören nicht in die Karte.
- Rangordnung: Name, Vorgabe und Wert des jüngsten Eintrags fallen am stärksten auf; Zweck,
  Kommentar und Hinweis sind zurückgenommen.
- **Zustand** (ohne Höhenänderung): heute erfasst = Nummernfeld gefüllt, Rand in Akzentfarbe;
  die erste noch nicht erfasste Karte = Akzentring („nächste Übung“). Nach jedem Speichern
  leuchtet das ✓ kurz auf (ohne Animation bei reduzierter Bewegung).
- **Hinweis** unter den Ablaufschritten: eingeklappt eine Zeile („Hinweis ▸ …“), Antippen zeigt
  den ganzen Text, ohne den Protokollbereich zu öffnen.
- **Kürzel** (jedes verwendete Kürzel steht in der Infokarte „Kürzel & Bedienung“): Tempo `↓3 · 1 · ↑1` = Absenken · Pause unten · Anheben
  (· Pause oben), `X` = explosiv; `P` = Satzpause; `/S.` = pro Seite; `Wdh.` = Wiederholungen pro
  Satz (bei `/S.` pro Seite); `RPE` = Anstrengung 1–10;
  `✓` = heute erfasst; 🥵 schwach · 🙂 ok · 💪 stark = Power; `Entl.` = Entlastungswoche.
- Unter dem Nummernfeld: `+` (heute nichts erfasst) bzw. `✓` (heute erfasst), ohne zusätzliche
  Höhe.
- **Hinter dem Namen** (Akzentfarbe): Werte und Power des jüngsten Eintrags – heute, sonst vom
  letzten Training –, z. B. `10 Wdh. · 80 kg 🙂`, `5 Wdh. · +5 kg 💪` (Zusatzlast), `5 Wdh. 🙂`
  (ohne Zusatzlast), `4 Wdh. · 30 s 🙂`, `40 s · 10 kg 🙂`, ohne Werte nur `💪`. Wiederholungen
  stehen immer zuerst; Einträge ohne Wiederholungen erscheinen ohne sie. Dezimalkomma. Für Screenreader mit „heute“ bzw. „zuletzt W5 · 07.11.“.
- **Hinter dem Zweck** (kursiv, in „…“): Kommentar desselben Eintrags.

## Protokollbereich

Antippen der Kachel (oder des Nummernfelds, auch per Tastatur) öffnet bzw. schließt den Bereich
unter den Planangaben. Höchstens einer ist offen; beim ersten Laden des Tages und nach einem
Wechsel der Einheit sind alle geschlossen, ein Phasenwechsel lässt ihn offen.

```text
│ ─────────────────────────────────────────── │
│ Letztes Mal (W4 · 07.11. · Entl.):          │  sobald ein früheres Training existiert
│   8 Wdh. · 80 kg 🥵 · „Straps, Rücken gut“  │
│ Wdh./Satz · Soll 8 · Ist 8  Gewicht (kg)    │  Wdh. links, anderer Wert rechts (ab 360 px)
│ [ − ]   8   [ + ]       [ − ]  80   [ + ]   │
│ Power                                       │
│ [ 🥵 schwach ][ 🙂 ok ][ 💪 stark ]          │  ohne heutigen Eintrag: „ok“ gestrichelt
│ [ Kommentar (optional)                   ]  │
│ ✓ Heute erfasst            Eintrag löschen  │  bzw. „Noch nicht erfasst – Power wählen zum Speichern“
│ [              Weiter →                  ]  │
```

| Element | Verhalten |
|---|---|
| Werte | Felder je nach Übung (siehe unten), vorbelegt mit dem heutigen, sonst dem letzten Wert. −/+ speichert sofort (Gewicht in Schritten laut Plan, Standard 2,5 kg; Zeit in 5 s, erstes „+“ in leerem Feld = 30 s; Wdh. in Schritten von 1, nicht unter 1); Tastatureingabe speichert beim Verlassen bzw. mit Enter. Ungültig: Feld markiert, Meldung, nichts gespeichert. Gespeichert wird mit der heutigen Power, sonst ok. |
| Wdh./Satz | Ganzzahl 1–100, leer = nicht erfasst. Vorbelegung: Gibt es heute schon einen Eintrag, nur aus ihm – hat er keine Wdh., bleibt das Feld leer (wie beim Gewicht). Ohne heutigen Eintrag: Wdh. des jüngsten Eintrags mit Wdh.; gibt es keinen, die untere Soll-Grenze der gewählten Phase, ohne Soll leer. „+“ in leerem Feld = untere Soll-Grenze, ohne Soll 1. Beschriftung „Wdh./Satz · Soll 10–12“, nach dem Speichern „· Ist 10“; ohne ableitbaren Sollwert nur „Wdh./Satz“. Keine Bewertung, kein Lastvorschlag. |
| Anordnung | Ab 360 px Breite stehen Wdh. (links) und das andere Wertfeld (Gewicht, Zusatzlast oder Zeit; rechts) in einer Zeile, darunter ggf. weitere Felder; unter 360 px alle untereinander, Wdh. zuerst. |
| Power | drei Knöpfe schwach · ok · stark. Ein Antippen wählt die Stufe und speichert den ganzen sichtbaren Stand – auch „ok“ und auch unveränderte Werte vom letzten Mal. Die gespeicherte Stufe ist gefüllt (gedrückt); ohne heutigen Eintrag ist keine gewählt und „ok“ als Vorschlag gestrichelt. |
| Kommentar | höchstens 200 Zeichen, speichert beim Verlassen bzw. Enter; ein leerer Kommentar allein legt keinen Eintrag an |
| Eintrag löschen | nur bei heutigem Eintrag, ohne Rückfrage; danach zeigt die Karte wieder das letzte Training, und unten erscheint 6 s lang „Eintrag gelöscht · Rückgängig“ (stellt den Eintrag unverändert wieder her). Verfällt auch beim nächsten Speichern und beim Wechsel von Einheit oder Phase. |
| Weiter → | schließt den Bereich und öffnet die nächste noch nicht erfasste Übung (nach der aktuellen, dann von vorn) und scrollt zu ihr; gibt es keine, wird nur geschlossen |

Bedienelemente im Bereich sind mindestens 48 px hoch.

- Öffnen allein speichert nichts. Erfasst wird nur, was vom Plan abweichen kann; Sätze und RPE
  gelten als planmäßig. Es gibt keine Felder für Sätze, RPE oder Seiten, keine Werte je Satz,
  keinen „erledigt“-Schalter, keinen Speichern-Knopf und keine Pflichtfelder.
- **Sollwert der Wdh.** wird aus der Vorgabe der gewählten Phase abgeleitet (Regel:
  [docs/datenformate.md](docs/datenformate.md), A5). Beispiele: „3×10–12“ → 10–12,
  „4×3–5 mit Zusatzlast“ → 3–5, „3×15–20 s + 3 Wdh./Seite“ → 3; ohne ableitbaren Wert kein Soll.
- Speichern aktualisiert Angaben hinter Name/Zweck, Kennzeichen, Zähler, „nächste Übung“ und
  Status, ohne den Bereich neu aufzubauen (Fokus bleibt).

| Art der Übung | Beispiele | Felder |
|---|---|---|
| Gewicht | Kreuzheben, Squat, Bankdrücken, Shrimp-Squat | Wdh./Satz, Gewicht (kg) |
| Körpergewicht | Klimmzug, Liegestütz, Einbein-Wadenheben | Wdh./Satz, Zusatzlast (kg), leer = ohne |
| Zeit und Wiederholungen | Copenhagen Plank | Wdh./Satz, Zeit (s) |
| Zeit und Gewicht | Spanish Squat | Zeit (s), Gewicht (kg) |
| Block | Sprungblock, Drehsprung, Shuttle-Sprint | keine (nur Power und Kommentar) |

Welche Felder eine Übung hat, legt der Plan fest (`log.fields`). Pro Übung und Training gibt es
einen Eintrag. Wechselt das Gewicht innerhalb der Übung, wird das Arbeitsgewicht (meist das
höchste) eingetragen, Details in den Kommentar. Wdh. = Wiederholungen pro Satz, bei einseitigen
Übungen pro Seite und Satz; weichen die Sätze ab, der abgerundete Durchschnitt, Details in den
Kommentar. Kurzhantel = Gewicht einer
Hantel, Langhantel = Gesamtgewicht. „Power“ ist die subjektive Einschätzung nach der Übung, keine
RPE-Skala.

## Meldungen

Über der Übungsliste (bleibt beim Scrollen sichtbar): ungültige Zahl; Speichern fehlgeschlagen;
Protokoll aus neuerer App-Version bzw. Speicher nicht verfügbar (dann wird nichts gespeichert, der
Plan funktioniert weiter); unlesbares Protokoll beiseitegelegt. Ist der gespeicherte Plan beim
Start unlesbar oder besteht er die Prüfung nicht, erscheint die Ladeansicht mit einer Meldung, die
den Grund nennt und bittet, einen korrigierten Plan zu laden; der gespeicherte Stand wird nicht
gelöscht, sondern beiseitegelegt. Meldungen zu „Plan laden“ und „Vorherigen Plan wiederherstellen“ stehen in der Meldungszeile der
Ladeansicht bzw. der Karte „Mein Plan“; bei geltendem Plan stehen sie zusätzlich in der Meldungszeile
über der Übungsliste (die Karte ist meist zugeklappt). Dort verschwinden sie beim nächsten
„Plan laden“ bzw. „Vorherigen Plan wiederherstellen“ (die Meldung wird ersetzt) und mit dem
nächsten erfolgreichen Speichern im Protokoll.

Startet die App gar nicht (z. B. Skripte aus einem veralteten Browser-Cache), erscheint nach
wenigen Sekunden „Die App konnte nicht starten. Bitte die Seite neu laden.“ statt einer leeren Seite.

## Mein Plan

Infokarte (nur mit Plan) zwischen „Plan & Progression“ und „Protokoll sichern“. Untertitel: Titel
des Plans. Inhalt: Titel und Stand (`created`), „geladen am TT.MM.JJJJ“, Knöpfe, Meldungszeile.

- **Plan laden** (auch in der Ladeansicht): Dateiauswahl des Systems (iPhone: Dateien-App, auch in
  der Home-Bildschirm-App); Abbrechen ändert nichts. Die Datei wird nach
  [docs/datenformate.md](docs/datenformate.md), A7 geprüft; Meldungen sprechen von „der Plandatei“.
  Ungültig: Grund in der Meldungszeile, nichts ändert sich; ist die Datei eine Protokoll-Sicherung:
  „Das ist eine Sicherung des Protokolls – bitte mit „Wiederherstellen“ einlesen.“
- **Prüfung gegen das Protokoll** (vor jedem Laden, auch bei „Vorherigen Plan wiederherstellen“
  und beim Übernehmen aus einer Sicherung, außer wenn noch kein Plan gespeichert ist): Gibt es
  Einträge zu Übungen, die im neuen Plan weder als Übung noch unter `retiredExercises` stehen, oder
  gibt es einen geltenden Plan und Trainings und der neue Plan hat einen anderen Titel, erscheint
  eine Rückfrage: die betroffenen Übungen mit Namen (ohne geltenden Plan: ID) und Zahl der
  Trainings bzw. „Anderer Plan: „neu“ statt „bisher“.“, dazu „Die Einträge bleiben gespeichert.“ –
  „Abbrechen“ ändert nichts. Sonst wird ohne Rückfrage geladen.
- **Laden:** Der Plan wird unverändert auf dem Gerät gespeichert und gilt sofort; ein bisher
  geltender Plan wird als vorheriger Plan beiseitegelegt – genau eine Stufe. Meldung „Plan „Titel“
  geladen.“ Danach: Woche wie unter „Woche und Phase“, Phase der Woche gewählt, gewählte Einheit
  bleibt, wenn es sie gibt (sonst heutige bzw. nächste), kein Protokollbereich offen, Aufwärmen
  offen; Kopf, Leisten, Karten und alle Infokarten (auch „Sicherheit zuerst“) zeigen den neuen
  Plan. Protokolleinträge bleiben unverändert.
- **Vorherigen Plan wiederherstellen** „Titel“ (nur sichtbar, wenn ein vorheriger Plan existiert):
  tauscht geltenden und vorherigen Plan, ein zweites Antippen tauscht zurück. Meldung „Plan „Titel“
  wiederhergestellt.“ Ein Zurück zu „kein Plan“ gibt es nicht.
- Der Plan gilt offline und nach App-Updates unverändert weiter.
- Kann nicht gespeichert werden: Der Plan gilt bis zum Schließen der App; Meldung „Plan nur bis zum
  Schließen der App geladen – auf diesem Gerät kann gerade nichts gespeichert werden.“

## Protokoll sichern

Infokarte (auch in der Ladeansicht) mit Zahl der gespeicherten Trainings und Datum der letzten
Sicherung, mit Plan mit dem Zusatz „mit Plan „Titel““; Untertitel
„Sicherung empfohlen“, wenn es neuere Trainings gibt und die letzte Sicherung über 14 Tage
zurückliegt (oder nie war).

- **Sichern** (gesperrt ohne Trainings und ohne Plan): Datei über den Teilen-Dialog, wo es
  den nicht gibt als Download. Die Datei enthält den geltenden Plan unverändert; der vorherige Plan
  kommt nicht hinein.
- **Wiederherstellen** (gesperrt, wenn nicht gespeichert werden kann): Datei wählen, prüfen,
  pro Training zusammenführen; Ergebnis „x neu, y aktualisiert, z unverändert“ bzw. Fehlermeldung
  ohne Änderung. Die eingestellte Woche der Sicherung wird übernommen, wenn sie neuer ist als die
  auf dem Gerät eingestellte (oder dort noch keine eingestellt wurde) – dann „Woche N übernommen.“
  und die Phase der Woche ist gewählt.
- **Plan in der Sicherung** (nach dem Zusammenführen der Trainings): keiner enthalten → nichts
  (in der Ladeansicht bleibt sie); noch kein Plan gespeichert → ohne Rückfrage übernommen, danach
  erscheint die Einheitenansicht (Gerätewechsel in einem Schritt); inhaltlich gleich dem geltenden
  Plan → nichts; abweichend → Rückfrage „Plan aus der
  Sicherung übernehmen?“ mit beiden Titeln und Ständen, bei Ja ersetzt wie unter „Mein Plan“.
  Besteht der Plan der Datei die Prüfung nicht, werden die Trainings trotzdem übernommen, die
  Meldung nennt den Grund. Die Ergebnismeldung ergänzt „Plan „Titel“ übernommen.“ bzw. „Plan
  nicht übernommen.“ Sicherungen ohne Plan bleiben gültig.

## Mit KI optimieren

Infokarte (nur mit Plan) mit kurzer Erklärung, Eingabefeld „Zusätzliche Anweisungen (optional)“
(wird nicht gespeichert) und Knopf **Für KI kopieren**. Der Knopf legt das KI-Paket in die
Zwischenablage: Anleitung ([plan-anleitung.md](plan-anleitung.md)), den geltenden Plan, alle
Leistungsdaten und die
Anweisungen (Aufbau: [docs/datenformate.md](docs/datenformate.md), Teil C). Meldung „Kopiert. Jetzt
in einen KI-Chat einfügen und absenden.“ Ist die Zwischenablage nicht verfügbar, wird das Paket
als Datei `ki-paket-JJJJ-MM-TT.md` wie eine Sicherung weitergegeben (Meldung mit Dateiname;
„Abgebrochen.“, wenn der Teilen-Dialog abgebrochen wird). Konnte die Anleitung nicht geladen
werden (erster Start offline), erscheint eine Meldung mit der Bitte, es mit Netz erneut zu
versuchen. Der Knopf ist auch ohne Trainings nutzbar. Die KI antwortet mit Änderungen und einer
vollständigen neuen Plandatei; die Erklärung in der Karte sagt, diese als `.json`-Datei (z. B. in
der Dateien-App) zu speichern und unter „Mein Plan“ mit „Plan laden“ zu laden – die App ändert den
Plan nie selbst.

## Plan mit KI erstellen

Infokarte nur in der Ladeansicht (mit Plan nicht sichtbar; ein Folgeplan entsteht über „Mit KI
optimieren“). Untertitel „Noch keinen Plan? Eine KI erstellt ihn mit dir“. Erklärung: Der Knopf
kopiert einen Auftrag mit Fragebogen und Beispielplan; in einen KI-Chat einfügen und die Fragen
beantworten (bisheriges Training, Trainings pro Woche 1–7 und Wochentage, Zeit, Ausstattung, Ziele,
Beschwerden); die KI erstellt die Plandatei, die als `.json`-Datei gespeichert und mit „Plan
laden“ geladen wird; nur Gesundheitsangaben weitergeben, die man teilen möchte; meldet die App
einen Fehler, die Meldung an die KI zurückgeben.

Knopf **Für KI kopieren** legt den Auftrag in die Zwischenablage: Kopf, Anleitung
([plan-anleitung.md](plan-anleitung.md), Abschnitt „Auftrag: Neuen Plan erstellen“) und den
Beispielplan (Aufbau: [docs/datenformate.md](docs/datenformate.md), Teil C) – ohne Protokolldaten,
auch wenn welche vorhanden sind. Meldungen wie bei „Mit KI optimieren“; ohne Zwischenablage als
Datei `ki-auftrag-plan-JJJJ-MM-TT.md`. Die Zahl der Trainings pro Woche wählt der Nutzer im
Gespräch mit der KI; sie steckt im Plan (eine Einheit je Trainingstag), die App braucht dafür keine
eigene Auswahl.

## Plan ändern

Ein Plan wird außerhalb der App als Datei geändert (Regeln: [plan-anleitung.md](plan-anleitung.md))
und mit „Plan laden“ als Ganzes ersetzt. Leistungsdaten bleiben erhalten, solange die `id` einer
Übung gleich bleibt; fehlt eine Übung mit Einträgen, fragt die App vorher nach (siehe „Mein Plan“).
Im Repository liegt nur der Beispielplan `beispielplan.json` (Muster für die KI, kein Plan eines
Nutzers; die App zeigt ihn nie an); Plandateien bleiben beim Nutzer (für Agenten unter `daten/`,
von Git ignoriert).

## Bewusst nicht enthalten

Lauf- und Recovery-Tage, Verläufe und Diagramme über viele Wochen, automatische Lastvorschläge,
Synchronisation zwischen Geräten, Pausen-Timer, Supersätze, Bearbeiten des Plans in der App,
Beispielplan in der App, Verwaltung mehrerer gespeicherter Pläne (es gibt nur den geltenden und
einen vorherigen), Entfernen des Plans, Laden eines Plans per Adresse, direkte Anbindung an einen
KI-Dienst.

## Offene Punkte

- schematische Darstellung der Übungen
- Auswertung des Protokolls über mehrere Wochen – als eigene Ansicht, nicht in der Übungskarte
- Synchronisation zwischen Geräten (erfordert eine Änderung der Verfassung, Prinzip VI)
