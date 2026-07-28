import { useLocation } from "react-router-dom";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { useRecording } from "@/hooks/useRecording";

const pageTitles: Record<string, string> = {
  "/": "KrishFlow",
  "/history": "History",
  "/prompts": "Prompt Templates",
  "/voice-commands": "Voice Commands",
  "/settings": "Settings",
};

export function Header() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || "KrishFlow";
  const { isRecording, isTranscribing, toggleRecording } = useRecording();

  return (
    <header className="h-14 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6 shrink-0">
      <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h1>

      <button
        onClick={toggleRecording}
        disabled={isTranscribing}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
          isRecording
            ? "bg-red-600 text-white hover:bg-red-700 animate-pulse-slow"
            : "bg-brand-600 text-white hover:bg-brand-700"
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isTranscribing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Transcribing...
          </>
        ) : isRecording ? (
          <>
            <MicOff className="w-4 h-4" />
            Stop Recording
          </>
        ) : (
          <>
            <Mic className="w-4 h-4" />
            Start Recording
          </>
        )}
      </button>
    </header>
  );
}
