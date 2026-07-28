import { Mic, Zap, Globe, Shield } from "lucide-react";
import { Button } from "@/components/common/Button";
import { useRecording } from "@/hooks/useRecording";
import { useSettingsStore } from "@/store/settingsStore";

export function Home() {
  const { isRecording, isTranscribing, transcriptionText, toggleRecording } = useRecording();
  const settings = useSettingsStore((s) => s.settings);

  const features = [
    {
      icon: Mic,
      title: "Push to Talk",
      description: "Hold a hotkey and speak naturally. Release to transcribe.",
    },
    {
      icon: Zap,
      title: "Instant Transcription",
      description: "Real-time speech-to-text with whisper.cpp or cloud APIs.",
    },
    {
      icon: Globe,
      title: "Cross-Platform",
      description: "Runs on Windows, macOS, and Linux with native performance.",
    },
    {
      icon: Shield,
      title: "Privacy First",
      description: "Offline mode keeps your data on your device. No cloud required.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-brand-100 dark:bg-brand-950 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Mic className="w-8 h-8 text-brand-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Speak Freely, Write Instantly
        </h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
          Dictate anywhere on your computer. KrishFlow transcribes your speech and
          types it into any application.
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <Button variant="primary" size="lg" onClick={toggleRecording} disabled={isTranscribing}>
            {isRecording ? "Stop Recording" : "Start Recording"}
          </Button>
          <span className="text-sm text-gray-400 dark:text-gray-500">
            or press <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs font-mono">{settings.hotkey}</kbd>
          </span>
        </div>

        {transcriptionText && (
          <div className="mt-6 card p-4 text-left animate-fade-in">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Last transcription:</p>
            <p className="text-gray-900 dark:text-gray-100">{transcriptionText}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {features.map(({ icon: Icon, title, description }) => (
          <div key={title} className="card p-5 flex gap-4">
            <div className="w-10 h-10 bg-brand-50 dark:bg-brand-950 rounded-lg flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Quick Setup</h3>
        <div className="space-y-3">
          <SetupStep
            number={1}
            title="Configure your hotkey"
            description="Go to Settings to set your preferred push-to-talk shortcut."
          />
          <SetupStep
            number={2}
            title="Choose a transcription engine"
            description={`Currently using: ${settings.engine === "offline" ? `Whisper (${settings.model})` : settings.cloud_provider || "Cloud API"}`}
          />
          <SetupStep
            number={3}
            title="Start dictating"
            description="Press your hotkey, speak, and watch your words appear in any text field."
          />
        </div>
      </div>
    </div>
  );
}

function SetupStep({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <div className="flex gap-3 items-start">
      <div className="w-6 h-6 bg-brand-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
        {number}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{title}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
      </div>
    </div>
  );
}
