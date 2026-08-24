import { describe, expect, it } from 'vitest';
import { Sequencer } from './sequencer';
import { getTala } from '../domain/talas';
import type { ScheduledEvent } from './sequencer';

const triputa = getTala('triputa')!;
const misraChapu = getTala('misra-chapu')!;

function run(seq: Sequencer, aksharas: number): ScheduledEvent[] {
  const out: ScheduledEvent[] = [];
  for (let i = 0; i < aksharas; i++) out.push(...seq.advance());
  return out;
}

describe('the drift gate', () => {
  /**
   * The M2 acceptance test: 5 minutes at 120 aksharas/min in Chatusra Triputa,
   * inter-onset intervals within +/-2ms of nominal, and zero cumulative drift.
   */
  it('holds 5 minutes at 120 akshara/min with no cumulative drift', () => {
    const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 120, gati: 1, kalai: 1 });
    seq.start(0);

    const aksharas = 600; // 5 minutes at 0.5s each
    const kriyas = run(seq, aksharas).filter((e) => e.kind === 'kriya');
    expect(kriyas).toHaveLength(aksharas);

    const nominal = 0.5;
    for (let i = 1; i < kriyas.length; i++) {
      const ioi = kriyas[i].time - kriyas[i - 1].time;
      expect(Math.abs(ioi - nominal)).toBeLessThan(0.002);
    }

    // cumulative drift, the part a naive accumulator fails
    const last = kriyas[kriyas.length - 1].time;
    expect(Math.abs(last - (aksharas - 1) * nominal)).toBeLessThan(1e-9);
  });

  it('holds an awkward tempo that does not divide cleanly', () => {
    const bpm = 137;
    const seq = new Sequencer({ tala: misraChapu, jati: 4, bpm, gati: 1, kalai: 1 });
    seq.start(1.234);
    const n = 2000;
    const kriyas = run(seq, n).filter((e) => e.kind === 'kriya');
    const dur = 60 / bpm;
    const last = kriyas[n - 1].time;
    expect(Math.abs(last - (1.234 + (n - 1) * dur))).toBeLessThan(1e-9);
  });

  it('applies kalai as a straight multiplier on akshara duration', () => {
    const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 60, gati: 1, kalai: 2 });
    seq.start(0);
    const k = run(seq, 4).filter((e) => e.kind === 'kriya');
    expect(k[1].time - k[0].time).toBeCloseTo(2, 10);
  });
});

describe('cycle behaviour', () => {
  it('repeats the avartana and marks sam once per cycle', () => {
    const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 120, gati: 1, kalai: 1 });
    seq.start(0);
    const kriyas = run(seq, 24).filter((e) => e.kind === 'kriya');
    const sams = kriyas.filter((e) => e.isSam);
    expect(sams).toHaveLength(3); // 24 aksharas / 8 per avartana
    expect(sams.map((s) => s.avartana)).toEqual([0, 1, 2]);
    expect(kriyas.map((e) => e.kriya).slice(0, 8)).toEqual([
      'beat', 'finger', 'finger', 'finger', 'beat', 'wave', 'beat', 'wave',
    ]);
  });

  it('counts avartanas correctly across many cycles', () => {
    const seq = new Sequencer({ tala: misraChapu, jati: 4, bpm: 120, gati: 1, kalai: 1 });
    seq.start(0);
    const kriyas = run(seq, 70).filter((e) => e.kind === 'kriya');
    expect(kriyas[69].avartana).toBe(9);
    expect(kriyas[69].beatIndex).toBe(6);
  });
});

describe('gati sub-pulses', () => {
  it('emits gati-1 ghost pulses per akshara, evenly spaced', () => {
    const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 60, gati: 4, kalai: 1 });
    seq.start(0);
    const events = seq.advance();
    expect(events.filter((e) => e.kind === 'gati')).toHaveLength(3);
    expect(events.map((e) => e.time)).toEqual([0, 0.25, 0.5, 0.75]);
  });

  it('never places a ghost pulse on top of a kriya', () => {
    const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 90, gati: 5, kalai: 1 });
    seq.start(0);
    const events = run(seq, 16);
    const kriyaTimes = new Set(events.filter((e) => e.kind === 'kriya').map((e) => e.time.toFixed(9)));
    for (const g of events.filter((e) => e.kind === 'gati')) {
      expect(kriyaTimes.has(g.time.toFixed(9))).toBe(false);
    }
  });

  it('emits no ghost pulses when gati is 1', () => {
    const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 90, gati: 1, kalai: 1 });
    seq.start(0);
    expect(run(seq, 8).every((e) => e.kind === 'kriya')).toBe(true);
  });
});

describe('changes mid-flight', () => {
  it('does not move the pending akshara when tempo changes', () => {
    const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 120, gati: 1, kalai: 1 });
    seq.start(0);
    run(seq, 4); // consumed 0, 0.5, 1.0, 1.5 — next is 2.0
    const pending = seq.nextTime;
    seq.setTempo(240);
    expect(seq.nextTime).toBe(pending); // no lurch
    const after = run(seq, 3).filter((e) => e.kind === 'kriya');
    expect(after[0].time).toBeCloseTo(2.0, 10);
    expect(after[1].time).toBeCloseTo(2.25, 10);
    expect(after[2].time).toBeCloseTo(2.5, 10);
  });

  it('stays drift-free across repeated tempo changes', () => {
    const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 100, gati: 1, kalai: 1 });
    seq.start(0);
    let expected = 0;
    let dur = 60 / 100;
    for (let i = 0; i < 500; i++) {
      const e = seq.advance()[0];
      expect(Math.abs(e.time - expected)).toBeLessThan(1e-9);
      expected += dur;
      if (i % 37 === 0) {
        const bpm = 80 + (i % 60);
        seq.setTempo(bpm);
        dur = 60 / bpm;
      }
    }
  });

  it('restarts from sam when the tala changes', () => {
    const seq = new Sequencer({ tala: triputa, jati: 4, bpm: 120, gati: 1, kalai: 1 });
    seq.start(0);
    run(seq, 3);
    seq.setTala(misraChapu, 4);
    const next = seq.advance()[0];
    expect(next.isSam).toBe(true);
    expect(next.beatIndex).toBe(0);
    expect(seq.avartanaLength).toBe(7);
  });
});

describe('phase adjustment', () => {
  const cfg = { tala: triputa, jati: 4 as const, bpm: 120, gati: 1 as const, kalai: 1 as const };

  it('shifts the whole cycle later without changing tempo or position', () => {
    const seq = new Sequencer(cfg);
    seq.start(0);
    run(seq, 4); // next akshara is 2.0
    seq.nudge(0.02, 1.5);
    const after = run(seq, 3).filter((e) => e.kind === 'kriya');
    expect(after[0].time).toBeCloseTo(2.02, 10);
    expect(after[1].time).toBeCloseTo(2.52, 10); // spacing preserved
    expect(after[0].beatIndex).toBe(4); // and the count did not move
  });

  it('shifts earlier too, and nudges accumulate', () => {
    const seq = new Sequencer(cfg);
    seq.start(0);
    run(seq, 4);
    seq.nudge(-0.005, 1.5);
    seq.nudge(-0.005, 1.5);
    expect(seq.nextTime).toBeCloseTo(1.99, 10);
  });

  it('never schedules into the past, however large the shift', () => {
    const seq = new Sequencer(cfg);
    seq.start(0);
    run(seq, 4);
    seq.nudge(-3, 1.9); // three seconds earlier: well behind the horizon
    expect(seq.nextTime).toBeGreaterThanOrEqual(1.9);
    // and the grid is still phase-consistent with the shifted anchor
    const after = run(seq, 2).filter((e) => e.kind === 'kriya');
    expect(after[1].time - after[0].time).toBeCloseTo(0.5, 10);
  });

  describe('aligning sam to a cue', () => {
    it('puts sam on the cue instant', () => {
      const seq = new Sequencer(cfg);
      seq.start(0);
      run(seq, 5); // mid-cycle, next akshara 2.5, beat index 5
      seq.alignSam(2.37, 2.6);
      const kriyas = run(seq, 8).filter((e) => e.kind === 'kriya');
      // every sam must land on the cue grid: 2.37 + k * 4s (8 aksharas @ 0.5)
      for (const sam of kriyas.filter((e) => e.isSam)) {
        const offset = (sam.time - 2.37) % 4;
        expect(Math.min(offset, 4 - offset)).toBeLessThan(1e-9);
      }
    });

    it('resumes at the next akshara of the new grid, dropping none', () => {
      const seq = new Sequencer(cfg);
      seq.start(0);
      run(seq, 5);
      seq.alignSam(2.37, 2.6);
      const kriyas = run(seq, 6).filter((e) => e.kind === 'kriya');
      expect(kriyas[0].time).toBeGreaterThanOrEqual(2.6);
      expect(kriyas[0].time).toBeLessThan(2.6 + 0.5); // within one akshara
      for (let i = 1; i < kriyas.length; i++) {
        expect(kriyas[i].time - kriyas[i - 1].time).toBeCloseTo(0.5, 10);
      }
      // contiguous counts, no repeat and no skip
      const idx = kriyas.map((e) => e.beatIndex);
      for (let i = 1; i < idx.length; i++) expect(idx[i]).toBe((idx[i - 1] + 1) % 8);
    });

    it('picks the akshara whose phase matches the cue', () => {
      const seq = new Sequencer(cfg);
      seq.start(0);
      run(seq, 5);
      seq.alignSam(2.37, 2.6);
      const first = run(seq, 1)[0];
      // 2.37 + 0.5 = 2.87 is the first grid point at or after 2.6
      expect(first.time).toBeCloseTo(2.87, 10);
      expect(first.beatIndex).toBe(1); // one akshara past the declared sam
    });

    it('aligns cleanly when the cue is already in the future', () => {
      const seq = new Sequencer(cfg);
      seq.start(0);
      run(seq, 2);
      seq.alignSam(5.0, 1.2);
      const first = run(seq, 1)[0];
      expect(first.time).toBeCloseTo(5.0, 10);
      expect(first.isSam).toBe(true);
    });

    it('stays drift-free after alignment', () => {
      const seq = new Sequencer(cfg);
      seq.start(0);
      run(seq, 5);
      seq.alignSam(2.37, 2.6);
      const kriyas = run(seq, 600).filter((e) => e.kind === 'kriya');
      const span = kriyas[599].time - kriyas[0].time;
      expect(Math.abs(span - 599 * 0.5)).toBeLessThan(1e-9);
    });

    it('holds alignment across a tempo change', () => {
      const seq = new Sequencer(cfg);
      seq.start(0);
      seq.alignSam(1.0, 1.0);
      run(seq, 8); // one full avartana at 120
      seq.setTempo(90);
      const next = run(seq, 1)[0];
      expect(next.time).toBeCloseTo(5.0, 10); // the sam after one 4s cycle
      expect(next.isSam).toBe(true);
    });
  });
});
