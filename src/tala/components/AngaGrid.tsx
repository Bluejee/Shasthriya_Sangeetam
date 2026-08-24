import { ANGA_SYMBOL, type Beat, type Jati, type Tala } from '../domain/types';
import { expandTala, groupByAnga } from '../domain/expand';
import { fingerFor, type FingeringConvention } from '../domain/fingering';

interface Props {
  tala: Tala;
  jati: Jati;
  current: number | null;
  fingering: FingeringConvention;
}

const KRIYA_GLYPH: Record<Beat['kriya'], string> = {
  beat: '●',
  finger: '·',
  wave: '○',
};

const KRIYA_LABEL: Record<Beat['kriya'], string> = {
  beat: 'beat',
  finger: 'count',
  wave: 'wave',
};

/**
 * The cycle drawn as limbs. This is the primary "where am I" display: each anga
 * is its own block, each akshara a cell showing which gesture it carries.
 */
export function AngaGrid({ tala, jati, current, fingering }: Props) {
  const beats = expandTala(tala, jati);
  const groups = groupByAnga(beats);

  return (
    <div className="anga-grid" role="group" aria-label="Tala cycle">
      {groups.map((group, i) => {
        const anga = tala.angas?.[i];
        // chapu groups have no anga name, but they behave like one of that
        // length, so label them by what the hand does
        const label = anga
          ? `${ANGA_SYMBOL[anga]} ${anga}`
          : group.length === 1
            ? '1 · beat'
            : group.length === 2
              ? '2 · beat, wave'
              : `${group.length} · beat + counts`;
        return (
          <div className="anga" key={i}>
            <div className="anga-label">{label}</div>
            <div className="anga-cells">
              {group.map((beat) => {
                const active = current === beat.index;
                return (
                  <div
                    key={beat.index}
                    className={[
                      'cell',
                      `k-${beat.kriya}`,
                      beat.isSam ? 'sam' : '',
                      active ? 'active' : '',
                    ].join(' ')}
                    title={
                      beat.kriya === 'finger' && beat.fingerOrdinal && tala.family === 'suladi'
                        ? `${fingerFor(beat.fingerOrdinal, fingering)} finger`
                        : KRIYA_LABEL[beat.kriya]
                    }
                  >
                    <span className="glyph">{KRIYA_GLYPH[beat.kriya]}</span>
                    <span className="num">{beat.index + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
