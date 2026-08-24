/**
 * Which finger marks each count of a laghu. Counts run 1..(jati-1), following
 * the anga's opening beat.
 *
 * Traditions differ once the five fingers run out (misra, sankeerna laghus).
 * Both documented conventions are offered; the audio is identical either way,
 * only the on-screen hand differs. See TALAS.md §3.
 */
export type FingeringConvention = 'reverse' | 'repeat';

export const FINGERS = ['little', 'ring', 'middle', 'index', 'thumb'] as const;
export type Finger = (typeof FINGERS)[number];

export function fingerFor(ordinal: number, convention: FingeringConvention): Finger {
  const i = ordinal - 1;
  if (i < 5) return FINGERS[i];
  if (convention === 'repeat') return FINGERS[i % 5];
  // 'reverse': walk back down the hand — index, middle, ring, little, then out again
  const back = i - 5;
  const seq: Finger[] = ['index', 'middle', 'ring', 'little'];
  return seq[back % seq.length];
}

export const CONVENTION_LABELS: Record<FingeringConvention, string> = {
  reverse: 'Reverse back down the hand',
  repeat: 'Repeat from the little finger',
};
