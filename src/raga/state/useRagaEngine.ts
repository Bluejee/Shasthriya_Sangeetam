import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { warmContext } from '../../audio/context';
import { RagaPlayer } from '../audio/RagaPlayer';
import { descending, phrase, type Note } from '../domain/phrase';
import { SWARAS } from '../domain/swaras';
import { useRagaStore } from './useRagaStore';

/**
 * The line currently selected — a janya if one is chosen, otherwise the mela's
 * own scale.
 */
export function useCurrentLine(): { arohana: Note[]; notes: Note[]; label: string } {
  const s = useRagaStore();
  return useMemo(() => {
    const mela = s.current();
    const janya = s.janya();
    const up = janya ? janya.arohana : mela.swaraNames;
    const down = janya ? janya.avarohana : descending(mela.swaraNames);
    return {
      arohana: phrase(up, down, 'arohana'),
      notes: phrase(up, down, s.mode),
      label: janya ? janya.name : mela.name,
    };
  }, [s.mela, s.janyaId, s.mode]);
}

export function useRagaEngine() {
  const s = useRagaStore();
  const { notes } = useCurrentLine();
  const playerRef = useRef<RagaPlayer | null>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState<number | null>(null);

  if (!playerRef.current) playerRef.current = new RagaPlayer();
  const player = playerRef.current;

  /** Warm the context on the first interaction, so Play does not pay for it. */
  useEffect(() => {
    const warm = () => void warmContext();
    window.addEventListener('pointerdown', warm, { once: true });
    window.addEventListener('keydown', warm, { once: true });
    return () => {
      window.removeEventListener('pointerdown', warm);
      window.removeEventListener('keydown', warm);
    };
  }, []);

  useEffect(() => () => player.dispose(), [player]);

  /** The drone's second string: Pa, or Ma where the raga has no Pa. */
  const droneFifth = useMemo(() => {
    const line = notes.map((n) => n.swara);
    if (line.includes('P')) return SWARAS.P.semitone;
    const ma = line.find((n) => n === 'M1' || n === 'M2');
    return ma ? SWARAS[ma].semitone : SWARAS.P.semitone;
  }, [notes]);

  const start = useCallback(async () => {
    await player.start({
      notes,
      saHz: s.saHz,
      tempo: s.tempo,
      loop: s.loop,
      drone: s.drone,
      droneFifthSemitone: droneFifth,
      volume: s.volume,
    });
    setPlaying(true);
  }, [player, notes, s.saHz, s.tempo, s.loop, s.drone, s.volume, droneFifth]);

  const stop = useCallback(() => {
    player.stop();
    setPlaying(false);
    setPosition(null);
  }, [player]);

  const toggle = useCallback(() => {
    if (player.isPlaying) stop();
    else void start();
  }, [player, start, stop]);

  // Changing the selection while playing restarts on the new line rather than
  // finishing the old one — a browser is a practice tool, not a tape deck.
  useEffect(() => {
    if (player.isPlaying) void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.mela, s.janyaId, s.mode]);

  useEffect(() => {
    player.setVolume(s.volume);
  }, [player, s.volume]);

  useEffect(() => {
    if (player.isPlaying) player.setTempo(s.tempo);
  }, [player, s.tempo]);

  useEffect(() => {
    let raf = 0;
    const poll = () => {
      const p = player.position();
      setPosition(p);
      if (!player.isPlaying && playing) {
        setPlaying(false);
        setPosition(null);
      }
      raf = requestAnimationFrame(poll);
    };
    raf = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(raf);
  }, [player, playing]);

  return { playing, position, notes, toggle, start, stop };
}
