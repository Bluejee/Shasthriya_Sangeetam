import { CONVENTION_LABELS, type FingeringConvention } from '../domain/fingering';
import type { Gati, Kalai } from '../domain/types';
import type { VoiceMix } from '../audio/voices';

interface Props {
  gati: Gati;
  kalai: Kalai;
  countIn: boolean;
  showHand: boolean;
  fingering: FingeringConvention;
  mix: VoiceMix;
  isChapu: boolean;
  latencyOffsetMs: number;
  reportedLatencyMs: number;
  onLatencyOffset: (ms: number) => void;
  onGati: (g: Gati) => void;
  onKalai: (k: Kalai) => void;
  onCountIn: () => void;
  onHand: () => void;
  onFingering: (f: FingeringConvention) => void;
  onMix: (m: Partial<VoiceMix>) => void;
}

const GATI_OPTIONS: { value: Gati; label: string }[] = [
  { value: 1, label: 'Off' },
  { value: 3, label: 'Tisra 3' },
  { value: 4, label: 'Chatusra 4' },
  { value: 5, label: 'Khanda 5' },
  { value: 7, label: 'Misra 7' },
  { value: 9, label: 'Sankeerna 9' },
];

const MIX_ROWS: { key: keyof VoiceMix; label: string }[] = [
  { key: 'master', label: 'Master' },
  { key: 'sam', label: 'Sam' },
  { key: 'beat', label: 'Beat' },
  { key: 'finger', label: 'Finger count' },
  { key: 'wave', label: 'Wave' },
  { key: 'gati', label: 'Gati ticks' },
];

export function SettingsPanel(p: Props) {
  return (
    <section className="panel settings">
      <header><h2>Settings</h2></header>

      <div className="setting">
        <label>Gati / nadai</label>
        <div className="chips">
          {GATI_OPTIONS.map((o) => (
            <button
              key={o.value}
              className={`chip ${p.gati === o.value ? 'active' : ''}`}
              onClick={() => p.onGati(o.value)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="setting">
        <label>Kalai</label>
        <div className="chips">
          {([1, 2, 4] as Kalai[]).map((k) => (
            <button
              key={k}
              className={`chip ${p.kalai === k ? 'active' : ''}`}
              onClick={() => p.onKalai(k)}
            >
              {k === 1 ? 'Ondru 1' : k === 2 ? 'Rendu 2' : 'Naalu 4'}
            </button>
          ))}
        </div>
      </div>

      <div className="setting">
        <label>Display</label>
        <div className="chips">
          <button className={`chip ${p.countIn ? 'active' : ''}`} onClick={p.onCountIn}>
            Count-in
          </button>
          <button className={`chip ${p.showHand ? 'active' : ''}`} onClick={p.onHand}>
            Show hand
          </button>
        </div>
      </div>

      {!p.isChapu && (
        <div className="setting">
          <label>
            Finger counting past five
            <span className="hint">
              Traditions differ for misra and sankeerna laghus. The audio is identical either
              way — only the hand differs.
            </span>
          </label>
          <div className="chips">
            {(Object.keys(CONVENTION_LABELS) as FingeringConvention[]).map((c) => (
              <button
                key={c}
                className={`chip ${p.fingering === c ? 'active' : ''}`}
                onClick={() => p.onFingering(c)}
              >
                {CONVENTION_LABELS[c]}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="setting">
        <label>
          Audio latency
          <span className="hint">
            The browser reports {p.reportedLatencyMs} ms between scheduling a sound and
            you hearing it, and that is compensated automatically when you tap Sam now.
            Bluetooth adds latency the browser cannot see — if alignment still lands late,
            add it here.
          </span>
        </label>
        <div className="latency">
          <input
            type="range"
            min={-100}
            max={300}
            step={5}
            value={p.latencyOffsetMs}
            aria-label="Extra output latency in milliseconds"
            onChange={(e) => p.onLatencyOffset(Number(e.target.value))}
          />
          <span className="latency-value">
            {p.latencyOffsetMs > 0 ? `+${p.latencyOffsetMs}` : p.latencyOffsetMs} ms
          </span>
        </div>
      </div>

      <div className="setting">
        <label>Mix</label>
        <div className="mix">
          {MIX_ROWS.map((row) => (
            <div className="mix-row" key={row.key}>
              <span>{row.label}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={p.mix[row.key]}
                aria-label={`${row.label} volume`}
                onChange={(e) => p.onMix({ [row.key]: Number(e.target.value) } as Partial<VoiceMix>)}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
