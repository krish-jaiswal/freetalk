use tauri::AppHandle;

#[tauri::command]
pub async fn paste_text(
    app_handle: AppHandle,
    text: String,
) -> Result<(), String> {
    use crate::commands::clipboard::copy_to_clipboard_inner;
    copy_to_clipboard_inner(&text)?;

    #[cfg(target_os = "windows")]
    {
        use windows::Win32::UI::Input::KeyboardAndMouse::{
            keybd_event, KEYEVENTF_KEYUP, VK_CONTROL, VK_V,
        };
        use windows::Win32::System::Threading::Sleep;
        use windows::Win32::Foundation::GetLastError;

        unsafe {
            keybd_event(VK_CONTROL, 0, 0, None);
            keybd_event(VK_V as u8, 0, 0, None);
            Sleep(std::time::Duration::from_millis(50));
            keybd_event(VK_V as u8, 0, KEYEVENTF_KEYUP, None);
            keybd_event(VK_CONTROL, 0, KEYEVENTF_KEYUP, None);
        }
    }

    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("osascript")
            .arg("-e")
            .arg(format!(
                "tell application \"System Events\" to keystroke \"v\" using command down"
            ))
            .output()
            .map_err(|e| format!("Failed to simulate paste: {}", e))?;
    }

    #[cfg(target_os = "linux")]
    {
        std::process::Command::new("xdotool")
            .arg("key")
            .arg("ctrl+v")
            .output()
            .map_err(|e| format!("Failed to simulate paste: {}", e))?;
    }

    Ok(())
}

#[tauri::command]
pub async fn copy_to_clipboard(text: String) -> Result<(), String> {
    copy_to_clipboard_inner(&text)
}

pub fn copy_to_clipboard_inner(text: &str) -> Result<(), String> {
    let mut clipboard = arboard::Clipboard::new()
        .map_err(|e| format!("Failed to access clipboard: {}", e))?;
    clipboard
        .set_text(text)
        .map_err(|e| format!("Failed to set clipboard: {}", e))
}
