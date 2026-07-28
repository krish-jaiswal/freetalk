import { useCallback, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useAppStore } from "@/store/appStore";
import { useSettingsStore } from "@/store/settingsStore";

export function useRecording() {
  const { recording, setRecording, setTranscriptionText, setIsTranscribing } = useAppStore();
  const settings = useSettingsStore((s) => s.settings);
  const isRecording = useRef(false);

  useEffect(() => {
    const unlisteners: (() => void)[] = [];

    listen<number>("audio-level", (event) => {
      setRecording({ current_peak: event.payload });
    }).then((fn) => unlisteners.push(fn));

    listen("recording-started", () => {
      setRecording({
        is_recording: true,
        start_time: Date.now(),
      });
    }).then((fn) => unlisteners.push(fn));

    listen("recording-stopped", () => {
      setRecording({ is_recording: false, start_time: null, current_peak: 0 });
    }).then((fn) => unlisteners.push(fn));

    listen<string>("transcription-complete", (event) => {
      setTranscriptionText(event.payload);
      setIsTranscribing(false);
    }).then((fn) => unlisteners.push(fn));

    listen("tray-start-recording", () => {
      if (!isRecording.current) {
        toggleRecording();
      }
    }).then((fn) => unlisteners.push(fn));

    return () => {
      unlisteners.forEach((fn) => fn());
    };
  }, []);

  const startRecording = useCallback(async () => {
    try {
      isRecording.current = true;
      await invoke("start_recording");
    } catch (error) {
      isRecording.current = false;
      useAppStore.getState().showToast(`Failed to start recording: ${error}`, "error");
    }
  }, []);

  const stopRecording = useCallback(async () => {
    try {
      isRecording.current = false;
      const audioPath = await invoke<string>("stop_recording");

      setIsTranscribing(true);

      let text: string;
      if (settings.engine === "offline") {
        text = await invoke<string>("transcribe_offline", { audioPath });
      } else {
        text = await invoke<string>("transcribe_cloud", { audioPath });
      }

      setTranscriptionText(text);
      setIsTranscribing(false);

      if (settings.auto_paste && text) {
        await invoke("paste_text", { text });
      }
    } catch (error) {
      setIsTranscribing(false);
      useAppStore.getState().showToast(`Transcription failed: ${error}`, "error");
    }
  }, [settings]);

  const toggleRecording = useCallback(async () => {
    if (recording.is_recording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  }, [recording.is_recording, startRecording, stopRecording]);

  return {
    isRecording: recording.is_recording,
    currentPeak: recording.current_peak,
    isTranscribing: useAppStore((s) => s.isTranscribing),
    transcriptionText: useAppStore((s) => s.transcriptionText),
    toggleRecording,
    startRecording,
    stopRecording,
  };
}
