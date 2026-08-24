/**
 * Pitch, against a moveable Sa.
 *
 * Equal-tempered. That is a real simplification — the 22-shruti system means a
 * Ri in Todi is not acoustically the Ri of Mayamalavagaula — and the UI says so
 * rather than leaving it implied. See RAGAS.md §3 and §11.
 */

/** Sa positions a singer or player would actually choose. */
export const SA_CHOICES = [
  { label: 'C', hz: 261.626 },
  { label: 'C♯', hz: 277.183 },
  { label: 'D', hz: 293.665 },
  { label: 'E♭', hz: 311.127 },
  { label: 'E', hz: 329.628 },
  { label: 'F', hz: 349.228 },
  { label: 'F♯', hz: 369.994 },
  { label: 'G', hz: 391.995 },
  { label: 'A♭', hz: 415.305 },
  { label: 'A', hz: 440.0 },
  { label: 'B♭', hz: 466.164 },
  { label: 'B', hz: 493.883 },
] as const;

export const DEFAULT_SA_HZ = 261.626;

/** Semitones above Sa → Hz. `octave` shifts by whole octaves. */
export function hz(saHz: number, semitone: number, octave = 0): number {
  return saHz * Math.pow(2, (semitone + 12 * octave) / 12);
}

/** For test assertions and for showing tuning honestly. */
export function cents(from: number, to: number): number {
  return 1200 * Math.log2(to / from);
}
