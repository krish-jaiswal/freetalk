import { describe, it, expect, beforeEach } from "vitest";
import { useSettingsStore } from "../store/settingsStore";

describe("useSettingsStore", () => {
  beforeEach(() => {
    useSettingsStore.setState({
      settings: {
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
      },
      isLoaded: false,
    });
  });

  it("updates a single setting", () => {
    const store = useSettingsStore.getState();
    store.updateSetting("auto_paste", false);
    expect(useSettingsStore.getState().settings.auto_paste).toBe(false);
  });

  it("sets all settings at once", () => {
    const newSettings = { ...useSettingsStore.getState().settings, hotkey: "Ctrl+Alt+K" };
    useSettingsStore.getState().setSettings(newSettings);
    expect(useSettingsStore.getState().settings.hotkey).toBe("Ctrl+Alt+K");
    expect(useSettingsStore.getState().isLoaded).toBe(true);
  });

  it("initializes with default values", () => {
    const settings = useSettingsStore.getState().settings;
    expect(settings.engine).toBe("offline");
    expect(settings.model).toBe("base.en");
    expect(settings.language).toBe("en");
  });
});
