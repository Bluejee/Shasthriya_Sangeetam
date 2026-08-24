import { describe, expect, it } from 'vitest';
import { CHAPU_TALAS, JATIS, SULADI_SAPTA, getTala } from './talas';
import { aksharaCount, clapPositions, expand, expandTala, groupByAnga } from './expand';
import type { Jati } from './types';

/**
 * The akshara counts documented in TALAS.md §4. If code and document ever
 * disagree, one of them is wrong and this test says so.
 */
const DOCUMENTED_COUNTS: Record<string, Record<Jati, number>> = {
  dhruva: { 3: 11, 4: 14, 5: 17, 7: 23, 9: 29 },
  matya: { 3: 8, 4: 10, 5: 12, 7: 16, 9: 20 },
  rupaka: { 3: 5, 4: 6, 5: 7, 7: 9, 9: 11 },
  jhampa: { 3: 6, 4: 7, 5: 8, 7: 10, 9: 12 },
  triputa: { 3: 7, 4: 8, 5: 9, 7: 11, 9: 13 },
  ata: { 3: 10, 4: 12, 5: 14, 7: 18, 9: 22 },
  eka: { 3: 3, 4: 4, 5: 5, 7: 7, 9: 9 },
};

describe('the 35 Suladi Sapta talas', () => {
  it('has all seven talas', () => {
    expect(SULADI_SAPTA.map((t) => t.id)).toEqual([
      'dhruva', 'matya', 'rupaka', 'jhampa', 'triputa', 'ata', 'eka',
    ]);
  });

  for (const tala of SULADI_SAPTA) {
    for (const jati of JATIS) {
      it(`${tala.name} jati ${jati} has ${DOCUMENTED_COUNTS[tala.id][jati]} aksharas`, () => {
        expect(aksharaCount(tala, jati)).toBe(DOCUMENTED_COUNTS[tala.id][jati]);
        // and the expansion must actually produce that many beats
        expect(expandTala(tala, jati)).toHaveLength(DOCUMENTED_COUNTS[tala.id][jati]);
      });
    }
  }

  it('gives every jati variant a traditional name', () => {
    for (const tala of SULADI_SAPTA) {
      for (const jati of JATIS) {
        expect(tala.traditionalNames?.[jati], `${tala.name}/${jati}`).toBeTruthy();
      }
    }
  });

  it('names Chatusra Triputa as Adi', () => {
    expect(getTala('triputa')!.traditionalNames![4]).toBe('Adi');
  });
});

describe('expansion into kriyas', () => {
  it('expands Adi tala exactly', () => {
    const beats = expand(['laghu', 'drutam', 'drutam'], 4);
    expect(beats.map((b) => b.kriya)).toEqual([
      'beat', 'finger', 'finger', 'finger',
      'beat', 'wave',
      'beat', 'wave',
    ]);
  });

  it('expands Misra Jhampa exactly (laghu 7, anudrutam, drutam)', () => {
    const beats = expand(['laghu', 'anudrutam', 'drutam'], 7);
    expect(beats).toHaveLength(10);
    expect(beats.map((b) => b.kriya)).toEqual([
      'beat', 'finger', 'finger', 'finger', 'finger', 'finger', 'finger',
      'beat',
      'beat', 'wave',
    ]);
  });

  it('starts every anga with a beat', () => {
    for (const tala of SULADI_SAPTA) {
      for (const jati of JATIS) {
        for (const group of groupByAnga(expandTala(tala, jati))) {
          expect(group[0].kriya).toBe('beat');
        }
      }
    }
  });

  it('marks sam exactly once per avartana, on index 0', () => {
    for (const tala of [...SULADI_SAPTA, ...CHAPU_TALAS]) {
      for (const jati of JATIS) {
        const beats = expandTala(tala, jati);
        const sams = beats.filter((b) => b.isSam);
        expect(sams).toHaveLength(1);
        expect(sams[0].index).toBe(0);
      }
    }
  });

  it('numbers beat indices contiguously from zero', () => {
    for (const tala of SULADI_SAPTA) {
      for (const jati of JATIS) {
        expandTala(tala, jati).forEach((b, i) => expect(b.index).toBe(i));
      }
    }
  });

  it('gives each laghu finger count an ordinal starting at 1', () => {
    const beats = expand(['laghu'], 5);
    expect(beats.map((b) => b.fingerOrdinal)).toEqual([undefined, 1, 2, 3, 4]);
  });

  it('never puts a wave anywhere but the second akshara of a drutam', () => {
    for (const tala of SULADI_SAPTA) {
      for (const jati of JATIS) {
        const beats = expandTala(tala, jati);
        for (const b of beats.filter((x) => x.kriya === 'wave')) {
          expect(tala.angas![b.angaIndex]).toBe('drutam');
          expect(b.positionInAnga).toBe(2);
        }
      }
    }
  });
});

describe('chapu talas', () => {
  /**
   * Chapu groups behave like angas of a fixed length. A group of 2 following a
   * clap is a drutam — beat then WAVE — not two ticks. Getting this wrong
   * flattens the gesture structure the tala is defined by.
   */
  const expected: Record<string, { grouping: number[]; claps: number[]; kriyas: string[] }> = {
    'tisra-chapu': {
      grouping: [1, 2],
      claps: [1, 2],
      kriyas: ['beat', 'beat', 'wave'],
    },
    'khanda-chapu': {
      grouping: [2, 3],
      claps: [1, 3],
      kriyas: ['beat', 'wave', 'beat', 'finger', 'finger'],
    },
    'misra-chapu': {
      grouping: [3, 2, 2],
      claps: [1, 4, 6],
      kriyas: ['beat', 'finger', 'finger', 'beat', 'wave', 'beat', 'wave'],
    },
    'sankeerna-chapu': {
      grouping: [4, 5],
      claps: [1, 5],
      kriyas: ['beat', 'finger', 'finger', 'finger', 'beat', 'finger', 'finger', 'finger', 'finger'],
    },
  };

  for (const tala of CHAPU_TALAS) {
    const e = expected[tala.id];

    it(`${tala.name} divides into ${e.grouping.join(' + ')}`, () => {
      expect(tala.chapu!.groups).toEqual(e.grouping);
      expect(aksharaCount(tala, 4)).toBe(e.grouping.reduce((a, b) => a + b, 0));
    });

    it(`${tala.name} claps on ${e.claps.join(', ')}`, () => {
      expect(clapPositions(tala.chapu!.groups)).toEqual(e.claps);
      const clapped = expandTala(tala, 4)
        .filter((b) => b.kriya === 'beat')
        .map((b) => b.index + 1);
      expect(clapped).toEqual(e.claps);
    });

    it(`${tala.name} performs the right gesture on every akshara`, () => {
      expect(expandTala(tala, 4).map((b) => b.kriya)).toEqual(e.kriyas);
    });
  }

  it('gives every group of two a wave, never a finger count', () => {
    for (const tala of CHAPU_TALAS) {
      const beats = expandTala(tala, 4);
      for (const group of groupByAnga(beats)) {
        if (group.length === 2) expect(group[1].kriya).toBe('wave');
      }
    }
  });

  it('gives longer groups finger counts numbered from one', () => {
    const misra = expandTala(getTala('misra-chapu')!, 4);
    expect(misra.slice(0, 3).map((b) => b.fingerOrdinal)).toEqual([undefined, 1, 2]);
    const sankeerna = expandTala(getTala('sankeerna-chapu')!, 4);
    expect(sankeerna.slice(4).map((b) => b.fingerOrdinal)).toEqual([undefined, 1, 2, 3, 4]);
  });

  it('never needs a finger past the fifth, so the convention cannot matter', () => {
    for (const tala of CHAPU_TALAS) {
      for (const b of expandTala(tala, 4)) {
        if (b.fingerOrdinal) expect(b.fingerOrdinal).toBeLessThanOrEqual(4);
      }
    }
  });

  it('starts every group with a clap', () => {
    for (const tala of CHAPU_TALAS) {
      for (const group of groupByAnga(expandTala(tala, 4))) {
        expect(group[0].kriya).toBe('beat');
      }
    }
  });

  it('ignores jati entirely', () => {
    const misra = getTala('misra-chapu')!;
    expect(expandTala(misra, 3).map((b) => b.kriya)).toEqual(
      expandTala(misra, 9).map((b) => b.kriya),
    );
  });
});

