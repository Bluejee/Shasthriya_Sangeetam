import { create } from 'zustand';
import { readParam, writeParams } from '../../shell/url';
import { isMela, melakarta, type Melakarta } from '../domain/melakarta';
import { getJanya, type Janya } from '../domain/janyas';
import { DEFAULT_SA_HZ, SA_CHOICES } from '../domain/pitch';
import type { PhraseMode } from '../domain/phrase';

export interface RagaState {
  mela: number;
  /** A janya of the current mela, or null to sound the mela itself. */
  janyaId: string | null;
  saHz: number;
  /** Notes per minute. */
  tempo: number;
  mode: PhraseMode;
  loop: boolean;
  drone: boolean;
  volume: number;
  /** Mobile / narrow layouts swap the wheel for the chakra list. */
  showWheel: boolean;

  setMela: (n: number) => void;
  setJanya: (id: string | null) => void;
  setSa: (hz: number) => void;
  setTempo: (t: number) => void;
  setMode: (m: PhraseMode) => void;
  toggleLoop: () => void;
  toggleDrone: () => void;
  setVolume: (v: number) => void;
  toggleWheel: () => void;
  /** Jump to the same scale with the other madhyama. */
  toMirror: () => void;
  stepMela: (delta: number) => void;

  current: () => Melakarta;
  janya: () => Janya | null;
}

const STORAGE_KEY = 'raga.settings.v1';

interface Persisted {
  mela: number; saHz: number; tempo: number; mode: PhraseMode;
  loop: boolean; drone: boolean; volume: number; showWheel: boolean;
}

const DEFAULTS: Persisted = {
  mela: 29, saHz: DEFAULT_SA_HZ, tempo: 120, mode: 'both',
  loop: false, drone: true, volume: 0.8, showWheel: true,
};

function clampTempo(t: number): number {
  return Math.min(300, Math.max(30, Math.round(t)));
}

/** URL first — a shared link should win — then localStorage, then defaults. */
function load(): Persisted & { janyaId: string | null } {
  let base: Persisted = { ...DEFAULTS };
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) base = { ...base, ...(JSON.parse(stored) as Partial<Persisted>) };
  } catch {
    /* ignore */
  }

  const melaParam = Number(readParam('mela'));
  if (isMela(melaParam)) base.mela = melaParam;
  const saParam = Number(readParam('sa'));
  if (Number.isFinite(saParam) && saParam > 50 && saParam < 2000) base.saHz = saParam;
  const tempoParam = Number(readParam('npm'));
  if (Number.isFinite(tempoParam) && tempoParam > 0) base.tempo = clampTempo(tempoParam);

  const janyaParam = readParam('janya');
  const janya = janyaParam ? getJanya(janyaParam) : undefined;
  // A janya from the URL only applies if it really belongs to this mela;
  // otherwise the link is inconsistent and the mela wins.
  const janyaId = janya && janya.parent === base.mela ? janya.id : null;

  if (!isMela(base.mela)) base.mela = DEFAULTS.mela;
  base.tempo = clampTempo(base.tempo);
  return { ...base, janyaId };
}

function persist(s: RagaState): void {
  try {
    const data: Persisted = {
      mela: s.mela, saHz: s.saHz, tempo: s.tempo, mode: s.mode,
      loop: s.loop, drone: s.drone, volume: s.volume, showWheel: s.showWheel,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
  writeParams({
    mela: String(s.mela),
    janya: s.janyaId,
    sa: s.saHz !== DEFAULT_SA_HZ ? s.saHz.toFixed(3) : null,
    npm: s.tempo !== DEFAULTS.tempo ? String(s.tempo) : null,
  });
}

const initial = load();

export const useRagaStore = create<RagaState>((set, get) => {
  const after = () => persist(get());

  return {
    ...initial,

    setMela: (n) => {
      if (!isMela(n)) return;
      // Selecting a different mela drops a janya that no longer belongs to it.
      const j = get().janya();
      set({ mela: n, janyaId: j && j.parent === n ? j.id : null });
      after();
    },
    setJanya: (id) => {
      if (id === null) {
        set({ janyaId: null });
        after();
        return;
      }
      const j = getJanya(id);
      if (!j) return;
      set({ mela: j.parent, janyaId: j.id });
      after();
    },
    setSa: (hz) => { set({ saHz: hz }); after(); },
    setTempo: (t) => { set({ tempo: clampTempo(t) }); after(); },
    setMode: (mode) => { set({ mode }); after(); },
    toggleLoop: () => { set({ loop: !get().loop }); after(); },
    toggleDrone: () => { set({ drone: !get().drone }); after(); },
    setVolume: (v) => { set({ volume: Math.min(1, Math.max(0, v)) }); after(); },
    toggleWheel: () => { set({ showWheel: !get().showWheel }); after(); },

    toMirror: () => { get().setMela(melakarta(get().mela).mirror); },
    stepMela: (delta) => {
      const n = ((get().mela - 1 + delta + 72) % 72) + 1;
      get().setMela(n);
    },

    current: () => melakarta(get().mela),
    janya: () => (get().janyaId ? getJanya(get().janyaId!) ?? null : null),
  };
});

export { SA_CHOICES };
