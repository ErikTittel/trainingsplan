// Oberfläche: Infokarten „Mit KI optimieren“ (Anweisungen eingeben, „Für KI kopieren“) und
// „Plan mit KI erstellen“ (nur in der Ladeansicht, „Für KI kopieren“).

const elements = {
  instructions: document.querySelector("#ai-instructions"),
  copyButton: document.querySelector("#ai-copy"),
  result: document.querySelector("#ai-result"),
  createButton: document.querySelector("#ai-create-copy"),
  createResult: document.querySelector("#ai-create-result")
};

// handlers: onCopy(instructions) – die zusätzlichen Anweisungen als Text; onCreate() – Auftrag
// „Neuen Plan erstellen“
export function setupAiCopy(handlers) {
  elements.copyButton.addEventListener("click", () => handlers.onCopy(elements.instructions.value));
  elements.createButton.addEventListener("click", () => handlers.onCreate());
}

export function showAiResult(text) {
  elements.result.textContent = text;
}

export function showCreateResult(text) {
  elements.createResult.textContent = text;
}

// Legt Text in die Zwischenablage. Muss ohne vorheriges Warten (await) aus dem Klick heraus
// aufgerufen werden, sonst lehnt Safari ab. Ergebnis: true bei Erfolg.
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    return false;
  }
}
