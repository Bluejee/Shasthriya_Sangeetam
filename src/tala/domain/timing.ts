import type { Gati, Kalai } from './types';

/** Seconds occupied by one akshara. Tempo is in aksharas per minute. */
export function aksharaDuration(bpm: number, kalai: Kalai = 1): number {
  return (60 / bpm) * kalai;
}

/** Seconds occupied by one complete avartana. */
export function avartanaDuration(bpm: number, aksharas: number, kalai: Kalai = 1): number {
  return aksharaDuration(bpm, kalai) * aksharas;
}

/**
 * Offsets, in seconds from the start of an akshara, of its gati sub-pulses.
 * The pulse at offset 0 coincides with the kriya itself and is excluded — the
 * kriya voice sounds there instead of a ghost tick.
 */
export function gatiOffsets(bpm: number, gati: Gati, kalai: Kalai = 1): number[] {
  const step = aksharaDuration(bpm, kalai) / gati;
  const offsets: number[] = [];
  for (let i = 1; i < gati; i++) offsets.push(i * step);
  return offsets;
}

export const MIN_BPM = 20;
export const MAX_BPM = 300;

export function clampBpm(bpm: number): number {
  return Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)));
}
