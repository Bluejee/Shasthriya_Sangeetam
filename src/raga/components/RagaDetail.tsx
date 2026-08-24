import type { Melakarta } from '../domain/melakarta';
import type { Janya } from '../domain/janyas';
import { SWARAS } from '../domain/swaras';
import type { Note } from '../domain/phrase';

/** The selected mela, spelled out — and the janya over it, if one is chosen. */
export function RagaDetail({
  mela,
  janya,
  notes,
  position,
  onMirror,
}: {
  mela: Melakarta;
  janya: Janya | null;
  notes: Note[];
  position: number | null;
  onMirror: () => void;
}) {
  return (
    <section className="panel detail">
      <header className="detail-head">
        <div>
          <h2>
            <span className="mela-n">{mela.n}</span> {mela.name}
          </h2>
          <p className="sub">
            {mela.chakra.index}. {mela.chakra.name} — {mela.chakra.means} · position{' '}
            {mela.position} · {mela.madhyama === 'M1' ? 'shuddha madhyama' : 'prati madhyama'}
          </p>
        </div>
        <button className="mirror-btn" onClick={onMirror} title="The same scale with the other madhyama">
          mirror → <b>{mela.mirror}</b>
        </button>
      </header>

      {janya && (
        <p className="detail-janya">
          Sounding <b>{janya.name}</b>, a janya of this mela.
        </p>
      )}

      <ol className="swara-row">
        {notes.map((n, i) => {
          const s = SWARAS[n.swara];
          return (
            <li
              key={i}
              className={[
                'swara',
                position === i ? 'sounding' : '',
                n.isSa ? 'sa' : '',
              ].filter(Boolean).join(' ')}
            >
              <b>{n.swara}{n.octave === 1 ? '̇' : ''}</b>
              <span className="solfa">{s.solfa}</span>
              <span className="full">{s.fullName}</span>
              <span className="semi">{n.semitone + 12 * n.octave}</span>
            </li>
          );
        })}
      </ol>

      <p className="scale-not-raga">
        This is a <b>scale</b>, not a raga. It has no gamaka — no shake, no slide, no
        characteristic phrase — and those are what make a raga recognisable. Pitches are
        equal-tempered, which the 22-shruti system is not.
      </p>
    </section>
  );
}
