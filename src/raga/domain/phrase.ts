/**
 * Turning a raga's arohana and avarohana into a playable line of notes.
 *
 * The ascent runs up to the upper Sa and the descent comes back down from it,
 * which is how a scale is actually sung — Sa Ri Ga Ma Pa Dha Ni Ṡa, Ṡa Ni Dha
 * Pa Ma Ga Ri Sa. The upper Sa is the same swara an octave up, not an eighth
 * degree.
 */
import { SWARAS, type SwaraName } from './swaras';

export interface Note {
  swara: SwaraName;
  semitone: number;
  /** 0 = the reference octave, 1 = the Sa above it. */
  octave: number;
  /** True for both Sas — the app accents them so the tonic stays audible. */
  isSa: boolean;
}

export type PhraseMode = 'arohana' | 'avarohana' | 'both';

function note(swara: SwaraName, octave: number): Note {
  return { swara, semitone: SWARAS[swara].semitone, octave, isSa: swara === 'S' };
}

/** Ascending line, closed by the upper Sa. */
export function arohanaNotes(swaras: readonly SwaraName[]): Note[] {
  return [...swaras.map((s) => note(s, 0)), note('S', 1)];
}

/**
 * Descending line, opened by the upper Sa.
 *
 * `swaras` is given in **descending order** and excludes that upper Sa. It is
 * deliberately not the reverse of the ascent: for most janya ragas the descent
 * is a different line, and for a vakra raga it is not monotonic at all, so it
 * cannot be derived — it has to be stored.
 */
export function avarohanaNotes(swaras: readonly SwaraName[]): Note[] {
  return [note('S', 1), ...swaras.map((s) => note(s, 0))];
}

/** A melakarta's descent is its ascent reversed; janyas say for themselves. */
export function descending(swaras: readonly SwaraName[]): SwaraName[] {
  return [...swaras].reverse();
}

/**
 * The two lines joined.
 *
 * The upper Sa appears twice: once closing the ascent, once opening the descent.
 * This was initially written to elide it into a single turn note, on the theory
 * that a repeated Ṡa would sound wrong — but that is not how the line is sung or
 * taught. The avarohana begins on Ṡa, and dropping it makes the descent look and
 * feel like it starts on Ni.
 */
export function phrase(
  arohana: readonly SwaraName[],
  /** In descending order, without the upper Sa. */
  avarohana: readonly SwaraName[],
  mode: PhraseMode = 'both',
): Note[] {
  if (mode === 'arohana') return arohanaNotes(arohana);
  if (mode === 'avarohana') return avarohanaNotes(avarohana);
  return [...arohanaNotes(arohana), ...avarohanaNotes(avarohana)];
}

/** Semitones from the lower Sa, for pitch. */
export function absoluteSemitone(n: Note): number {
  return n.semitone + 12 * n.octave;
}
