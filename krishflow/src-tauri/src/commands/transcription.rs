use std::sync::Arc;
use tauri::{AppHandle, Emitter};
use crate::state::AppState;

#[tauri::command]
pub async fn transcribe_offline(
    _app_handle: AppHandle,
    state: tauri::State<'_, Arc<AppState>>,
    audio_path: String,
) -> Result<String, String> {
    let settings = state.settings.read().clone();

    let model_path = crate::whisper::model::get_model_path(&settings.model)
        .map_err(|e| format!("Model path error: {}", e))?;

    let language = if settings.language.is_empty() {
        None
    } else {
        Some(settings.language.clone())
    };

    let result = crate::whisper::engine::transcribe_file(
        &audio_path,
        &model_path,
        language.as_deref(),
    )
    .map_err(|e| format!("Transcription failed: {}", e))?;

    Ok(result.text)
}

#[tauri::command]
pub async fn transcribe_cloud(
    app_handle: AppHandle,
    state: tauri::State<'_, Arc<AppState>>,
    audio_path: String,
) -> Result<String, String> {
    let settings = state.settings.read().clone();
    let provider = settings
        .cloud_provider
        .as_ref()
        .ok_or("No cloud provider configured")?;

    let config = settings
        .provider_configs
        .get(&format!("{:?}", provider).to_lowercase())
        .ok_or_else(|| format!("No configuration for provider {:?}", provider))?;

    let result = match provider {
        crate::state::CloudProvider::OpenAI => {
            crate::providers::openai::transcribe(
                &audio_path,
                &config.api_key,
                &config.model,
                &settings.language,
            )
            .await
        }
        crate::state::CloudProvider::Gemini => {
            crate::providers::gemini::transcribe(
                &audio_path,
                &config.api_key,
                &config.model,
            )
            .await
        }
        crate::state::CloudProvider::OpenRouter => {
            crate::providers::openrouter::transcribe(
                &audio_path,
                &config.api_key,
                &config.model,
                &settings.language,
            )
            .await
        }
    }
    .map_err(|e| format!("Cloud transcription failed: {}", e))?;

    let _ = app_handle.emit("transcription-complete", &result);
    Ok(result)
}

#[tauri::command]
pub async fn get_available_models() -> Result<Vec<crate::whisper::model::WhisperModelInfo>, String> {
    crate::whisper::model::get_available_models().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn download_model(
    app_handle: AppHandle,
    model_name: String,
) -> Result<String, String> {
    let _ = app_handle.emit("model-download-progress", serde_json::json!({
        "model": &model_name,
        "progress": 0
    }));

    let path = crate::whisper::model::download_model(&model_name)
        .map_err(|e| format!("Download failed: {}", e))?;

    let _ = app_handle.emit("model-download-progress", serde_json::json!({
        "model": &model_name,
        "progress": 100
    }));

    Ok(path)
}

#[tauri::command]
pub async fn check_model_exists(model_name: String) -> Result<bool, String> {
    crate::whisper::model::get_model_path(&model_name)
        .map(|path| std::path::Path::new(&path).exists())
        .map_err(|e| e.to_string())
}
