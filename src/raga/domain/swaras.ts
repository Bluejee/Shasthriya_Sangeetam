/**
 * The 16 swarasthanas.
 *
 * Sixteen names over twelve pitches: four pitches carry two names each, because
 * a swara is a *function* (which degree of the scale it acts as), not a
 * frequency. See RAGAS.md §3.
 */
export type SwaraName =
  | 'S'
  | 'R1' | 'R2' | 'R3'
  | 'G1' | 'G2' | 'G3'
  | 'M1' | 'M2'
  | 'P'
  | 'D1' | 'D2' | 'D3'
  | 'N1' | 'N2' | 'N3';

/** 1 = Sa, 2 = Ri, 3 = Ga, 4 = Ma, 5 = Pa, 6 = Dha, 7 = Ni. */
export type Degree = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface Swara {
  name: SwaraName;
  degree: Degree;
  /** Semitones above Sa, 0..11. */
  semitone: number;
  fullName: string;
  /** Solfa syllable as sung. */
  solfa: string;
}

export const SWARAS: Record<SwaraName, Swara> = {
  S:  { name: 'S',  degree: 1, semitone: 0,  fullName: 'Shadja',                  solfa: 'Sa' },
  R1: { name: 'R1', degree: 2, semitone: 1,  fullName: 'Shuddha Rishabha',        solfa: 'Ri' },
  R2: { name: 'R2', degree: 2, semitone: 2,  fullName: 'Chatushruti Rishabha',    solfa: 'Ri' },
  R3: { name: 'R3', degree: 2, semitone: 3,  fullName: 'Shatshruti Rishabha',     solfa: 'Ri' },
  G1: { name: 'G1', degree: 3, semitone: 2,  fullName: 'Shuddha Gandhara',        solfa: 'Ga' },
  G2: { name: 'G2', degree: 3, semitone: 3,  fullName: 'Sadharana Gandhara',      solfa: 'Ga' },
  G3: { name: 'G3', degree: 3, semitone: 4,  fullName: 'Antara Gandhara',         solfa: 'Ga' },
  M1: { name: 'M1', degree: 4, semitone: 5,  fullName: 'Shuddha Madhyama',        solfa: 'Ma' },
  M2: { name: 'M2', degree: 4, semitone: 6,  fullName: 'Prati Madhyama',          solfa: 'Ma' },
  P:  { name: 'P',  degree: 5, semitone: 7,  fullName: 'Panchama',                solfa: 'Pa' },
  D1: { name: 'D1', degree: 6, semitone: 8,  fullName: 'Shuddha Dhaivata',        solfa: 'Dha' },
  D2: { name: 'D2', degree: 6, semitone: 9,  fullName: 'Chatushruti Dhaivata',    solfa: 'Dha' },
  D3: { name: 'D3', degree: 6, semitone: 10, fullName: 'Shatshruti Dhaivata',     solfa: 'Dha' },
  N1: { name: 'N1', degree: 7, semitone: 9,  fullName: 'Shuddha Nishada',         solfa: 'Ni' },
  N2: { name: 'N2', degree: 7, semitone: 10, fullName: 'Kaisiki Nishada',         solfa: 'Ni' },
  N3: { name: 'N3', degree: 7, semitone: 11, fullName: 'Kakali Nishada',          solfa: 'Ni' },
};

export const ALL_SWARAS: Swara[] = Object.values(SWARAS);

/** The two swaras that share a pitch, for the four pitches that have two names. */
export const HOMOPHONES: [SwaraName, SwaraName][] = [
  ['R2', 'G1'],
  ['R3', 'G2'],
  ['D2', 'N1'],
  ['D3', 'N2'],
];

export const DEGREE_NAMES: Record<Degree, string> = {
  1: 'Shadja', 2: 'Rishabha', 3: 'Gandhara', 4: 'Madhyama',
  5: 'Panchama', 6: 'Dhaivata', 7: 'Nishada',
};

export function swara(name: SwaraName): Swara {
  return SWARAS[name];
}

/** The achala (immovable) swaras — one position each, and the drone's notes. */
export const ACHALA: SwaraName[] = ['S', 'P'];
