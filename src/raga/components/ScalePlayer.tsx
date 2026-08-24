import { SA_CHOICES } from '../domain/pitch';
import type { PhraseMode } from '../domain/phrase';

export function ScalePlayer({
  playing, label, mode, tempo, saHz, loop, drone, volume,
  onToggle, onMode, onTempo, onSa, onLoop, onDrone, onVolume,
}: {
  playing: boolean;
  label: string;
  mode: PhraseMode;
  tempo: number;
  saHz: number;
  loop: boolean;
  drone: boolean;
  volume: number;
  onToggle: () => void;
  onMode: (m: PhraseMode) => void;
  onTempo: (t: number) => void;
  onSa: (hz: number) => void;
  onLoop: () => void;
  onDrone: () => void;
  onVolume: (v: number) => void;
}) {
  const modes: [PhraseMode, string][] = [
    ['arohana', 'up'],
    ['avarohana', 'down'],
    ['both', 'up & down'],
  ];

  return (
    <section className="panel player">
      <div className="player-main">
        <button className={playing ? 'play on' : 'play'} onClick={onToggle}>
          {playing ? '■' : '▶'}
          <small>{playing ? 'stop' : 'play'}</small>
        </button>
        <div className="player-label">
          <b>{label}</b>
          <small>{tempo} notes / min · Sa {nearestSaLabel(saHz)}</small>
        </div>
      </div>

      <div className="player-row">
        <div className="seg" role="group" aria-label="Direction">
          {modes.map(([m, text]) => (
            <button key={m} className={mode === m ? 'on' : ''} onClick={() => onMode(m)}>
              {text}
            </button>
          ))}
        </div>
        <label className="toggle">
          <input type="checkbox" checked={loop} onChange={onLoop} /> loop
        </label>
        <label className="toggle">
          <input type="checkbox" checked={drone} onChange={onDrone} /> drone
        </label>
      </div>

      <label className="slider">
        <span>Tempo</span>
        <input
          type="range" min={30} max={300} step={1} value={tempo}
          onChange={(e) => onTempo(Number(e.target.value))}
        />
        <output>{tempo}</output>
      </label>

      <label className="slider">
        <span>Volume</span>
        <input
          type="range" min={0} max={1} step={0.01} value={volume}
          onChange={(e) => onVolume(Number(e.target.value))}
        />
        <output>{Math.round(volume * 100)}</output>
      </label>

      <div className="sa-picker">
        <span>Sa</span>
        <div className="sa-choices">
          {SA_CHOICES.map((c) => (
            <button
              key={c.label}
              className={Math.abs(c.hz - saHz) < 0.01 ? 'on' : ''}
              onClick={() => onSa(c.hz)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <p className="sub">
        Sa is moveable — there is no fixed concert pitch. Pick the one your voice or
        instrument sits on; every other swara is an interval from it.
      </p>
    </section>
  );
}

function nearestSaLabel(hz: number): string {
  let best: (typeof SA_CHOICES)[number] = SA_CHOICES[0];
  for (const c of SA_CHOICES) if (Math.abs(c.hz - hz) < Math.abs(best.hz - hz)) best = c;
  return best.label;
}
