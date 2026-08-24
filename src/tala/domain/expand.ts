import type { AngaType, Beat, Jati, Tala } from './types';

/** Aksharas in one anga, given the tala's jati. */
export function angaLength(anga: AngaType, jati: Jati): number {
  switch (anga) {
    case 'laghu':
      return jati;
    case 'drutam':
      return 2;
    case 'anudrutam':
      return 1;
  }
}

/**
 * The core of the domain model: turn a limb pattern into the sequence of
 * gestures that make up one avartana.
 *
 *   laghu     → beat, finger × (jati - 1)
 *   drutam    → beat, wave
 *   anudrutam → beat
 */
export function expand(angas: AngaType[], jati: Jati): Beat[] {
  const beats: Beat[] = [];
  angas.forEach((anga, angaIndex) => {
    const length = angaLength(anga, jati);
    for (let p = 0; p < length; p++) {
      const beat: Beat = {
        index: beats.length,
        angaIndex,
        kriya: p === 0 ? 'beat' : anga === 'laghu' ? 'finger' : 'wave',
        isSam: beats.length === 0,
        positionInAnga: p + 1,
      };
      if (beat.kriya === 'finger') beat.fingerOrdinal = p;
      beats.push(beat);
    }
  });
  return beats;
}

/**
 * Chapu talas, expanded from their group lengths. Each group is treated as an
 * anga of that fixed length, which is what the hand actually does:
 *
 *   group of 1  → beat                       (like an anudrutam)
 *   group of 2  → beat, wave                 (like a drutam)
 *   group of n  → beat, finger x (n - 1)     (like a laghu of n)
 *
 * So Misra Chapu (3 + 2 + 2) is beat, count, count | beat, wave | beat, wave —
 * not a flat run of ticks between the claps.
 */
export function expandChapu(groups: number[]): Beat[] {
  const beats: Beat[] = [];
  groups.forEach((length, angaIndex) => {
    for (let p = 0; p < length; p++) {
      const beat: Beat = {
        index: beats.length,
        angaIndex,
        kriya: p === 0 ? 'beat' : length === 2 ? 'wave' : 'finger',
        isSam: beats.length === 0,
        positionInAnga: p + 1,
      };
      if (beat.kriya === 'finger') beat.fingerOrdinal = p;
      beats.push(beat);
    }
  });
  return beats;
}

/** The 1-based aksharas that carry a clap, derived from the group lengths. */
export function clapPositions(groups: number[]): number[] {
  const claps: number[] = [];
  let n = 1;
  for (const g of groups) {
    claps.push(n);
    n += g;
  }
  return claps;
}

/** Expand any tala, suladi or chapu. */
export function expandTala(tala: Tala, jati: Jati): Beat[] {
  if (tala.chapu) return expandChapu(tala.chapu.groups);
  if (tala.angas) return expand(tala.angas, jati);
  throw new Error(`Tala ${tala.id} has neither angas nor a chapu pattern`);
}

/** Total aksharas in one avartana. */
export function aksharaCount(tala: Tala, jati: Jati): number {
  if (tala.chapu) return tala.chapu.groups.reduce((a, b) => a + b, 0);
  if (tala.angas) return tala.angas.reduce((n, a) => n + angaLength(a, jati), 0);
  throw new Error(`Tala ${tala.id} has neither angas nor a chapu pattern`);
}

/** Beats grouped by anga, for rendering the cycle as limbs. */
export function groupByAnga(beats: Beat[]): Beat[][] {
  const groups: Beat[][] = [];
  for (const b of beats) {
    (groups[b.angaIndex] ??= []).push(b);
  }
  return groups;
}

/** Human-readable name, e.g. "Chatusra Triputa" or "Misra Chapu". */
export function talaDisplayName(tala: Tala, jati: Jati, jatiNames: Record<Jati, string>): string {
  if (tala.family === 'chapu') return tala.name;
  return `${jatiNames[jati]} ${tala.name}`;
}
