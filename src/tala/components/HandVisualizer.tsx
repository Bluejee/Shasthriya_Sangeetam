import { FINGERS, fingerFor, type FingeringConvention } from '../domain/fingering';
import type { Beat } from '../domain/types';

interface Props {
  beat: Beat | null;
  fingering: FingeringConvention;
}

/** little, ring, middle, index — left to right, with plausible lengths. */
const FINGER_GEOM = [
  { x: 32, h: 30 },
  { x: 46, h: 41 },
  { x: 60, h: 46 },
  { x: 74, h: 40 },
];

/**
 * The gesture, drawn. Cosmetic only — it reads position from the audio clock
 * and is never a timing source. The whole hand transforms as one group so the
 * fingers stay attached to the palm through the strike and the turn.
 */
export function HandVisualizer({ beat, fingering }: Props) {
  const kriya = beat?.kriya ?? null;
  // chapu groups of three or more carry real finger counts, same as a laghu
  const activeFinger =
    beat?.kriya === 'finger' && beat.fingerOrdinal
      ? fingerFor(beat.fingerOrdinal, fingering)
      : null;

  const caption =
    kriya === 'beat'
      ? beat?.isSam ? 'beat — sam' : 'beat'
      : kriya === 'wave'
        ? 'wave (silent)'
        : kriya === 'finger'
          ? `${activeFinger} finger`
          : '—';

  return (
    <div className={`hand hand-${kriya ?? 'idle'}`}>
      <svg viewBox="0 0 130 140" aria-hidden="true">
        {/* the surface the palm strikes */}
        <line className="surface" x1="14" y1="126" x2="116" y2="126" />
        <g className={`hand-group ${kriya ?? 'idle'}`}>
          {/* fingers, drawn first so the palm overlaps their base */}
          {FINGER_GEOM.map((g, i) => {
            const name = FINGERS[i];
            return (
              <rect
                key={name}
                className={`finger ${activeFinger === name ? 'lit' : ''}`}
                x={g.x}
                y={68 - g.h}
                width="11"
                height={g.h + 8}
                rx="5.5"
              />
            );
          })}
          {/* thumb, angled off the side */}
          <rect
            className={`finger thumb ${activeFinger === 'thumb' ? 'lit' : ''}`}
            x="84" y="80" width="28" height="11" rx="5.5"
            transform="rotate(-28 86 86)"
          />
          <rect className="palm" x="28" y="62" width="60" height="52" rx="15" />
        </g>
      </svg>
      <div className="hand-caption">{caption}</div>
    </div>
  );
}
