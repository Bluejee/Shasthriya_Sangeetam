import { create } from 'zustand';
import { writeParams } from '../../shell/url';
import { getTala, SULADI_SAPTA } from '../domain/talas';
import { aksharaCount } from '../domain/expand';
import { clampBpm } from '../domain/timing';
import type { Gati, Jati, Kalai, Tala } from '../domain/types';
import type { FingeringConvention } from '../domain/fingering';
import { DEFAULT_MIX, type VoiceMix } from '../audio/voices';

export interface TalaState {
  talaId: string;
  jati: Jati;
  bpm: number;
  gati: Gati;
  kalai: Kalai;
  countIn: boolean;
  showHand: boolean;
  fingering: FingeringConvention;
  latencyOffsetMs: number;
  mix: VoiceMix;

  setTala: (talaId: string, jati?: Jati) => void;
  setJati: (jati: Jati) => void;
  setBpm: (bpm: number) => void;
  setGati: (gati: Gati) => void;
  setKalai: (kalai: Kalai) => void;
  toggleCountIn: () => void;
  toggleHand: () => void;
  setFingering: (f: FingeringConvention) => void;
  setLatencyOffset: (ms: number) => void;
  setMix: (mix: Partial<VoiceMix>) => void;

  tala: () => Tala;
  aksharas: () => number;
}

const STORAGE_KEY = 'tala.settings.v1';

interface Persisted {
  talaId: string; jati: Jati; bpm: number; gati: Gati; kalai: Kalai;
  countIn: boolean; showHand: boolean; fingering: FingeringConvention;
  latencyOffsetMs: number; mix: VoiceMix;
}

const DEFAULTS: Persisted = {
  talaId: 'triputa',
  jati: 4,
  bpm: 72,
  gati: 1,
  kalai: 1,
  countIn: false,
  showHand: true,
  fingering: 'reverse',
  latencyOffsetMs: 0,
  mix: { ...DEFAULT_MIX },
};

const JATI_VALUES: Jati[] = [3, 4, 5, 7, 9];
const GATI_VALUES: Gati[] = [1, 3, 4, 5, 7, 9];
const KALAI_VALUES: Kalai[] = [1, 2, 4];

/** URL first (a shared link should win), then localStorage, then defaults. */
function load(): Persisted {
  const settings: Persisted = { ...DEFAULTS, mix: { ...DEFAULT_MIX } };
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) Object.assign(settings, JSON.parse(stored));
  } catch {
    /* private mode, blocked storage — defaults are fine */
  }
  try {
    const q = new URLSearchParams(location.search);
    const tala = q.get('tala');
    if (tala && getTala(tala)) settings.talaId = tala;
    const jati = Number(q.get('jati'));
    if (JATI_VALUES.includes(jati as Jati)) settings.jati = jati as Jati;
    const bpm = Number(q.get('bpm'));
    if (bpm) settings.bpm = clampBpm(bpm);
    const gati = Number(q.get('gati'));
    if (GATI_VALUES.includes(gati as Gati)) settings.gati = gati as Gati;
    const kalai = Number(q.get('kalai'));
    if (KALAI_VALUES.includes(kalai as Kalai)) settings.kalai = kalai as Kalai;
  } catch {
    /* no URL access — ignore */
  }
  if (!getTala(settings.talaId)) settings.talaId = DEFAULTS.talaId;
  return settings;
}

function persist(s: TalaState): void {
  const data: Persisted = {
    talaId: s.talaId, jati: s.jati, bpm: s.bpm, gati: s.gati, kalai: s.kalai,
    countIn: s.countIn, showHand: s.showHand, fingering: s.fingering,
    latencyOffsetMs: s.latencyOffsetMs, mix: s.mix,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
  writeParams({
    tala: s.talaId,
    jati: getTala(s.talaId)?.family === 'suladi' ? String(s.jati) : null,
    bpm: String(s.bpm),
    gati: s.gati !== 1 ? String(s.gati) : null,
    kalai: s.kalai !== 1 ? String(s.kalai) : null,
  });
}

const initial = load();

export const useTalaStore = create<TalaState>((set, get) => {
  const after = () => persist(get());

  return {
    ...initial,

    setTala: (talaId, jati) => {
      const tala = getTala(talaId);
      if (!tala) return;
      set({ talaId, jati: jati ?? tala.defaultJati ?? get().jati });
      after();
    },
    setJati: (jati) => { set({ jati }); after(); },
    setBpm: (bpm) => { set({ bpm: clampBpm(bpm) }); after(); },
    setGati: (gati) => { set({ gati }); after(); },
    setKalai: (kalai) => { set({ kalai }); after(); },
    toggleCountIn: () => { set({ countIn: !get().countIn }); after(); },
    toggleHand: () => { set({ showHand: !get().showHand }); after(); },
    setFingering: (fingering) => { set({ fingering }); after(); },
    setLatencyOffset: (ms) => { set({ latencyOffsetMs: Math.max(-300, Math.min(300, Math.round(ms))) }); after(); },
    setMix: (mix) => { set({ mix: { ...get().mix, ...mix } }); after(); },

    tala: () => getTala(get().talaId) ?? SULADI_SAPTA[4],
    aksharas: () => aksharaCount(get().tala(), get().jati),
  };
});
