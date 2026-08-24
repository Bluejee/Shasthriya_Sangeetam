/**
 * The one AudioContext, shared by both tabs.
 *
 * Two reasons it is shared rather than one per tab. A browser will only let you
 * have so many contexts, and — more importantly — the context is warmed on the
 * first user interaction so that starting playback does not pay the cost of
 * creating one. That warming is worth ~100 ms of start latency (see README,
 * "Starting on cue"), and it would be wasted if switching tabs threw the warm
 * context away.
 */
let ctx: AudioContext | null = null;

export function sharedContext(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

export function existingContext(): AudioContext | null {
  return ctx;
}

/** Create and resume the context ahead of time, on a user gesture. */
export async function warmContext(): Promise<AudioContext> {
  const c = sharedContext();
  if (c.state === 'suspended') await c.resume();
  return c;
}

/**
 * Output latency in seconds — what tap-to-align has to subtract, because a
 * listener responds to what they *heard*, and what they hear now left the
 * scheduler this long ago.
 */
export function outputLatency(c: AudioContext | null = ctx): number {
  if (!c) return 0;
  const reported = (c as AudioContext & { outputLatency?: number }).outputLatency;
  return typeof reported === 'number' && reported > 0 ? reported : (c.baseLatency ?? 0);
}
