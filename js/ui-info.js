// Oberfläche: aufklappbare Infokarten „Sicherheit zuerst“ und „Plan & Progression“ (vollständiger
// übergreifender Plan).

import { makeElement } from "./dom.js";
import { phaseWeeks } from "./format.js";

const elements = {
  safetyRules: document.querySelector("#safety-rules"),
  planDetails: document.querySelector("#plan-details")
};

export function renderSafetyRules(rules) {
  elements.safetyRules.replaceChildren(...rules.map((rule) => {
    const section = makeElement("section", "rule");
    section.append(makeElement("h3", "", rule.title));
    if (rule.text) section.append(makeElement("p", "", rule.text));
    if (rule.subItems.length) section.append(makeList(rule.subItems));
    return section;
  }));
}

// Vollständiger übergreifender Plan (Lesefassung): Grundidee, Annahmen, Wochenverteilung, Phasen,
// Progression, Ampelregel, weitere Themen (notes), Kennzahlen. Freiwillige Teile fehlen ganz, wenn
// sie nicht im Plan stehen. Nur die Überschriften stehen im Code, alle Inhalte kommen aus dem Plan.
export function renderPlanDetails(plan) {
  // Bedienhinweis (kein Trainingsinhalt): Die Woche zählt nicht der Kalender, sondern der Nutzer.
  const weekHint = makeElement("p", "", "Die Woche zählst du selbst weiter („+“ oben neben der Woche), sobald du für die nächste bereit bist. Die Phase folgt der Woche.");

  const phases = plan.phases.map((phase) => {
    const section = makeElement("section", "rule");
    const deload = phase.deloadWeek === undefined ? "" : ` · Entlastung W${phase.deloadWeek}`;
    section.append(makeElement("h3", "", `${phase.number} ${phase.name} · ${phaseWeeks(phase)}${deload}`));
    if (phase.notes.length) section.append(makeList(phase.notes));
    return section;
  });
  const progression = [
    plan.periodization.deloadNote,
    plan.workoutGeneralNotes.breaks,
    plan.workoutGeneralNotes.tempoNotation,
    ...plan.phaseProgressionRules
  ];
  const schedule = (plan.weeklySchedule ?? []).map((item) => `${item.day}: ${item.content}`);
  const trafficLight = (plan.badDayTrafficLightRules ?? [])
    .map((rule) => `${rule.level}: ${rule.condition} → ${rule.action}`);
  const notes = (plan.notes ?? []).flatMap((note) => group(note.title, makeList(note.items)));
  const metrics = (plan.metrics ?? []).map((metric) => {
    const section = makeElement("section", "rule");
    const values = [
      metric.start ? `Start: ${metric.start}` : "",
      metric.goal ? `Ziel: ${metric.goal}` : ""
    ].filter(Boolean).join(" · ");
    section.append(makeElement("h3", "", metric.metric));
    if (values) section.append(makeElement("p", "metric-values", values));
    if (metric.ifStalled) section.append(makeElement("p", "", `Bei Stagnation: ${metric.ifStalled}`));
    return section;
  });

  elements.planDetails.replaceChildren(
    weekHint,
    ...group("Grundidee", paragraph(plan.basicIdea)),
    ...group("Annahmen", makeList(plan.assumptions ?? [])),
    ...group("Wochenverteilung", makeList([...schedule, ...(plan.weeklyScheduleNotes ?? [])])),
    ...group("Phasen", ...phases),
    ...group("Progression", makeList(progression)),
    ...group("Schlechte Tage: Ampelregel", makeList(trafficLight)),
    ...notes,
    ...group("Kennzahlen", ...metrics),
    ...group("", paragraph(plan.finalNote))
  );
}

// Überschrift mit Inhalt – oder nichts, wenn der Inhalt leer ist.
function group(title, ...children) {
  const content = children.filter((child) => child && child.childNodes.length);
  if (!content.length) return [];
  return title ? [makeElement("h3", "", title), ...content] : content;
}

function paragraph(text) {
  return text ? makeElement("p", "", text) : null;
}

function makeList(items) {
  const list = makeElement("ul");
  for (const item of items) {
    if (item) list.append(makeElement("li", "", item));
  }
  return list;
}
