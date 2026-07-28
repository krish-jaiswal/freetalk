import { useRecording } from "@/hooks/useRecording";
import { useSettingsStore } from "@/store/settingsStore";
import { Waveform } from "./Waveform";
import { MicOff, Loader2 } from "lucide-react";

export function RecordingOverlay() {
  const { isRecording, isTranscribing, currentPeak, stopRecording } =
    useRecording();
  const showOverlay = useSettingsStore((s) => s.settings.show_overlay);

  if (!isRecording && !isTranscribing) return null;
  if (!showOverlay && !isTranscribing) return null;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
      <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-700 p-6 min-w-[340px] max-w-md">
        {isTranscribing ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <Loader2 className="w-8 h-8 text-zinc-600 dark:text-zinc-400 animate-spin" />
            <p className="text-sm text-gray-600 dark:text-gray-400">Transcribing audio...</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                <span className="text-sm font-medium text-red-600 dark:text-red-400">Recording</span>
              </div>
              <button
                onClick={stopRecording}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <MicOff className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <Waveform amplitude={currentPeak} isRecording={isRecording} />

            <div className="flex items-center justify-between mt-4">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Press hotkey or click to stop
              </p>
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {currentPeak > 0.1 ? "Speaking" : "Silent"}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
