import { useMemo, useState } from 'react';
import { ALL_MELAS, melakarta, RI_GA, type Melakarta } from '../domain/melakarta';
import { MELAS_WITH_JANYAS } from '../domain/janyas';

/**
 * The 72 as a wheel.
 *
 * Six angular sectors, one per Ri–Ga pair; two rings, Shuddha Madhyama inside
 * and Prati Madhyama outside; six cells across each sector, one per Dha–Ni pair.
 *
 * The payoff of that arrangement is that mela n and mela n + 36 land on the same
 * radial line — Shankarabharanam sits directly under Kalyani. The tritone
 * relationship is not annotated, it is the geometry.
 */

const R_INNER = [104, 158] as const;
const R_OUTER = [164, 218] as const;
const GAP_DEG = 1.1;     // between cells
const SECTOR_GAP_DEG = 3; // between Ri–Ga sectors

interface Props {
  selected: number;
  onSelect: (n: number) => void;
  /** Highlighted without selecting — the mirror, or a search hit. */
  marked?: number | null;
}

function polar(r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [r * Math.cos(rad), r * Math.sin(rad)];
}

/** An annular sector: the cell shape. */
function cellPath(r0: number, r1: number, a0: number, a1: number): string {
  const [x0, y0] = polar(r1, a0);
  const [x1, y1] = polar(r1, a1);
  const [x2, y2] = polar(r0, a1);
  const [x3, y3] = polar(r0, a0);
  const large = a1 - a0 > 180 ? 1 : 0;
  return [
    `M ${x0.toFixed(2)} ${y0.toFixed(2)}`,
    `A ${r1} ${r1} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `L ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `A ${r0} ${r0} 0 ${large} 0 ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    'Z',
  ].join(' ');
}

interface Cell {
  m: Melakarta;
  path: string;
  labelX: number;
  labelY: number;
  angle: number;
}

function buildCells(): Cell[] {
  return ALL_MELAS.map((m) => {
    const sector = (m.chakra.index - 1) % 6;
    const outer = m.madhyama === 'M2';
    const [r0, r1] = outer ? R_OUTER : R_INNER;

    const sectorSpan = 60;
    const sectorStart = sector * sectorSpan + SECTOR_GAP_DEG / 2;
    const usable = sectorSpan - SECTOR_GAP_DEG;
    const step = usable / 6;
    const a0 = sectorStart + (m.position - 1) * step + GAP_DEG / 2;
    const a1 = sectorStart + m.position * step - GAP_DEG / 2;

    const mid = (a0 + a1) / 2;
    const [lx, ly] = polar((r0 + r1) / 2, mid);
    return { m, path: cellPath(r0, r1, a0, a1), labelX: lx, labelY: ly, angle: mid };
  });
}

export function MelakartaWheel({ selected, onSelect, marked }: Props) {
  const cells = useMemo(buildCells, []);
  const [hover, setHover] = useState<number | null>(null);
  const shown = melakarta(hover ?? selected);

  return (
    <div className="wheel-wrap">
      <svg viewBox="-268 -268 536 536" className="wheel" role="group" aria-label="Melakarta wheel">
        {/* Ri–Ga sector labels on the rim */}
        {RI_GA.map((pair, i) => {
          const mid = i * 60 + 30;
          const [x, y] = polar(236, mid);
          return (
            <text key={i} x={x} y={y} className="wheel-sector-label"
                  textAnchor="middle" dominantBaseline="middle"
                  transform={`rotate(${mid < 180 ? mid - 90 : mid + 90} ${x} ${y})`}>
              {pair[0]} {pair[1]}
            </text>
          );
        })}

        {cells.map(({ m, path, labelX, labelY }) => {
          const isSelected = m.n === selected;
          const isMarked = m.n === marked;
          const cls = [
            'wheel-cell',
            m.madhyama === 'M2' ? 'prati' : 'shuddha',
            isSelected ? 'on' : '',
            isMarked ? 'marked' : '',
            MELAS_WITH_JANYAS.has(m.n) ? 'has-janyas' : '',
          ].filter(Boolean).join(' ');
          return (
            <g key={m.n}>
              <path
                d={path}
                className={cls}
                onClick={() => onSelect(m.n)}
                onMouseEnter={() => setHover(m.n)}
                onMouseLeave={() => setHover((h) => (h === m.n ? null : h))}
                role="button"
                tabIndex={-1}
                aria-label={`${m.n} ${m.name}`}
              >
                <title>{`${m.n} · ${m.name} · ${m.swaraNames.join(' ')}`}</title>
              </path>
              <text x={labelX} y={labelY} className="wheel-num"
                    textAnchor="middle" dominantBaseline="central">
                {m.n}
              </text>
            </g>
          );
        })}

        {/* The hub reads out whatever is under the pointer. */}
        <circle r="96" className="wheel-hub" />
        <text y="-40" className="hub-n" textAnchor="middle">{shown.n}</text>
        <text y="-12" className="hub-name" textAnchor="middle">{shown.name}</text>
        <text y="12" className="hub-scale" textAnchor="middle">{shown.swaraNames.join(' ')}</text>
        <text y="36" className="hub-chakra" textAnchor="middle">
          {shown.chakra.name} · {shown.madhyama === 'M1' ? 'shuddha ma' : 'prati ma'}
        </text>
        <text y="58" className="hub-mirror" textAnchor="middle">
          mirror {shown.mirror}
        </text>
      </svg>

      <p className="wheel-legend">
        Inner ring shuddha madhyama (1–36), outer ring prati madhyama (37–72). Each mela sits
        directly under its mirror — the same scale with the other Ma. Sectors are the six
        Ri–Ga pairs; the six cells across a sector are the six Dha–Ni pairs.
      </p>
    </div>
  );
}
