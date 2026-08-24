/**
 * Janya ragas — the derived ones. See RAGAS.md §9.
 *
 * This is the only part of the raga tab that is *data* rather than derivation,
 * and it is therefore the only part that can be silently wrong. Two guards:
 *
 *  - every entry carries a `source`, and a test fails the build without one;
 *  - every entry declares `verified`, and the UI marks the unverified ones on
 *    the face of the list rather than in a footnote.
 *
 * Everything here is currently `verified: false`. These are reconstructed from
 * common practice, not transcribed from a cited text, and several parentages are
 * genuinely disputed between schools. Marking them all unverified is the honest
 * state, and the marker is how it gets fixed: a practitioner can see what to
 * correct.
 */
import type { SwaraName } from './swaras';

export type JanyaType =
  | 'sampurna'    // 7 notes
  | 'shadava'     // 6
  | 'audava'      // 5
  | 'varja'       // omits swaras
  | 'vakra'       // zig-zag
  | 'upanga'      // only the parent's notes
  | 'bhashanga';  // borrows a foreign note

export interface Janya {
  id: string;
  name: string;
  /** Mela number, 1..72. */
  parent: number;
  /** Ascending, from Sa, without the upper Sa. */
  arohana: SwaraName[];
  /** Descending, without the upper Sa — not derivable from the ascent. */
  avarohana: SwaraName[];
  types: JanyaType[];
  /** Notes borrowed from outside the parent mela. */
  anyaSwara?: SwaraName[];
  source: string;
  verified: boolean;
  /** Set where the parentage itself is contested. */
  disputed?: string;
  note?: string;
}

const COMMON = 'common practice — reconstructed, not transcribed from a cited text';
/** Corrected by the user, a practitioner. Better provenance than my reconstruction. */
const USER = 'corrected by the user (practitioner)';

export const JANYAS: Janya[] = [
  // ─── 8 Hanumatodi ────────────────────────────────────────────────────────
  { id: 'dhanyasi', name: 'Dhanyasi', parent: 8,
    arohana: ['S', 'G2', 'M1', 'P', 'N2'],
    avarohana: ['N2', 'D1', 'P', 'M1', 'G2', 'R1', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'bhupalam', name: 'Bhupalam', parent: 8,
    arohana: ['S', 'R1', 'G2', 'P', 'D1'],
    avarohana: ['D1', 'P', 'G2', 'R1', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'asaveri', name: 'Asaveri', parent: 8,
    arohana: ['S', 'R1', 'M1', 'P', 'D1'],
    avarohana: ['N2', 'D1', 'P', 'M1', 'G2', 'R1', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'punnagavarali', name: 'Punnagavarali', parent: 8,
    arohana: ['S', 'R1', 'G2', 'M1', 'P', 'D1', 'N2'],
    avarohana: ['N2', 'D1', 'P', 'M1', 'G2', 'R1', 'S'],
    types: ['sampurna', 'upanga'], source: COMMON, verified: false,
    note: 'sung largely in the lower octave, and defined more by that tessitura than by its notes' },

  // ─── 15 Mayamalavagowla ──────────────────────────────────────────────────
  { id: 'malahari', name: 'Malahari', parent: 15,
    arohana: ['S', 'R1', 'M1', 'P', 'D1'],
    avarohana: ['D1', 'P', 'M1', 'G3', 'R1', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'the first raga taught, because the beginner exercises are set in it' },
  { id: 'bauli', name: 'Bauli', parent: 15,
    arohana: ['S', 'R1', 'G3', 'P', 'D1'],
    avarohana: ['N3', 'D1', 'P', 'G3', 'R1', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'saveri', name: 'Saveri', parent: 15,
    arohana: ['S', 'R1', 'M1', 'P', 'D1'],
    avarohana: ['N3', 'D1', 'P', 'M1', 'G3', 'R1', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'revagupti', name: 'Revagupti', parent: 15,
    arohana: ['S', 'R1', 'G3', 'P', 'D1'],
    avarohana: ['D1', 'P', 'G3', 'R1', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'lalita', name: 'Lalita', parent: 15,
    arohana: ['S', 'R1', 'G3', 'M1', 'D1', 'N3'],
    avarohana: ['N3', 'D1', 'M1', 'G3', 'R1', 'S'],
    types: ['shadava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'no Panchama at all — the drone has to take Ma instead' },
  { id: 'gowla', name: 'Gowla', parent: 15,
    arohana: ['S', 'R1', 'M1', 'P', 'N3'],
    avarohana: ['N3', 'P', 'M1', 'G3', 'R1', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'the characteristic vakra descent (G3 R1 turning back) is a prayoga this straight-line model does not capture' },

  // ─── 16 Chakravakam ──────────────────────────────────────────────────────
  { id: 'malayamarutam', name: 'Malayamarutam', parent: 16,
    arohana: ['S', 'R1', 'G3', 'P', 'D2', 'N2'],
    avarohana: ['N2', 'D2', 'P', 'G3', 'R1', 'S'],
    types: ['shadava', 'varja', 'upanga'], source: COMMON, verified: false },

  // ─── 20 Natabhairavi ─────────────────────────────────────────────────────
  { id: 'hindolam', name: 'Hindolam', parent: 20,
    arohana: ['S', 'G2', 'M1', 'D1', 'N2'],
    avarohana: ['N2', 'D1', 'M1', 'G2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'no Ri and no Pa' },
  { id: 'jonpuri', name: 'Jonpuri', parent: 20,
    arohana: ['S', 'R2', 'M1', 'P', 'D1', 'N2'],
    avarohana: ['N2', 'D1', 'P', 'M1', 'G2', 'R2', 'S'],
    types: ['shadava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'saramati', name: 'Saramati', parent: 20,
    arohana: ['S', 'R2', 'G2', 'M1', 'P', 'D1', 'N2'],
    avarohana: ['N2', 'D1', 'M1', 'G2', 'S'],
    types: ['sampurna', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'bhairavi', name: 'Bhairavi', parent: 20,
    arohana: ['S', 'R2', 'G2', 'M1', 'P', 'D2', 'N2'],
    avarohana: ['N2', 'D1', 'P', 'M1', 'G2', 'R2', 'S'],
    types: ['sampurna', 'bhashanga'], anyaSwara: ['D2'],
    source: COMMON, verified: false,
    note: 'takes D2 rising and D1 falling — the borrowed note is the raga' },

  // ─── 21 Keeravani ────────────────────────────────────────────────────────
  { id: 'kalyanavasantam', name: 'Kalyanavasantam', parent: 21,
    arohana: ['S', 'G2', 'M1', 'D1', 'N3'],
    avarohana: ['N3', 'D1', 'P', 'M1', 'G2', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },

  // ─── 22 Kharaharapriya ───────────────────────────────────────────────────
  { id: 'abhogi', name: 'Abhogi', parent: 22,
    arohana: ['S', 'R2', 'G2', 'M1', 'D2'],
    avarohana: ['D2', 'M1', 'G2', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'sriranjani', name: 'Sriranjani', parent: 22,
    arohana: ['S', 'R2', 'G2', 'M1', 'D2', 'N2'],
    avarohana: ['N2', 'D2', 'M1', 'G2', 'R2', 'S'],
    types: ['shadava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'madhyamavati', name: 'Madhyamavati', parent: 22,
    arohana: ['S', 'R2', 'M1', 'P', 'N2'],
    avarohana: ['N2', 'P', 'M1', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'the raga a concert ends in' },
  { id: 'suddha-dhanyasi', name: 'Suddha Dhanyasi', parent: 22,
    arohana: ['S', 'G2', 'M1', 'P', 'N2'],
    avarohana: ['N2', 'P', 'M1', 'G2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'also called Udayaravichandrika' },
  { id: 'sivaranjani', name: 'Sivaranjani', parent: 22,
    arohana: ['S', 'R2', 'G2', 'P', 'D2'],
    avarohana: ['D2', 'P', 'G2', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'devamanohari', name: 'Devamanohari', parent: 22,
    arohana: ['S', 'R2', 'M1', 'P', 'D2', 'N2'],
    avarohana: ['N2', 'D2', 'P', 'M1', 'R2', 'S'],
    types: ['shadava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'abheri', name: 'Abheri', parent: 22,
    arohana: ['S', 'G2', 'M1', 'P', 'N2'],
    avarohana: ['N2', 'D2', 'P', 'M1', 'G2', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    disputed: 'the textbook Abheri takes D1, making it a janya of 20 Natabhairavi; what is performed — and what is entered here — takes D2, a janya of 22, and that scale is properly Karnataka Devagandhari. Scale-identical to Hindustani Bhimpalasi' },

  // ─── 27 Sarasangi ────────────────────────────────────────────────────────
  { id: 'nalinakanti', name: 'Nalinakanti', parent: 27,
    arohana: ['S', 'G3', 'R2', 'M1', 'P', 'N3'],
    avarohana: ['N3', 'P', 'M1', 'G3', 'R2', 'S'],
    types: ['shadava', 'vakra', 'upanga'], source: COMMON, verified: false,
    note: 'the ascent turns back on itself — G3 before R2' },

  // ─── 28 Harikambhoji ─────────────────────────────────────────────────────
  { id: 'kambhoji', name: 'Kambhoji', parent: 28,
    arohana: ['S', 'R2', 'G3', 'M1', 'P', 'D2'],
    avarohana: ['N2', 'D2', 'P', 'M1', 'G3', 'R2', 'S'],
    types: ['shadava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'yadukulakambhoji', name: 'Yadukulakambhoji', parent: 28,
    arohana: ['S', 'R2', 'M1', 'P', 'D2'],
    avarohana: ['N2', 'D2', 'P', 'M1', 'G3', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'mohanam', name: 'Mohanam', parent: 28,
    arohana: ['S', 'R2', 'G3', 'P', 'D2'],
    avarohana: ['D2', 'P', 'G3', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'five notes up and five down — the plainest audava-audava there is' },
  { id: 'kedaragaula', name: 'Kedaragaula', parent: 28,
    arohana: ['S', 'R2', 'M1', 'P', 'N2'],
    avarohana: ['N2', 'D2', 'P', 'M1', 'G3', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'valaji', name: 'Valaji', parent: 28,
    arohana: ['S', 'G3', 'P', 'D2', 'N2'],
    avarohana: ['N2', 'D2', 'P', 'G3', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'kuntalavarali', name: 'Kuntalavarali', parent: 28,
    arohana: ['S', 'M1', 'P', 'D2', 'N2'],
    avarohana: ['N2', 'D2', 'P', 'M1', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'no Ri and no Ga — it climbs straight to Ma' },

  // ─── 29 Dheerasankarabharanam ────────────────────────────────────────────
  { id: 'bilahari', name: 'Bilahari', parent: 29,
    arohana: ['S', 'R2', 'G3', 'P', 'D2'],
    avarohana: ['N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'five up, seven down — the asymmetry is the raga' },
  { id: 'hamsadhwani', name: 'Hamsadhwani', parent: 29,
    arohana: ['S', 'R2', 'G3', 'P', 'N3'],
    avarohana: ['N3', 'P', 'G3', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'arabhi', name: 'Arabhi', parent: 29,
    arohana: ['S', 'R2', 'M1', 'P', 'D2'],
    avarohana: ['N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'shares its written line with Devagandhari — they are told apart by gamaka and phrasing, not by notes' },
  { id: 'devagandhari', name: 'Devagandhari', parent: 29,
    arohana: ['S', 'R2', 'M1', 'P', 'D2'],
    avarohana: ['N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'identical on paper to Arabhi — the standard demonstration that a raga is not a scale' },
  { id: 'suddha-saveri', name: 'Suddha Saveri', parent: 29,
    arohana: ['S', 'R2', 'M1', 'P', 'D2'],
    avarohana: ['D2', 'P', 'M1', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'garudadhwani', name: 'Garudadhwani', parent: 29,
    arohana: ['S', 'R2', 'G3', 'M1', 'P', 'D2', 'N3'],
    avarohana: ['P', 'M1', 'G3', 'R2', 'S'],
    types: ['sampurna', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'kadanakutuhalam', name: 'Kadanakutuhalam', parent: 29,
    arohana: ['S', 'R2', 'M1', 'D2', 'N3', 'G3', 'P'],
    avarohana: ['N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S'],
    types: ['sampurna', 'vakra', 'upanga'], source: USER, verified: true,
    note: 'Sa Ri Ma Dha Ni Ga Pa Sa — the ascent skips Ga and Pa on the way up, then drops back to take them out of order. That leap is the raga; put Pa back in its ordinary place and nothing is left of it. The descent is plain.' },

  // ─── 36 Chalanata ────────────────────────────────────────────────────────
  { id: 'gambhiranata', name: 'Gambhiranata', parent: 36,
    arohana: ['S', 'G3', 'M1', 'P', 'N3'],
    avarohana: ['N3', 'P', 'M1', 'G3', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'nata', name: 'Nata', parent: 36,
    arohana: ['S', 'R3', 'G3', 'M1', 'P', 'D3', 'N3'],
    avarohana: ['N3', 'P', 'M1', 'R3', 'S'],
    types: ['sampurna', 'varja', 'upanga'], source: COMMON, verified: false },

  // ─── 39 Jhalavarali ──────────────────────────────────────────────────────
  { id: 'varali', name: 'Varali', parent: 39,
    arohana: ['S', 'G1', 'R1', 'G1', 'M2', 'P', 'D1', 'N3'],
    avarohana: ['N3', 'D1', 'P', 'M2', 'G1', 'R1', 'S'],
    types: ['sampurna', 'vakra', 'upanga'], source: COMMON, verified: false,
    note: 'the gandhara carries an oscillation without which it is not Varali' },

  // ─── 53 Gamanashrama ─────────────────────────────────────────────────────
  { id: 'purvikalyani', name: 'Purvikalyani', parent: 53,
    arohana: ['S', 'R1', 'G3', 'M2', 'P', 'D2'],
    avarohana: ['N3', 'D2', 'P', 'M2', 'G3', 'R1', 'S'],
    types: ['shadava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'hamsanandi', name: 'Hamsanandi', parent: 53,
    arohana: ['S', 'R1', 'G3', 'M2', 'D2', 'N3'],
    avarohana: ['N3', 'D2', 'M2', 'G3', 'R1', 'S'],
    types: ['shadava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: 'no Panchama' },

  // ─── 59 Dharmavati ───────────────────────────────────────────────────────
  { id: 'ranjani', name: 'Ranjani', parent: 59,
    arohana: ['S', 'R2', 'G2', 'M2', 'D2'],
    avarohana: ['N3', 'D2', 'M2', 'G2', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
  { id: 'madhuvanti', name: 'Madhuvanti', parent: 59,
    arohana: ['S', 'G2', 'M2', 'P', 'N3'],
    avarohana: ['N3', 'D2', 'P', 'M2', 'G2', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    disputed: 'a Hindustani import; its Carnatic parentage is given variously' },

  // ─── 65 Mechakalyani ─────────────────────────────────────────────────────
  { id: 'mohanakalyani', name: 'Mohanakalyani', parent: 65,
    arohana: ['S', 'R2', 'G3', 'P', 'D2'],
    avarohana: ['N3', 'D2', 'P', 'M2', 'G3', 'R2', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false,
    note: "Mohanam going up, Kalyani coming down — which is where the name comes from" },

  // ─── 66 Chitrambari ──────────────────────────────────────────────────────
  { id: 'amritavarshini', name: 'Amritavarshini', parent: 66,
    arohana: ['S', 'G3', 'M2', 'P', 'N3'],
    avarohana: ['N3', 'P', 'M2', 'G3', 'S'],
    types: ['audava', 'varja', 'upanga'], source: COMMON, verified: false },
];

export function janyasOf(mela: number): Janya[] {
  return JANYAS.filter((j) => j.parent === mela);
}

export function getJanya(id: string): Janya | undefined {
  return JANYAS.find((j) => j.id === id);
}

/** Mela numbers that have at least one janya in the catalogue. */
export const MELAS_WITH_JANYAS: Set<number> = new Set(JANYAS.map((j) => j.parent));
