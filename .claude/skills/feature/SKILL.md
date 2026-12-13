---
name: feature
description: Neue Funktion der Trainingsplan-PWA im Ablauf Spezifikation → Implementierung → Evaluation mit den Agenten spezifikation, implementierung und evaluation umsetzen.
disable-model-invocation: true
---
Funktionswunsch: $ARGUMENTS

Du koordinierst nur; Spezifikation, Code und Prüfung erledigen die Agenten.

1. **Spezifikation:** Agent `spezifikation` mit dem Funktionswunsch beauftragen. Offene Fragen
   dem Nutzer stellen und die Antworten an den Agenten zurückgeben. Dem Nutzer Pfad,
   Anforderungen und Abnahmekriterien kurz zeigen und auf seine Freigabe warten.
2. **Implementierung:** Agent `implementierung` mit dem Pfad der Feature-Spezifikation
   beauftragen, nicht mit dem Gesprächsverlauf.
3. **Evaluation:** Agent `evaluation` NUR mit dem Pfad der Feature-Spezifikation beauftragen,
   nicht mit dem Bericht der Implementierung (Unabhängigkeit).
4. **Nachbessern:** Bei NICHT BESTANDEN die Befunde an `implementierung` geben, danach erneut
   `evaluation`. Höchstens zwei Runden, danach dem Nutzer berichten und ihn entscheiden lassen.
5. **Abschluss:** Dem Nutzer berichten: Ergebnis, geänderte Dateien, manuelle Browser-Prüfungen
   aus docs/pruefung.md, Refactoring-Vorschläge der Evaluation. Refactorings nicht im selben
   Durchlauf umsetzen, sondern als eigene Aufgabe anbieten.
6. **Commit:** Erst nach Zustimmung des Nutzers. Vorher in der Feature-Spezifikation
   `Status: Entwurf` auf `Status: umgesetzt` setzen. Feature-Spezifikation, Code, SPEC.md und
   docs/ in einen Commit mit deutscher Nachricht.
