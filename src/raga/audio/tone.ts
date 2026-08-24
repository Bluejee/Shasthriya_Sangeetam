/**
 * The pitched voice.
 *
 * Deliberately plain: a plucked-string-ish tone with a few odd-leaning partials
 * and a soft attack. It is not trying to imitate a vina, and it does not
 * synthesise gamaka — see RAGAS.md §10. Rendering a scale accurately and saying
 * plainly that it is a scale is the honest product; a wrong kampita would teach
 * a wrong raga.
 */
export interface ToneOptions {
  /** Seconds; the note rings past this into its release. */
  duration?: number;
  gain?: number;
  /** Sa is emphasised slightly so the ear keeps the tonic. */
  accent?: boolean;
}

/** Partial amplitudes, relative to the fundamental. */
const PARTIALS: [number, number][] = [
  [1, 1.0],
  [2, 0.30],
  [3, 0.18],
  [4, 0.08],
  [5, 0.05],
];

/**
 * Peak-level calibration, the same lesson as the tala voices: `gain` has to mean
 * the same thing everywhere or the mix is a lie.
 *
 * The obvious guess is to divide by the sum of the partial amplitudes (1.61),
 * on the assumption that they add at the peak. Measured, they do not — the
 * partials are not in phase and the two-stage envelope pulls the peak down
 * further, so that guess rendered at 0.57 and threw away 4 dB of headroom. The
 * measured peak at gain 1 is 0.917, and a full scale played into one bus peaks
 * at 0.884, so unity needs no correction at all. Asserted in render.test.ts.
 */
const LEVEL = 1.0;

export function playTone(
  ctx: BaseAudioContext,
  out: AudioNode,
  hz: number,
  at: number,
  opts: ToneOptions = {},
): void {
  const duration = opts.duration ?? 0.5;
  const gain = (opts.gain ?? 1) * LEVEL * (opts.accent ? 1.15 : 1);

  const env = ctx.createGain();
  env.connect(out);

  const attack = 0.012;
  const release = Math.max(0.18, duration * 0.5);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + attack);
  // Two-stage decay: a quick drop off the attack, then a long tail. A single
  // exponential either sounds like an organ or dies before the next note.
  env.gain.exponentialRampToValueAtTime(gain * 0.45, at + attack + 0.09);
  env.gain.exponentialRampToValueAtTime(0.0001, at + attack + release);

  for (const [n, amp] of PARTIALS) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(hz * n, at);
    const g = ctx.createGain();
    // Higher partials decay faster, which is what makes it read as plucked
    // rather than as an additive drone.
    g.gain.setValueAtTime(amp, at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, amp * 0.08), at + attack + release * 0.7);
    osc.connect(g);
    g.connect(env);
    osc.start(at);
    osc.stop(at + attack + release + 0.05);
  }
}

/**
 * The drone. Sa and Pa held continuously, low, under everything.
 *
 * Without it a scale is a row of pitches; with it the ear hears degrees. For a
 * raga with no Pa the fifth is replaced by Ma, which is what a tanpura would be
 * tuned to in that case.
 */
export class Drone {
  private nodes: { osc: OscillatorNode; gain: GainNode }[] = [];
  private out: GainNode | null = null;

  constructor(
    private ctx: BaseAudioContext,
    private destination: AudioNode,
  ) {}

  get running(): boolean {
    return this.nodes.length > 0;
  }

  start(saHz: number, fifthSemitone: number, level = 0.18): void {
    this.stop();
    const at = this.ctx.currentTime + 0.02;
    this.out = this.ctx.createGain();
    this.out.gain.setValueAtTime(0.0001, at);
    this.out.gain.exponentialRampToValueAtTime(level, at + 0.4);
    this.out.connect(this.destination);

    // Sa an octave down, the fifth, and Sa at pitch — a tanpura's shape.
    const voices: [number, number][] = [
      [saHz / 2, 1.0],
      [saHz * Math.pow(2, fifthSemitone / 12) / 2, 0.55],
      [saHz, 0.35],
    ];
    for (const [hz, amp] of voices) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hz, at);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(amp, at);
      osc.connect(g);
      g.connect(this.out);
      osc.start(at);
      this.nodes.push({ osc, gain: g });
    }
  }

  stop(): void {
    const now = this.ctx.currentTime;
    const out = this.out;
    if (out) {
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), now);
      out.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    }
    for (const { osc } of this.nodes) {
      try {
        osc.stop(now + 0.3);
      } catch {
        /* already stopped */
      }
    }
    this.nodes = [];
    this.out = null;
  }
}
