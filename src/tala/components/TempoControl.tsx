import { useRef } from 'react';
import { MAX_BPM, MIN_BPM } from '../domain/timing';

interface Props {
  bpm: number;
  onChange: (bpm: number) => void;
}

/** Tempo in aksharas per minute, with tap-tempo and fine nudge. */
export function TempoControl({ bpm, onChange }: Props) {
  const taps = useRef<number[]>([]);

  const tap = () => {
    const now = performance.now();
    const t = taps.current;
    if (t.length && now - t[t.length - 1] > 2500) t.length = 0; // stale, start over
    t.push(now);
    if (t.length > 5) t.shift();
    if (t.length >= 2) {
      const spans = t.slice(1).map((v, i) => v - t[i]);
      const mean = spans.reduce((a, b) => a + b, 0) / spans.length;
      onChange(60000 / mean);
    }
  };

  return (
    <section className="panel tempo">
      <header>
        <h2>Tempo</h2>
        <div className="bpm-readout">
          <span className="bpm-value">{bpm}</span>
          <span className="bpm-unit">akshara / min</span>
        </div>
      </header>
      <input
        className="slider"
        type="range"
        min={MIN_BPM}
        max={MAX_BPM}
        value={bpm}
        aria-label="Tempo in aksharas per minute"
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div className="tempo-buttons">
        <button onClick={() => onChange(bpm - 5)} aria-label="Slower by 5">−5</button>
        <button onClick={() => onChange(bpm - 1)} aria-label="Slower by 1">−1</button>
        <button onClick={() => onChange(bpm + 1)} aria-label="Faster by 1">+1</button>
        <button onClick={() => onChange(bpm + 5)} aria-label="Faster by 5">+5</button>
        <button className="tap" onClick={tap}>Tap</button>
      </div>
    </section>
  );
}
