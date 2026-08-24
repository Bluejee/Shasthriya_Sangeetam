import { describe, expect, it } from 'vitest';
import { OfflineAudioContext } from 'node-web-audio-api';
import { playTone } from './tone';
import { ALL_MELAS, melakarta } from '../domain/melakarta';
import { absoluteSemitone, descending, phrase } from '../domain/phrase';
import { cents, hz } from '../domain/pitch';

const SR = 44100;
const SA = 261.626;

async function render(seconds: number, fn: (ctx: BaseAudioContext, out: AudioNode) => void) {
  const ctx = new OfflineAudioContext(1, Math.ceil(SR * seconds), SR);
  const master = ctx.createGain();
  master.gain.value = 1;
  master.connect(ctx.destination);
  fn(ctx as unknown as BaseAudioContext, master as unknown as AudioNode);
  const buffer = await ctx.startRendering();
  return Float32Array.from(buffer.getChannelData(0));
}

/**
 * Fundamental frequency, YIN-style: the cumulative-mean-normalised difference
 * function, taking the *first* dip below threshold rather than the best one.
 *
 * Plain autocorrelation was tried first and reported exactly +1200 cents on Pa —
 * it scored lag 2T higher than lag T, which is the classic octave error. Picking
 * the first qualifying lag rather than the strongest is what avoids it.
 */
function fundamental(pcm: Float32Array, from: number, to: number): number {
  const a = Math.floor(from * SR);
  const b = Math.min(pcm.length, Math.floor(to * SR));
  const slice = pcm.subarray(a, b);
  const minLag = Math.floor(SR / 1400);
  const maxLag = Math.min(Math.floor(SR / 60), Math.floor(slice.length / 2));

  const d = new Float64Array(maxLag + 1);
  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0;
    for (let i = 0; i + lag < slice.length; i++) {
      const diff = slice[i] - slice[i + lag];
      sum += diff * diff;
    }
    d[lag] = sum;
  }

  // cumulative mean normalised difference
  const dn = new Float64Array(maxLag + 1);
  let running = 0;
  dn[0] = 1;
  for (let lag = minLag; lag <= maxLag; lag++) {
    running += d[lag];
    dn[lag] = running > 0 ? (d[lag] * (lag - minLag + 1)) / running : 1;
  }

  let bestLag = minLag;
  let found = false;
  for (let lag = minLag; lag <= maxLag; lag++) {
    if (dn[lag] < 0.15) {
      // walk to the local minimum of this dip
      while (lag + 1 <= maxLag && dn[lag + 1] < dn[lag]) lag++;
      bestLag = lag;
      found = true;
      break;
    }
  }
  if (!found) {
    let best = Infinity;
    for (let lag = minLag; lag <= maxLag; lag++) {
      if (dn[lag] < best) {
        best = dn[lag];
        bestLag = lag;
      }
    }
  }

  // parabolic interpolation around the dip, for sub-bin accuracy
  const y0 = dn[bestLag - 1] ?? dn[bestLag];
  const y1 = dn[bestLag];
  const y2 = dn[bestLag + 1] ?? dn[bestLag];
  const denom = 2 * (2 * y1 - y0 - y2);
  const shift = denom !== 0 ? (y2 - y0) / denom : 0;
  return SR / (bestLag + shift);
}

function peak(pcm: Float32Array): number {
  let p = 0;
  for (const v of pcm) p = Math.max(p, Math.abs(v));
  return p;
}

describe('the pitched voice', () => {
  it('renders the pitch it was asked for', async () => {
    for (const semitone of [0, 1, 4, 6, 7, 11, 12]) {
      const target = hz(SA, semitone);
      const pcm = await render(0.8, (ctx, out) => playTone(ctx, out, target, 0.05, { duration: 0.5 }));
      const measured = fundamental(pcm, 0.1, 0.45);
      expect(Math.abs(cents(target, measured)), `${semitone} semitones`).toBeLessThan(12);
    }
  });

  it('lands near unity peak at gain 1, so the mix means what it says', async () => {
    const pcm = await render(0.8, (ctx, out) => playTone(ctx, out, SA, 0.05, { gain: 1 }));
    const p = peak(pcm);
    expect(p).toBeGreaterThan(0.85);
    expect(p).toBeLessThan(1.0);
  });

  it('does not clip a full scale played into one bus', async () => {
    const m = melakarta(29);
    const notes = phrase(m.swaraNames, descending(m.swaraNames));
    const pcm = await render(notes.length * 0.25 + 1, (ctx, out) => {
      notes.forEach((n, i) =>
        playTone(ctx, out, hz(SA, absoluteSemitone(n)), 0.05 + i * 0.25, { duration: 0.25 }),
      );
    });
    expect(peak(pcm)).toBeLessThan(1.0);
  });

  it('decays rather than sustaining', async () => {
    const pcm = await render(1.4, (ctx, out) => playTone(ctx, out, SA, 0.05, { duration: 0.3 }));
    const early = peak(pcm.subarray(Math.floor(0.06 * SR), Math.floor(0.16 * SR)));
    const late = peak(pcm.subarray(Math.floor(1.0 * SR), Math.floor(1.3 * SR)));
    expect(late).toBeLessThan(early * 0.2);
  });
});

describe('every melakarta, as rendered audio', () => {
  it('ascends monotonically in measured pitch, for all 72', async () => {
    // The scale arithmetic is tested separately; this asserts that what comes
    // out of the speaker actually rises, for every one of the 72.
    for (const m of ALL_MELAS) {
      const notes = phrase(m.swaraNames, descending(m.swaraNames), 'arohana');
      const step = 0.22;
      const pcm = await render(notes.length * step + 0.6, (ctx, out) => {
        notes.forEach((n, i) =>
          playTone(ctx, out, hz(SA, absoluteSemitone(n)), 0.03 + i * step, { duration: step }),
        );
      });
      const measured = notes.map((_, i) => {
        const at = 0.03 + i * step;
        return fundamental(pcm, at + 0.05, at + step - 0.02);
      });
      for (let i = 1; i < measured.length; i++) {
        expect(
          measured[i],
          `${m.n} ${m.name}: note ${i} (${notes[i].swara})`,
        ).toBeGreaterThan(measured[i - 1]);
      }
      // and the octave really is an octave
      expect(Math.abs(cents(measured[0], measured[measured.length - 1]) - 1200)).toBeLessThan(25);
    }
  }, 120_000);
});
