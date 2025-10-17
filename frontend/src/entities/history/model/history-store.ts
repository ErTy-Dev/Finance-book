import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type HistoryEntry, type HistoryActionType } from './history-types';

interface HistoryState {
  entries: HistoryEntry[];
}

interface HistoryActions {
  log: (payload: {
    type: HistoryActionType;
    title: string;
    details?: string;
    meta?: Record<string, unknown>;
  }) => void;
  clear: () => void;
  remove: (id: string) => void;
}

type HistoryStore = HistoryState & HistoryActions;

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set, get) => ({
      entries: [],
      log: ({ type, title, details, meta }) => {
        const entry: HistoryEntry = {
          id: crypto.randomUUID(),
          type,
          title,
          details,
          meta,
          createdAt: new Date().toISOString(),
        };
        set({ entries: [entry, ...get().entries].slice(0, 1000) });
      },
      clear: () => set({ entries: [] }),
      remove: (id: string) => set({ entries: get().entries.filter((e) => e.id !== id) }),
    }),
    {
      name: 'history-storage',
      partialize: (state) => ({ entries: state.entries }),
    }
  )
);

export const formatHistoryDate = (iso: string) =>
  new Date(iso).toLocaleString('ru-RU');


