/** Aksharas in a laghu. Set by the tala's jati. */
export type Jati = 3 | 4 | 5 | 7 | 9;

/** Sub-pulses per akshara. Independent of the tala. 1 = no subdivision. */
export type Gati = 1 | 3 | 4 | 5 | 7 | 9;

/** Stretch factor applied to every akshara. */
export type Kalai = 1 | 2 | 4;

/** The three limbs of the Suladi Sapta system. */
export type AngaType = 'laghu' | 'drutam' | 'anudrutam';

/**
 * The hand action performed on an akshara.
 *  beat   — sashabda, palm down. Starts every anga.
 *  finger — sashabda, a finger count. Fills out a laghu.
 *  wave   — nishabda, palm turned up. Second akshara of a drutam.
 */
export type Kriya = 'beat' | 'finger' | 'wave';

export type TalaFamily = 'suladi' | 'chapu';

export interface Tala {
  id: string;
  name: string;
  family: TalaFamily;
  /** Suladi talas only: the limb pattern the beats are derived from. */
  angas?: AngaType[];
  /**
   * Chapu talas only: the lengths of the uneven groups the cycle divides into.
   * Each group behaves like an anga of that length — see expandChapu().
   */
  chapu?: { groups: number[]; grouping: string };
  /** Jati assumed when the tala is named without one. */
  defaultJati?: Jati;
  /** Traditional proper name of each jati variant. */
  traditionalNames?: Partial<Record<Jati, string>>;
  note?: string;
}

export interface Beat {
  /** 0-based akshara index within the avartana. */
  index: number;
  /** Which limb this akshara belongs to. */
  angaIndex: number;
  kriya: Kriya;
  isSam: boolean;
  /** 1-based position within its anga (1 = the anga's opening beat). */
  positionInAnga: number;
  /** 1..n for finger counts, so the hand visual knows which finger. */
  fingerOrdinal?: number;
}

export const ANGA_SYMBOL: Record<AngaType, string> = {
  laghu: '|',
  drutam: 'O',
  anudrutam: 'U',
};
