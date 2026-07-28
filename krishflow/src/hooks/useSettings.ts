import { useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useSettingsStore } from "@/store/settingsStore";
import type { WhisperModelInfo, AudioDevice } from "@/types";

export function useSettings() {
  const { settings, isLoaded, setSettings, updateSetting } = useSettingsStore();

  useEffect(() => {
    if (!isLoaded) {
      invoke("get_settings")
        .then((s) => setSettings(s as any))
        .catch(() => {
          setSettings(settings);
        });
    }
  }, [isLoaded]);

  const saveSettings = async () => {
    try {
      await invoke("update_settings", { settings });
      useSettingsStore.getState();
    } catch (error) {
      console.error("Failed to save settings:", error);
    }
  };

  const getAvailableModels = async (): Promise<WhisperModelInfo[]> => {
    return invoke<WhisperModelInfo[]>("get_available_models");
  };

  const downloadModel = async (modelName: string): Promise<string> => {
    return invoke<string>("download_model", { modelName });
  };

  const checkModelExists = async (modelName: string): Promise<boolean> => {
    return invoke<boolean>("check_model_exists", { modelName });
  };

  const getAudioDevices = async (): Promise<AudioDevice[]> => {
    return invoke<AudioDevice[]>("get_audio_devices");
  };

  const resetSettings = async () => {
    const defaults = await invoke("reset_settings");
    setSettings(defaults as any);
  };

  return {
    settings,
    isLoaded,
    updateSetting,
    saveSettings,
    getAvailableModels,
    downloadModel,
    checkModelExists,
    getAudioDevices,
    resetSettings,
  };
}
