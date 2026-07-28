import { Mic, Zap, Globe, Shield } from "lucide-react";
import { Button } from "@/components/common/Button";
import { useRecording } from "@/hooks/useRecording";
import { useSettingsStore } from "@/store/settingsStore";

export function Home() {
  const { isRecording, isTranscribing, transcriptionText, toggleRecording } = useRecording();
  const settings = useSettingsStore((s) => s.settings);

  const features = [
    { icon: Mic, title: "Push to Talk", description: "Hold a hotkey and speak naturally. Release to transcribe." },
    { icon: Zap, title: "Instant Transcription", description: "Real-time speech-to-text with whisper.cpp or cloud APIs." },
    { icon: Globe, title: "Cross-Platform", description: "Runs on Windows, macOS, and Linux with native performance." },
    { icon: Shield, title: "Privacy First", description: "Offline mode keeps your data on your device. No cloud required." },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center py-10">
        <div className="w-14 h-14 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center mx-auto mb-4">
          <Mic className="w-7 h-7 text-zinc-700 dark:text-zinc-300" />
        </div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
          Speak Freely, Write Instantly
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 max-w-md mx-auto text-sm">
          Dictate anywhere on your computer. KrishFlow transcribes your speech and types it into any application.
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <Button variant="primary" size="lg" onClick={toggleRecording} disabled={isTranscribing}>
            {isRecording ? "Stop Recording" : "Start Recording"}
          </Button>
          <span className="text-sm text-zinc-400 dark:text-zinc-500">
            or press{" "}
            <kbd className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded text-xs font-mono text-zinc-700 dark:text-zinc-300">
              {settings.hotkey}
            </kbd>
          </span>
        </div>

        {transcriptionText && (
          <div className="mt-6 card p-4 text-left animate-fade-in">
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-1">Last transcription:</p>
            <p className="text-zinc-900 dark:text-zinc-100 text-sm">{transcriptionText}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {features.map(({ icon: Icon, title, description }) => (
          <div key={title} className="card p-4 flex gap-3">
            <div className="w-9 h-9 bg-zinc-100 dark:bg-zinc-800 rounded-lg flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
            </div>
            <div>
              <h3 className="font-medium text-sm text-zinc-900 dark:text-zinc-100 mb-0.5">{title}</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 mb-3">Quick Setup</h3>
        <div className="space-y-2.5">
          {[
            { n: 1, t: "Configure your hotkey", d: "Go to Settings to set your preferred push-to-talk shortcut." },
            { n: 2, t: "Choose a transcription engine", d: `Currently using: ${settings.engine === "offline" ? `Whisper (${settings.model})` : settings.cloud_provider || "Cloud API"}` },
            { n: 3, t: "Start dictating", d: "Press your hotkey, speak, and watch your words appear in any text field." },
          ].map(({ n, t, d }) => (
            <div key={n} className="flex gap-3 items-start">
              <div className="w-5 h-5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-full flex items-center justify-center text-xs font-medium shrink-0 mt-0.5">
                {n}
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{t}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
