import { expandTala } from '../domain/expand';
import { aksharaDuration, gatiOffsets } from '../domain/timing';
import type { Beat, Gati, Jati, Kalai, Kriya, Tala } from '../domain/types';

export interface SequencerConfig {
  tala: Tala;
  jati: Jati;
  bpm: number;
  gati: Gati;
  kalai: Kalai;
}

export interface ScheduledEvent {
  /** Absolute time on the audio clock, in seconds. */
  time: number;
  kind: 'kriya' | 'gati';
  kriya: Kriya;
  beatIndex: number;
  isSam: boolean;
  avartana: number;
  beat: Beat;
}

/**
 * Generates the event stream for a tala as absolute times on the audio clock.
 *
 * Drift-free by construction: every event time is computed as
 *   anchorTime + (n - anchorAkshara) * aksharaDuration
 * from an integer counter, never by accumulating a float. Tempo and tala
 * changes re-anchor at the next akshara boundary so the cycle never lurches.
 */
export class Sequencer {
  private config: SequencerConfig;
  private beats: Beat[];
  /** Aksharas elapsed since the anchor. */
  private n = 0;
  private anchorTime = 0;
  /** Global akshara counter since start, for the avartana number. */
  private absolute = 0;

  constructor(config: SequencerConfig) {
    this.config = { ...config };
    this.beats = expandTala(config.tala, config.jati);
  }

  get aksharaDuration(): number {
    return aksharaDuration(this.config.bpm, this.config.kalai);
  }

  get avartanaLength(): number {
    return this.beats.length;
  }

  get currentConfig(): Readonly<SequencerConfig> {
    return this.config;
  }

  /** Time of the next akshara to be emitted. */
  get nextTime(): number {
    return this.anchorTime + this.n * this.aksharaDuration;
  }

  /** Begin at an absolute audio-clock time. */
  start(atTime: number): void {
    this.anchorTime = atTime;
    this.n = 0;
    this.absolute = 0;
  }

  /**
   * Re-anchor without disturbing the already-scheduled next akshara. Used when
   * tempo or tala changes mid-flight: the pending event keeps its time, and the
   * new duration applies from there on.
   */
  private reanchor(): void {
    this.anchorTime = this.nextTime;
    this.n = 0;
  }

  /**
   * Skip past any aksharas that now fall before `notBefore`, so a shift can
   * never schedule an event into the past (which would fire a burst of
   * catch-up events all at once).
   */
  private ensureFuture(notBefore: number): void {
    while (this.nextTime < notBefore) {
      this.n++;
      this.absolute++;
    }
  }

  /**
   * Shift the whole cycle later (positive) or earlier (negative) without
   * touching tempo or cycle position. `notBefore` must be past the scheduler's
   * lookahead horizon — events already handed to Web Audio cannot be moved.
   */
  nudge(delta: number, notBefore: number): void {
    this.anchorTime += delta;
    this.ensureFuture(notBefore);
  }

  /**
   * Declare that sam falls at `atTime`, and re-phase the cycle around it.
   * Playing resumes from whichever akshara of the new grid lands at or after
   * `notBefore`, so the cycle re-aligns without repeating or dropping a beat.
   */
  alignSam(atTime: number, notBefore: number): void {
    const dur = this.aksharaDuration;
    const m = Math.max(0, Math.ceil((notBefore - atTime) / dur));
    this.anchorTime = atTime + m * dur;
    this.n = 0;
    this.absolute = m;
  }

  setTempo(bpm: number): void {
    this.reanchor();
    this.config.bpm = bpm;
  }

  setKalai(kalai: Kalai): void {
    this.reanchor();
    this.config.kalai = kalai;
  }

  setGati(gati: Gati): void {
    this.config.gati = gati;
  }

  /** Change tala/jati. Restarts the cycle from sam at the next akshara. */
  setTala(tala: Tala, jati: Jati): void {
    this.reanchor();
    this.config.tala = tala;
    this.config.jati = jati;
    this.beats = expandTala(tala, jati);
    this.absolute = 0;
  }

  /**
   * Emit every event of the next akshara and advance. Returns the kriya event
   * first, then any gati ghost pulses that fall inside that akshara.
   */
  advance(): ScheduledEvent[] {
    const time = this.nextTime;
    const beat = this.beats[this.absolute % this.beats.length];
    const avartana = Math.floor(this.absolute / this.beats.length);

    const events: ScheduledEvent[] = [
      { time, kind: 'kriya', kriya: beat.kriya, beatIndex: beat.index, isSam: beat.isSam, avartana, beat },
    ];

    if (this.config.gati > 1) {
      for (const offset of gatiOffsets(this.config.bpm, this.config.gati, this.config.kalai)) {
        events.push({
          time: time + offset,
          kind: 'gati',
          kriya: beat.kriya,
          beatIndex: beat.index,
          isSam: false,
          avartana,
          beat,
        });
      }
    }

    this.n++;
    this.absolute++;
    return events;
  }
}
