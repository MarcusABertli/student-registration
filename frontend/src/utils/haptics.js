let lastTickAt = 0;
let iosSwitchLabel = null;
let iosSwitchInput = null;

function isMobileTouchDevice() {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  return Boolean(
    window.matchMedia?.("(pointer: coarse)")?.matches ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent))
  );
}

function ensureIosHapticSwitch() {
  if (typeof document === "undefined") return null;
  if (iosSwitchLabel && document.body?.contains(iosSwitchLabel)) {
    return iosSwitchLabel;
  }

  const label = document.createElement("label");
  label.setAttribute("aria-hidden", "true");
  label.style.cssText =
    "position:fixed;top:-120px;left:-120px;width:1px;height:1px;opacity:0.001;pointer-events:none;overflow:hidden;";

  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  input.tabIndex = -1;
  input.setAttribute("aria-hidden", "true");

  label.appendChild(input);
  document.body?.appendChild(label);
  iosSwitchLabel = label;
  iosSwitchInput = input;
  return label;
}

/**
 * Triggers crisp tactile feedback when wheel cards spin past slots on mobile devices.
 * Uses Android Vibration API plus iOS 17.4+ Safari Taptic switch click synthesis.
 */
export function triggerWheelHaptic(strength = "tick") {
  if (typeof window === "undefined" || !isMobileTouchDevice()) return;
  const now = performance.now();
  const minInterval = strength === "settle" ? 18 : 28;
  if (now - lastTickAt < minInterval) return;
  lastTickAt = now;

  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(strength === "settle" ? [12, 18, 14] : 9);
    }
  } catch {
    // Ignore vibration permission errors
  }

  try {
    const label = ensureIosHapticSwitch();
    if (label && iosSwitchInput) {
      iosSwitchInput.checked = !iosSwitchInput.checked;
      label.click();
    }
  } catch {
    // Ignore iOS switch fallback errors
  }
}
