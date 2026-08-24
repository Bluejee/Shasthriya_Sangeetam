import { describe, expect, it } from 'vitest';
import { arohanaNotes, avarohanaNotes, descending, phrase, absoluteSemitone } from './phrase';
import { melakarta } from './melakarta';
import type { SwaraName } from './swaras';

const kalyani = melakarta(65).swaraNames;
const mohanam: SwaraName[] = ['S', 'R2', 'G3', 'P', 'D2'];

describe('phrases', () => {
  it('closes the ascent on the upper Sa', () => {
    const up = arohanaNotes(kalyani);
    expect(up).toHaveLength(8);
    expect(up[7]).toMatchObject({ swara: 'S', octave: 1 });
    expect(absoluteSemitone(up[7])).toBe(12);
  });

  it('opens the descent on the upper Sa and reverses the line', () => {
    const down = avarohanaNotes(descending(kalyani));
    expect(down[0]).toMatchObject({ swara: 'S', octave: 1 });
    expect(down.map((n) => n.swara)).toEqual(['S', 'N3', 'D2', 'P', 'M2', 'G3', 'R2', 'S']);
  });

  it('closes the ascent and opens the descent on the upper Sa', () => {
    // Both lines own their Ṡa: the avarohana begins on it, so it is sounded
    // twice at the turn rather than elided into one note.
    const both = phrase(kalyani, descending(kalyani));
    expect(both).toHaveLength(16);
    expect(both.filter((n) => n.octave === 1)).toHaveLength(2);
    expect(both[7]).toMatchObject({ swara: 'S', octave: 1 });
    expect(both[8]).toMatchObject({ swara: 'S', octave: 1 });
  });

  it('rises, turns on the doubled Sa, then falls', () => {
    const s = phrase(kalyani, descending(kalyani)).map(absoluteSemitone);
    for (let i = 1; i <= 7; i++) expect(s[i]).toBeGreaterThan(s[i - 1]);
    expect(s[8]).toBe(s[7]);
    for (let i = 9; i < s.length; i++) expect(s[i]).toBeLessThan(s[i - 1]);
  });

  it('handles a pentatonic raga whose descent differs from its ascent', () => {
    const p = phrase(mohanam, descending(mohanam), 'both');
    expect(p).toHaveLength(12);
    expect(p.map((n) => n.swara)).toEqual([
      'S', 'R2', 'G3', 'P', 'D2', 'S',
      'S', 'D2', 'P', 'G3', 'R2', 'S',
    ]);
  });

  it('can play either line alone', () => {
    expect(phrase(mohanam, descending(mohanam), 'arohana')).toHaveLength(6);
    expect(phrase(mohanam, descending(mohanam), 'avarohana')).toHaveLength(6);
  });

  it('marks both Sas for accenting', () => {
    const p = phrase(mohanam, descending(mohanam));
    expect(p.filter((n) => n.isSa)).toHaveLength(4);
  });
});
