import { sharedContext, outputLatency } from '../../audio/context';
import { Sequencer, type ScheduledEvent, type SequencerConfig } from './sequencer';
import { DEFAULT_MIX, VoiceBank, type VoiceMix } from './voices';
import type { Gati, Jati, Kalai, Tala } from '../domain/types';

/** How often the lookahead loop runs, in ms. */
const LOOKAHEAD_INTERVAL = 25;
/** How far ahead of the audio clock we schedule, in seconds. */
const SCHEDULE_AHEAD = 0.1;

export interface Position {
  beatIndex: number;
  avartana: number;
  isSam: boolean;
}

/**
 * The transport. Owns the AudioContext and runs the lookahead loop that hands
 * events to Web Audio ahead of time, so main-thread jank cannot disturb the
 * rhythm. The UI reads position from here; it never drives the clock.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private voices: VoiceBank | null = null;
  private seq: Sequencer | null = null;
  private timer: number | null = null;
  /** Events already handed to Web Audio, kept so the UI can find "now". */
  private queue: ScheduledEvent[] = [];
  private mix: VoiceMix = { ...DEFAULT_MIX };
  private countInAksharas = 0;
  /** Extra output latency the browser does not report, in seconds. */
  private manualLatency = 0;
  /** Accumulated manual shift since the cycle was started or aligned. */
  private appliedNudge = 0;

  playing = false;

  private ensureContext(): AudioContext {
    const ctx = sharedContext();
    if (!this.ctx) {
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.mix.master;
      this.master.connect(ctx.destination);
      this.voices = new VoiceBank(ctx, this.master);
    }
    return ctx;
  }

  /**
   * Must be called from a user gesture on mobile and Safari. Worth calling on
   * the first interaction with the page rather than on Play: creating and
   * resuming the context costs tens of milliseconds, and paying that on the
   * Play click is most of the lag before the first beat.
   */
  async unlock(): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') await ctx.resume();
  }

  get ready(): boolean {
    return this.ctx?.state === 'running';
  }

  /**
   * Seconds between scheduling a sound and hearing it. Chrome reports
   * outputLatency; everything else gets baseLatency, which is a floor rather
   * than the truth — hence the manual offset for Bluetooth and the like.
   */
  get latency(): number {
    if (!this.ctx) return this.manualLatency;
    const base = outputLatency(this.ctx);
    return base + this.manualLatency;
  }

  /** What the browser reports on its own, for display. */
  get reportedLatency(): number {
    return this.latency - this.manualLatency;
  }

  setManualLatency(seconds: number): void {
    this.manualLatency = seconds;
  }

  /** Total manual shift applied since the last start or alignment, in seconds. */
  get nudgeOffset(): number {
    return this.appliedNudge;
  }

  /**
   * `samAt` pins the first sam to a specific moment on the audio clock — used
   * to start on the player's cue rather than on the button press. The default
   * runway is deliberately short; the context is warmed on first interaction
   * so it does not need to absorb context creation as well.
   */
  async start(config: SequencerConfig, countIn = false, samAt?: number): Promise<void> {
    await this.unlock();
    const ctx = this.ctx!;
    this.stopLoop();

    this.seq = new Sequencer(config);
    this.queue = [];
    this.appliedNudge = 0;

    const earliest = ctx.currentTime + 0.03;
    const startAt = Math.max(earliest, samAt ?? earliest);
    const dur = this.seq.aksharaDuration;
    this.countInAksharas = countIn ? this.seq.avartanaLength : 0;

    for (let i = 0; i < this.countInAksharas; i++) {
      this.voices!.play('countin', startAt + i * dur, this.mix.master * (i === 0 ? 0.5 : 0.3));
    }

    this.seq.start(startAt + this.countInAksharas * dur);
    this.playing = true;
    this.timer = window.setInterval(() => this.tick(), LOOKAHEAD_INTERVAL);
    this.tick();
  }

  stop(): void {
    this.stopLoop();
    this.playing = false;
    this.queue = [];
    this.seq = null;
  }

  private stopLoop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /** The lookahead loop: schedule everything falling in the next window. */
  private tick(): void {
    if (!this.ctx || !this.seq || !this.voices) return;
    const horizon = this.ctx.currentTime + SCHEDULE_AHEAD;

    while (this.seq.nextTime < horizon) {
      for (const event of this.seq.advance()) {
        this.schedule(event);
        this.queue.push(event);
      }
    }

    // drop events that have already sounded, keeping a little history
    const cutoff = this.ctx.currentTime - 0.5;
    if (this.queue.length > 256) {
      this.queue = this.queue.filter((e) => e.time > cutoff);
    }
  }

  private schedule(event: ScheduledEvent): void {
    const v = this.voices!;
    if (event.kind === 'gati') {
      v.play('gati', event.time, this.mix.gati);
      return;
    }
    if (event.isSam) {
      v.play('sam', event.time, this.mix.sam);
      return;
    }
    v.play(event.kriya, event.time, this.mix[event.kriya]);
  }

  /**
   * The akshara currently sounding, found by comparing the audio clock against
   * the scheduled queue. Poll this from requestAnimationFrame.
   */
  position(): Position | null {
    if (!this.ctx || !this.playing) return null;
    const now = this.ctx.currentTime;
    let current: ScheduledEvent | null = null;
    for (const e of this.queue) {
      if (e.kind === 'kriya' && e.time <= now) current = e;
      else if (e.time > now) break;
    }
    if (!current) return null;
    return { beatIndex: current.beatIndex, avartana: current.avartana, isSam: current.isSam };
  }

  /** Seconds until the tala proper begins; positive only during a count-in. */
  countInRemaining(): number {
    if (!this.ctx || !this.seq || !this.playing) return 0;
    const first = this.queue.find((e) => e.kind === 'kriya');
    if (!first) return 0;
    return Math.max(0, first.time - this.ctx.currentTime);
  }

  /**
   * Re-phase the cycle so sam falls on the moment this was called.
   *
   * The tap responds to what was *heard*, and what is heard now left the
   * scheduler `latency` ago — so the tap marks scheduler-time
   * `currentTime - latency`. Without that subtraction every alignment lands
   * systematically late by the output latency, which on Bluetooth is enough to
   * be worse than not aligning at all.
   */
  alignSam(): void {
    if (!this.ctx || !this.seq || !this.playing) return;
    this.seq.alignSam(this.ctx.currentTime - this.latency, this.ctx.currentTime + SCHEDULE_AHEAD);
    this.appliedNudge = 0;
  }

  /** Shift the cycle later (positive) or earlier (negative), in seconds. */
  nudge(delta: number): void {
    if (!this.ctx || !this.seq || !this.playing) return;
    this.seq.nudge(delta, this.ctx.currentTime + SCHEDULE_AHEAD);
    this.appliedNudge += delta;
  }

  setTempo(bpm: number): void {
    this.seq?.setTempo(bpm);
  }

  setGati(gati: Gati): void {
    this.seq?.setGati(gati);
  }

  setKalai(kalai: Kalai): void {
    this.seq?.setKalai(kalai);
  }

  setTala(tala: Tala, jati: Jati): void {
    this.seq?.setTala(tala, jati);
  }

  setMix(mix: Partial<VoiceMix>): void {
    this.mix = { ...this.mix, ...mix };
    if (this.master) this.master.gain.value = this.mix.master;
  }

  getMix(): VoiceMix {
    return { ...this.mix };
  }

  /** Re-sync after the tab was hidden and the context may have been throttled. */
  resyncIfNeeded(): void {
    if (!this.ctx || !this.playing || !this.seq) return;
    if (this.seq.nextTime < this.ctx.currentTime - 0.25) {
      this.seq.start(this.ctx.currentTime + 0.05);
      this.queue = [];
    }
  }

  dispose(): void {
    this.stop();
    // The context is shared with the other tab, so it is not closed here.
    this.ctx = null;
  }
}
