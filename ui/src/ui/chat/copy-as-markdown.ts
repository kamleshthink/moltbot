import { html, type TemplateResult } from "lit";
import { icons } from "../icons";

// Constants - Easy to maintain and  update
const TIMING = {
  COPIED_DISPLAY: 1500,
  ERROR_DISPLAY: 2000,
} as const;

const LABELS = {
  COPY: "Copy as markdown",
  COPIED: "Copied",
  ERROR: "Copy failed",
} as const;

type CopyButtonOptions = {
  text: () => string;
  label?: string;
};
async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error("Clipboard copy failed:", error);
    return false;
  }
}
function setButtonLabel(button: HTMLButtonElement, label: string): void {
  button.title = label;
  button.setAttribute("aria-label", label);
}

function setTemporaryButtonState(
  button: HTMLButtonElement,
  state: "copied" | "error",
  idleLabel: string
): void {
  const isCopied = state === "copied";
  const label = isCopied ? LABELS.COPIED : LABELS.ERROR;
  const duration = isCopied ? TIMING.COPIED_DISPLAY : TIMING.ERROR_DISPLAY;
  const datasetKey = isCopied ? "copied" : "error";

  button.dataset[datasetKey] = "1";
  setButtonLabel(button, label);

  window.setTimeout(() => {
    if (!button.isConnected) return;
    delete button.dataset[datasetKey];
    setButtonLabel(button, idleLabel);
  }, duration);
}
async function handleCopyClick(
  event: Event,
  getText: () => string,
  idleLabel: string
): Promise<void> {
  const button = event.currentTarget as HTMLButtonElement | null;
  if (!button || button.dataset.copying === "1") return;
button.dataset.copying = "1";
  button.setAttribute("aria-busy", "true");
  button.disabled = true;

  
  const copied = await copyTextToClipboard(getText());

 
  if (!button.isConnected) return;
delete button.dataset.copying;
  button.removeAttribute("aria-busy");
  button.disabled = false;

  
  setTemporaryButtonState(button, copied ? "copied" : "error", idleLabel);
}

function createCopyButton(options: CopyButtonOptions): TemplateResult {
  const idleLabel = options.label ?? LABELS.COPY;

  return html`
    <button
      class="chat-copy-btn"
      type="button"
      title=${idleLabel}
      aria-label=${idleLabel}
      @click=${(e: Event) => handleCopyClick(e, options.text, idleLabel)}
    >
      <span class="chat-copy-btn__icon" aria-hidden="true">
        <span class="chat-copy-btn__icon-copy">${icons.copy}</span>
        <span class="chat-copy-btn__icon-check">${icons.check}</span>
      </span>
    </button>
  `;
}
export function renderCopyAsMarkdownButton(markdown: string): TemplateResult {
  return createCopyButton({ text: () => markdown, label: LABELS.COPY });
}

