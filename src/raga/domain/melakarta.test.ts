import { describe, expect, it } from 'vitest';
import { ALL_MELAS, CHAKRAS, DHA_NI, melakarta, RI_GA, searchMelas } from './melakarta';
import { decode } from './katapayadi';
import { MELA_NAMES } from './names';
import { HOMOPHONES, SWARAS } from './swaras';

describe('the 72 melakartas', () => {
  it('generates exactly 72', () => {
    expect(ALL_MELAS).toHaveLength(72);
    expect(ALL_MELAS.map((m) => m.n)).toEqual(Array.from({ length: 72 }, (_, i) => i + 1));
  });

  it('rejects numbers outside 1..72', () => {
    expect(() => melakarta(0)).toThrow(RangeError);
    expect(() => melakarta(73)).toThrow(RangeError);
    expect(() => melakarta(1.5)).toThrow(RangeError);
  });

  it('gives every mela seven swaras, one per degree', () => {
    for (const m of ALL_MELAS) {
      expect(m.swaras).toHaveLength(7);
      expect(m.swaras.map((s) => s.degree)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    }
  });

  it('is strictly ascending in every mela — no zig-zag, no repeated pitch', () => {
    for (const m of ALL_MELAS) {
      for (let i = 1; i < m.semitones.length; i++) {
        expect(
          m.semitones[i],
          `${m.n} ${m.name}: ${m.swaraNames.join(' ')}`,
        ).toBeGreaterThan(m.semitones[i - 1]);
      }
    }
  });

  it('always keeps Sa and Pa unaltered', () => {
    for (const m of ALL_MELAS) {
      expect(m.swaraNames[0]).toBe('S');
      expect(m.swaraNames[4]).toBe('P');
    }
  });

  it('produces 72 distinct scales', () => {
    const seen = new Set(ALL_MELAS.map((m) => m.semitones.join(',')));
    expect(seen.size).toBe(72);
  });

  it('uses only the six ascending Ri–Ga and Dha–Ni pairs', () => {
    const riGa = new Set(RI_GA.map((p) => p.join('')));
    const dhaNi = new Set(DHA_NI.map((p) => p.join('')));
    for (const m of ALL_MELAS) {
      expect(riGa.has(m.swaraNames[1] + m.swaraNames[2])).toBe(true);
      expect(dhaNi.has(m.swaraNames[5] + m.swaraNames[6])).toBe(true);
    }
    // and the excluded ones really are excluded
    for (const bad of ['R2G1', 'R3G1', 'R3G2']) expect(riGa.has(bad)).toBe(false);
  });

  it('splits 36 / 36 on the madhyama', () => {
    expect(ALL_MELAS.filter((m) => m.madhyama === 'M1').map((m) => m.n))
      .toEqual(Array.from({ length: 36 }, (_, i) => i + 1));
    expect(ALL_MELAS.filter((m) => m.madhyama === 'M2').map((m) => m.n))
      .toEqual(Array.from({ length: 36 }, (_, i) => i + 37));
  });

  it('makes mela n and n+36 differ in exactly one swara, and it is Ma', () => {
    for (let n = 1; n <= 36; n++) {
      const lower = melakarta(n);
      const upper = melakarta(n + 36);
      expect(upper.mirror).toBe(n);
      expect(lower.mirror).toBe(n + 36);
      const differ = lower.swaraNames.filter((s, i) => s !== upper.swaraNames[i]);
      expect(differ, `${lower.name} vs ${upper.name}`).toEqual(['M1']);
      expect(upper.swaraNames[3]).toBe('M2');
    }
  });
});

describe('chakras', () => {
  it('has twelve chakras of six, covering 1..72 exactly once', () => {
    expect(CHAKRAS).toHaveLength(12);
    const all = CHAKRAS.flatMap((c) => c.melas);
    expect(all).toEqual(Array.from({ length: 72 }, (_, i) => i + 1));
  });

  it('holds one Ri–Ga pair and one madhyama fixed across each chakra', () => {
    for (const c of CHAKRAS) {
      const melas = c.melas.map(melakarta);
      const riGa = new Set(melas.map((m) => m.swaraNames[1] + m.swaraNames[2]));
      const ma = new Set(melas.map((m) => m.madhyama));
      expect(riGa.size, c.name).toBe(1);
      expect(ma.size, c.name).toBe(1);
      expect(ma.has(c.madhyama)).toBe(true);
    }
  });

  it('steps through all six Dha–Ni pairs within each chakra', () => {
    for (const c of CHAKRAS) {
      const pairs = c.melas.map(melakarta).map((m) => m.swaraNames[5] + m.swaraNames[6]);
      expect(new Set(pairs).size, c.name).toBe(6);
    }
  });

  it('places each mela in the chakra RAGAS.md §4 says it is in', () => {
    const expected: [number, string][] = [
      [1, 'Indu'], [6, 'Indu'], [7, 'Netra'], [15, 'Agni'], [22, 'Veda'],
      [29, 'Bana'], [36, 'Rutu'], [37, 'Rishi'], [45, 'Vasu'], [53, 'Brahma'],
      [58, 'Disi'], [65, 'Rudra'], [72, 'Aditya'],
    ];
    for (const [n, name] of expected) expect(melakarta(n).chakra.name, `mela ${n}`).toBe(name);
  });
});

describe('known scales', () => {
  // Hand-checked against RAGAS.md §6. If the derivation breaks, these say how.
  const cases: [number, string, string][] = [
    [8, 'Hanumatodi', 'S R1 G2 M1 P D1 N2'],
    [15, 'Mayamalavagowla', 'S R1 G3 M1 P D1 N3'],
    [20, 'Natabhairavi', 'S R2 G2 M1 P D1 N2'],
    [22, 'Kharaharapriya', 'S R2 G2 M1 P D2 N2'],
    [28, 'Harikambhoji', 'S R2 G3 M1 P D2 N2'],
    [29, 'Dheerasankarabharanam', 'S R2 G3 M1 P D2 N3'],
    [65, 'Mechakalyani', 'S R2 G3 M2 P D2 N3'],
    [1, 'Kanakangi', 'S R1 G1 M1 P D1 N1'],
    [72, 'Rasikapriya', 'S R3 G3 M2 P D3 N3'],
  ];
  it.each(cases)('mela %i is %s', (n, name, scale) => {
    const m = melakarta(n);
    expect(m.name).toBe(name);
    expect(m.swaraNames.join(' ')).toBe(scale);
  });

  it('makes Shankarabharanam the major scale and Kalyani the lydian', () => {
    expect(melakarta(29).semitones).toEqual([0, 2, 4, 5, 7, 9, 11]);
    expect(melakarta(65).semitones).toEqual([0, 2, 4, 6, 7, 9, 11]);
  });
});

describe('katapayadi', () => {
  it('decodes every one of the 72 names to its own number, with no exceptions', () => {
    for (const m of ALL_MELAS) {
      expect(decode(m.katapayadi.onsets), `${m.n} ${m.name}`).toBe(m.n);
      expect(m.katapayadi.value).toBe(m.n);
    }
  });

  it('reads the digits right to left', () => {
    const kalyani = melakarta(65).katapayadi;
    expect(kalyani.digits).toEqual([5, 6]);
    expect(kalyani.written).toBe('56');
    expect(kalyani.value).toBe(65);
  });

  it('keeps the aspirate that distinguishes mela 10 from mela 20', () => {
    // The pair that catches a Roman transliteration dropping the aspirate:
    // both would be spelled "ta", and both would then decode to 10.
    expect(melakarta(10).katapayadi.onsets[1]).toBe('ṭa');
    expect(melakarta(20).katapayadi.onsets[1]).toBe('ṭha');
    expect(decode(['na', 'ṭa'])).toBe(10);
    expect(decode(['na', 'ṭha'])).toBe(20);
  });

  it('takes the first member of a syllable-initial cluster', () => {
    // di·vya → va, not ya. The "last consonant of a conjunct" gloss gives 18.
    expect(melakarta(48).katapayadi.onsets).toEqual(['da', 'va']);
    expect(decode(['da', 'ya'])).toBe(18);
    expect(decode(['da', 'va'])).toBe(48);
  });

  it('carries a note on exactly the names that need one', () => {
    const noted = ALL_MELAS.filter((m) => m.note).map((m) => m.n);
    expect(noted).toEqual([16, 20, 48, 54, 55, 57, 62, 66, 68]);
  });

  it('returns null for a consonant that is not in the cipher', () => {
    expect(decode(['ka', 'zz'])).toBeNull();
  });

  it('has a name entry for all 72, with no duplicates', () => {
    expect(MELA_NAMES).toHaveLength(72);
    expect(new Set(MELA_NAMES.map((m) => m.name)).size).toBe(72);
  });
});

describe('swaras', () => {
  it('has 16 names over 12 pitches', () => {
    const names = Object.keys(SWARAS);
    expect(names).toHaveLength(16);
    expect(new Set(Object.values(SWARAS).map((s) => s.semitone)).size).toBe(12);
  });

  it('gives each homophone pair the same pitch and a different degree', () => {
    for (const [a, b] of HOMOPHONES) {
      expect(SWARAS[a].semitone, `${a}/${b}`).toBe(SWARAS[b].semitone);
      expect(SWARAS[a].degree).not.toBe(SWARAS[b].degree);
    }
  });
});

describe('search', () => {
  it('finds by number and by name fragment', () => {
    expect(searchMelas('29')[0].name).toBe('Dheerasankarabharanam');
    expect(searchMelas('kalyani').map((m) => m.n)).toContain(65);
    expect(searchMelas('')).toEqual([]);
    expect(searchMelas('99')).toEqual([]);
  });
});
