import { useEffect, useRef, useState } from 'react';
import { AudioEngine, type Position } from '../audio/AudioEngine';
import { useTalaStore } from './useTalaStore';

/**
 * Owns the AudioEngine and mirrors settings into it. Position is polled from
 * the audio clock in requestAnimationFrame — the visual follows the audio,
 * never the reverse.
 */
export function useEngine() {
  const engineRef = useRef<AudioEngine | null>(null);
  if (!engineRef.current) engineRef.current = new AudioEngine();
  const engine = engineRef.current;

  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const [countingIn, setCountingIn] = useState(false);

  const [nudgeMs, setNudgeMs] = useState(0);
  const { talaId, jati, bpm, gati, kalai, countIn, mix, latencyOffsetMs } = useTalaStore();
  const tala = useTalaStore((s) => s.tala)();

  // settings → engine, without restarting the cycle
  useEffect(() => { engine.setTempo(bpm); }, [engine, bpm]);
  useEffect(() => { engine.setGati(gati); }, [engine, gati]);
  useEffect(() => { engine.setKalai(kalai); }, [engine, kalai]);
  useEffect(() => { engine.setMix(mix); }, [engine, mix]);
  useEffect(() => { engine.setManualLatency(latencyOffsetMs / 1000); }, [engine, latencyOffsetMs]);
  useEffect(() => { engine.setTala(tala, jati); }, [engine, tala, jati, talaId]);

  useEffect(() => {
    let frame = 0;
    const loop = () => {
      const p = engine.position();
      setPosition((prev) =>
        prev && p && prev.beatIndex === p.beatIndex && prev.avartana === p.avartana ? prev : p,
      );
      setCountingIn(engine.countInRemaining() > 0);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [engine]);

  /**
   * Warm the audio context on the first interaction with the page. Creating and
   * resuming it costs tens of milliseconds, and paying that on the Play click
   * is most of the lag before the first beat.
   */
  useEffect(() => {
    const warm = () => { void engine.unlock(); };
    const opts = { once: true, passive: true } as const;
    window.addEventListener('pointerdown', warm, opts);
    window.addEventListener('keydown', warm, opts);
    return () => {
      window.removeEventListener('pointerdown', warm);
      window.removeEventListener('keydown', warm);
    };
  }, [engine]);

  // the audio context can be throttled while the tab is hidden
  useEffect(() => {
    const onVisible = () => engine.resyncIfNeeded();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [engine]);

  useEffect(() => () => engine.dispose(), [engine]);

  const start = async (samAt?: number) => {
    await engine.start({ tala, jati, bpm, gati, kalai }, countIn, samAt);
    setPlaying(true);
    setNudgeMs(0);
  };

  const stop = () => {
    engine.stop();
    setPlaying(false);
    setPosition(null);
    setCountingIn(false);
  };

  const toggle = () => (playing ? stop() : start());

  /**
   * One control for both jobs: stopped, it starts the cycle with sam on this
   * moment; playing, it re-phases the running cycle onto it. So the player
   * defines where sam falls instead of reacting to where the app put it.
   */
  const alignSam = async () => {
    if (playing) {
      engine.alignSam();
      setNudgeMs(0);
    } else {
      await start();
    }
  };

  const nudge = (ms: number) => {
    engine.nudge(ms / 1000);
    setNudgeMs(Math.round(engine.nudgeOffset * 1000));
  };

  return {
    playing, position, countingIn, start, stop, toggle,
    alignSam, nudge, nudgeMs,
    latencyMs: Math.round(engine.reportedLatency * 1000),
  };
}
