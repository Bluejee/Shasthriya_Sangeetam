import type { Melakarta } from '../domain/melakarta';
import { SERIES, digitOf } from '../domain/katapayadi';

/**
 * The best teaching moment in the app: the name contains its own number.
 *
 * Worth stating plainly on the page — all 72 names decode, with no exceptions,
 * once the rule is "the consonant that *begins* the syllable" rather than the
 * usual "last consonant of a conjunct". See RAGAS.md §5.
 */
export function KatapayadiPanel({ mela }: { mela: Melakarta }) {
  const k = mela.katapayadi;

  return (
    <section className="panel katapayadi">
      <header>
        <h2>Katapayadi</h2>
        <p className="sub">the name encodes the number</p>
      </header>

      <div className="kata-decode">
        <div className="kata-syllables">
          {k.syllables.map((syl, i) => (
            <div className="kata-syl" key={i}>
              <span className="syl">{syl}</span>
              <span className="onset">{k.onsets[i]}</span>
              <span className="digit">{k.digits[i]}</span>
            </div>
          ))}
        </div>

        <div className="kata-arrow" aria-hidden="true">→</div>

        <div className="kata-result">
          <div className="written">
            <span>{k.written}</span>
            <small>as written</small>
          </div>
          <div className="reversed">
            <span>{k.value}</span>
            <small>read right to left</small>
          </div>
        </div>
      </div>

      <p className="kata-rest">
        <b>{mela.name}</b> — the remaining syllables carry no number.
      </p>

      {mela.note && <p className="kata-note">{mela.note}</p>}

      <details className="kata-table">
        <summary>The cipher</summary>
        <table>
          <thead>
            <tr>
              <th>series</th>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => <th key={d}>{d}</th>)}
            </tr>
          </thead>
          <tbody>
            {SERIES.map((s) => (
              <tr key={s.name}>
                <th>{s.name}</th>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => {
                  const member = s.members.find((m) => digitOf(m) === d);
                  const used = member && k.onsets.includes(member);
                  return (
                    <td key={d} className={used ? 'used' : undefined}>
                      {member ?? '—'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sub">
          Digits are read right to left — <i>aṅkānāṃ vāmato gatiḥ</i>. All 72 names decode to
          their own number; there are no exceptions.
        </p>
      </details>
    </section>
  );
}
