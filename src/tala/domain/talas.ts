import type { Jati, Tala } from './types';

export const JATIS: Jati[] = [3, 4, 5, 7, 9];

export const JATI_NAMES: Record<Jati, string> = {
  3: 'Tisra',
  4: 'Chatusra',
  5: 'Khanda',
  7: 'Misra',
  9: 'Sankeerna',
};

/**
 * The seven Suladi Sapta Talas. Stored as anga patterns only — every one of the
 * 35 jati variants is derived from these by expand(). See TALAS.md §4.
 */
export const SULADI_SAPTA: Tala[] = [
  {
    id: 'dhruva',
    name: 'Dhruva',
    family: 'suladi',
    angas: ['laghu', 'drutam', 'laghu', 'laghu'],
    defaultJati: 4,
    traditionalNames: { 3: 'Mani', 4: 'Srikara', 5: 'Pramana', 7: 'Purna', 9: 'Bhuvana' },
  },
  {
    id: 'matya',
    name: 'Matya',
    family: 'suladi',
    angas: ['laghu', 'drutam', 'laghu'],
    defaultJati: 4,
    traditionalNames: { 3: 'Sara', 4: 'Sama', 5: 'Udaya', 7: 'Udirna', 9: 'Rava' },
  },
  {
    id: 'rupaka',
    name: 'Rupaka',
    family: 'suladi',
    angas: ['drutam', 'laghu'],
    defaultJati: 4,
    traditionalNames: { 3: 'Chakra', 4: 'Patti', 5: 'Raja', 7: 'Kula', 9: 'Bindu' },
    note: 'Concert "Rupaka" is very often played as Rupaka Chapu (3 counts) instead. Both are listed separately.',
  },
  {
    id: 'jhampa',
    name: 'Jhampa',
    family: 'suladi',
    angas: ['laghu', 'anudrutam', 'drutam'],
    defaultJati: 7,
    traditionalNames: { 3: 'Kadamba', 4: 'Madhura', 5: 'Chana', 7: 'Sura', 9: 'Kara' },
  },
  {
    id: 'triputa',
    name: 'Triputa',
    family: 'suladi',
    angas: ['laghu', 'drutam', 'drutam'],
    defaultJati: 4,
    traditionalNames: { 3: 'Sankha', 4: 'Adi', 5: 'Dushkara', 7: 'Lila', 9: 'Bhoga' },
    note: 'Chatusra jati Triputa is Adi tala — the most common tala in the repertoire.',
  },
  {
    id: 'ata',
    name: 'Ata',
    family: 'suladi',
    angas: ['laghu', 'laghu', 'drutam', 'drutam'],
    defaultJati: 5,
    traditionalNames: { 3: 'Gupta', 4: 'Lekha', 5: 'Vidala', 7: 'Loya', 9: 'Dhira' },
  },
  {
    id: 'eka',
    name: 'Eka',
    family: 'suladi',
    angas: ['laghu'],
    defaultJati: 4,
    traditionalNames: { 3: 'Sudha', 4: 'Mana', 5: 'Rata', 7: 'Raga', 9: 'Vasu' },
  },
];

/**
 * Chapu talas are not built from the jati system — they are uneven clap
 * patterns. But their groups behave exactly like angas of a fixed length: a
 * group of 1 is an anudrutam (beat), a group of 2 is a drutam (beat, wave),
 * a group of 3 or more is a laghu of that length (beat, then finger counts).
 * See TALAS.md 5.
 */
export const CHAPU_TALAS: Tala[] = [
  {
    id: 'tisra-chapu',
    name: 'Tisra Chapu',
    family: 'chapu',
    chapu: { groups: [1, 2], grouping: '1 + 2' },
    note: 'Also called Rupaka Chapu. Beat | beat, wave.',
  },
  {
    id: 'khanda-chapu',
    name: 'Khanda Chapu',
    family: 'chapu',
    chapu: { groups: [2, 3], grouping: '2 + 3' },
  },
  {
    id: 'misra-chapu',
    name: 'Misra Chapu',
    family: 'chapu',
    chapu: { groups: [3, 2, 2], grouping: '3 + 2 + 2' },
    note: 'The 3 + 4 grouping often quoted subdivides its 4 into 2 + 2, which is what the hand actually does.',
  },
  {
    id: 'sankeerna-chapu',
    name: 'Sankeerna Chapu',
    family: 'chapu',
    chapu: { groups: [4, 5], grouping: '4 + 5' },
  },
];

export const ALL_TALAS: Tala[] = [...SULADI_SAPTA, ...CHAPU_TALAS];

export function getTala(id: string): Tala | undefined {
  return ALL_TALAS.find((t) => t.id === id);
}

/** Shortcuts for the talas that carry most of the repertoire. */
export const COMMON_PRESETS: { label: string; talaId: string; jati?: Jati; sub?: string }[] = [
  { label: 'Adi', talaId: 'triputa', jati: 4, sub: 'Chatusra Triputa · 8' },
  { label: 'Rupaka Chapu', talaId: 'tisra-chapu', sub: 'Tisra Chapu · 3' },
  { label: 'Misra Chapu', talaId: 'misra-chapu', sub: '7' },
  { label: 'Khanda Chapu', talaId: 'khanda-chapu', sub: '5' },
  { label: 'Rupaka', talaId: 'rupaka', jati: 4, sub: 'Chatusra Rupaka · 6' },
  { label: 'Khanda Ata', talaId: 'ata', jati: 5, sub: 'Vidala · 14' },
  { label: 'Misra Jhampa', talaId: 'jhampa', jati: 7, sub: 'Sura · 10' },
  { label: 'Chatusra Eka', talaId: 'eka', jati: 4, sub: 'Mana · 4' },
];
