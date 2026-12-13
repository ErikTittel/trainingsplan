// Oberfläche rund um den Plan: Ladeansicht (ohne Plan), Infokarte „Mein Plan“, Dateiauswahl für
// „Plan laden“ und die Umschaltung zwischen Ladeansicht und Einheitenansicht.

const elements = {
  empty: document.querySelector("#plan-empty"),
  loadEmpty: document.querySelector("#plan-load-empty"),
  restoreEmpty: document.querySelector("#plan-restore-empty"),
  messageEmpty: document.querySelector("#plan-message-empty"),
  hint: document.querySelector("#my-plan-hint"),
  name: document.querySelector("#my-plan-name"),
  loaded: document.querySelector("#my-plan-loaded"),
  loadCard: document.querySelector("#plan-load-card"),
  restoreCard: document.querySelector("#plan-restore-card"),
  messageCard: document.querySelector("#plan-message-card"),
  file: document.querySelector("#plan-file")
};

// handlers: onFile(file), onRestorePrevious()
export function setupPlanLoad(handlers) {
  for (const button of [elements.loadEmpty, elements.loadCard]) {
    button.addEventListener("click", () => elements.file.click());
  }
  for (const button of [elements.restoreEmpty, elements.restoreCard]) {
    button.addEventListener("click", handlers.onRestorePrevious);
  }
  elements.file.addEventListener("change", () => {
    const file = elements.file.files[0];
    elements.file.value = "";
    if (file) handlers.onFile(file);
  });
}

// Schaltet zwischen Ladeansicht (ohne Plan) und Einheitenansicht um: Alles, was einen Plan braucht
// (data-plan-only in index.html), erscheint nur mit Plan; was nur ohne Plan Sinn hat
// (data-empty-only, z. B. „Plan mit KI erstellen“), nur in der Ladeansicht.
export function showPlanMode(hasPlan) {
  for (const element of document.querySelectorAll("[data-plan-only]")) element.hidden = !hasPlan;
  for (const element of document.querySelectorAll("[data-empty-only]")) element.hidden = hasPlan;
  elements.empty.hidden = hasPlan;
}

// Zeigt, was zum geltenden und zum vorherigen Plan gehört.
// view = { title, created, loadedOn, previousTitle } – title null = kein geltender Plan
export function renderPlanInfo(view) {
  elements.hint.textContent = view.title ?? "";
  elements.name.textContent = view.created ? `${view.title} · Stand: ${view.created}` : (view.title ?? "");
  elements.loaded.textContent = view.loadedOn ? `geladen am ${view.loadedOn}` : "";
  elements.loaded.hidden = !view.loadedOn;
  const restoreText = view.previousTitle === null
    ? ""
    : `Vorherigen Plan wiederherstellen${view.previousTitle ? ` „${view.previousTitle}“` : ""}`;
  for (const button of [elements.restoreEmpty, elements.restoreCard]) {
    button.textContent = restoreText;
    button.hidden = view.previousTitle === null;
  }
}

// Meldung zu „Plan laden“ – in der Ladeansicht und in der Karte „Mein Plan“ (leer = ausblenden).
export function showPlanMessage(text) {
  for (const element of [elements.messageEmpty, elements.messageCard]) {
    element.textContent = text;
    element.hidden = !text;
  }
}

// Rückfrage mit „OK“ und „Abbrechen“ (Systemdialog, funktioniert auch in der Home-Bildschirm-App).
export function askConfirm(text) {
  return window.confirm(text);
}
