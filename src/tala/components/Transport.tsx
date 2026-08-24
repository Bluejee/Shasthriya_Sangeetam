interface Props {
  playing: boolean;
  countingIn: boolean;
  avartana: number | null;
  summary: string;
  note?: string;
  nudgeMs: number;
  onToggle: () => void;
  onAlign: () => void;
  onNudge: (ms: number) => void;
}

export function Transport({
  playing, countingIn, avartana, summary, note, nudgeMs, onToggle, onAlign, onNudge,
}: Props) {
  return (
    <section className="panel transport">
      <button className={`play ${playing ? 'playing' : ''}`} onClick={onToggle}>
        {playing ? '■' : '▶'}
        <span>{playing ? 'Stop' : 'Play'}</span>
      </button>

      <div className="transport-info">
        <div className="summary">{summary}</div>
        <div className="counter">
          {countingIn ? 'counting in…' : playing ? `avartana ${(avartana ?? 0) + 1}` : 'stopped'}
        </div>
        {note && <div className="tala-note">{note}</div>}
      </div>

      <div className="sync">
        <button className="align" onClick={onAlign} title="Put sam on this moment (S)">
          <span className="align-main">Sam now</span>
          <span className="align-sub">{playing ? 'realign' : 'start on cue'}</span>
        </button>
        <div className="nudge">
          <button onClick={() => onNudge(-5)} title="Shift 5 ms earlier (,)">−5 ms</button>
          <span className={`nudge-readout ${nudgeMs ? 'shifted' : ''}`}>
            {nudgeMs > 0 ? `+${nudgeMs}` : nudgeMs}
          </span>
          <button onClick={() => onNudge(5)} title="Shift 5 ms later (.)">+5 ms</button>
        </div>
      </div>
    </section>
  );
}
