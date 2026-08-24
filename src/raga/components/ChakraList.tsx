import { CHAKRAS, melakarta } from '../domain/melakarta';

/**
 * The wheel's fallback for narrow screens. Twelve rows of six preserves the
 * structure the wheel shows — it just cannot show the mirror alignment, so the
 * detail panel carries that instead.
 */
export function ChakraList({
  selected,
  onSelect,
}: {
  selected: number;
  onSelect: (n: number) => void;
}) {
  return (
    <div className="chakra-list">
      {CHAKRAS.map((c) => (
        <section key={c.index} className="chakra-row">
          <header>
            <b>{c.index}. {c.name}</b>
            <small>{c.means}</small>
            <small className="chakra-ma">
              {c.riGa[0]} {c.riGa[1]} · {c.madhyama === 'M1' ? 'shuddha ma' : 'prati ma'}
            </small>
          </header>
          <div className="chakra-cells">
            {c.melas.map((n) => {
              const m = melakarta(n);
              return (
                <button
                  key={n}
                  className={n === selected ? 'chakra-cell on' : 'chakra-cell'}
                  onClick={() => onSelect(n)}
                  aria-pressed={n === selected}
                >
                  <b>{n}</b>
                  <span>{m.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
