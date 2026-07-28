import { create } from "zustand";
import type { AppSettings } from "@/types";

interface SettingsStore {
  settings: AppSettings;
  isLoaded: boolean;
  setSettings: (settings: AppSettings) => void;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
}

const defaultSettings: AppSettings = {
  hotkey: "Ctrl+Shift+R",
  engine: "offline",
  model: "base.en",
  language: "en",
  auto_paste: true,
  show_overlay: true,
  startup_with_windows: false,
  minimize_to_tray: true,
  theme: "system",
  audio_device: null,
  cloud_provider: "openai",
  provider_configs: {},
  profiles: [],
  voice_commands_enabled: false,
  ai_cleanup_enabled: false,
  cleanup_prompt: "",
  custom_vocabulary: [],
  max_history_days: 30,
  recording_format: "wav",
};

export const useSettingsStore = create<SettingsStore>((set) => ({
  settings: defaultSettings,
  isLoaded: false,
  setSettings: (settings) => set({ settings, isLoaded: true }),
  updateSetting: (key, value) =>
    set((state) => ({
      settings: { ...state.settings, [key]: value },
    })),
}));
