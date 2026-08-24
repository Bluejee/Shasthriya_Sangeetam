import { describe, expect, it } from 'vitest';
import { JANYAS, janyasOf, getJanya } from './janyas';
import { melakarta } from './melakarta';
import { SWARAS } from './swaras';

describe('janya data integrity', () => {
  it('has unique ids and names', () => {
    expect(new Set(JANYAS.map((j) => j.id)).size).toBe(JANYAS.length);
    expect(new Set(JANYAS.map((j) => j.name)).size).toBe(JANYAS.length);
  });

  it('names a parent mela in range for every janya', () => {
    for (const j of JANYAS) {
      expect(j.parent, j.name).toBeGreaterThanOrEqual(1);
      expect(j.parent, j.name).toBeLessThanOrEqual(72);
    }
  });

  it('requires a source on every entry — no source, no render', () => {
    for (const j of JANYAS) {
      expect(j.source.trim().length, j.name).toBeGreaterThan(0);
    }
  });

  it('declares verification status explicitly on every entry', () => {
    for (const j of JANYAS) expect(typeof j.verified, j.name).toBe('boolean');
  });

  it('uses only its parent mela\'s swaras, unless it declares the borrowing', () => {
    // This is the check that catches a typo in a scale by hand-entry. A note
    // that is not in the parent and not declared as anya swara is a data error,
    // not a raga.
    for (const j of JANYAS) {
      const parent = new Set(melakarta(j.parent).swaraNames);
      const allowed = new Set([...parent, ...(j.anyaSwara ?? [])]);
      for (const s of [...j.arohana, ...j.avarohana]) {
        expect(allowed.has(s), `${j.name} (mela ${j.parent}): ${s} is not in the parent`).toBe(true);
      }
    }
  });

  it('marks a raga bhashanga if and only if it borrows a note', () => {
    for (const j of JANYAS) {
      const borrows = (j.anyaSwara ?? []).length > 0;
      expect(j.types.includes('bhashanga'), j.name).toBe(borrows);
      if (!borrows) expect(j.types.includes('upanga'), j.name).toBe(true);
    }
  });

  it('starts the ascent on Sa and ends the descent on Sa', () => {
    for (const j of JANYAS) {
      expect(j.arohana[0], j.name).toBe('S');
      expect(j.avarohana[j.avarohana.length - 1], j.name).toBe('S');
    }
  });

  it('never repeats the upper Sa inside a line', () => {
    for (const j of JANYAS) {
      expect(j.arohana.slice(1).includes('S'), j.name).toBe(false);
      expect(j.avarohana.slice(0, -1).includes('S'), j.name).toBe(false);
    }
  });

  it('ascends and descends monotonically unless declared vakra', () => {
    for (const j of JANYAS) {
      if (j.types.includes('vakra')) continue;
      const up = j.arohana.map((s) => SWARAS[s].semitone);
      for (let i = 1; i < up.length; i++) {
        expect(up[i], `${j.name} ascent at ${j.arohana[i]}`).toBeGreaterThan(up[i - 1]);
      }
      const down = j.avarohana.map((s) => SWARAS[s].semitone);
      for (let i = 1; i < down.length; i++) {
        expect(down[i], `${j.name} descent at ${j.avarohana[i]}`).toBeLessThan(down[i - 1]);
      }
    }
  });

  it('is non-monotonic where it says it is vakra', () => {
    // The flag has to mean something, or it becomes a way to silence the check.
    for (const j of JANYAS.filter((x) => x.types.includes('vakra'))) {
      const up = j.arohana.map((s) => SWARAS[s].semitone);
      const down = j.avarohana.map((s) => SWARAS[s].semitone);
      const upMonotonic = up.every((v, i) => i === 0 || v > up[i - 1]);
      const downMonotonic = down.every((v, i) => i === 0 || v < down[i - 1]);
      expect(upMonotonic && downMonotonic, `${j.name} is marked vakra but is monotonic`).toBe(false);
    }
  });

  it('counts its own notes correctly in audava / shadava / sampurna', () => {
    for (const j of JANYAS) {
      const n = j.arohana.length;
      if (j.types.includes('audava')) expect(n, j.name).toBe(5);
      if (j.types.includes('shadava')) expect(n, j.name).toBe(6);
      if (j.types.includes('sampurna') && !j.types.includes('vakra')) expect(n, j.name).toBe(7);
    }
  });

  it('looks up by parent and by id', () => {
    expect(janyasOf(28).map((j) => j.id)).toContain('mohanam');
    expect(janyasOf(73)).toEqual([]);
    expect(getJanya('mohanam')?.parent).toBe(28);
    expect(getJanya('nope')).toBeUndefined();
  });

  it('gives Mohanam and Hamsadhwani the scales everyone knows', () => {
    expect(getJanya('mohanam')!.arohana).toEqual(['S', 'R2', 'G3', 'P', 'D2']);
    expect(getJanya('hamsadhwani')!.arohana).toEqual(['S', 'R2', 'G3', 'P', 'N3']);
  });

  it('keeps Kadanakutuhalam\'s ascent out of order', () => {
    // S R M D N G P — the swaras arrive in that order, not sorted. The whole
    // identity of the raga is the leap, so a "tidy" edit here is a real bug.
    const k = getJanya('kadanakutuhalam')!;
    expect(k.arohana).toEqual(['S', 'R2', 'M1', 'D2', 'N3', 'G3', 'P']);
    expect(k.avarohana).toEqual(['N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S']);
  });

  it('records Bhairavi as bhashanga on D2', () => {
    const b = getJanya('bhairavi')!;
    expect(b.anyaSwara).toEqual(['D2']);
    expect(b.arohana).toContain('D2');
    expect(b.avarohana).toContain('D1');
  });
});
