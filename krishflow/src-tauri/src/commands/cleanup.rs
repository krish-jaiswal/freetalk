use std::fs;
use std::sync::Arc;
use crate::state::AppState;

#[tauri::command]
pub async fn cleanup_old_recordings(
    state: tauri::State<'_, Arc<AppState>>,
) -> Result<u64, String> {
    let settings = state.settings.read().clone();
    let max_days = settings.max_history_days as i64;
    let _cutoff = chrono::Utc::now().timestamp_millis() - (max_days * 24 * 60 * 60 * 1000);

    let recordings_dir = get_recordings_dir()?;
    let mut freed_bytes: u64 = 0;

    if let Ok(entries) = fs::read_dir(&recordings_dir) {
        for entry in entries.flatten() {
            if let Ok(metadata) = entry.metadata() {
                if let Ok(modified) = metadata.modified() {
                    if let Ok(duration) = modified.elapsed() {
                        let file_age_ms = duration.as_millis() as i64;
                        if file_age_ms > (max_days as u128 * 24 * 60 * 60 * 1000) as i64 {
                            freed_bytes += metadata.len();
                            let _ = fs::remove_file(entry.path());
                        }
                    }
                }
            }
        }
    }

    Ok(freed_bytes)
}

#[tauri::command]
pub async fn get_storage_stats() -> Result<StorageStats, String> {
    let recordings_dir = get_recordings_dir()?;
    let mut total_size: u64 = 0;
    let mut file_count: u64 = 0;

    if let Ok(entries) = fs::read_dir(&recordings_dir) {
        for entry in entries.flatten() {
            if let Ok(metadata) = entry.metadata() {
                total_size += metadata.len();
                file_count += 1;
            }
        }
    }

    Ok(StorageStats {
        total_size_bytes: total_size,
        file_count,
        directory: recordings_dir,
    })
}

fn get_recordings_dir() -> Result<String, String> {
    let dir = dirs::data_dir()
        .ok_or("Could not find data directory")?
        .join("KrishFlow")
        .join("recordings");

    fs::create_dir_all(&dir)
        .map_err(|e| format!("Failed to create recordings directory: {}", e))?;

    Ok(dir.to_string_lossy().to_string())
}

#[derive(serde::Serialize)]
pub struct StorageStats {
    pub total_size_bytes: u64,
    pub file_count: u64,
    pub directory: String,
}
