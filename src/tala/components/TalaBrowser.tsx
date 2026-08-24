import { useState } from 'react';
import { CHAPU_TALAS, COMMON_PRESETS, JATIS, JATI_NAMES, SULADI_SAPTA } from '../domain/talas';
import { aksharaCount, clapPositions } from '../domain/expand';
import type { Jati } from '../domain/types';

interface Props {
  talaId: string;
  jati: Jati;
  onSelect: (talaId: string, jati?: Jati) => void;
}

type Tab = 'common' | 'suladi' | 'chapu';

/** Talas grouped the way the shastras group them. */
export function TalaBrowser({ talaId, jati, onSelect }: Props) {
  const [tab, setTab] = useState<Tab>('common');

  return (
    <section className="panel browser">
      <header>
        <h2>Tala</h2>
        <div className="tabs" role="tablist">
          {(['common', 'suladi', 'chapu'] as Tab[]).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className={tab === t ? 'active' : ''}
              onClick={() => setTab(t)}
            >
              {t === 'common' ? 'Common' : t === 'suladi' ? 'Suladi Sapta' : 'Chapu'}
            </button>
          ))}
        </div>
      </header>

      {tab === 'common' && (
        <div className="preset-grid">
          {COMMON_PRESETS.map((p) => {
            const active = talaId === p.talaId && (p.jati === undefined || p.jati === jati);
            return (
              <button
                key={p.label}
                className={`preset ${active ? 'active' : ''}`}
                onClick={() => onSelect(p.talaId, p.jati)}
              >
                <span className="preset-name">{p.label}</span>
                <span className="preset-sub">{p.sub}</span>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'suladi' && (
        <div className="matrix-wrap">
          <table className="matrix">
            <caption className="matrix-caption">
              The seven talas × five jatis — the classical 35. Cells show akshara count and traditional name.
            </caption>
            <thead>
              <tr>
                <th scope="col">Tala</th>
                {JATIS.map((j) => (
                  <th scope="col" key={j}>
                    {JATI_NAMES[j]}
                    <span className="jati-n">{j}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SULADI_SAPTA.map((t) => (
                <tr key={t.id}>
                  <th scope="row">
                    {t.name}
                    <span className="angas">
                      {t.angas!.map((a) => (a === 'laghu' ? '|' : a === 'drutam' ? 'O' : 'U')).join(' ')}
                    </span>
                  </th>
                  {JATIS.map((j) => {
                    const active = talaId === t.id && jati === j;
                    return (
                      <td key={j}>
                        <button
                          className={`cellbtn ${active ? 'active' : ''} ${t.defaultJati === j ? 'default' : ''}`}
                          onClick={() => onSelect(t.id, j)}
                        >
                          <span className="count">{aksharaCount(t, j)}</span>
                          <span className="trad">{t.traditionalNames?.[j]}</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'chapu' && (
        <div className="preset-grid">
          {CHAPU_TALAS.map((t) => (
            <button
              key={t.id}
              className={`preset ${talaId === t.id ? 'active' : ''}`}
              onClick={() => onSelect(t.id)}
            >
              <span className="preset-name">{t.name}</span>
              <span className="preset-sub">
                {aksharaCount(t, jati)} aksharas · {t.chapu!.grouping} · claps{' '}
                {clapPositions(t.chapu!.groups).join(', ')}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
