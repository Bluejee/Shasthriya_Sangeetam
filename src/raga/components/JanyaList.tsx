import { janyasOf, type Janya } from '../domain/janyas';

/**
 * Janyas of the selected mela.
 *
 * Everything here is data rather than derivation, so its provenance is on the
 * face of the list. An entry that has not been checked against a cited text says
 * so where you can see it, not in a footnote — the raga tab's whole claim to
 * being trustworthy rests on not blurring that line.
 */
export function JanyaList({
  mela,
  selected,
  onSelect,
}: {
  mela: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  const janyas = janyasOf(mela);

  return (
    <section className="panel janyas">
      <header>
        <h2>Janya ragas</h2>
        <p className="sub">{janyas.length ? `${janyas.length} in the catalogue` : 'none catalogued'}</p>
      </header>

      {janyas.length === 0 ? (
        <p className="empty">
          No janyas listed for this mela yet. That is a gap in the catalogue, not a statement
          about the tradition — many melas carry janyas this app does not have.
        </p>
      ) : (
        <>
          <button
            className={selected === null ? 'janya on' : 'janya'}
            onClick={() => onSelect(null)}
          >
            <div className="janya-head">
              <b>The mela itself</b>
              <span className="badge derived">derived</span>
            </div>
            <div className="janya-lines">sampurna, ascending — generated from the rules</div>
          </button>

          {janyas.map((j) => (
            <JanyaRow key={j.id} janya={j} selected={selected === j.id} onSelect={onSelect} />
          ))}
        </>
      )}
    </section>
  );
}

function JanyaRow({
  janya: j,
  selected,
  onSelect,
}: {
  janya: Janya;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      className={selected ? 'janya on' : 'janya'}
      onClick={() => onSelect(j.id)}
      aria-pressed={selected}
    >
      <div className="janya-head">
        <b>{j.name}</b>
        <span className={j.verified ? 'badge verified' : 'badge unverified'}>
          {j.verified ? 'sourced' : 'unverified'}
        </span>
        {j.types.filter((t) => t !== 'upanga').map((t) => (
          <span key={t} className="badge type">{t}</span>
        ))}
      </div>

      <div className="janya-lines">
        <span className="aro">{j.arohana.join(' ')} Ṡ</span>
        <span className="sep">/</span>
        <span className="avaro">Ṡ {j.avarohana.join(' ')}</span>
      </div>

      {j.anyaSwara && (
        <div className="janya-anya">borrows {j.anyaSwara.join(', ')} from outside the mela</div>
      )}
      {j.note && <div className="janya-note">{j.note}</div>}
      {j.disputed && <div className="janya-disputed">⚠ {j.disputed}</div>}
    </button>
  );
}
