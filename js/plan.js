// Plan: prüft eine Plandatei (bzw. den gespeicherten Plan), bereitet ihn einheitlich auf und
// vergleicht ihn mit dem Protokoll. Ergebnis ist das Plan-Modell, mit dem der Rest der App
// arbeitet. Format: docs/datenformate.md, Teil A. Kein DOM, kein Speicherzugriff (der steht in
// log-storage.js). Fehler sind verständliche Meldungen, die die App anzeigt.

import { WEEKDAYS } from "./calendar.js";
import { LOG_APP, LOG_FIELDS, isPlainObject } from "./log.js";

// Erlaubte Zeichen für Kennungen (Einheiten, Übungen, Phasen)
const ID_PATTERN = /^[a-z0-9-]+$/;

// Prüft den Text einer Plandatei. Ergebnis: { raw, plan } (raw = Inhalt der Datei, plan = Plan-Modell)
// oder { error } mit einer verständlichen Meldung.
export function parsePlanFile(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch (error) {
    return { error: "Die Datei ist keine gültige Plandatei (kein JSON)." };
  }
  if (isPlainObject(raw) && raw.app === LOG_APP) {
    return { error: "Das ist eine Sicherung des Protokolls – bitte mit „Wiederherstellen“ einlesen." };
  }
  const result = validatePlan(raw);
  return result.error ? result : { raw, plan: result.plan };
}

// Prüft einen Plan (Inhalt einer Plandatei, auch aus dem Speicher oder einer Sicherung).
// Ergebnis: { plan } oder { error }.
export function validatePlan(raw) {
  try {
    return { plan: preparePlan(raw) };
  } catch (error) {
    // Ein TypeError heißt: ein Teil hat einen ganz anderen Aufbau als erwartet.
    if (error instanceof TypeError) {
      return { error: "Die Plandatei hat nicht den erwarteten Aufbau (siehe docs/datenformate.md, Teil A)." };
    }
    return { error: error.message };
  }
}

// Gleicher Inhalt? (tiefer Vergleich zweier Plandateien, unabhängig von der Reihenfolge der Felder)
export function samePlan(a, b) {
  if (a === b) return true;
  if (Array.isArray(a)) {
    return Array.isArray(b) && a.length === b.length && a.every((item, index) => samePlan(item, b[index]));
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((key) => key in b && samePlan(a[key], b[key]));
  }
  return false;
}

// Vergleicht einen neuen Plan mit dem Protokoll vor dem Laden oder Ersetzen:
// - missing: Übungen mit Einträgen, die im neuen Plan weder Übung noch entfernte Übung sind, als
//   [{ id, name, sessions }] (Name aus dem geltenden Plan bzw. dessen retiredExercises, sonst die id;
//   sessions = Zahl der Trainings mit Eintrag)
// - titleChange: { from, to }, wenn es einen geltenden Plan und Trainings gibt und der Titel abweicht
// Ergebnis: null, wenn nichts auffällt, sonst { missing, titleChange }.
export function compareWithLog(newPlan, currentPlan, log) {
  const sessions = Object.values(log.sessions);
  const counts = new Map();
  for (const session of sessions) {
    for (const exerciseId of Object.keys(session.entries ?? {})) {
      counts.set(exerciseId, (counts.get(exerciseId) ?? 0) + 1);
    }
  }
  const known = new Set(newPlan.retiredExercises.map((exercise) => exercise.id));
  for (const workout of newPlan.workouts) {
    for (const exercise of workout.exercises) known.add(exercise.id);
  }
  const names = new Map();
  for (const exercise of currentPlan?.retiredExercises ?? []) names.set(exercise.id, exercise.name);
  for (const workout of currentPlan?.workouts ?? []) {
    for (const exercise of workout.exercises) names.set(exercise.id, exercise.name);
  }
  const missing = [...counts]
    .filter(([id]) => !known.has(id))
    .map(([id, count]) => ({ id, name: names.get(id) ?? id, sessions: count }))
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
  const titleChange = currentPlan && sessions.length && currentPlan.title !== newPlan.title
    ? { from: currentPlan.title, to: newPlan.title }
    : null;
  return missing.length || titleChange ? { missing, titleChange } : null;
}

// Prüft den Inhalt einer Plandatei und gibt das Plan-Modell zurück:
// - phases: Phasen mit number (1, 2, …), firstWeek, lastWeek, deloadWeek und notes (Textliste, ggf. leer)
// - totalWeeks: Länge des Plans in Wochen
// - workouts: nach Wochentag sortiert; jede Übung mit number ("1", "2", … in der Reihenfolge der
//   Einheit) und phasenabhängigen Werten als Objekt { <phasen-id>: Wert } (auch wenn die Plandatei
//   den Wert nur einmal angibt)
// - retiredExercises: entfernte Übungen (Liste, ggf. leer)
// - source: der unveränderte Inhalt der Plandatei (für Sicherung und „Für KI kopieren“)
// Alle übrigen Inhalte (Titel, Sicherheitsregeln, Hinweise …) bleiben unverändert.
export function preparePlan(raw) {
  if (!isPlainObject(raw)) throw new Error("Die Datei ist kein gültiger Plan.");
  checkRequiredParts(raw);
  checkOverviewTexts(raw);
  const phases = preparePhases(raw.periodization?.phases);
  const retiredExercises = prepareRetiredExercises(raw.retiredExercises);
  const workouts = prepareWorkouts(raw.workouts, phases, retiredExercises);
  return {
    ...raw,
    phases,
    totalWeeks: phases[phases.length - 1].lastWeek,
    workouts,
    retiredExercises,
    source: raw
  };
}

const isText = (value) => typeof value === "string";
const isTextList = (value) => Array.isArray(value) && value.every(isText);
const isObjectList = (value, keys) => Array.isArray(value)
  && value.every((item) => isPlainObject(item) && keys.every((key) => isText(item[key])));

// Pflichtteile der obersten Ebene, die „Sicherheit zuerst“ und „Plan & Progression“ anzeigen
// (docs/datenformate.md, A1). Fehlen sie, würde die Anzeige scheitern – deshalb schon beim Laden.
const REQUIRED_PARTS = {
  title: (value) => isText(value) && value !== "",
  safetyRules: (value) => Array.isArray(value) && value.every((rule) => isPlainObject(rule)
    && isText(rule.title) && (rule.text === undefined || isText(rule.text)) && isTextList(rule.subItems)),
  "periodization.deloadNote": isText,
  "workoutGeneralNotes.breaks": isText,
  "workoutGeneralNotes.tempoNotation": isText,
  phaseProgressionRules: isTextList
};

function checkRequiredParts(raw) {
  for (const [path, isValid] of Object.entries(REQUIRED_PARTS)) {
    const value = path.split(".").reduce((part, key) => (isPlainObject(part) ? part[key] : undefined), raw);
    if (!isValid(value)) {
      throw new Error(`Die Angabe „${path}“ fehlt in der Plandatei oder hat nicht die erwartete Form (siehe docs/datenformate.md, Teil A).`);
    }
  }
}

// Übergreifende Planteile, die in „Plan & Progression“ angezeigt werden. Alle sind freiwillig;
// stehen sie in der Plandatei, müssen sie die erwartete Form haben.
const OVERVIEW_TEXTS = {
  basicIdea: isText,
  assumptions: isTextList,
  weeklySchedule: (value) => isObjectList(value, ["day", "content"]),
  weeklyScheduleNotes: isTextList,
  badDayTrafficLightRules: (value) => isObjectList(value, ["level", "condition", "action"]),
  // weitere Themen mit eigener Überschrift: [{ title, items[] }]
  notes: (value) => Array.isArray(value)
    && value.every((note) => isPlainObject(note) && isText(note.title) && isTextList(note.items)),
  // Kennzahlen: metric Pflicht, start, goal und ifStalled freiwillig
  metrics: (value) => isObjectList(value, ["metric"])
    && value.every((metric) => ["start", "goal", "ifStalled"].every((key) => metric[key] === undefined || isText(metric[key]))),
  finalNote: isText
};

function checkOverviewTexts(raw) {
  for (const [key, isValid] of Object.entries(OVERVIEW_TEXTS)) {
    if (raw[key] !== undefined && !isValid(raw[key])) {
      throw new Error(`Die Angabe „${key}“ in der Plandatei hat nicht die erwartete Form (siehe docs/datenformate.md, Teil A).`);
    }
  }
}

// Entfernte Übungen: [{ id, name, retired? }]. Ihre IDs sind gesperrt, damit sie nie für eine
// andere Übung wiederverwendet werden (das Protokoll hängt an der ID).
function prepareRetiredExercises(list) {
  if (list === undefined) return [];
  if (!Array.isArray(list)) throw new Error("Die entfernten Übungen (retiredExercises) in der Plandatei müssen eine Liste sein.");
  const ids = new Set();
  for (const exercise of list) {
    if (!isPlainObject(exercise) || !ID_PATTERN.test(exercise.id ?? "") || !isText(exercise.name) || !exercise.name) {
      throw new Error("Ein Eintrag in retiredExercises (Plandatei) braucht eine gültige id und einen name.");
    }
    if (exercise.retired !== undefined && !isText(exercise.retired)) {
      throw new Error(`Das Datum (retired) der entfernten Übung „${exercise.id}“ muss ein Text sein.`);
    }
    if (ids.has(exercise.id)) throw new Error(`Die Kennung „${exercise.id}“ steht in retiredExercises doppelt.`);
    ids.add(exercise.id);
  }
  return list;
}

function preparePhases(list) {
  if (!Array.isArray(list) || !list.length) {
    throw new Error("Die Plandatei enthält keine Phasen (periodization.phases).");
  }
  let expectedFirstWeek = 1;
  return list.map((phase, index) => {
    const number = index + 1;
    if (!ID_PATTERN.test(phase.id ?? "")) {
      throw new Error(`Die Kennung (id) von Phase ${number} fehlt in der Plandatei oder ist ungültig.`);
    }
    const weeksValid = Number.isInteger(phase.firstWeek)
      && Number.isInteger(phase.lastWeek)
      && phase.firstWeek === expectedFirstWeek
      && phase.lastWeek >= phase.firstWeek;
    if (!weeksValid) {
      throw new Error(`Die Wochen von Phase ${number} in der Plandatei sind ungültig: Die Phasen müssen lückenlos bei Woche 1 beginnen.`);
    }
    const deloadValid = phase.deloadWeek === undefined
      || (Number.isInteger(phase.deloadWeek) && phase.deloadWeek >= phase.firstWeek && phase.deloadWeek <= phase.lastWeek);
    if (!deloadValid) {
      throw new Error(`Die Entlastungswoche (deloadWeek) von Phase ${number} liegt in der Plandatei nicht innerhalb der Phase.`);
    }
    if (phase.notes !== undefined && !isTextList(phase.notes)) {
      throw new Error(`Die Hinweise (notes) von Phase ${number} in der Plandatei müssen eine Textliste sein.`);
    }
    expectedFirstWeek = phase.lastWeek + 1;
    return { ...phase, number, notes: phase.notes ?? [] };
  });
}

function prepareWorkouts(list, phases, retiredExercises) {
  if (!Array.isArray(list) || !list.length) {
    throw new Error("Die Plandatei enthält keine Trainingseinheiten.");
  }
  const workoutIds = new Set();
  const days = new Set();
  const exerciseIds = new Set();
  const retiredIds = new Set(retiredExercises.map((exercise) => exercise.id));
  const workouts = list.map((workout) => {
    if (!ID_PATTERN.test(workout.id ?? "")) {
      throw new Error(`Die Kennung (id) für ${workout.title} fehlt in der Plandatei oder ist ungültig.`);
    }
    if (workoutIds.has(workout.id)) throw new Error(`Die Kennung „${workout.id}“ ist in der Plandatei doppelt vergeben.`);
    workoutIds.add(workout.id);
    if (!isText(workout.title) || !workout.title) {
      throw new Error(`Der Titel (title) der Einheit „${workout.id}“ fehlt in der Plandatei.`);
    }
    if (!WEEKDAYS[workout.day]) {
      throw new Error(`Der Trainingstag (day) für ${workout.title} fehlt in der Plandatei oder ist ungültig (Mo, Di, Mi, Do, Fr, Sa, So).`);
    }
    if (days.has(workout.day)) throw new Error(`Für ${workout.day} ist in der Plandatei mehr als eine Einheit eingetragen.`);
    days.add(workout.day);
    if (!isValidWarmup(workout.warmup)) {
      throw new Error(`Das Aufwärmen (warmup) für ${workout.title} ist ungültig: erwartet { duration, steps } mit mindestens einem Schritt.`);
    }
    if (!Array.isArray(workout.exercises)) {
      throw new Error(`Die Übungen (exercises) für ${workout.title} fehlen in der Plandatei.`);
    }
    const exercises = workout.exercises.map((exercise, index) => ({
      ...prepareExercise(exercise, phases, exerciseIds, retiredIds),
      // Die Nummer ergibt sich aus der Reihenfolge – Verschieben braucht kein Umnummerieren.
      number: String(index + 1)
    }));
    return { ...workout, exercises };
  });
  // Montag zuerst, Sonntag zuletzt
  const order = (workout) => (WEEKDAYS[workout.day].number + 6) % 7;
  return workouts.sort((a, b) => order(a) - order(b));
}

// Aufwärmen: { duration: Text, steps: [Schritt, …] } mit mindestens einem Schritt.
// Schritt = Text oder Gruppe { title: Text, items: [Text, …] } mit mindestens einem Punkt.
function isValidWarmup(warmup) {
  const isText = (value) => typeof value === "string" && value !== "";
  const isStep = (step) => isText(step)
    || (isPlainObject(step) && isText(step.title)
      && Array.isArray(step.items) && step.items.length > 0 && step.items.every(isText));
  return isPlainObject(warmup)
    && isText(warmup.duration)
    && Array.isArray(warmup.steps) && warmup.steps.length > 0
    && warmup.steps.every(isStep);
}

function prepareExercise(exercise, phases, exerciseIds, retiredIds) {
  if (!ID_PATTERN.test(exercise.id ?? "")) {
    throw new Error(`Die Kennung (id) für ${exercise.name} fehlt in der Plandatei oder ist ungültig.`);
  }
  if (exerciseIds.has(exercise.id)) throw new Error(`Die Kennung „${exercise.id}“ ist in der Plandatei doppelt vergeben.`);
  if (retiredIds.has(exercise.id)) {
    throw new Error(`Die Kennung „${exercise.id}“ gehört zu einer entfernten Übung (retiredExercises) und darf nicht wiederverwendet werden.`);
  }
  exerciseIds.add(exercise.id);
  if (typeof exercise.name !== "string" || !exercise.name) {
    throw new Error(`Der Name der Übung „${exercise.id}“ fehlt in der Plandatei.`);
  }

  const fields = exercise.log?.fields;
  const validFields = Array.isArray(fields)
    && fields.every((field) => LOG_FIELDS.includes(field))
    && new Set(fields).size === fields.length
    && !(fields.includes("weight") && fields.includes("addedWeight"));
  if (!validFields) {
    throw new Error(`Die Erfassungsfelder (log.fields) für ${exercise.name} fehlen in der Plandatei oder sind ungültig.`);
  }
  if (exercise.log.step !== undefined && !(typeof exercise.log.step === "number" && exercise.log.step > 0)) {
    throw new Error(`Die Schrittweite (log.step) für ${exercise.name} in der Plandatei muss eine Zahl größer 0 sein.`);
  }
  for (const key of ["rest", "rpe", "why", "instructionsNote"]) {
    if (exercise[key] !== undefined && typeof exercise[key] !== "string") {
      throw new Error(`Die Angabe „${key}“ für ${exercise.name} in der Plandatei muss ein Text sein.`);
    }
  }

  return {
    ...exercise,
    phaseProgression: byPhase(exercise.phaseProgression, phases, isText,
      (phase) => `Die Progression für ${exercise.name} in Phase ${phase.number} fehlt in der Plandatei.`),
    tempo: byPhase(exercise.tempo ?? "", phases, isText,
      (phase) => `Das Tempo für ${exercise.name} in Phase ${phase.number} fehlt in der Plandatei.`),
    instructions: byPhase(exercise.instructions ?? [], phases, (value) => value === undefined || isTextList(value),
      (phase) => `Die Ablaufschritte (instructions) für ${exercise.name} in Phase ${phase.number} sind ungültig.`)
  };
}

// Phasenabhängiger Wert: entweder ein Wert für alle Phasen oder ein Objekt mit einem Wert je
// Phasen-id. Ergebnis ist immer ein Objekt { <phasen-id>: Wert }; fehlende Ablaufschritte
// einer Phase werden zur leeren Liste.
function byPhase(value, phases, isValid, message) {
  const result = {};
  for (const phase of phases) {
    const phaseValue = isPlainObject(value) ? value[phase.id] : value;
    if (!isValid(phaseValue)) throw new Error(message(phase));
    result[phase.id] = phaseValue ?? [];
  }
  return result;
}
