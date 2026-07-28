import { create } from "zustand";
import type { RecordingState } from "@/types";

interface AppStore {
  recording: RecordingState;
  transcriptionText: string;
  isTranscribing: boolean;
  currentView: string;
  toastMessage: string | null;
  toastType: "success" | "error" | "info";
  setRecording: (recording: Partial<RecordingState>) => void;
  setTranscriptionText: (text: string) => void;
  setIsTranscribing: (v: boolean) => void;
  setCurrentView: (view: string) => void;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
  clearToast: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  recording: {
    is_recording: false,
    start_time: null,
    device: null,
    format: "wav",
    current_peak: 0,
  },
  transcriptionText: "",
  isTranscribing: false,
  currentView: "home",
  toastMessage: null,
  toastType: "info",
  setRecording: (recording) =>
    set((state) => ({
      recording: { ...state.recording, ...recording },
    })),
  setTranscriptionText: (transcriptionText) => set({ transcriptionText }),
  setIsTranscribing: (isTranscribing) => set({ isTranscribing }),
  setCurrentView: (currentView) => set({ currentView }),
  showToast: (message, type = "info") => set({ toastMessage: message, toastType: type }),
  clearToast: () => set({ toastMessage: null }),
}));
