/**
 * Transport for pitched playback.
 *
 * Same lookahead discipline as the tala engine — a 25 ms timer scheduling into a
 * 100 ms window on the audio clock, with note times computed from an integer
 * counter rather than accumulated — because a scale that drifts is as wrong as a
 * tala that drifts, it is just less obvious.
 */
import { sharedContext } from '../../audio/context';
import { absoluteSemitone, type Note } from '../domain/phrase';
import { hz } from '../domain/pitch';
import { Drone, playTone } from './tone';

const LOOKAHEAD_INTERVAL = 25;
const SCHEDULE_AHEAD = 0.1;
/** How far ahead the first note is scheduled — enough to be safe, short enough
 *  not to feel like a lag. Same value the tala transport settled on. */
const RUNWAY = 0.03;

export interface RagaPlayerConfig {
  notes: Note[];
  saHz: number;
  /** Notes per minute. */
  tempo: number;
  loop: boolean;
  drone: boolean;
  /** The swara the drone's second string takes — Pa, or Ma for a Pa-less raga. */
  droneFifthSemitone: number;
  volume: number;
}

export class RagaPlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private drone: Drone | null = null;
  private timer: number | null = null;
  private config: RagaPlayerConfig | null = null;
  private queue: { index: number; time: number }[] = [];
  private n = 0;
  private anchor = 0;
  private playing = false;

  get isPlaying(): boolean {
    return this.playing;
  }

  private ensure(): AudioContext {
    const ctx = sharedContext();
    if (!this.ctx) {
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 1;
      this.master.connect(ctx.destination);
      this.drone = new Drone(ctx, this.master);
    }
    return ctx;
  }

  private get noteDuration(): number {
    return 60 / Math.max(1, this.config?.tempo ?? 60);
  }

  async start(config: RagaPlayerConfig): Promise<void> {
    const ctx = this.ensure();
    if (ctx.state === 'suspended') await ctx.resume();
    this.stop({ keepDrone: true });

    this.config = config;
    this.master!.gain.value = config.volume;
    this.n = 0;
    this.anchor = ctx.currentTime + RUNWAY;
    this.queue = [];
    this.playing = true;

    if (config.drone) this.drone!.start(config.saHz, config.droneFifthSemitone);
    else this.drone!.stop();

    this.tick();
    this.timer = window.setInterval(() => this.tick(), LOOKAHEAD_INTERVAL);
  }

  setVolume(v: number): void {
    if (this.master) this.master.gain.value = v;
    if (this.config) this.config.volume = v;
  }

  /** Tempo changes re-anchor on the pending note, so the line never lurches. */
  setTempo(tempo: number): void {
    if (!this.config || !this.ctx) {
      if (this.config) this.config.tempo = tempo;
      return;
    }
    const pending = this.anchor + this.n * this.noteDuration;
    this.config.tempo = tempo;
    this.anchor = pending;
    this.n = 0;
  }

  stop(opts: { keepDrone?: boolean } = {}): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.playing = false;
    this.queue = [];
    if (!opts.keepDrone) this.drone?.stop();
  }

  /** The note sounding now, as an index into `config.notes`, or null. */
  position(): number | null {
    if (!this.ctx || !this.playing) return null;
    const now = this.ctx.currentTime;
    let current: number | null = null;
    for (const e of this.queue) {
      if (e.time <= now) current = e.index;
    }
    return current;
  }

  private tick(): void {
    const ctx = this.ctx;
    const config = this.config;
    if (!ctx || !config || !this.playing) return;

    const horizon = ctx.currentTime + SCHEDULE_AHEAD;
    const total = config.notes.length;

    while (this.anchor + this.n * this.noteDuration < horizon) {
      const time = this.anchor + this.n * this.noteDuration;
      const index = this.n % total;

      if (!config.loop && this.n >= total) {
        // Let the last note ring, then stop.
        window.setTimeout(() => this.stop(), 1000);
        this.playing = false;
        return;
      }

      const note = config.notes[index];
      playTone(ctx, this.master!, hz(config.saHz, absoluteSemitone(note)), time, {
        duration: this.noteDuration,
        accent: note.isSa,
      });
      this.queue.push({ index, time });
      this.n++;
    }

    const cutoff = ctx.currentTime - 0.5;
    while (this.queue.length > 2 && this.queue[0].time < cutoff) this.queue.shift();
  }

  dispose(): void {
    this.stop();
    // The context is shared with the tala tab, so it is not closed here.
  }
}
