import { useCallback, useEffect, useMemo } from 'react';
import { useTalaStore } from './state/useTalaStore';
import { useEngine } from './state/useEngine';
import { expandTala, talaDisplayName } from './domain/expand';
import { ALL_TALAS, JATI_NAMES } from './domain/talas';
import { TempoControl } from './components/TempoControl';
import { TalaBrowser } from './components/TalaBrowser';
import { AngaGrid } from './components/AngaGrid';
import { HandVisualizer } from './components/HandVisualizer';
import { Transport } from './components/Transport';
import { SettingsPanel } from './components/SettingsPanel';

export function TalaTab() {
  const s = useTalaStore();
  const tala = s.tala();
  const { playing, position, countingIn, toggle, alignSam, nudge, nudgeMs, latencyMs } = useEngine();

  const beats = useMemo(() => expandTala(tala, s.jati), [tala, s.jati]);
  const currentBeat = position ? beats[position.beatIndex] ?? null : null;
  const isChapu = tala.family === 'chapu';

  const summary = useMemo(() => {
    const name = talaDisplayName(tala, s.jati, JATI_NAMES);
    const trad = !isChapu ? tala.traditionalNames?.[s.jati] : undefined;
    const parts = [name];
    if (trad) parts.push(trad);
    parts.push(`${beats.length} aksharas`);
    if (s.kalai > 1) parts.push(`${s.kalai} kalai`);
    if (s.gati > 1) parts.push(`gati ${s.gati}`);
    return parts.join(' · ');
  }, [tala, s.jati, s.kalai, s.gati, beats.length, isChapu]);

  const cycleTala = useCallback(
    (dir: number) => {
      const i = ALL_TALAS.findIndex((t) => t.id === s.talaId);
      const next = ALL_TALAS[(i + dir + ALL_TALAS.length) % ALL_TALAS.length];
      s.setTala(next.id);
    },
    [s],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      switch (e.code) {
        case 'Space': e.preventDefault(); toggle(); break;
        case 'ArrowUp': e.preventDefault(); s.setBpm(s.bpm + 1); break;
        case 'ArrowDown': e.preventDefault(); s.setBpm(s.bpm - 1); break;
        case 'ArrowRight': e.preventDefault(); s.setBpm(s.bpm + 5); break;
        case 'ArrowLeft': e.preventDefault(); s.setBpm(s.bpm - 5); break;
        case 'BracketRight': cycleTala(1); break;
        case 'BracketLeft': cycleTala(-1); break;
        case 'KeyS': e.preventDefault(); void alignSam(); break;
        case 'Comma': e.preventDefault(); nudge(-5); break;
        case 'Period': e.preventDefault(); nudge(5); break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle, s, cycleTala]);

  return (
    <>
      <main>
        <div className="stage">
          <AngaGrid
            tala={tala}
            jati={s.jati}
            current={position?.beatIndex ?? null}
            fingering={s.fingering}
          />
          {s.showHand && (
            <HandVisualizer beat={currentBeat} fingering={s.fingering} />
          )}
        </div>

        <Transport
          playing={playing}
          countingIn={countingIn}
          avartana={position?.avartana ?? null}
          summary={summary}
          note={tala.note}
          nudgeMs={nudgeMs}
          onToggle={toggle}
          onAlign={() => void alignSam()}
          onNudge={nudge}
        />

        <div className="columns">
          <div className="col">
            <TempoControl bpm={s.bpm} onChange={s.setBpm} />
            <TalaBrowser talaId={s.talaId} jati={s.jati} onSelect={s.setTala} />
          </div>
          <div className="col">
            <SettingsPanel
              gati={s.gati}
              kalai={s.kalai}
              countIn={s.countIn}
              showHand={s.showHand}
              fingering={s.fingering}
              mix={s.mix}
              isChapu={isChapu}
              onGati={s.setGati}
              onKalai={s.setKalai}
              onCountIn={s.toggleCountIn}
              onHand={s.toggleHand}
              onFingering={s.setFingering}
              onMix={s.setMix}
              latencyOffsetMs={s.latencyOffsetMs}
              reportedLatencyMs={latencyMs}
              onLatencyOffset={s.setLatencyOffset}
            />
            <section className="panel legend">
              <header><h2>Legend</h2></header>
              <ul>
                <li><span className="dot k-beat">●</span> <b>Beat</b> — palm down, opens every anga. Low and woody.</li>
                <li><span className="dot k-finger">·</span> <b>Finger count</b> — fills out a laghu. High and dry.</li>
                <li><span className="dot k-wave">○</span> <b>Wave</b> — palm turned up, the silent gesture. Soft and airy.</li>
                <li><span className="dot sam">●</span> <b>Sam</b> — count 1 of the avartana. Brighter and louder.</li>
              </ul>
              <p className="legend-note">
                Settings live in the URL — copy the address bar to share this exact configuration.
              </p>
            </section>
          </div>
        </div>
      </main>

      <footer>
        <span>
          Keys: <kbd>space</kbd> play · <kbd>S</kbd> sam now · <kbd>,</kbd> <kbd>.</kbd> nudge ±5 ms
          · <kbd>↑↓</kbd> tempo ±1 · <kbd>←→</kbd> tempo ±5 · <kbd>[ ]</kbd> tala
        </span>
      </footer>
    </>
  );
}
