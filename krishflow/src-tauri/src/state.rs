use parking_lot::RwLock;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Arc;
use tauri::{AppHandle, Manager};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppSettings {
    pub hotkey: String,
    pub engine: TranscriptionEngine,
    pub model: String,
    pub language: String,
    pub auto_paste: bool,
    pub show_overlay: bool,
    pub startup_with_windows: bool,
    pub minimize_to_tray: bool,
    pub theme: Theme,
    pub audio_device: Option<String>,
    pub cloud_provider: Option<CloudProvider>,
    pub provider_configs: HashMap<String, ProviderConfig>,
    pub profiles: Vec<AppProfile>,
    pub voice_commands_enabled: bool,
    pub ai_cleanup_enabled: bool,
    pub cleanup_prompt: String,
    pub custom_vocabulary: Vec<String>,
    pub max_history_days: u32,
    pub recording_format: AudioFormat,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            hotkey: "Ctrl+Shift+R".to_string(),
            engine: TranscriptionEngine::Offline,
            model: "base.en".to_string(),
            language: "en".to_string(),
            auto_paste: true,
            show_overlay: true,
            startup_with_windows: false,
            minimize_to_tray: true,
            theme: Theme::System,
            audio_device: None,
            cloud_provider: Some(CloudProvider::OpenAI),
            provider_configs: HashMap::new(),
            profiles: Vec::new(),
            voice_commands_enabled: false,
            ai_cleanup_enabled: false,
            cleanup_prompt: String::new(),
            custom_vocabulary: Vec::new(),
            max_history_days: 30,
            recording_format: AudioFormat::Wav,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum TranscriptionEngine {
    Offline,
    Cloud,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum Theme {
    Light,
    Dark,
    System,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum CloudProvider {
    #[serde(rename = "openai")]
    OpenAI,
    #[serde(rename = "gemini")]
    Gemini,
    #[serde(rename = "openrouter")]
    OpenRouter,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProviderConfig {
    pub api_key: String,
    pub model: String,
    pub language: String,
    pub endpoint: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppProfile {
    pub id: String,
    pub name: String,
    pub app_pattern: String,
    pub engine: TranscriptionEngine,
    pub model: String,
    pub language: String,
    pub auto_paste: bool,
    pub ai_cleanup: bool,
    pub cleanup_prompt: Option<String>,
    pub custom_vocabulary: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum AudioFormat {
    Wav,
    Mp3,
    Flac,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TranscriptionRecord {
    pub id: String,
    pub text: String,
    pub raw_text: Option<String>,
    pub timestamp: i64,
    pub duration_ms: u64,
    pub engine: TranscriptionEngine,
    pub model: String,
    pub language: String,
    pub application: Option<String>,
    pub tags: Vec<String>,
    pub is_favorite: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecordingState {
    pub is_recording: bool,
    pub start_time: Option<i64>,
    pub device: Option<String>,
    pub format: AudioFormat,
    pub current_peak: f32,
}

impl Default for RecordingState {
    fn default() -> Self {
        Self {
            is_recording: false,
            start_time: None,
            device: None,
            format: AudioFormat::Wav,
            current_peak: 0.0,
        }
    }
}

pub struct AppState {
    pub settings: RwLock<AppSettings>,
    pub recording: RwLock<RecordingState>,
    pub is_shutting_down: RwLock<bool>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            settings: RwLock::new(AppSettings::default()),
            recording: RwLock::new(RecordingState::default()),
            is_shutting_down: RwLock::new(false),
        }
    }
}

pub fn initialize_app_state(app_handle: &AppHandle) {
    let state = Arc::new(AppState::new());
    app_handle.manage(state.clone());
}
