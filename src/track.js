// Anonymous counts only: which books get opened and which searches find nothing.
// No names, cookies or IP addresses are sent. Counts are kept by functions/api/track.js.
export function track(kind, item) {
  try {
    const body = JSON.stringify({ kind, item });
    const blob = new Blob([body], { type: "application/json" });
    if (navigator.sendBeacon && navigator.sendBeacon("/api/track", blob)) return;
    fetch("/api/track", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
  } catch {
    // Tracking must never break the site.
  }
}
