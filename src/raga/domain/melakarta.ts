/**
 * The 72 melakartas, generated — never tabulated.
 *
 * There is deliberately no table of 72 scales in this codebase. Each scale is
 * derived from the mela number by the rules in RAGAS.md §4, so the code and the
 * document cannot drift apart: if the derivation is wrong, every test fails at
 * once rather than one row being quietly incorrect.
 */
import { explain, type KatapayadiDecode } from './katapayadi';
import { MELA_NAMES, type MelaName } from './names';
import { SWARAS, type Swara, type SwaraName } from './swaras';

/** The six ascending Ri–Ga pairs, of the nine possible. */
export const RI_GA: readonly (readonly [SwaraName, SwaraName])[] = [
  ['R1', 'G1'], ['R1', 'G2'], ['R1', 'G3'],
  ['R2', 'G2'], ['R2', 'G3'], ['R3', 'G3'],
];

/** The six ascending Dha–Ni pairs — the same shape, a fourth higher. */
export const DHA_NI: readonly (readonly [SwaraName, SwaraName])[] = [
  ['D1', 'N1'], ['D1', 'N2'], ['D1', 'N3'],
  ['D2', 'N2'], ['D2', 'N3'], ['D3', 'N3'],
];

export interface Chakra {
  index: number;      // 1..12
  name: string;
  means: string;
  madhyama: 'M1' | 'M2';
  riGa: readonly [SwaraName, SwaraName];
  /** The six mela numbers in this chakra. */
  melas: number[];
}

const CHAKRA_NAMES: [string, string][] = [
  ['Indu', 'the moon — one'],
  ['Netra', 'eyes — two'],
  ['Agni', 'the ritual fires — three'],
  ['Veda', 'the Vedas — four'],
  ['Bana', "Kama's arrows — five"],
  ['Rutu', 'the seasons — six'],
  ['Rishi', 'the sages — seven'],
  ['Vasu', 'the Vasu deities — eight'],
  ['Brahma', 'Brahmas — nine'],
  ['Disi', 'the directions — ten'],
  ['Rudra', 'the Rudras — eleven'],
  ['Aditya', 'the Adityas — twelve'],
];

export function chakra(index: number): Chakra {
  const i = index - 1;
  const [name, means] = CHAKRA_NAMES[i];
  return {
    index,
    name,
    means,
    madhyama: index <= 6 ? 'M1' : 'M2',
    riGa: RI_GA[i % 6],
    melas: Array.from({ length: 6 }, (_, k) => i * 6 + k + 1),
  };
}

export const CHAKRAS: Chakra[] = Array.from({ length: 12 }, (_, i) => chakra(i + 1));

export interface Melakarta {
  n: number;
  name: string;
  chakra: Chakra;
  /** 1..6 — the position within the chakra, which is the Dha–Ni pair. */
  position: number;
  madhyama: 'M1' | 'M2';
  /** Always seven, always strictly ascending. */
  swaras: Swara[];
  swaraNames: SwaraName[];
  semitones: number[];
  katapayadi: KatapayadiDecode;
  /** The same scale with the other madhyama: n ± 36. */
  mirror: number;
  /** A spelling or syllabification caveat, where one exists. */
  note?: string;
}

const nameData: Map<number, MelaName> = new Map(MELA_NAMES.map((m) => [m.n, m]));

export function isMela(n: number): boolean {
  return Number.isInteger(n) && n >= 1 && n <= 72;
}

export function melakarta(n: number): Melakarta {
  if (!isMela(n)) throw new RangeError(`mela number out of range: ${n}`);

  const c = Math.ceil(n / 6);
  const position = ((n - 1) % 6) + 1;
  const [ri, ga] = RI_GA[(c - 1) % 6];
  const [dha, ni] = DHA_NI[position - 1];
  const madhyama: 'M1' | 'M2' = n <= 36 ? 'M1' : 'M2';

  const swaraNames: SwaraName[] = ['S', ri, ga, madhyama, 'P', dha, ni];
  const meta = nameData.get(n)!;

  return {
    n,
    name: meta.name,
    chakra: chakra(c),
    position,
    madhyama,
    swaraNames,
    swaras: swaraNames.map((s) => SWARAS[s]),
    semitones: swaraNames.map((s) => SWARAS[s].semitone),
    katapayadi: explain(meta.syllables, meta.onsets, meta.note),
    mirror: n <= 36 ? n + 36 : n - 36,
    note: meta.note,
  };
}

export const ALL_MELAS: Melakarta[] = Array.from({ length: 72 }, (_, i) => melakarta(i + 1));

/** Case- and space-insensitive name search, plus bare numbers. */
export function searchMelas(query: string): Melakarta[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const asNumber = Number(q);
  if (isMela(asNumber)) return [melakarta(asNumber)];
  return ALL_MELAS.filter((m) => m.name.toLowerCase().includes(q));
}
