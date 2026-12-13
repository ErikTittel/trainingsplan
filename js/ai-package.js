// KI-Pakete: Texte, die der Nutzer in einen KI-Chat einfügt („Für KI kopieren“).
// - Plan optimieren: Anleitung, Trainingsplan, Leistungsdaten und zusätzliche Anweisungen
// - Neuen Plan erstellen: Anleitung und Beispielplan
// Fachlogik ohne DOM. Inhalt und Aufbau: docs/datenformate.md, Teil C.

// Anleitung für Menschen und KI-Agenten (einzige Quelle der Bearbeitungsregeln)
export const GUIDE_URL = "plan-anleitung.md";
// Beispielplan: Muster für Format und Aufbau eines Plans (kein Plan des Nutzers)
export const EXAMPLE_PLAN_URL = "beispielplan.json";

// Lädt eine Datei der App als Text. Wirft eine verständliche Meldung, wenn das nicht klappt.
export async function loadText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} konnte nicht geladen werden (HTTP ${response.status}).`);
  return response.text();
}

export function loadGuide() {
  return loadText(GUIDE_URL);
}

export function loadExamplePlan() {
  return loadText(EXAMPLE_PLAN_URL);
}

// Überschriften der Anleitung eine Ebene tiefer, damit die Gliederung im Paket stimmt
function nestedGuide(guide) {
  return guide.trim().replace(/^(#+) /gm, "#$1 ");
}

// Baut den Text des KI-Pakets (Markdown).
// - guide: Text der Anleitung (plan-anleitung.md)
// - planSource: unveränderter Inhalt des geltenden Plans (Plandatei)
// - log: Protokoll-Dokument
// - instructions: zusätzliche Anweisungen des Nutzers (darf leer sein)
// - context: { date: "JJJJ-MM-TT", week: Zahl, totalWeeks: Zahl, phaseName: Text, deload: Wahr/Falsch }
export function buildAiPackage({ guide, planSource, log, instructions, context }) {
  const sessions = Object.values(log.sessions)
    .sort((a, b) => a.date.localeCompare(b.date) || a.workoutId.localeCompare(b.workoutId));
  const performance = { currentWeek: log.currentWeek, sessions };
  const deloadText = context.deload ? ", Entlastungswoche" : "";
  const extra = instructions.trim() || "keine";
  const count = `${sessions.length} ${sessions.length === 1 ? "Training" : "Trainings"}`;
  return [
    "# Trainingsplan optimieren",
    "",
    `Stand: ${context.date} · aktuelle Woche ${context.week} von ${context.totalWeeks} (${context.phaseName}${deloadText}) · ${count} im Protokoll.`,
    "",
    "Arbeite nach dem Abschnitt „Auftrag: Plan optimieren“ der Anleitung unten.",
    "",
    "## Zusätzliche Anweisungen des Trainierenden",
    "",
    extra,
    "",
    nestedGuide(guide),
    "",
    "## Aktueller Trainingsplan (Plandatei)",
    "",
    "```json",
    JSON.stringify(planSource, null, 2),
    "```",
    "",
    "## Leistungsdaten (Trainingsprotokoll)",
    "",
    "Einträge je Training, Schlüssel = Übungs-id. Übungen, die nicht mehr im Plan stehen, findest du unter `retiredExercises` im Plan.",
    "",
    "```json",
    JSON.stringify(performance, null, 2),
    "```",
    ""
  ].join("\n");
}

export function aiPackageFilename(date) {
  return `ki-paket-${date}.md`;
}

// Baut den Auftrag „Neuen Plan erstellen“ (Markdown) für jemanden ohne Plan.
// - guide: Text der Anleitung (plan-anleitung.md)
// - examplePlan: Text des Beispielplans (beispielplan.json), unverändert übernommen
// - date: "JJJJ-MM-TT"
// Enthält bewusst keine Protokolldaten.
export function buildCreatePackage({ guide, examplePlan, date }) {
  return [
    "# Neuen Trainingsplan erstellen",
    "",
    `Stand: ${date}`,
    "",
    "Ich möchte einen eigenen Trainingsplan für meine Trainingsplan-App. Arbeite nach dem Abschnitt „Auftrag: Neuen Plan erstellen“ der Anleitung unten: Stelle mir zuerst die Fragen aus dem Fragebogen, fasse meine Angaben zusammen und erstelle den Plan erst nach meiner Bestätigung.",
    "",
    nestedGuide(guide),
    "",
    "## Beispielplan (nur Muster für Format und Aufbau – Inhalte nicht übernehmen)",
    "",
    "```json",
    examplePlan.trim(),
    "```",
    ""
  ].join("\n");
}

export function createPackageFilename(date) {
  return `ki-auftrag-plan-${date}.md`;
}
