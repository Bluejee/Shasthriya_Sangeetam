import { ALL_SWARAS, SWARAS } from '../domain/swaras';
import type { Note } from '../domain/phrase';

/**
 * Twelve pitches with sixteen names laid over them — plus a thirteenth key for
 * the upper Sa.
 *
 * The thirteenth is not decoration. Without it, Ṡa lights the key at semitone 0,
 * which is correct as a *position* in the octave and wrong as a *pitch*: the
 * highlight jumps back to the far left at the top of the ascent, exactly where
 * the ear hears the line reach its peak. Closing the octave puts the movement
 * on screen where it is in the sound.
 *
 * The collision the layout exists to show: four pitches carry two names, and
 * which one applies depends on the job the note is doing in the scale.
 */
export function SwaraKeyboard({
  notes,
  playing,
}: {
  notes: Note[];
  playing?: Note | null;
}) {
  const active = new Set(notes.filter((n) => n.octave === 0).map((n) => n.swara));
  const upperSaActive = notes.some((n) => n.octave === 1);
  const soundingUpper = playing?.octave === 1;

  return (
    <section className="panel keyboard">
      <header>
        <h2>Swarasthanas</h2>
        <p className="sub">16 names over 12 pitches, and the octave</p>
      </header>

      <div className="kbd-grid">
        {Array.from({ length: 12 }, (_, semitone) => {
          const names = ALL_SWARAS.filter((s) => s.semitone === semitone);
          const isActive = names.some((s) => active.has(s.name));
          const isPlaying =
            !!playing && !soundingUpper && SWARAS[playing.swara].semitone === semitone;
          const black = ![0, 2, 4, 5, 7, 9, 11].includes(semitone);
          return (
            <div
              key={semitone}
              className={[
                'kbd-key',
                black ? 'black' : 'white',
                isActive ? 'on' : '',
                isPlaying ? 'sounding' : '',
              ].filter(Boolean).join(' ')}
            >
              <div className="kbd-semitone">{semitone}</div>
              <div className="kbd-names">
                {names.map((s) => (
                  <span key={s.name} className={active.has(s.name) ? 'name on' : 'name'}>
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          );
        })}

        {/* The octave — the same Shadja, one octave up. */}
        <div
          className={[
            'kbd-key white upper',
            upperSaActive ? 'on' : '',
            soundingUpper ? 'sounding' : '',
          ].filter(Boolean).join(' ')}
        >
          <div className="kbd-semitone">12</div>
          <div className="kbd-names">
            <span className={upperSaActive ? 'name on' : 'name'}>Ṡ</span>
          </div>
        </div>
      </div>

      <p className="sub kbd-note">
        R2/G1, R3/G2, D2/N1 and D3/N2 are the same pitch under two names — a swara is a
        function, not a frequency, and the name records which degree it is acting as. The
        thirteenth key is Sa again, an octave up, where the ascent ends.
      </p>
    </section>
  );
}
