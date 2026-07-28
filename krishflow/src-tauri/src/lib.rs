use tauri::Manager;

mod commands;
mod recording;
mod state;
mod tray;
mod whisper;
mod providers;
mod history;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    env_logger::init();

    tauri::Builder::default()
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--minimized"]),
        ))
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_log::Builder::new().build())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .setup(|app| {
            let app_handle = app.handle().clone();
            state::initialize_app_state(&app_handle);
            tray::create_tray(&app_handle)?;
            commands::hotkey::register_default_hotkey(&app_handle)?;

            let window = app.get_webview_window("main").unwrap();
            let window_clone = window.clone();
            window.on_window_event(move |event| {
                if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window_clone.hide();
                }
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::audio::start_recording,
            commands::audio::stop_recording,
            commands::audio::get_audio_devices,
            commands::transcription::transcribe_offline,
            commands::transcription::transcribe_cloud,
            commands::transcription::get_available_models,
            commands::transcription::download_model,
            commands::transcription::check_model_exists,
            commands::settings::get_settings,
            commands::settings::update_settings,
            commands::settings::reset_settings,
            commands::settings::get_providers,
            commands::settings::update_provider_config,
            commands::history::get_history,
            commands::history::get_history_item,
            commands::history::delete_history_item,
            commands::history::search_history,
            commands::history::export_history,
            commands::history::clear_history,
            commands::clipboard::paste_text,
            commands::clipboard::copy_to_clipboard,
            commands::hotkey::set_hotkey,
            commands::hotkey::get_hotkey,
            commands::hotkey::unregister_hotkey,
            commands::cleanup::cleanup_old_recordings,
            commands::cleanup::get_storage_stats,
        ])
        .run(tauri::generate_context!())
        .expect("error while running KrishFlow");
}
