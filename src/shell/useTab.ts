import { create } from 'zustand';
import { readParam, writeParams } from './url';

export type TabId = 'tala' | 'raga';

export const TABS: { id: TabId; label: string; sub: string }[] = [
  { id: 'tala', label: 'Tala', sub: 'the cycle, kept as gestures' },
  { id: 'raga', label: 'Raga', sub: 'the 72 melakartas and their janyas' },
];

interface TabState {
  tab: TabId;
  setTab: (tab: TabId) => void;
}

/** `?tab=` decides; anything unrecognised (and the bare URL) means tala, so
 *  every link shared before the raga tab existed still lands where it did. */
function initialTab(): TabId {
  return readParam('tab') === 'raga' ? 'raga' : 'tala';
}

export const useTab = create<TabState>((set) => ({
  tab: initialTab(),
  setTab: (tab) => {
    writeParams({ tab: tab === 'tala' ? null : tab });
    set({ tab });
  },
}));
