// Best-effort network probe shared by every provider's healthCheck().
// Lives in its own module to avoid a circular import with the registry.

/**
 * Returns true when the origin is reachable within the timeout. Uses a
 * `no-cors` request (opaque response) so it only confirms connectivity, not
 * status — which is the best a browser can do for a cross-origin embed.
 */
export async function probeOrigin(
  url: string,
  timeoutMs = 5000
): Promise<boolean> {
  if (typeof fetch !== "function") return true;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    await fetch(url, { mode: "no-cors", cache: "no-store", signal: controller.signal });
    clearTimeout(timer);
    return true;
  } catch {
    return false;
  }
}
