import { useState, useEffect } from "react";
import { Save, RotateCcw, Download, Trash2, Plus, X } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Select } from "@/components/common/Select";
import { Toggle } from "@/components/common/Toggle";
import { Input } from "@/components/common/Input";
import { Modal } from "@/components/common/Modal";
import { useSettings } from "@/hooks/useSettings";
import { useAppStore } from "@/store/appStore";
import { generateId } from "@/utils/formatters";
import type { WhisperModelInfo, AppProfile, AudioDevice } from "@/types";

export function Settings() {
  const {
    settings,
    isLoaded,
    updateSetting,
    saveSettings,
    getAvailableModels,
    downloadModel,
    getAudioDevices,
    resetSettings,
  } = useSettings();
  const showToast = useAppStore((s) => s.showToast);

  const [models, setModels] = useState<WhisperModelInfo[]>([]);
  const [devices, setDevices] = useState<AudioDevice[]>([]);
  const [downloadingModel, setDownloadingModel] = useState<string | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState<AppProfile | null>(null);

  useEffect(() => {
    getAvailableModels().then(setModels);
    getAudioDevices().then(setDevices);
  }, []);

  const handleSave = async () => {
    await saveSettings();
    showToast("Settings saved", "success");
  };

  const handleReset = async () => {
    await resetSettings();
    showToast("Settings reset to defaults", "info");
  };

  const handleDownloadModel = async (name: string) => {
    setDownloadingModel(name);
    try {
      await downloadModel(name);
      showToast(`Model ${name} downloaded`, "success");
    } catch (e) {
      showToast(`Download failed: ${e}`, "error");
    }
    setDownloadingModel(null);
  };

  const handleSaveProfile = (profile: AppProfile) => {
    const profiles = [...settings.profiles];
    if (editingProfile) {
      const idx = profiles.findIndex((p) => p.id === profile.id);
      if (idx >= 0) profiles[idx] = profile;
    } else {
      profiles.push(profile);
    }
    updateSetting("profiles", profiles);
    setShowProfileModal(false);
    setEditingProfile(null);
  };

  const handleDeleteProfile = (id: string) => {
    updateSetting("profiles", settings.profiles.filter((p) => p.id !== id));
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-zinc-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Settings</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Configure KrishFlow to your needs</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleReset}>
            <RotateCcw className="w-4 h-4 mr-1" />
            Reset
          </Button>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-1" />
            Save
          </Button>
        </div>
      </div>

      {/* General Section */}
      <SettingsSection title="General" description="Basic application settings">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Global Hotkey</label>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 mb-2">
              Click the field and press your desired key combination
            </p>
            <HotkeyRecorder
              value={settings.hotkey}
              onChange={(v) => updateSetting("hotkey", v)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Theme"
              options={[
                { value: "system", label: "System Default" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
              value={settings.theme}
              onChange={(e) => updateSetting("theme", e.target.value as any)}
            />
            <Select
              label="Recording Format"
              options={[
                { value: "wav", label: "WAV (Lossless)" },
                { value: "mp3", label: "MP3 (Compressed)" },
                { value: "flac", label: "FLAC (Lossless)" },
              ]}
              value={settings.recording_format}
              onChange={(e) => updateSetting("recording_format", e.target.value as any)}
            />
          </div>

          <div className="space-y-3">
            <Toggle
              checked={settings.auto_paste}
              onChange={(v) => updateSetting("auto_paste", v)}
              label="Auto-paste transcription"
              description="Automatically paste transcribed text into the active application"
            />
            <Toggle
              checked={settings.show_overlay}
              onChange={(v) => updateSetting("show_overlay", v)}
              label="Show recording overlay"
              description="Display a floating overlay while recording"
            />
            <Toggle
              checked={settings.startup_with_windows}
              onChange={(v) => updateSetting("startup_with_windows", v)}
              label="Start with Windows"
              description="Launch KrishFlow when your computer starts"
            />
            <Toggle
              checked={settings.minimize_to_tray}
              onChange={(v) => updateSetting("minimize_to_tray", v)}
              label="Minimize to tray"
              description="Keep KrishFlow running in the system tray when closed"
            />
          </div>

          {devices.length > 0 && (
            <Select
              label="Audio Input Device"
              options={[
                { value: "", label: "System Default" },
                ...devices.map((d) => ({ value: d.name, label: d.name + (d.is_default ? " (Default)" : "") })),
              ]}
              value={settings.audio_device || ""}
              onChange={(e) => updateSetting("audio_device", e.target.value || null)}
            />
          )}
        </div>
      </SettingsSection>

      {/* Transcription Engine Section */}
      <SettingsSection title="Transcription Engine" description="Choose between offline and cloud transcription">
        <div className="space-y-4">
          <Select
            label="Engine"
            options={[
              { value: "offline", label: "Offline (Whisper.cpp)" },
              { value: "cloud", label: "Cloud API" },
            ]}
            value={settings.engine}
            onChange={(e) => updateSetting("engine", e.target.value as any)}
          />

          {settings.engine === "offline" ? (
            <>
              <Select
                label="Whisper Model"
                options={models.map((m) => ({
                  value: m.name,
                  label: `${m.display_name} (${m.size_mb}MB)`,
                }))}
                value={settings.model}
                onChange={(e) => updateSetting("model", e.target.value)}
              />

              <Select
                label="Language"
                options={[
                  { value: "en", label: "English" },
                  { value: "fr", label: "French" },
                  { value: "de", label: "German" },
                  { value: "es", label: "Spanish" },
                  { value: "it", label: "Italian" },
                  { value: "pt", label: "Portuguese" },
                  { value: "ja", label: "Japanese" },
                  { value: "zh", label: "Chinese" },
                  { value: "ko", label: "Korean" },
                  { value: "", label: "Auto-detect" },
                ]}
                value={settings.language}
                onChange={(e) => updateSetting("language", e.target.value)}
              />

              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Download Models</p>
                <div className="grid grid-cols-2 gap-2">
                  {models.map((model) => (
                    <div key={model.name} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{model.display_name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{model.size_mb}MB - {model.description}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleDownloadModel(model.name)}
                        disabled={downloadingModel === model.name}
                      >
                        {downloadingModel === model.name ? (
                          <div className="w-4 h-4 border-2 border-zinc-600 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5 mr-1" />
                            Download
                          </>
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <CloudProviderSettings
              provider={settings.cloud_provider}
              configs={settings.provider_configs}
              onProviderChange={(p) => updateSetting("cloud_provider", p)}
              onConfigChange={(key, config) => {
                const configs = { ...settings.provider_configs, [key]: config };
                updateSetting("provider_configs", configs);
              }}
            />
          )}
        </div>
      </SettingsSection>

      {/* AI Cleanup Section */}
      <SettingsSection title="AI Text Cleanup" description="Use AI to clean up and format transcribed text">
        <div className="space-y-3">
          <Toggle
            checked={settings.ai_cleanup_enabled}
            onChange={(v) => updateSetting("ai_cleanup_enabled", v)}
            label="Enable AI cleanup"
            description="Automatically process transcribed text through an AI prompt"
          />
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Cleanup Prompt</label>
            <textarea
              value={settings.cleanup_prompt}
              onChange={(e) => updateSetting("cleanup_prompt", e.target.value)}
              rows={3}
              className="input-field mt-1.5 resize-none"
              placeholder="e.g. Fix grammar, spelling, and punctuation. Keep the original tone."
            />
          </div>
        </div>
      </SettingsSection>

      {/* Custom Vocabulary Section */}
      <SettingsSection title="Custom Vocabulary" description="Add words or phrases the transcription engine should recognize">
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              placeholder="Add a word or phrase..."
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const input = e.target as HTMLInputElement;
                  if (input.value.trim()) {
                    updateSetting("custom_vocabulary", [...settings.custom_vocabulary, input.value.trim()]);
                    input.value = "";
                  }
                }
              }}
            />
            <Button variant="secondary">Add</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {settings.custom_vocabulary.map((word, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-sm"
              >
                {word}
                <button
                  onClick={() =>
                    updateSetting(
                      "custom_vocabulary",
                      settings.custom_vocabulary.filter((_, j) => j !== i)
                    )
                  }
                  className="hover:text-red-500 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </SettingsSection>

      {/* History Section */}
      <SettingsSection title="History & Storage" description="Manage transcription history and storage">
        <div className="space-y-3">
          <Select
            label="Keep history for"
            options={[
              { value: "7", label: "7 days" },
              { value: "14", label: "14 days" },
              { value: "30", label: "30 days" },
              { value: "90", label: "90 days" },
              { value: "365", label: "1 year" },
              { value: "0", label: "Forever" },
            ]}
            value={String(settings.max_history_days)}
            onChange={(e) => updateSetting("max_history_days", Number(e.target.value))}
          />
        </div>
      </SettingsSection>

      {/* Per-App Profiles Section */}
      <SettingsSection title="Per-Application Profiles" description="Configure different settings for different applications">
        <div className="space-y-3">
          {settings.profiles.map((profile) => (
            <div key={profile.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{profile.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Pattern: {profile.app_pattern} | {profile.engine} | {profile.model} | {profile.language}
                </p>
              </div>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditingProfile(profile);
                    setShowProfileModal(true);
                  }}
                >
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleDeleteProfile(profile.id)}>
                  <Trash2 className="w-4 h-4 text-red-400" />
                </Button>
              </div>
            </div>
          ))}
          <Button
            variant="secondary"
            onClick={() => {
              setEditingProfile(null);
              setShowProfileModal(true);
            }}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Profile
          </Button>
        </div>
      </SettingsSection>

      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => { setShowProfileModal(false); setEditingProfile(null); }}
        onSave={handleSaveProfile}
        profile={editingProfile}
        models={models}
      />
    </div>
  );
}

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-6">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
      </div>
      {children}
    </section>
  );
}

function CloudProviderSettings({
  provider,
  configs,
  onProviderChange,
  onConfigChange,
}: {
  provider: string | null;
  configs: Record<string, any>;
  onProviderChange: (p: any) => void;
  onConfigChange: (key: string, config: any) => void;
}) {
  const currentProvider = provider || "openai";
  const config = configs[currentProvider] || { api_key: "", model: "", language: "en", endpoint: null };

  return (
    <div className="space-y-4">
      <Select
        label="Provider"
        options={[
          { value: "openai", label: "OpenAI (Whisper API)" },
          { value: "gemini", label: "Google Gemini" },
          { value: "openrouter", label: "OpenRouter" },
        ]}
        value={currentProvider}
        onChange={(e) => onProviderChange(e.target.value)}
      />

      <Input
        label="API Key"
        type="password"
        value={config.api_key}
        onChange={(e) => onConfigChange(currentProvider, { ...config, api_key: e.target.value })}
        placeholder="sk-..."
      />

      <Input
        label="Model"
        value={config.model}
        onChange={(e) => onConfigChange(currentProvider, { ...config, model: e.target.value })}
        placeholder={currentProvider === "openai" ? "whisper-1" : "gemini-1.5-flash"}
      />

      <Select
        label="Language"
        options={[
          { value: "en", label: "English" },
          { value: "fr", label: "French" },
          { value: "de", label: "German" },
          { value: "es", label: "Spanish" },
          { value: "", label: "Auto-detect" },
        ]}
        value={config.language}
        onChange={(e) => onConfigChange(currentProvider, { ...config, language: e.target.value })}
      />
    </div>
  );
}

function ProfileModal({
  isOpen,
  onClose,
  onSave,
  profile,
  models,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (profile: AppProfile) => void;
  profile: AppProfile | null;
  models: WhisperModelInfo[];
}) {
  const [name, setName] = useState(profile?.name || "");
  const [appPattern, setAppPattern] = useState(profile?.app_pattern || "");
  const [engine, setEngine] = useState<"offline" | "cloud">(profile?.engine || "offline");
  const [model, setModel] = useState(profile?.model || "base.en");
  const [language, setLanguage] = useState(profile?.language || "en");
  const [autoPaste, setAutoPaste] = useState(profile?.auto_paste ?? true);
  const [aiCleanup, setAiCleanup] = useState(profile?.ai_cleanup ?? false);
  const [cleanupPrompt, setCleanupPrompt] = useState(profile?.cleanup_prompt || "");

  const handleSave = () => {
    if (!name.trim() || !appPattern.trim()) return;
    onSave({
      id: profile?.id || generateId(),
      name: name.trim(),
      app_pattern: appPattern.trim(),
      engine,
      model,
      language,
      auto_paste: autoPaste,
      ai_cleanup: aiCleanup,
      cleanup_prompt: cleanupPrompt || null,
      custom_vocabulary: profile?.custom_vocabulary || [],
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={profile ? "Edit Profile" : "New Profile"} size="lg">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input label="Profile Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="VS Code" />
          <Input label="App Pattern" value={appPattern} onChange={(e) => setAppPattern(e.target.value)} placeholder="code.exe" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Select
            label="Engine"
            options={[
              { value: "offline", label: "Offline" },
              { value: "cloud", label: "Cloud" },
            ]}
            value={engine}
            onChange={(e) => setEngine(e.target.value as any)}
          />
          <Select
            label="Model"
            options={engine === "offline"
              ? models.map((m) => ({ value: m.name, label: m.display_name }))
              : [
                  { value: "whisper-1", label: "OpenAI Whisper-1" },
                  { value: "gemini-1.5-flash", label: "Gemini Flash" },
                ]}
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
          <Select
            label="Language"
            options={[
              { value: "en", label: "English" },
              { value: "fr", label: "French" },
              { value: "de", label: "German" },
              { value: "es", label: "Spanish" },
              { value: "", label: "Auto-detect" },
            ]}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Toggle checked={autoPaste} onChange={setAutoPaste} label="Auto-paste" />
          <Toggle checked={aiCleanup} onChange={setAiCleanup} label="AI cleanup" />
        </div>
        {aiCleanup && (
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Cleanup Prompt</label>
            <textarea
              value={cleanupPrompt}
              onChange={(e) => setCleanupPrompt(e.target.value)}
              rows={2}
              className="input-field mt-1.5 resize-none"
              placeholder="Cleanup instructions..."
            />
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Save Profile</Button>
        </div>
      </div>
    </Modal>
  );
}

function HotkeyRecorder({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [isRecording, setIsRecording] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.preventDefault();
    if (!isRecording) return;
    const modifiers: string[] = [];
    if (e.ctrlKey) modifiers.push("Ctrl");
    if (e.altKey) modifiers.push("Alt");
    if (e.shiftKey) modifiers.push("Shift");
    if (e.metaKey) modifiers.push("Cmd");

    const keyName = e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (["Control", "Alt", "Shift", "Meta"].includes(e.key)) return;

    const combo = [...modifiers, keyName].join("+");
    setIsRecording(false);
    onChange(combo);
  };

  const startRecording = () => {
    setIsRecording(true);
  };

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onFocus={startRecording}
      onBlur={() => { setIsRecording(false); }}
      className={`max-w-xs px-3 py-2 rounded-md border text-sm font-mono cursor-pointer transition-colors outline-none ${
        isRecording
          ? "border-zinc-900 dark:border-zinc-100 ring-2 ring-zinc-400 dark:ring-zinc-500 bg-zinc-50 dark:bg-zinc-800"
          : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900"
      }`}
    >
      {isRecording ? (
        <span className="text-zinc-400 dark:text-zinc-500">Press keys...</span>
      ) : (
        <span className="text-zinc-900 dark:text-zinc-100">{value || "Click to record"}</span>
      )}
    </div>
  );
}
