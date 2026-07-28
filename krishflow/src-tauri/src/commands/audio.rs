use std::sync::Arc;
use tauri::{AppHandle, Emitter};
use crate::state::AppState;
use crate::recording::{RecordingHandle, start_audio_capture, stop_audio_capture};

#[tauri::command]
pub async fn start_recording(
    app_handle: AppHandle,
    state: tauri::State<'_, Arc<AppState>>,
) -> Result<(), String> {
    let settings = state.settings.read().clone();
    let mut recording = state.recording.write();

    if recording.is_recording {
        return Err("Already recording".to_string());
    }

    recording.is_recording = true;
    recording.start_time = Some(chrono::Utc::now().timestamp_millis());
    recording.device = settings.audio_device.clone();
    recording.format = settings.recording_format.clone();

    let device = settings.audio_device.clone();
    let format = settings.recording_format.clone();

    drop(recording);
    drop(settings);

    let handle = RecordingHandle::new();
    start_audio_capture(device, format, handle.clone(), app_handle.clone())
        .map_err(|e| e.to_string())?;

    state.recording.write().is_recording = true;
    let _ = app_handle.emit("recording-started", ());

    Ok(())
}

#[tauri::command]
pub async fn stop_recording(
    app_handle: AppHandle,
    state: tauri::State<'_, Arc<AppState>>,
) -> Result<String, String> {
    let mut recording = state.recording.write();

    if !recording.is_recording {
        return Err("Not recording".to_string());
    }

    recording.is_recording = false;
    recording.start_time = None;

    drop(recording);

    let file_path = stop_audio_capture().map_err(|e| e.to_string())?;

    let _ = app_handle.emit("recording-stopped", ());

    Ok(file_path)
}

#[tauri::command]
pub async fn get_audio_devices() -> Result<Vec<AudioDevice>, String> {
    use cpal::traits::{DeviceTrait, HostTrait};

    let host = cpal::default_host();
    let devices = host
        .input_devices()
        .map_err(|e| format!("Failed to enumerate devices: {}", e))?;

    let mut result = Vec::new();
    for device in devices {
        let name = device.name().unwrap_or_else(|_| "Unknown Device".to_string());
        let is_default = device.default_input_config().is_ok();
        result.push(AudioDevice {
            name,
            is_default,
        });
    }

    Ok(result)
}

#[derive(serde::Serialize, Clone)]
pub struct AudioDevice {
    pub name: String,
    pub is_default: bool,
}
