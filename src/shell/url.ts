/**
 * URL state, shared by both tabs.
 *
 * Each tab owns its own keys and must not clobber the other's, so writes are
 * merged into the existing query string rather than replacing it. A value of
 * `null` removes the key — that is how a tab says "this is at its default".
 */
export function writeParams(values: Record<string, string | null>): void {
  try {
    const q = new URLSearchParams(location.search);
    for (const [k, v] of Object.entries(values)) {
      if (v === null) q.delete(k);
      else q.set(k, v);
    }
    history.replaceState(null, '', `${location.pathname}?${q.toString()}`);
  } catch {
    /* ignore — a broken URL must never break playback */
  }
}

export function readParam(key: string): string | null {
  try {
    return new URLSearchParams(location.search).get(key);
  } catch {
    return null;
  }
}
