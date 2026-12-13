// Einstieg und Steuerung der App.
// Hält den Zustand, reagiert auf Aktionen der Oberfläche und stößt das Neuzeichnen an.
// Fachlogik steht in calendar.js, plan.js und log.js, der Speicherzugriff in log-storage.js,
// die Darstellung in den ui-*.js-Modulen. Überblick: docs/architektur.md.

import { compareWithLog, parsePlanFile, samePlan, validatePlan } from "./plan.js";
import { clampWeek, initialWeek, isDeloadWeek, localDate, nextWorkout, phaseForWeek } from "./calendar.js";
import {
  currentSession, emptyLog, ensureCurrentWeek, exportLog, lastEntry, markExported, mergeLog,
  parseImport, removeEntry, restoreEntry, setCurrentWeek, setEntry, validCurrentWeek, validateEntry
} from "./log.js";
import { loadLog, loadPlans, loadViewState, savePlans, saveLog, saveViewState, setAsidePlan } from "./log-storage.js";
import {
  describePlanChange, describePlanLine, describeWeek, formatLoadedDate, phaseLabel, weekButtonLabels
} from "./format.js";
import {
  findCard, focusWeekButton, hideUndo, renderDayNavigation, renderLegend, renderPhaseNavigation,
  renderProgress, renderWeekControl, renderWorkout, setupWarmup, showUndo
} from "./ui-workout.js";
import { flashSaved, renderExerciseCard, updateCardSummary } from "./ui-exercise.js";
import { panelId, renderLogPanel } from "./ui-log-panel.js";
import { renderPlanDetails, renderSafetyRules } from "./ui-info.js";
import { deliverFile, renderBackup, setupBackup, showBackupResult } from "./ui-backup.js";
import {
  aiPackageFilename, buildAiPackage, buildCreatePackage, createPackageFilename, loadExamplePlan, loadGuide
} from "./ai-package.js";
import { copyText, setupAiCopy, showAiResult, showCreateResult } from "./ui-ai.js";
import { askConfirm, renderPlanInfo, setupPlanLoad, showPlanMessage, showPlanMode } from "./ui-plan.js";

// So lange wird nach dem Löschen „Rückgängig“ angeboten (Millisekunden)
const UNDO_MS = 6000;
// Verzögerung, bevor die Scrollposition gespeichert wird (Millisekunden)
const SCROLL_SAVE_DELAY_MS = 300;

// Titel in der Kopfzeile, solange kein Plan geladen ist
const APP_NAME = "Trainingsplan";
// Meldung, wenn der Plan nicht gespeichert werden konnte
const PLAN_NOT_SAVED_TEXT = "Plan nur bis zum Schließen der App geladen – auf diesem Gerät kann gerade nichts gespeichert werden.";

const elements = {
  title: document.querySelector("#plan-title"),
  logMessage: document.querySelector("#log-message"),
  error: document.querySelector("#load-error")
};

// Zustand der App. Dauerhaft gespeichert werden das Protokoll (state.log) und der geladene Plan
// (state.planRecord, state.previousRecord); der Anzeigezustand
// (Einheit, Phase, offene Übung, Aufwärmen, Scrollposition) wird nur für denselben Tag gemerkt.
const state = {
  plan: null,            // Plan-Modell aus plan.js (null = kein gültiger Plan geladen: Ladeansicht)
  planRecord: null,      // geltender Plan als gespeicherter Eintrag { loadedAt, plan: Inhalt der Plandatei }
  previousRecord: null,  // vorheriger Plan (gleiche Form) oder null
  workoutId: null,       // gewählte Einheit
  phaseId: null,         // gewählte Phase (für Vorgabe, Tempo, Ablauf)
  openExerciseId: null,  // Übung mit offenem Protokollbereich – höchstens eine
  warmupOpen: true,      // Aufwärmblock aufgeklappt?
  log: emptyLog(),       // Trainingsprotokoll
  guide: null,           // Text von plan-anleitung.md für „Für KI kopieren“ (null = noch nicht geladen)
  examplePlan: null,     // Text von beispielplan.json für „Plan mit KI erstellen“ (null = noch nicht geladen)
  logWritable: true,     // false, wenn das Protokoll nicht gespeichert werden darf/kann
  logBlockedText: "",    // Meldung, warum nicht gespeichert wird
  logNotice: "",         // Meldung zum Protokoll beim Start (auch in der Ladeansicht gezeigt)
  logStatus: "leer",     // Ergebnis von loadLog beim Start
  undoTimer: null        // läuft, solange „Rückgängig“ angeboten wird
};

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

function start() {
  // Hinweis aus index.html für den Fall, dass die Module nicht starten – hier sind sie gestartet.
  document.querySelector("#start-failed")?.remove();
  try {
    state.logStatus = openLog();
    setupWarmup((open) => {
      state.warmupOpen = open;
      saveView();
    });
    setupBackup({ onExport: exportBackup, onImport: importBackup });
    setupAiCopy({ onCopy: copyForAi, onCreate: copyForNewPlan });
    setupPlanLoad({ onFile: loadPlanFile, onRestorePrevious: restorePreviousPlan });
    // Vorab laden, damit „Für KI kopieren“ ohne Warten in die Zwischenablage schreiben kann
    loadGuide().then((text) => { state.guide = text; }).catch(() => {});
    loadExamplePlan().then((text) => { state.examplePlan = text; }).catch(() => {});
    setupViewSaving();

    const problem = openStoredPlan();
    if (state.plan) {
      const failure = tryShowPlan({ restore: true });
      if (failure) {
        setAsidePlan();
        showEmptyView(failure);
      }
    } else {
      showEmptyView(problem);
    }
  } catch (error) {
    elements.error.hidden = false;
    elements.error.textContent = error.message;
  }
}

function openLog() {
  const { log, status } = loadLog();
  state.log = log;
  if (status === "zu-neu") {
    state.logWritable = false;
    state.logBlockedText = "Das Protokoll stammt aus einer neueren App-Version. Bitte die App aktualisieren – bis dahin wird nichts gespeichert.";
  } else if (status === "nicht-verfuegbar") {
    state.logWritable = false;
    state.logBlockedText = "Auf diesem Gerät kann gerade nichts gespeichert werden. Der Plan funktioniert weiter.";
  }
  state.logNotice = state.logBlockedText;
  if (status === "defekt") state.logNotice = "Das gespeicherte Protokoll war unlesbar und wurde beiseitegelegt.";
  showLogMessage(state.logNotice);
  return status;
}

// Liest den gespeicherten Plan. Ist er gültig, wird er zum geltenden Plan (state.plan). Ist er
// unlesbar oder ungültig, wird er beiseitegelegt und die Ladeansicht erscheint; Ergebnis ist dann
// die Meldung dafür (sonst leer).
function openStoredPlan() {
  const stored = loadPlans();
  state.previousRecord = stored.previous;
  if (stored.broken) {
    return "Der gespeicherte Plan war unlesbar und wurde beiseitegelegt. Bitte lade einen korrigierten Plan.";
  }
  if (!stored.current) return "";
  const result = validatePlan(stored.current.plan);
  if (result.error) {
    setAsidePlan();
    return `Der gespeicherte Plan ist ungültig: ${result.error} Bitte lade einen korrigierten Plan.`;
  }
  state.plan = result.plan;
  state.planRecord = stored.current;
  return "";
}

// Zeigt den Plan; wirft das Zeichnen einen Fehler, fällt die App auf die Ladeansicht zurück
// (state.plan = null). Ergebnis: leer bei Erfolg, sonst die Meldung für die Ladeansicht.
function tryShowPlan(options) {
  try {
    showPlan(options);
    return "";
  } catch (error) {
    state.plan = null;
    state.planRecord = null;
    return `Der Plan konnte nicht angezeigt werden (${error.message}). Bitte lade einen korrigierten Plan.`;
  }
}

// Meldung zu „Plan laden“: in der Ladeansicht bzw. Karte „Mein Plan“ und – mit Plan – zusätzlich
// in der Meldungszeile über den Übungen, damit sie auch bei zugeklappter Karte sichtbar ist.
function announcePlan(text) {
  showPlanMessage(text);
  if (state.plan) showLogMessage(text || state.logNotice);
}

// Ladeansicht: kein Plan. Das Protokoll bleibt unangetastet (auch kein Startwert der Woche).
function showEmptyView(message) {
  elements.title.textContent = APP_NAME;
  showPlanMode(false);
  showPlanInfo();
  showBackup();
  // Ohne Plan wäre „Der Plan funktioniert weiter“ irreführend
  const notice = state.logStatus === "nicht-verfuegbar"
    ? "Auf diesem Gerät kann gerade nichts gespeichert werden."
    : state.logNotice;
  showPlanMessage([message, notice].filter(Boolean).join(" "));
}

// Einheitenansicht mit dem geltenden Plan. Gewählt sind die Phase der eingestellten Woche und die
// bisher gewählte Einheit (gibt es sie nicht: die heutige bzw. nächste); kein Protokollbereich ist
// offen, das Aufwärmen ist offen. Mit restore wird zusätzlich der Anzeigezustand desselben Tages
// übernommen (nur beim Start).
function showPlan({ restore = false } = {}) {
  const { plan } = state;
  // Noch keine eingestellte Woche: Startwert aus dem Startdatum. Ein unlesbarer Stand wird dabei
  // nicht überschrieben – das passiert erst bei einer Eingabe.
  const weekAdded = ensureCurrentWeek(state.log, initialWeek(plan.startDate, plan.totalWeeks));
  if (weekAdded && state.logWritable && state.logStatus !== "defekt") {
    saveLog(state.log); // klappt das nicht, gilt der Startwert nur bis zum nächsten Start
  }
  elements.title.textContent = plan.title;
  state.phaseId = phaseForWeek(plan.phases, currentWeek()).id;
  if (!plan.workouts.some((workout) => workout.id === state.workoutId)) {
    state.workoutId = nextWorkout(plan.workouts).id;
  }
  state.openExerciseId = null;
  state.warmupOpen = true;
  const restored = restore ? restoreView() : null;

  showPlanMode(true);
  showWeek();
  showDayNavigation();
  showPhaseNavigation();
  showWorkout();
  renderSafetyRules(plan.safetyRules);
  renderPlanDetails(plan);
  showPlanInfo();
  showBackup();
  if (restored) requestAnimationFrame(() => window.scrollTo(0, restored.scrollY));
  else saveView();
}

// ---------------------------------------------------------------------------
// Anzeigezustand für denselben Tag (z. B. nachdem iOS die App beendet hat)
// ---------------------------------------------------------------------------

// Übernimmt den gemerkten Zustand, wenn er von heute ist und die IDs im Plan noch existieren.
// Gibt ihn zurück (für die Scrollposition) oder null.
function restoreView() {
  const view = loadViewState();
  if (!view || view.date !== localDate()) return null;
  const { plan } = state;
  const workout = plan.workouts.find((item) => item.id === view.workoutId);
  if (workout) {
    state.workoutId = workout.id;
    if (workout.exercises.some((exercise) => exercise.id === view.openExerciseId)) {
      state.openExerciseId = view.openExerciseId;
    }
  }
  if (plan.phases.some((phase) => phase.id === view.phaseId)) state.phaseId = view.phaseId;
  if (typeof view.warmupOpen === "boolean") state.warmupOpen = view.warmupOpen;
  history.scrollRestoration = "manual";
  return { scrollY: Number.isFinite(view.scrollY) ? view.scrollY : 0 };
}

function saveView() {
  if (!state.plan) return;
  saveViewState({
    date: localDate(),
    workoutId: state.workoutId,
    phaseId: state.phaseId,
    openExerciseId: state.openExerciseId,
    warmupOpen: state.warmupOpen,
    scrollY: Math.round(window.scrollY)
  });
}

function setupViewSaving() {
  let timer = null;
  window.addEventListener("scroll", () => {
    clearTimeout(timer);
    timer = setTimeout(saveView, SCROLL_SAVE_DELAY_MS);
  }, { passive: true });
  window.addEventListener("pagehide", saveView);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveView();
  });
}

// ---------------------------------------------------------------------------
// Bildschirm wachhalten, solange die App sichtbar ist (wo das Gerät es erlaubt)
// ---------------------------------------------------------------------------

let wakeLock = null;
let wakeLockPending = false;

async function keepScreenOn() {
  if (!navigator.wakeLock || document.visibilityState !== "visible") return;
  if (wakeLockPending || (wakeLock && !wakeLock.released)) return;
  wakeLockPending = true;
  try {
    wakeLock = await navigator.wakeLock.request("screen");
  } catch (error) {
    // Nicht erlaubt (z. B. ohne Nutzeraktion oder im Stromsparmodus) – stillschweigend weiter.
  } finally {
    wakeLockPending = false;
  }
}

// ---------------------------------------------------------------------------
// Anzeige
// ---------------------------------------------------------------------------

// Vom Nutzer eingestellte Woche, begrenzt auf den Plan (der Plan kann kürzer geworden sein).
function currentWeek() {
  return clampWeek(validCurrentWeek(state.log.currentWeek)?.number ?? 1, state.plan.totalWeeks);
}

function currentWorkout() {
  return state.plan.workouts.find((workout) => workout.id === state.workoutId);
}

// Kopf mit Woche, Phase und den Knöpfen „−“/„+“.
function showWeek() {
  const { plan } = state;
  const week = currentWeek();
  const labels = weekButtonLabels(week, plan.totalWeeks);
  renderWeekControl({
    ...describeWeek(plan, week),
    canBack: week > 1,
    canForward: week < plan.totalWeeks,
    backLabel: labels.back,
    forwardLabel: labels.forward
  }, changeWeek);
}

// „−“/„+“: Woche um eins zurück bzw. weiter. Die Phase der neuen Woche wird gewählt; offene Übung
// und Aufwärmen bleiben wie beim Phasenwechsel. Kann nicht gespeichert werden, bleibt alles beim Alten.
function changeWeek(delta) {
  if (!ensureWritable()) return;
  const { plan } = state;
  const next = clampWeek(currentWeek() + delta, plan.totalWeeks);
  if (next === currentWeek()) return;
  setCurrentWeek(state.log, next);
  if (!commitLog()) {
    showWeek();
    return;
  }
  cancelUndo();
  state.phaseId = phaseForWeek(plan.phases, next).id;
  showWeek();
  showPhaseNavigation();
  showWorkout();
  focusWeekButton(delta);
  saveView();
}

function showDayNavigation() {
  renderDayNavigation(state.plan.workouts, state.workoutId, (workoutId) => {
    cancelUndo();
    state.workoutId = workoutId;
    state.openExerciseId = null;
    state.warmupOpen = true;
    showDayNavigation();
    showWorkout();
    saveView();
  });
}

function showPhaseNavigation() {
  renderPhaseNavigation(state.plan.phases, state.phaseId, (phaseId) => {
    cancelUndo();
    state.phaseId = phaseId;
    showPhaseNavigation();
    showWorkout();
    saveView();
  });
}

// Baut die gewählte Einheit mit allen Übungskarten neu auf.
function showWorkout() {
  const workout = currentWorkout();
  const cards = workout.exercises.map((exercise) => renderExerciseCard(exercise, {
    phaseId: state.phaseId,
    isOpen: state.openExerciseId === exercise.id,
    info: exerciseLog(workout, exercise),
    totalWeeks: state.plan.totalWeeks,
    onToggle: () => toggleExercise(exercise),
    renderPanel: () => renderLogPanel(exercise, exerciseLog(workout, exercise), {
      save: (raw) => saveEntry(workout, exercise, raw),
      remove: () => deleteEntry(workout, exercise),
      hasTodayEntry: () => Boolean(todaySession(workout)?.entries[exercise.id]),
      next: () => openNextExercise(workout, exercise)
    })
  }));
  renderWorkout(workout, state.plan.workouts, cards, state.warmupOpen);
  showProgress(workout);
}

// Zähler „erfasst / gesamt“ und Markierung der ersten noch offenen Übung.
function showProgress(workout) {
  const entries = todaySession(workout)?.entries ?? {};
  const done = workout.exercises.filter((exercise) => entries[exercise.id]);
  const next = workout.exercises.find((exercise) => !entries[exercise.id]);
  renderProgress(done.length, workout.exercises.length, next?.id ?? null);
}

// Öffnet bzw. schließt den Protokollbereich einer Übung (höchstens einer ist offen).
function toggleExercise(exercise) {
  state.openExerciseId = state.openExerciseId === exercise.id ? null : exercise.id;
  showWorkout();
  focusToggle(exercise);
  const panel = document.getElementById(panelId(exercise.id));
  if (panel) panel.scrollIntoView({ block: "nearest" });
  saveView();
}

// „Weiter →“: schließt den Bereich und öffnet die nächste noch nicht erfasste Übung – erst nach
// der aktuellen, dann von vorn. Gibt es keine mehr, wird nur geschlossen.
function openNextExercise(workout, exercise) {
  const entries = todaySession(workout)?.entries ?? {};
  const list = workout.exercises;
  const index = list.indexOf(exercise);
  const next = [...list.slice(index + 1), ...list.slice(0, index)]
    .find((candidate) => !entries[candidate.id]);
  state.openExerciseId = next?.id ?? null;
  showWorkout();
  const target = next ?? exercise;
  const card = findCard(target.id);
  if (card) card.scrollIntoView({ block: next ? "start" : "nearest" });
  focusToggle(target);
  saveView();
}

function focusToggle(exercise) {
  const toggle = document.querySelector(`[aria-controls="${panelId(exercise.id)}"]`);
  if (toggle) toggle.focus({ preventScroll: true });
}

function showBackup() {
  renderBackup(state.log, state.logWritable, state.plan ? state.plan.title : null);
}

// Zeigt eine Meldung über der Übungsliste. Leerer Text blendet sie aus.
function showLogMessage(text) {
  elements.logMessage.textContent = text;
  elements.logMessage.hidden = !text;
}

// ---------------------------------------------------------------------------
// Protokoll
// ---------------------------------------------------------------------------

// Angaben zum heutigen Training, die beim Anlegen gespeichert werden.
function sessionContext() {
  const { plan } = state;
  const week = currentWeek();
  return {
    date: localDate(),
    planStart: plan.startDate || null,
    week,
    phase: state.phaseId,
    deload: isDeloadWeek(plan.phases, week)
  };
}

function todaySession(workout, create = false) {
  return currentSession(state.log, workout.id, sessionContext(), create);
}

// Protokollstand einer Übung für die Anzeige:
//   today    – Eintrag im aktuellen Training (oder null)
//   latest   – jüngster Eintrag { session, entry }: heute, sonst letztes Training (oder null)
//   previous – jüngster Eintrag vor dem aktuellen Training (für „Letztes Mal“)
//   reps     – Wdh. zur Vorbelegung: besteht heute ein Eintrag, dessen Wdh. (ggf. leer); sonst die des
//              jüngsten Eintrags mit Wdh. (oder undefined)
//   phaseTarget – Vorgabe der gewählten Phase (daraus leitet die Oberfläche den Sollwert ab)
function exerciseLog(workout, exercise) {
  const session = todaySession(workout);
  const today = session?.entries[exercise.id] ?? null;
  return {
    today,
    reps: today ? today.reps : lastEntry(state.log, exercise.id, null, "reps")?.entry.reps,
    phaseTarget: exercise.phaseProgression[state.phaseId],
    latest: today ? { session, entry: today } : lastEntry(state.log, exercise.id),
    previous: lastEntry(state.log, exercise.id, session?.id)
  };
}

function ensureWritable() {
  if (state.logWritable) return true;
  showLogMessage(state.logBlockedText);
  return false;
}

// Speichert das Protokoll. Schlägt das fehl, wird der gespeicherte Stand wieder geladen,
// damit Anzeige und Speicher nicht auseinanderlaufen.
function commitLog() {
  if (saveLog(state.log)) {
    showLogMessage("");
    showBackup();
    return true;
  }
  state.log = loadLog().log;
  showLogMessage("Die Eingabe konnte nicht gespeichert werden. Bitte Speicherplatz prüfen und erneut versuchen.");
  return false;
}

// Speichert den sichtbaren Stand des Protokollbereichs als heutigen Eintrag der Übung.
// Ergebnis: "saved" | "invalid" | "blocked" | "failed"
function saveEntry(workout, exercise, raw) {
  if (!ensureWritable()) return "blocked";
  if (!validateEntry(raw)) {
    showLogMessage("Bitte eine gültige Zahl eingeben.");
    return "invalid";
  }
  const target = exercise.phaseProgression[state.phaseId];
  setEntry(state.log, todaySession(workout, true), exercise.id, raw, target);
  if (!commitLog()) return "failed";
  cancelUndo();
  const card = findCard(exercise.id);
  if (card) {
    updateCardSummary(card, exercise, exerciseLog(workout, exercise), state.plan.totalWeeks);
    flashSaved(card);
  }
  showProgress(workout);
  return "saved";
}

// Löscht den heutigen Eintrag ohne Rückfrage und bietet einige Sekunden „Rückgängig“ an.
function deleteEntry(workout, exercise) {
  if (!ensureWritable()) return;
  const session = todaySession(workout);
  const entry = session?.entries[exercise.id];
  if (!entry || !removeEntry(state.log, session, exercise.id) || !commitLog()) return;
  showWorkout();
  focusToggle(exercise);
  offerUndo(() => {
    if (!ensureWritable()) return;
    restoreEntry(state.log, session, exercise.id, entry);
    if (!commitLog()) return;
    if (state.workoutId !== workout.id) return;
    showWorkout();
    const card = findCard(exercise.id);
    if (card) flashSaved(card);
  });
}

function offerUndo(onUndo) {
  cancelUndo();
  state.undoTimer = setTimeout(cancelUndo, UNDO_MS);
  showUndo("Eintrag gelöscht", () => {
    cancelUndo();
    onUndo();
  });
}

// „Rückgängig“ verfällt: nach Ablauf, beim nächsten Speichern, beim Wechsel von Einheit/Phase.
function cancelUndo() {
  clearTimeout(state.undoTimer);
  state.undoTimer = null;
  hideUndo();
}

// ---------------------------------------------------------------------------
// Plan laden
// ---------------------------------------------------------------------------

// Infokarte „Mein Plan“ und „Vorherigen Plan wiederherstellen“ (auch in der Ladeansicht).
function showPlanInfo() {
  const previous = state.previousRecord;
  const raw = state.planRecord?.plan;
  renderPlanInfo({
    title: state.plan ? state.plan.title : null,
    created: typeof raw?.created === "string" ? raw.created : "",
    loadedOn: formatLoadedDate(state.planRecord?.loadedAt),
    previousTitle: previous ? (typeof previous.plan.title === "string" ? previous.plan.title : "") : null
  });
}

// „Plan laden“: Datei lesen, prüfen, laden. Ungültig: Grund in der Meldungszeile, nichts ändert sich.
async function loadPlanFile(file) {
  announcePlan("");
  let text;
  try {
    text = await file.text();
  } catch (error) {
    announcePlan("Die Datei konnte nicht gelesen werden.");
    return;
  }
  const parsed = parsePlanFile(text);
  if (parsed.error) {
    announcePlan(state.plan ? `${parsed.error} Der geltende Plan ist unverändert.` : parsed.error);
    return;
  }
  const result = replacePlan(parsed.raw, parsed.plan);
  if (result && result.saved !== null) {
    announcePlan(result.saved ? `Plan „${state.plan.title}“ geladen.` : PLAN_NOT_SAVED_TEXT);
  }
}

// „Vorherigen Plan wiederherstellen“: tauscht geltenden und vorherigen Plan.
function restorePreviousPlan() {
  const record = state.previousRecord;
  if (!record) return;
  const result = validatePlan(record.plan);
  if (result.error) {
    announcePlan(`Der vorherige Plan ist ungültig: ${result.error}`);
    return;
  }
  if (!confirmPlanChange(result.plan)) return;
  const saved = putPlanIntoEffect(result.plan, record, state.planRecord);
  if (saved !== null) {
    announcePlan(saved ? `Plan „${state.plan.title}“ wiederhergestellt.` : PLAN_NOT_SAVED_TEXT);
  }
}

// Rückfrage, wenn der neue Plan nicht zum Protokoll passt (fehlende Übungen mit Einträgen, anderer
// Titel). Ergebnis: true = weitermachen.
function confirmPlanChange(plan) {
  const conflicts = compareWithLog(plan, state.plan, state.log);
  return !conflicts || askConfirm(describePlanChange(conflicts));
}

// Lädt einen geprüften Plan als neuen geltenden Plan; der bisherige wird zum vorherigen (ohne
// geltenden Plan bleibt ein vorhandener vorheriger erhalten). check = false: ohne Rückfrage.
// Ergebnis: null (abgebrochen) oder { saved } – saved = false, wenn er nur bis zum Schließen gilt,
// null, wenn der Plan nicht angezeigt werden konnte (dann steht die Ladeansicht mit Meldung da).
function replacePlan(raw, plan, { check = true } = {}) {
  if (check && !confirmPlanChange(plan)) return null;
  const record = { loadedAt: new Date().toISOString(), plan: raw };
  return { saved: putPlanIntoEffect(plan, record, state.planRecord ?? state.previousRecord) };
}

// Speichert geltenden und vorherigen Plan und zeigt sofort alles mit dem neuen Plan.
// Ergebnis: true, wenn gespeichert werden konnte. Sonst gilt der Plan nur bis zum Schließen; der
// gespeicherte Stand bleibt unverändert. null: Anzeige scheiterte, Rückfall auf die Ladeansicht.
function putPlanIntoEffect(plan, current, previous) {
  cancelUndo();
  const saved = savePlans({ current, previous });
  state.plan = plan;
  state.planRecord = current;
  state.previousRecord = previous;
  const failure = tryShowPlan();
  if (failure) {
    // Beiseitelegen nur, wenn der neue Plan wirklich gespeichert wurde; sonst bleibt der alte Stand.
    if (saved) setAsidePlan();
    showEmptyView(failure);
    return null;
  }
  return saved;
}

// ---------------------------------------------------------------------------
// Sichern und Wiederherstellen
// ---------------------------------------------------------------------------

async function exportBackup() {
  const { filename, text } = exportLog(state.log, state.planRecord?.plan ?? null);
  if (await deliverFile(filename, text) === "aborted") {
    showBackupResult("Sicherung abgebrochen.");
    return;
  }
  markExported(state.log);
  if (state.logWritable) saveLog(state.log);
  showBackup();
  showBackupResult(`Sicherung „${filename}“ erstellt.`);
}

// Datei prüfen und mit dem Protokoll auf dem Gerät zusammenführen.
async function importBackup(file) {
  let text;
  try {
    text = await file.text();
  } catch (error) {
    showBackupResult("Die Datei konnte nicht gelesen werden.");
    return;
  }
  const parsed = parseImport(text);
  if (parsed.error) {
    showBackupResult(`${parsed.error} Das Protokoll auf diesem Gerät ist unverändert.`);
    return;
  }
  if (!ensureWritable()) return;
  cancelUndo();
  const result = mergeLog(state.log, parsed.doc);
  if (!commitLog()) {
    showBackupResult("Die Sicherung konnte nicht gespeichert werden.");
    return;
  }
  let weekText = "";
  if (state.plan) {
    if (result.weekTaken !== null) {
      // Die Woche aus der Sicherung gilt jetzt – samt ihrer Phase.
      state.phaseId = phaseForWeek(state.plan.phases, currentWeek()).id;
      showWeek();
      showPhaseNavigation();
      weekText = ` Woche ${currentWeek()} übernommen.`;
    }
    showWorkout();
    saveView();
  } else if (result.weekTaken !== null) {
    weekText = ` Woche ${result.weekTaken} übernommen.`;
  }
  const planText = restoreBackupPlan(parsed.doc.plan);
  showBackupResult(`Wiederhergestellt: ${result.added} neu, ${result.updated} aktualisiert, ${result.unchanged} unverändert.${weekText}${planText}`);
}

// Der Plan aus einer Sicherung (nach dem Zusammenführen der Trainings). Ergebnis: Text für die
// Ergebnismeldung (mit führendem Leerzeichen) oder leer.
function restoreBackupPlan(raw) {
  if (raw === undefined || raw === null) return "";
  const result = validatePlan(raw);
  if (result.error) return ` Plan nicht übernommen. ${result.error}`;
  if (state.plan) {
    if (samePlan(state.planRecord.plan, raw)) return "";
    const question = [
      "Plan aus der Sicherung übernehmen?",
      "",
      `Auf diesem Gerät: ${describePlanLine(state.planRecord.plan)}`,
      `In der Sicherung: ${describePlanLine(raw)}`
    ].join("\n");
    if (!askConfirm(question)) return " Plan nicht übernommen.";
  }
  // Ohne gespeicherten Plan (Ladeansicht) ohne Rückfrage übernehmen
  const loaded = replacePlan(raw, result.plan, { check: Boolean(state.plan) });
  if (!loaded) return " Plan nicht übernommen.";
  if (loaded.saved === null) return " Plan nicht übernommen.";
  return loaded.saved
    ? ` Plan „${state.plan.title}“ übernommen.`
    : ` Plan „${state.plan.title}“ übernommen. ${PLAN_NOT_SAVED_TEXT}`;
}

// ---------------------------------------------------------------------------
// Für KI kopieren
// ---------------------------------------------------------------------------

// Baut das KI-Paket und legt es in die Zwischenablage; geht das nicht, wird es als Datei
// weitergegeben. Die Daten verlassen das Gerät nur durch diese ausdrückliche Aktion.
async function copyForAi(instructions) {
  // Nur nachladen, wenn nötig: Safari verlangt die Zwischenablage ohne vorheriges Warten (await).
  if (state.guide === null && !await reload("guide", loadGuide, showAiResult)) return;
  const { plan } = state;
  const week = currentWeek();
  const phase = phaseForWeek(plan.phases, week);
  const date = localDate();
  const text = buildAiPackage({
    guide: state.guide,
    planSource: plan.source,
    log: state.log,
    instructions,
    context: {
      date,
      week,
      totalWeeks: plan.totalWeeks,
      phaseName: `${phaseLabel(phase)} ${phase.name}`,
      deload: isDeloadWeek(plan.phases, week)
    }
  });
  await deliverAiText(text, aiPackageFilename(date), showAiResult);
}

// „Plan mit KI erstellen“ (Ladeansicht): Auftrag mit Anleitung und Beispielplan, ohne Protokolldaten.
async function copyForNewPlan() {
  if (state.guide === null && !await reload("guide", loadGuide, showCreateResult)) return;
  if (state.examplePlan === null && !await reload("examplePlan", loadExamplePlan, showCreateResult)) return;
  const date = localDate();
  const text = buildCreatePackage({ guide: state.guide, examplePlan: state.examplePlan, date });
  await deliverAiText(text, createPackageFilename(date), showCreateResult);
}

// Lädt eine Datei nach, die beim Start nicht vorab geladen werden konnte (z. B. erster Start
// offline). Ergebnis: true, wenn sie da ist; sonst steht die Bitte um Netz in der Ergebniszeile.
async function reload(key, load, showResult) {
  try {
    state[key] = await load();
    return true;
  } catch (error) {
    showResult(`${error.message} Bitte mit Netz erneut versuchen.`);
    return false;
  }
}

// Legt den Text in die Zwischenablage; geht das nicht, wird er als Datei weitergegeben.
async function deliverAiText(text, filename, showResult) {
  if (await copyText(text)) {
    showResult("Kopiert. Jetzt in einen KI-Chat einfügen und absenden.");
    return;
  }
  if (await deliverFile(filename, text, "text/markdown") === "aborted") {
    showResult("Abgebrochen.");
    return;
  }
  showResult(`Die Zwischenablage ist nicht verfügbar – stattdessen „${filename}“ erstellt. Die Datei in einen KI-Chat hochladen.`);
}

// ---------------------------------------------------------------------------

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.error("Service Worker konnte nicht registriert werden.", error);
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") keepScreenOn();
});
// Manche Browser erlauben das Wachhalten erst nach einer Nutzeraktion.
document.addEventListener("pointerdown", keepScreenOn, { passive: true });

renderLegend();
keepScreenOn();
start();
