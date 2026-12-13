// Trainingsprotokoll, geladener Plan und Anzeigezustand im Speicher des Browsers (localStorage).
// Einzige Stelle der App, die auf localStorage zugreift. Wechselt der Speicherort (z. B.
// IndexedDB), ändert sich nur diese Datei.

import { emptyLog, isLogDocument, isPlainObject, migrate, LOG_SCHEMA } from "./log.js";

// Schlüssel im localStorage. Der Name "…v1" bleibt trotz neuerer Formatversion stehen:
// Die Version steht im Dokument selbst (schema).
const LOG_KEY = "trainingsplan.log.v1";
const LOG_BACKUP_KEY = "trainingsplan.log.backup"; // Stand vor der letzten Migration
const LOG_BROKEN_KEY = "trainingsplan.log.defekt"; // unlesbarer Stand
// Plan, den der Nutzer geladen hat: geltender Plan, vorheriger Plan und ein beiseitegelegter
// unlesbarer bzw. ungültiger Stand. Format der Einträge: { loadedAt, plan } (docs/datenformate.md, B1).
const PLAN_KEY = "trainingsplan.plan";
const PLAN_PREVIOUS_KEY = "trainingsplan.plan.previous";
const PLAN_BROKEN_KEY = "trainingsplan.plan.defekt";
// Anzeigezustand (gewählte Einheit/Phase, offene Übung, Scrollposition) – getrennt vom
// Protokoll, nicht Teil der Sicherung. Fehler beim Lesen oder Schreiben werden still ignoriert.
const VIEW_KEY = "trainingsplan.view";

let persistRequested = false;

// Liest das Protokoll. Ergebnis: { log, status } mit status
//   "ok"               – vorhandenes Protokoll geladen
//   "leer"             – noch nichts gespeichert
//   "defekt"           – unlesbarer Stand wurde beiseitegelegt, es geht leer weiter
//   "zu-neu"           – Stand stammt aus einer neueren App-Version; nicht schreiben!
//   "nicht-verfuegbar" – der Browser erlaubt kein Speichern
export function loadLog() {
  let raw;
  try {
    raw = localStorage.getItem(LOG_KEY);
  } catch (error) {
    return { log: emptyLog(), status: "nicht-verfuegbar" };
  }
  if (raw === null) return { log: emptyLog(), status: "leer" };

  let doc = null;
  try {
    doc = JSON.parse(raw);
  } catch (error) {
    doc = null;
  }
  if (!isLogDocument(doc)) {
    try {
      localStorage.setItem(LOG_BROKEN_KEY, raw);
    } catch (error) {
      // Kein Platz für die Kopie – der unlesbare Stand bleibt trotzdem unter LOG_KEY stehen,
      // bis das nächste Speichern ihn ersetzt.
    }
    return { log: emptyLog(), status: "defekt" };
  }
  if (doc.schema > LOG_SCHEMA) return { log: emptyLog(), status: "zu-neu" };
  if (doc.schema < LOG_SCHEMA) {
    try {
      // Alten Stand vor der Umwandlung sichern.
      localStorage.setItem(LOG_BACKUP_KEY, raw);
      doc = migrate(doc);
      localStorage.setItem(LOG_KEY, JSON.stringify(doc));
    } catch (error) {
      return { log: emptyLog(), status: "zu-neu" };
    }
  }
  return { log: doc, status: "ok" };
}

// Schreibt das ganze Protokoll und setzt updatedAt. Gibt true zurück, wenn es geklappt hat.
export function saveLog(log) {
  log.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(log));
  } catch (error) {
    return false;
  }
  requestPersistence();
  return true;
}

// ---------------------------------------------------------------------------
// Plan
// ---------------------------------------------------------------------------

// Liest geltenden und vorherigen Plan. Ob der Inhalt ein gültiger Plan ist, prüft plan.js.
// Ergebnis: { available, current, previous, broken }
//   available – false, wenn der Browser kein Speichern erlaubt
//   current, previous – { loadedAt, plan } oder null
//   broken – der gespeicherte geltende Plan war unlesbar; er wurde beiseitegelegt
export function loadPlans() {
  let currentText;
  let previousText;
  try {
    currentText = localStorage.getItem(PLAN_KEY);
    previousText = localStorage.getItem(PLAN_PREVIOUS_KEY);
  } catch (error) {
    return { available: false, current: null, previous: null, broken: false };
  }
  const current = parsePlanRecord(currentText);
  if (currentText !== null && !current) setAsidePlan();
  const previous = parsePlanRecord(previousText);
  if (previousText !== null && !previous) setAsidePlan(PLAN_PREVIOUS_KEY);
  return {
    available: true,
    current,
    previous,
    broken: currentText !== null && !current
  };
}

// Speichert geltenden und vorherigen Plan (null = keiner). Geht etwas schief, bleibt der zuvor
// gespeicherte Stand unverändert. Gibt true zurück, wenn es geklappt hat.
export function savePlans({ current, previous }) {
  const entries = [[PLAN_KEY, current], [PLAN_PREVIOUS_KEY, previous]];
  const before = new Map();
  try {
    for (const [key] of entries) before.set(key, localStorage.getItem(key));
    for (const [key, record] of entries) {
      if (record) localStorage.setItem(key, JSON.stringify(record));
      else localStorage.removeItem(key);
    }
  } catch (error) {
    for (const [key, text] of before) {
      try {
        if (text === null) localStorage.removeItem(key);
        else localStorage.setItem(key, text);
      } catch (restoreError) {
        // Nichts weiter zu tun – der Stand bleibt, wie der Browser ihn hält.
      }
    }
    return false;
  }
  requestPersistence();
  return true;
}

// Legt einen gespeicherten Plan beiseite (key: geltender Plan, sonst der vorherige), weil er
// unlesbar ist oder die Prüfung nicht besteht: Kopie unter dem „defekt“-Schlüssel, dann nicht mehr
// als Plan gespeichert. Ein dort schon liegender Stand wird nie überschrieben (die Kopie bekommt
// dann einen Zeitstempel im Schlüssel). Gelöscht wird nur, wenn die Kopie geklappt hat.
// Gibt true zurück, wenn der Plan beiseitegelegt wurde.
export function setAsidePlan(key = PLAN_KEY) {
  try {
    const text = localStorage.getItem(key);
    if (text === null) return true;
    const target = localStorage.getItem(PLAN_BROKEN_KEY) === null
      ? PLAN_BROKEN_KEY
      : `${PLAN_BROKEN_KEY}.${Date.now()}`;
    localStorage.setItem(target, text);
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    return false;
  }
}

function parsePlanRecord(text) {
  if (text === null) return null;
  try {
    const record = JSON.parse(text);
    if (!isPlainObject(record) || !isPlainObject(record.plan)) return null;
    return { loadedAt: typeof record.loadedAt === "string" ? record.loadedAt : null, plan: record.plan };
  } catch (error) {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Anzeigezustand
// ---------------------------------------------------------------------------

// Liest den gespeicherten Anzeigezustand – ein Objekt oder null (fehlt, unlesbar, kein Speicher).
// Ob er noch gilt (gleicher Tag, gültige IDs), prüft app.js.
export function loadViewState() {
  try {
    const view = JSON.parse(localStorage.getItem(VIEW_KEY));
    return view !== null && typeof view === "object" && !Array.isArray(view) ? view : null;
  } catch (error) {
    return null;
  }
}

export function saveViewState(view) {
  try {
    localStorage.setItem(VIEW_KEY, JSON.stringify(view));
  } catch (error) {
    // Komfortfunktion – ohne Speicher geht es ohne Wiederherstellung weiter.
  }
}

function requestPersistence() {
  if (!persistRequested) {
    persistRequested = true;
    // Bittet den Browser, die Daten bei knappem Speicher nicht zu räumen (ohne Garantie).
    try {
      const request = navigator.storage?.persist?.();
      if (request?.catch) request.catch(() => {});
    } catch (error) {
      // Nicht unterstützt – kein Problem.
    }
  }
}
