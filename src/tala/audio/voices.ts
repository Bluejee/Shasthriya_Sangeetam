import type { Kriya } from '../domain/types';

export type VoiceName = Kriya | 'sam' | 'gati' | 'countin';

export interface VoiceMix {
  master: number;
  beat: number;
  finger: number;
  wave: number;
  sam: number;
  gati: number;
}

export const DEFAULT_MIX: VoiceMix = {
  master: 0.9,
  beat: 1.0,
  finger: 0.75,
  wave: 0.6,
  sam: 1.0,
  gati: 0.28,
};

/**
 * A short noise buffer, made once and reused by every percussive voice.
 * Deterministically generated: with Math.random the peak level of the
 * noise-based voices varied by ~40% between page loads, which made the mix
 * unreliable and the level calibration below unmeasurable.
 */
function makeNoise(ctx: BaseAudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 0.4);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 0x2f6e2b1;
  for (let i = 0; i < length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = (seed / 0x3fffffff) - 1;
  }
  return buffer;
}

/**
 * Per-voice calibration. Without it the `gain` argument means something
 * different for every voice — filtered noise peaks far hotter than a sine, and
 * the band-passed wave comes out ~5x quieter than the beat. These factors make
 * a gain of 1.0 land at a comparable peak for every voice, so the values in
 * VoiceMix mean what they say and nothing clips at full mix.
 */
const LEVEL: Record<VoiceName, number> = {
  beat: 0.84,
  sam: 0.80,
  finger: 0.60,
  wave: 3.30,
  gati: 0.80,
  countin: 0.55,
};

/**
 * Synthesised voices, one per kriya. They are deliberately separated on three
 * axes at once — pitch, attack and decay — so they stay distinguishable on a
 * phone speaker, which is where a pitch-only scheme falls apart.
 *
 *   beat   low, woody, fast attack, long-ish decay   — the palm-down strike
 *   sam    the beat plus a bright partial            — count 1 of the avartana
 *   finger high, dry, very short                     — a finger count
 *   wave   mid, soft attack, airy                    — the silent palm-up turn
 *   gati   barely-there tick                         — sub-pulse
 */
export class VoiceBank {
  private noise: AudioBuffer;

  constructor(private ctx: AudioContext, private out: AudioNode) {
    this.noise = makeNoise(ctx);
  }

  play(voice: VoiceName, time: number, gain: number): void {
    if (gain <= 0) return;
    const g = gain * LEVEL[voice];
    switch (voice) {
      case 'beat':
        this.thump(time, g, 96, 0.26);
        break;
      case 'sam':
        this.thump(time, g, 128, 0.3);
        this.tone(time, g * 0.35, 512, 0.16, 'triangle');
        break;
      case 'finger':
        this.click(time, g, 3200, 0.035, 0.0006);
        break;
      case 'wave':
        this.puff(time, g);
        break;
      case 'gati':
        this.click(time, g, 5200, 0.014, 0.0004);
        break;
      case 'countin':
        this.tone(time, g, 880, 0.07, 'square');
        break;
    }
  }

  /** Low woody strike: pitch-dropping sine with a noise transient. */
  private thump(time: number, gain: number, freq: number, decay: number): void {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 2.2, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.04);
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(gain, time + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    osc.connect(env).connect(this.out);
    osc.start(time);
    osc.stop(time + decay + 0.02);

    // transient so it reads as a strike, not a pad
    const src = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const nEnv = this.ctx.createGain();
    src.buffer = this.noise;
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    nEnv.gain.setValueAtTime(gain * 0.5, time);
    nEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.03);
    src.connect(filter).connect(nEnv).connect(this.out);
    src.start(time);
    src.stop(time + 0.06);
  }

  /** Dry high tick: filtered noise burst, near-instant decay. */
  private click(time: number, gain: number, cutoff: number, decay: number, attack: number): void {
    const src = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    src.buffer = this.noise;
    filter.type = 'highpass';
    filter.frequency.value = cutoff;
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(gain, time + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    src.connect(filter).connect(env).connect(this.out);
    src.start(time);
    src.stop(time + decay + 0.02);
  }

  /** Airy mid puff with a slow attack — audibly not a strike. */
  private puff(time: number, gain: number): void {
    const src = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    src.buffer = this.noise;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(700, time);
    filter.frequency.exponentialRampToValueAtTime(1600, time + 0.12);
    filter.Q.value = 1.4;
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(gain * 0.9, time + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);
    src.connect(filter).connect(env).connect(this.out);
    src.start(time);
    src.stop(time + 0.2);
  }

  private tone(time: number, gain: number, freq: number, decay: number, type: OscillatorType): void {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(gain, time + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    osc.connect(env).connect(this.out);
    osc.start(time);
    osc.stop(time + decay + 0.02);
  }
}
