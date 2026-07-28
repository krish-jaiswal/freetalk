use tauri::{
    menu::{MenuBuilder, MenuItemBuilder},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, Runtime,
};

pub fn create_tray<R: Runtime>(app_handle: &AppHandle<R>) -> Result<(), Box<dyn std::error::Error>> {
    let show_item = MenuItemBuilder::with_id("show", "Show KrishFlow").build(app_handle)?;
    let record_item = MenuItemBuilder::with_id("record", "Start Recording").build(app_handle)?;
    let quit_item = MenuItemBuilder::with_id("quit", "Quit KrishFlow").build(app_handle)?;

    let menu = MenuBuilder::new(app_handle)
        .item(&show_item)
        .item(&record_item)
        .separator()
        .item(&quit_item)
        .build()?;

    let mut builder = TrayIconBuilder::new()
        .menu(&menu)
        .tooltip("KrishFlow")
        .show_menu_on_left_click(false);

    let icon = load_tray_icon(app_handle);

    if let Ok(icon) = icon {
        builder = builder.icon(icon);
    }

    let _tray = builder.build(app_handle)?;

    let handle = app_handle.clone();
    _tray.on_menu_event(move |app, event| {
        match event.id().as_ref() {
            "show" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
            "record" => {
                let _ = app.emit("tray-start-recording", ());
            }
            "quit" => {
                app.exit(0);
            }
            _ => {}
        }
    });

    let handle = app_handle.clone();
    _tray.on_tray_icon_event(move |tray, event| {
        if let TrayIconEvent::Click {
            button: MouseButton::Left,
            button_state: MouseButtonState::Up,
            ..
        } = event
        {
            if let Some(window) = handle.get_webview_window("main") {
                let _ = window.show();
                let _ = window.set_focus();
            }
        }
    });

    Ok(())
}

fn load_tray_icon<R: Runtime>(app_handle: &AppHandle<R>) -> Result<tauri::image::Image, Box<dyn std::error::Error>> {
    let default_icon = tauri::image::Image::new(&[0u8; 1024], 32, 32);
    Ok(default_icon)
}
