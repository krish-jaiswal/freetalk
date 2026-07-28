use std::sync::Arc;
use tauri::{AppHandle, Manager};
use tauri_plugin_global_shortcut::GlobalShortcutExt;
use crate::state::AppState;

#[tauri::command]
pub async fn set_hotkey(
    app_handle: AppHandle,
    state: tauri::State<'_, Arc<AppState>>,
    hotkey: String,
) -> Result<(), String> {
    let mut settings = state.settings.write();
    let old_hotkey = settings.hotkey.clone();

    let app_handle = app_handle.clone();
    let _ = app_handle.global_shortcut().on_shortcut(
        hotkey.as_str(),
        move |app, _shortcut, _event| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.set_focus();
            }
        },
    ).map_err(|e| format!("Failed to register hotkey: {}", e))?;

    if !old_hotkey.is_empty() && old_hotkey != hotkey {
        if let Err(e) = app_handle.global_shortcut().unregister(old_hotkey.as_str()) {
            log::warn!("Failed to unregister old hotkey '{}': {}", old_hotkey, e);
        }
    }

    settings.hotkey = hotkey;
    Ok(())
}

#[tauri::command]
pub async fn get_hotkey(
    state: tauri::State<'_, Arc<AppState>>,
) -> Result<String, String> {
    Ok(state.settings.read().hotkey.clone())
}

#[tauri::command]
pub async fn unregister_hotkey(
    app_handle: AppHandle,
    state: tauri::State<'_, Arc<AppState>>,
) -> Result<(), String> {
    let hotkey = state.settings.read().hotkey.clone();
    if !hotkey.is_empty() {
        app_handle
            .global_shortcut()
            .unregister(hotkey.as_str())
            .map_err(|e| format!("Failed to unregister hotkey: {}", e))?;
    }
    Ok(())
}

pub fn register_default_hotkey(app_handle: &AppHandle) -> Result<(), String> {
    let default_hotkey = "Ctrl+Shift+R";
    let app_handle = app_handle.clone();
    app_handle.global_shortcut().on_shortcut(
        default_hotkey,
        move |app, _shortcut, _event| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.set_focus();
            }
        },
    ).map_err(|e| format!("Failed to register default hotkey: {}", e))?;

    Ok(())
}
