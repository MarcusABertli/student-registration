let lastTickAt = 0;
let iosSwitchLabel = null;
let iosSwitchInput = null;

function ensureIosHapticSwitch() {
  if (typeof document === "undefined") return null;
  if (iosSwitchLabel && document.body.contains(iosSwitchLabel)) {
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
  document.body.appendChild(label);
  iosSwitchLabel = label;
  iosSwitchInput = input;
  return label;
}

/**
 * Triggers crisp tactile feedback when wheel cards spin past slots on mobile devices.
 * Supports Android Vibration API and iOS 17.4+ Safari Taptic switch clicks.
 */
export function triggerWheelHaptic(strength = "tick") {
  if (typeof window === "undefined") return;
  const now = performance.now();
  const minInterval = strength === "settle" ? 20 : 42;
  if (now - lastTickAt < minInterval) return;
  lastTickAt = now;

  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(strength === "settle" ? [10, 18, 12] : 8);
    }
  } catch {
    // Ignore vibration permission errors
  }

  const isTouchLike =
    window.matchMedia?.("(pointer: coarse)")?.matches ||
    (typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent));

  if (isTouchLike) {
    try {
      const label = ensureIosHapticSwitch();
      if (label && iosSwitchInput) {
        label.click();
      }
    } catch {
      // Ignore iOS switch fallback errors
    }
  }
}
