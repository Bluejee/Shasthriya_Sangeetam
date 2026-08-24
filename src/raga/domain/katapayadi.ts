/**
 * Katapayadi sankhya — the number-cipher the melakarta names are built on.
 *
 * See RAGAS.md §5. The rule that matters, and the one that is usually stated
 * wrongly: the digit comes from the consonant that *begins* a syllable. Where a
 * conjunct spans a syllable boundary (rat·na) that is the later consonant; where
 * a syllable opens with a cluster (di·vya) it is the first member. Both cases are
 * the same rule, and under it all 72 names decode with no exceptions.
 */

/** Consonants, in IAST, keyed to their digit. */
export const CONSONANTS: Record<string, number> = {
  // ka series
  ka: 1, kha: 2, ga: 3, gha: 4, 'ṅa': 5, ca: 6, cha: 7, ja: 8, jha: 9, 'ña': 0,
  // ṭa series
  'ṭa': 1, 'ṭha': 2, 'ḍa': 3, 'ḍha': 4, 'ṇa': 5, ta: 6, tha: 7, da: 8, dha: 9, na: 0,
  // pa series
  pa: 1, pha: 2, ba: 3, bha: 4, ma: 5,
  // ya series
  ya: 1, ra: 2, la: 3, va: 4, 'śa': 5, 'ṣa': 6, sa: 7, ha: 8,
};

export const SERIES: { name: string; members: string[] }[] = [
  { name: 'ka', members: ['ka', 'kha', 'ga', 'gha', 'ṅa', 'ca', 'cha', 'ja', 'jha', 'ña'] },
  { name: 'ṭa', members: ['ṭa', 'ṭha', 'ḍa', 'ḍha', 'ṇa', 'ta', 'tha', 'da', 'dha', 'na'] },
  { name: 'pa', members: ['pa', 'pha', 'ba', 'bha', 'ma'] },
  { name: 'ya', members: ['ya', 'ra', 'la', 'va', 'śa', 'ṣa', 'sa', 'ha'] },
];

export function digitOf(consonant: string): number | null {
  return consonant in CONSONANTS ? CONSONANTS[consonant] : null;
}

/**
 * Decode a pair of syllable-onset consonants into a number.
 * Digits are read right to left — aṅkānāṃ vāmato gatiḥ.
 */
export function decode(onsets: readonly string[]): number | null {
  const digits: number[] = [];
  for (const c of onsets) {
    const d = digitOf(c);
    if (d === null) return null;
    digits.push(d);
  }
  if (digits.length === 0) return null;
  return digits.reduceRight((acc, d) => acc * 10 + d, 0);
}

export interface KatapayadiDecode {
  /** The first two syllables, in IAST — the aspirate matters (ṭa ≠ ṭha). */
  syllables: readonly [string, string];
  /** The consonant each syllable begins with. */
  onsets: readonly [string, string];
  digits: readonly [number, number];
  /** Digits as written, before reversal. */
  written: string;
  /** The number they decode to. */
  value: number;
  /** Set where the syllable opens with a cluster, which is where the common
   *  "last consonant of a conjunct" gloss gives the wrong answer. */
  clusterNote?: string;
}

export function explain(
  syllables: readonly [string, string],
  onsets: readonly [string, string],
  clusterNote?: string,
): KatapayadiDecode {
  const digits = onsets.map((c) => digitOf(c) ?? 0) as unknown as [number, number];
  return {
    syllables,
    onsets,
    digits,
    written: `${digits[0]}${digits[1]}`,
    value: decode(onsets)!,
    clusterNote,
  };
}
