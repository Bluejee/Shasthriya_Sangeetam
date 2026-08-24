import { describe, expect, it } from 'vitest';
import { OfflineAudioContext } from 'node-web-audio-api';
import { DEFAULT_MIX, VoiceBank, type VoiceName } from './voices';
import { Sequencer } from './sequencer';
import { getTala } from '../domain/talas';

const SR = 44100;

/** Render a callback's scheduled audio to raw PCM. */
async function render(seconds: number, fn: (bank: VoiceBank) => void): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, Math.ceil(SR * seconds), SR);
  const master = ctx.createGain();
  master.gain.value = 1;
  master.connect(ctx.destination);
  const bank = new VoiceBank(ctx as unknown as AudioContext, master as unknown as AudioNode);
  fn(bank);
  const buffer = await ctx.startRendering();
  // copy out: the channel data is a view onto native memory owned by the
  // rendered buffer, and reading it after later renders is not safe
  return Float32Array.from(buffer.getChannelData(0));
}

/** Frame-wise RMS envelope. */
function envelope(pcm: Float32Array, frame = 128): Float32Array {
  const out = new Float32Array(Math.floor(pcm.length / frame));
  for (let f = 0; f < out.length; f++) {
    let sum = 0;
    for (let i = 0; i < frame; i++) {
      const v = pcm[f * frame + i];
      sum += v * v;
    }
    out[f] = Math.sqrt(sum / frame);
  }
  return out;
}

/**
 * Onset times in seconds, by peak-picking the positive envelope difference.
 * Attack-based rather than level-based, so a quiet tick landing on the decay
 * tail of a loud sam is still detected — which is exactly what gati does.
 */
function onsets(pcm: Float32Array, threshold: number, minGap = 0.08, frame = 128): number[] {
  const env = envelope(pcm, frame);
  const flux = env.map((v, i) => (i > 0 ? Math.max(0, v - env[i - 1]) : v));
  const minGapFrames = Math.ceil((minGap * SR) / frame);
  const peak = Math.max(...flux);
  const floor = Math.max(threshold, peak * 0.06);
  const times: number[] = [];
  let last = -Infinity;
  for (let f = 1; f < flux.length - 1; f++) {
    if (flux[f] < floor) continue;
    // must be the largest flux in its neighbourhood, so the noise transient and
    // the tonal body of one strike are not counted as two onsets
    let isPeak = true;
    for (let d = -3; d <= 3; d++) {
      const g = f + d;
      if (g >= 0 && g < flux.length && flux[g] > flux[f]) { isPeak = false; break; }
    }
    if (!isPeak) continue;
    if (f - last < minGapFrames) continue;
    last = f;
    // back off to where the attack began — the wave voice has a deliberately
    // slow attack, so its flux peak sits well after its onset
    let start = f;
    while (start > 0 && flux[start - 1] > floor * 0.15) start--;
    times.push((start * frame) / SR);
  }
  return times;
}

/** Spectral centroid in Hz, via a coarse DFT over the attack portion. */
function centroid(pcm: Float32Array, samples = 2048): number {
  const n = Math.min(samples, pcm.length);
  let num = 0;
  let den = 0;
  for (let k = 1; k < n / 2; k += 2) {
    let re = 0;
    let im = 0;
    for (let i = 0; i < n; i++) {
      const a = (-2 * Math.PI * k * i) / n;
      re += pcm[i] * Math.cos(a);
      im += pcm[i] * Math.sin(a);
    }
    const mag = Math.sqrt(re * re + im * im);
    const freq = (k * SR) / n;
    num += mag * freq;
    den += mag;
  }
  return den > 0 ? num / den : 0;
}

/** Time from onset until the signal falls below 5% of its peak. */
function decayTime(pcm: Float32Array): number {
  const env = envelope(pcm);
  const peak = Math.max(...env);
  for (let f = 0; f < env.length; f++) {
    if (env[f] >= peak) {
      for (let g = f; g < env.length; g++) {
        if (env[g] < peak * 0.05) return ((g - f) * 128) / SR;
      }
    }
  }
  return env.length * 128 / SR;
}

describe('rendered audio — the voices actually sound', () => {
  const voices: VoiceName[] = ['beat', 'sam', 'finger', 'wave', 'gati'];

  it('produces audible output for every voice', async () => {
    for (const v of voices) {
      const pcm = await render(0.5, (bank) => bank.play(v, 0.01, 0.9));
      const peak = Math.max(...Array.from(pcm, Math.abs));
      expect(peak, `${v} was silent`).toBeGreaterThan(0.02);
      expect(peak, `${v} clipped`).toBeLessThanOrEqual(1.0);
    }
  });

  it('emits nothing at zero gain', async () => {
    const pcm = await render(0.3, (bank) => bank.play('beat', 0.01, 0));
    expect(Math.max(...Array.from(pcm, Math.abs))).toBe(0);
  });

  /**
   * The voices must separate on pitch AND decay, not pitch alone — that is what
   * keeps them apart on a phone speaker.
   */
  it('separates the kriya voices by pitch', async () => {
    const c: Record<string, number> = {};
    for (const v of ['beat', 'wave', 'finger'] as VoiceName[]) {
      const pcm = await render(0.5, (bank) => bank.play(v, 0, 0.9));
      c[v] = centroid(pcm);
    }
    expect(c.beat).toBeLessThan(c.wave);
    expect(c.wave).toBeLessThan(c.finger);
  });

  it('separates the kriya voices by decay length', async () => {
    const d: Record<string, number> = {};
    for (const v of ['beat', 'wave', 'finger'] as VoiceName[]) {
      const pcm = await render(0.8, (bank) => bank.play(v, 0, 0.9));
      d[v] = decayTime(pcm);
    }
    expect(d.finger).toBeLessThan(d.wave);
    expect(d.wave).toBeLessThan(d.beat);
  });

  it('makes sam louder and brighter than a plain beat', async () => {
    const beat = await render(0.6, (bank) => bank.play('beat', 0, 0.9));
    const sam = await render(0.6, (bank) => bank.play('sam', 0, 0.9));
    expect(Math.max(...Array.from(sam, Math.abs))).toBeGreaterThan(
      Math.max(...Array.from(beat, Math.abs)),
    );
    expect(centroid(sam)).toBeGreaterThan(centroid(beat));
  });

  it('keeps gati ticks well below the kriya voices', async () => {
    const gati = await render(0.3, (bank) => bank.play('gati', 0, 0.28));
    const beat = await render(0.3, (bank) => bank.play('beat', 0, 1.0));
    expect(Math.max(...Array.from(gati, Math.abs))).toBeLessThan(
      Math.max(...Array.from(beat, Math.abs)) * 0.5,
    );
  });
});

describe('rendered audio — the cycle lands on time', () => {
  /**
   * End-to-end: run the sequencer through the real voices into an offline
   * render, then measure onsets back out of the PCM. This checks the whole
   * audio path, not just the timing arithmetic.
   */
  it('places 16 aksharas of Adi tala at the right instants', async () => {
    const bpm = 120;
    const seconds = 8.6;
    const triputa = getTala('triputa')!;
    const kriyas: string[] = [];

    const pcm = await render(seconds, (bank) => {
      const seq = new Sequencer({ tala: triputa, jati: 4, bpm, gati: 1, kalai: 1 });
      seq.start(0.05);
      for (let i = 0; i < 16; i++) {
        for (const e of seq.advance()) {
          kriyas.push(e.isSam ? 'sam' : e.kriya);
          bank.play(e.isSam ? 'sam' : e.kriya, e.time, 0.9);
        }
      }
    });

    const times = onsets(pcm, 0.01);
    expect(times).toHaveLength(16);

    const dur = 60 / bpm;
    times.forEach((t, i) => {
      // Scheduling is exact to 1e-9 (see sequencer.test.ts); what is measured
      // here is the audible attack. The sashabda voices are percussive and
      // land within a few ms. The wave is deliberately a soft 14ms swell, so
      // its attack is detectable slightly later — that is the voice design,
      // not drift.
      const tolerance = kriyas[i] === 'wave' ? 0.018 : 0.008;
      expect(
        Math.abs(t - (0.05 + i * dur)),
        `akshara ${i + 1} (${kriyas[i]}) at ${t.toFixed(4)}s`,
      ).toBeLessThan(tolerance);
    });

    // and regardless of attack shape, no cumulative drift across the 16
    expect(Math.abs((times[15] - times[0]) - 15 * dur)).toBeLessThan(0.012);
  });

  it('renders the two sams of Adi tala as the loudest events in the cycle', async () => {
    const triputa = getTala('triputa')!;
    const pcm = await render(4.6, (bank) => {
      const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 120, gati: 1, kalai: 1 });
      seq.start(0.05);
      for (let i = 0; i < 8; i++) {
        for (const e of seq.advance()) bank.play(e.isSam ? 'sam' : e.kriya, e.time, 0.9);
      }
    });

    // peak amplitude in each akshara window
    const peaks: number[] = [];
    for (let i = 0; i < 8; i++) {
      const from = Math.floor((0.05 + i * 0.5) * SR);
      const to = Math.floor((0.05 + i * 0.5 + 0.4) * SR);
      let p = 0;
      for (let s = from; s < to; s++) p = Math.max(p, Math.abs(pcm[s]));
      peaks.push(p);
    }
    // index 0 is sam; it must beat every other akshara in the cycle
    const loudest = peaks.indexOf(Math.max(...peaks));
    expect(loudest).toBe(0);
  });

  it('renders gati ghost pulses between the kriyas', async () => {
    const triputa = getTala('triputa')!;
    const pcm = await render(2.2, (bank) => {
      const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 120, gati: 4, kalai: 1 });
      seq.start(0.05);
      for (let i = 0; i < 4; i++) {
        for (const e of seq.advance()) {
          bank.play(e.kind === 'gati' ? 'gati' : e.isSam ? 'sam' : e.kriya, e.time, e.kind === 'gati' ? 0.3 : 0.9);
        }
      }
    });
    // 4 aksharas x 4 sub-pulses = 16 onsets
    const times = onsets(pcm, 0.004, 0.06);
    expect(times.length).toBe(16);
    for (let i = 1; i < times.length; i++) {
      expect(Math.abs(times[i] - times[i - 1] - 0.125)).toBeLessThan(0.008);
    }
  });
});

describe('headroom', () => {
  /**
   * Every voice at its default mix level, densest gati, fastest tempo — the
   * worst case for voices overlapping. Nothing may exceed full scale, because
   * a clipped click is an audible crack that ruins the reference.
   */
  const worstCases: { gati: 1 | 3 | 4 | 5 | 7 | 9; bpm: number }[] = [
    { gati: 1, bpm: 72 },
    { gati: 4, bpm: 72 },
    { gati: 7, bpm: 280 },
    { gati: 9, bpm: 300 },
  ];

  for (const { gati, bpm } of worstCases) {
    it(`stays below full scale at gati ${gati}, ${bpm} akshara/min`, async () => {
      const triputa = getTala('triputa')!;
      const pcm = await render(6, (bank) => {
        const seq = new Sequencer({ tala: triputa, jati: 4, bpm, gati, kalai: 1 });
        seq.start(0.05);
        for (let i = 0; i < Math.ceil((bpm / 60) * 5); i++) {
          for (const e of seq.advance()) {
            const voice = e.kind === 'gati' ? 'gati' : e.isSam ? 'sam' : e.kriya;
            bank.play(voice, e.time, DEFAULT_MIX[voice]);
          }
        }
      });
      let peak = 0;
      for (const s of pcm) peak = Math.max(peak, Math.abs(s));
      expect(peak).toBeLessThan(1.0);
      expect(peak).toBeGreaterThan(0.5); // and it is actually loud enough to use
    });
  }

  it('keeps every voice inside full scale at maximum gain', async () => {
    for (const v of ['beat', 'sam', 'finger', 'wave', 'gati', 'countin'] as VoiceName[]) {
      const pcm = await render(0.6, (bank) => bank.play(v, 0, 1.0));
      let peak = 0;
      for (const s of pcm) peak = Math.max(peak, Math.abs(s));
      expect(peak, `${v} peaked at ${peak.toFixed(3)}`).toBeLessThan(1.0);
      // and the voices sit at comparable levels, so the mix means what it says
      expect(peak, `${v} is too quiet to balance`).toBeGreaterThan(0.4);
    }
  });
});
