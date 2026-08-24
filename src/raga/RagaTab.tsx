import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRagaStore } from './state/useRagaStore';
import { useCurrentLine, useRagaEngine } from './state/useRagaEngine';
import { searchMelas } from './domain/melakarta';
import { MelakartaWheel } from './components/MelakartaWheel';
import { ChakraList } from './components/ChakraList';
import { RagaDetail } from './components/RagaDetail';
import { KatapayadiPanel } from './components/KatapayadiPanel';
import { SwaraKeyboard } from './components/SwaraKeyboard';
import { JanyaList } from './components/JanyaList';
import { ScalePlayer } from './components/ScalePlayer';

export function RagaTab() {
  const s = useRagaStore();
  const mela = s.current();
  const janya = s.janya();
  const { notes, label } = useCurrentLine();
  const { playing, position, toggle } = useRagaEngine();
  const [query, setQuery] = useState('');

  const results = useMemo(() => (query ? searchMelas(query).slice(0, 8) : []), [query]);
  const sounding = position !== null ? notes[position] ?? null : null;

  const select = useCallback((n: number) => { s.setMela(n); setQuery(''); }, [s]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      switch (e.code) {
        case 'Space': e.preventDefault(); toggle(); break;
        case 'ArrowRight': e.preventDefault(); s.stepMela(1); break;
        case 'ArrowLeft': e.preventDefault(); s.stepMela(-1); break;
        // ±6 is the same position in the next chakra — the next Ri–Ga pair.
        case 'ArrowUp': e.preventDefault(); s.stepMela(6); break;
        case 'ArrowDown': e.preventDefault(); s.stepMela(-6); break;
        case 'KeyM': e.preventDefault(); s.toMirror(); break;
        case 'KeyW': e.preventDefault(); s.toggleWheel(); break;
        case 'KeyD': e.preventDefault(); s.toggleDrone(); break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle, s]);

  return (
    <>
      <main>
        <div className="raga-stage">
          <div className="selector">
            <div className="selector-head">
              <input
                className="raga-search"
                type="search"
                placeholder="Search by name or number — try 29, or kalyani"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button className="ghost" onClick={s.toggleWheel}>
                {s.showWheel ? 'list' : 'wheel'}
              </button>
            </div>

            {results.length > 0 && (
              <ul className="raga-results">
                {results.map((m) => (
                  <li key={m.n}>
                    <button onClick={() => select(m.n)}>
                      <b>{m.n}</b> {m.name}
                      <small>{m.swaraNames.join(' ')}</small>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {s.showWheel ? (
              <MelakartaWheel selected={s.mela} onSelect={select} marked={mela.mirror} />
            ) : (
              <ChakraList selected={s.mela} onSelect={select} />
            )}
          </div>

          <div className="raga-side">
            <RagaDetail
              mela={mela}
              janya={janya}
              notes={notes}
              position={position}
              onMirror={s.toMirror}
            />
            <ScalePlayer
              playing={playing}
              label={label}
              mode={s.mode}
              tempo={s.tempo}
              saHz={s.saHz}
              loop={s.loop}
              drone={s.drone}
              volume={s.volume}
              onToggle={toggle}
              onMode={s.setMode}
              onTempo={s.setTempo}
              onSa={s.setSa}
              onLoop={s.toggleLoop}
              onDrone={s.toggleDrone}
              onVolume={s.setVolume}
            />
          </div>
        </div>

        <div className="columns">
          <div className="col">
            <KatapayadiPanel mela={mela} />
            <SwaraKeyboard notes={notes} playing={sounding} />
          </div>
          <div className="col">
            <JanyaList mela={s.mela} selected={s.janyaId} onSelect={s.setJanya} />
          </div>
        </div>
      </main>

      <footer>
        <span>
          Keys: <kbd>space</kbd> play · <kbd>←→</kbd> mela ±1 · <kbd>↑↓</kbd> ±6 (next chakra)
          · <kbd>M</kbd> mirror · <kbd>D</kbd> drone · <kbd>W</kbd> wheel/list
        </span>
      </footer>
    </>
  );
}
