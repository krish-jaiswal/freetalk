export type TranscriptionEngine = "offline" | "cloud";
export type CloudProvider = "openai" | "gemini" | "openrouter";
export type Theme = "light" | "dark" | "system";
export type AudioFormat = "wav" | "mp3" | "flac";

export interface AppSettings {
  hotkey: string;
  engine: TranscriptionEngine;
  model: string;
  language: string;
  auto_paste: boolean;
  show_overlay: boolean;
  startup_with_windows: boolean;
  minimize_to_tray: boolean;
  theme: Theme;
  audio_device: string | null;
  cloud_provider: CloudProvider | null;
  provider_configs: Record<string, ProviderConfig>;
  profiles: AppProfile[];
  voice_commands_enabled: boolean;
  ai_cleanup_enabled: boolean;
  cleanup_prompt: string;
  custom_vocabulary: string[];
  max_history_days: number;
  recording_format: AudioFormat;
}

export interface ProviderConfig {
  api_key: string;
  model: string;
  language: string;
  endpoint: string | null;
}

export interface AppProfile {
  id: string;
  name: string;
  app_pattern: string;
  engine: TranscriptionEngine;
  model: string;
  language: string;
  auto_paste: boolean;
  ai_cleanup: boolean;
  cleanup_prompt: string | null;
  custom_vocabulary: string[];
}

export interface TranscriptionRecord {
  id: string;
  text: string;
  raw_text: string | null;
  timestamp: number;
  duration_ms: number;
  engine: TranscriptionEngine;
  model: string;
  language: string;
  application: string | null;
  tags: string[];
  is_favorite: boolean;
}

export interface WhisperModelInfo {
  name: string;
  display_name: string;
  size_mb: number;
  description: string;
  languages: string[];
  is_multilingual: boolean;
  download_url: string;
}

export interface AudioDevice {
  name: string;
  is_default: boolean;
}

export interface StorageStats {
  total_size_bytes: number;
  file_count: number;
  directory: string;
}

export interface RecordingState {
  is_recording: boolean;
  start_time: number | null;
  device: string | null;
  format: AudioFormat;
  current_peak: number;
}

export interface VoiceCommand {
  id: string;
  phrase: string;
  action: string;
  description: string;
  enabled: boolean;
}

export interface PromptTemplate {
  id: string;
  name: string;
  prompt: string;
  category: string;
}
