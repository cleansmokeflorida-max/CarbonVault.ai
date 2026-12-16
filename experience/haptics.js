/** Short vibration where the browser supports it. iOS Safari does not. */
export function pulse(pattern) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(pattern);
  } catch {
    /* unavailable */
  }
}
