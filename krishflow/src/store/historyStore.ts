import { create } from "zustand";
import type { TranscriptionRecord } from "@/types";

interface HistoryStore {
  records: TranscriptionRecord[];
  searchQuery: string;
  isSearching: boolean;
  selectedId: string | null;
  setRecords: (records: TranscriptionRecord[]) => void;
  addRecord: (record: TranscriptionRecord) => void;
  removeRecord: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setSelectedId: (id: string | null) => void;
  clearRecords: () => void;
}

export const useHistoryStore = create<HistoryStore>((set) => ({
  records: [],
  searchQuery: "",
  isSearching: false,
  selectedId: null,
  setRecords: (records) => set({ records }),
  addRecord: (record) =>
    set((state) => ({ records: [record, ...state.records] })),
  removeRecord: (id) =>
    set((state) => ({
      records: state.records.filter((r) => r.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),
  setSearchQuery: (searchQuery) => set({ searchQuery, isSearching: searchQuery.length > 0 }),
  setSelectedId: (selectedId) => set({ selectedId }),
  clearRecords: () => set({ records: [], selectedId: null }),
}));
