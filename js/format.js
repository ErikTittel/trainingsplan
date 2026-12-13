// Anzeigeformate: macht aus Plan- und Protokollwerten kurze Texte für die Oberfläche.
// Rein rechnerisch – kein DOM. Alle Kürzel, die hier entstehen, erklärt die Infokarte
// „Kürzel & Bedienung“ in index.html.

import { DEFAULT_POWER, POWER_LEVELS } from "./log.js";
import { isDeloadWeek, phaseForWeek } from "./calendar.js";

// Darstellung der Power-Stufen (Reihenfolge und Standard: POWER_LEVELS/DEFAULT_POWER in log.js)
export const POWER_DISPLAY = {
  weak: { symbol: "🥵", label: "schwach" },
  ok: { symbol: "🙂", label: "ok" },
  strong: { symbol: "💪", label: "stark" }
};

// Bewegungsphasen der Tempo-Schreibweise "3-1-1-0"
const TEMPO_STEPS = ["Absenken", "Pause unten", "Anheben", "Pause oben"];
// Tempo wie "3-1-1" oder "2-1-X" (X = explosiv), 3 oder 4 Stellen
const TEMPO_PATTERN = /^[\dX]+(?:-[\dX]+){2,3}$/i;

export function powerDisplay(power) {
  return POWER_DISPLAY[power] ?? POWER_DISPLAY[DEFAULT_POWER];
}

// Legendentext: "🥵 schwach · 🙂 ok · 💪 stark"
export function powerLegend() {
  return POWER_LEVELS.map((level) => `${POWER_DISPLAY[level].symbol} ${POWER_DISPLAY[level].label}`).join(" · ");
}

// Zahl in deutscher Schreibweise: 82.5 → "82,5"
export function formatNumber(value) {
  return String(value).replace(".", ",");
}

export function phaseLabel(phase) {
  return `Phase ${phase.number}`;
}

// Wochenbereich einer Phase, z. B. "W1–4"
export function phaseWeeks(phase) {
  return `W${phase.firstWeek}–${phase.lastWeek}`;
}

// Kopf: eingestellte Woche (1 … totalWeeks) und darunter ihre Phase, z. B.
// { week: "Woche 8 von 12", phase: "Phase 2 · Entlastungswoche" }.
export function describeWeek(plan, week) {
  const deload = isDeloadWeek(plan.phases, week) ? " · Entlastungswoche" : "";
  return {
    week: `Woche ${week} von ${plan.totalWeeks}`,
    phase: `${phaseLabel(phaseForWeek(plan.phases, week))}${deload}`
  };
}

// Screenreader-Beschriftung der Knöpfe „−“ und „+“ neben der Woche.
export function weekButtonLabels(week, totalWeeks) {
  return {
    back: week > 1 ? `Zurück zu Woche ${week - 1}` : "Woche zurück",
    forward: week < totalWeeks ? `Woche ${week + 1} starten` : "Woche weiter"
  };
}

// "Einheit 1 – Zug und Hüfte" → "Zug und Hüfte" (für die Tagesknöpfe)
export function shortWorkoutTitle(title) {
  return title.replace(/^Einheit \d+\s*[–-]\s*/, "");
}

// Kürzt wiederkehrende Begriffe nur für die Anzeige (der Plan bleibt unverändert).
export function abbreviate(text) {
  return text.replace(/\/Seite/g, "/S.");
}

// Macht aus "3-1-1" die Kurzform "↓3 · 1 · ↑1" und eine Langform für Screenreader.
// Wörter wie "explosiv" bleiben unverändert.
export function formatTempo(tempo) {
  if (!tempo) return { short: "", long: "" };
  if (!TEMPO_PATTERN.test(tempo)) return { short: tempo, long: tempo };
  const values = tempo.toUpperCase().split("-");
  let short = `↓${values[0]} · ${values[1]} · ↑${values[2]}`;
  if (values.length > 3) short += ` · ${values[3]}`;
  const steps = values.map((value, index) => {
    const stepName = TEMPO_STEPS[index];
    return value === "X" ? `${stepName} explosiv` : `${stepName} ${value} s`;
  });
  return { short, long: `Tempo: ${steps.join(", ")}` };
}

// Kurzform eines Protokolleintrags, z. B. "10 Wdh. · 80 kg 🙂", "5 Wdh. · +5 kg 💪",
// "4 Wdh. · 30 s 🙂", "40 s · 10 kg 🙂". Die Wiederholungen stehen immer zuerst.
// logSpec = log-Angabe der Übung aus dem Plan. Ergebnis: { text, spoken } (spoken für Screenreader).
export function formatEntry(entry, logSpec) {
  const parts = [];
  const spoken = [];
  if (entry.reps !== undefined) {
    parts.push(`${entry.reps} Wdh.`);
    spoken.push(`${entry.reps} Wiederholungen`);
  }
  if (entry.seconds !== undefined) {
    parts.push(`${entry.seconds} s`);
    spoken.push(`${entry.seconds} Sekunden`);
  }
  if (entry.weight !== undefined) {
    const prefix = logSpec.fields.includes("addedWeight") ? "+" : "";
    parts.push(`${prefix}${formatNumber(entry.weight)} kg`);
    spoken.push(`${prefix}${formatNumber(entry.weight)} Kilogramm`);
  }
  const values = parts.join(" · ");
  const power = powerDisplay(entry.power);
  return {
    text: values ? `${values} ${power.symbol}` : power.symbol,
    spoken: [...spoken, `Power ${power.label}`].join(", ")
  };
}

// Sollwert der Wiederholungen aus der Vorgabe einer Phase (Verfassung III: allgemeine Regel, keine
// Planinhalte). Regel 1: das erste "S×A" bzw. "S×A–B" (× oder x, – oder -), dessen Zahl nicht
// direkt (auch mit Leerzeichen) von s, m, % oder kg gefolgt wird. Regel 2: das erste "A Wdh."
// bzw. "A–B Wdh.". Ergebnis: { low, text } (z. B. { low: 10, text: "10–12" }) oder null.
export function repsTarget(progression) {
  if (typeof progression !== "string") return null;
  const unit = /^\s*(?:%|(?:s|m|kg)(?![\p{L}\d]))/u;
  for (const match of progression.matchAll(/(\d+)\s*[×x]\s*(\d+)(?:\s*[–-]\s*(\d+))?/g)) {
    if (unit.test(progression.slice(match.index + match[0].length))) continue;
    return targetRange(match[2], match[3]);
  }
  const match = progression.match(/(\d+)(?:\s*[–-]\s*(\d+))?\s*Wdh\b/);
  return match ? targetRange(match[1], match[2]) : null;
}

function targetRange(first, second) {
  return { low: Number(first), text: second === undefined ? first : `${first}–${second}` };
}

// Beschriftung eines Trainings: "W5 · 09.11." (+ "Entl." in einer Entlastungswoche).
// Die Woche entfällt, wenn das Training außerhalb des Plans lag.
export function trainingDetail(session, totalWeeks) {
  const [, month, day] = session.date.split("-");
  const parts = [];
  if (Number.isInteger(session.week) && session.week >= 1 && session.week <= totalWeeks) {
    parts.push(`W${session.week}`);
  }
  parts.push(`${day}.${month}.`);
  if (session.deload) parts.push("Entl.");
  return parts.join(" · ");
}

// Text der Rückfrage vor dem Laden oder Ersetzen eines Plans (conflicts: Ergebnis von
// compareWithLog in plan.js).
export function describePlanChange(conflicts) {
  const lines = ["Der neue Plan passt nicht ganz zu deinem Protokoll:"];
  if (conflicts.titleChange) {
    lines.push(`• Anderer Plan: „${conflicts.titleChange.to}“ statt „${conflicts.titleChange.from}“.`);
  }
  if (conflicts.missing.length) {
    lines.push("• Zu diesen Übungen gibt es Einträge, die im neuen Plan fehlen:");
    for (const item of conflicts.missing) {
      lines.push(`   – ${item.name} (${item.sessions} ${item.sessions === 1 ? "Training" : "Trainings"})`);
    }
  }
  lines.push("", "Die Einträge bleiben gespeichert. Plan trotzdem laden?");
  return lines.join("\n");
}

// „geladen am 13.12.2026“ aus einem ISO-Zeitstempel (null/ungültig → null)
export function formatLoadedDate(isoTimestamp) {
  const date = isoTimestamp ? new Date(isoTimestamp) : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
}

// „Titel“ (Stand: 12. Oktober 2026) – ein Plan in einer Rückfrage
export function describePlanLine(rawPlan) {
  const title = typeof rawPlan.title === "string" ? rawPlan.title : "ohne Titel";
  const created = typeof rawPlan.created === "string" && rawPlan.created ? ` (Stand: ${rawPlan.created})` : "";
  return `„${title}“${created}`;
}
