use std::sync::Arc;
use tauri::{AppHandle, Emitter};
use crate::state::{AppSettings, AppState, ProviderConfig};

#[tauri::command]
pub async fn get_settings(
    state: tauri::State<'_, Arc<AppState>>,
) -> Result<AppSettings, String> {
    let settings = state.settings.read().clone();
    Ok(settings)
}

#[tauri::command]
pub async fn update_settings(
    app_handle: AppHandle,
    state: tauri::State<'_, Arc<AppState>>,
    settings: AppSettings,
) -> Result<(), String> {
    let mut current = state.settings.write();
    *current = settings;

    let _ = app_handle.emit("settings-updated", current.clone());
    Ok(())
}

#[tauri::command]
pub async fn reset_settings(
    state: tauri::State<'_, Arc<AppState>>,
) -> Result<AppSettings, String> {
    let mut current = state.settings.write();
    *current = AppSettings::default();
    let settings = current.clone();
    Ok(settings)
}

#[tauri::command]
pub async fn get_providers() -> Result<Vec<String>, String> {
    Ok(vec![
        "openai".to_string(),
        "gemini".to_string(),
        "openrouter".to_string(),
    ])
}

#[tauri::command]
pub async fn update_provider_config(
    state: tauri::State<'_, Arc<AppState>>,
    provider: String,
    config: ProviderConfig,
) -> Result<(), String> {
    let mut settings = state.settings.write();
    settings.provider_configs.insert(provider, config);
    Ok(())
}
