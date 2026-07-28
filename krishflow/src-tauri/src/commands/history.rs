use std::sync::Arc;
use crate::state::AppState;
use crate::history::HistoryStore;

#[tauri::command]
pub async fn get_history(
    _state: tauri::State<'_, Arc<AppState>>,
    limit: Option<usize>,
    offset: Option<usize>,
) -> Result<Vec<crate::state::TranscriptionRecord>, String> {
    let store = HistoryStore::new().map_err(|e| e.to_string())?;
    store
        .get_records(limit.unwrap_or(50), offset.unwrap_or(0))
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_history_item(
    _state: tauri::State<'_, Arc<AppState>>,
    id: String,
) -> Result<crate::state::TranscriptionRecord, String> {
    let store = HistoryStore::new().map_err(|e| e.to_string())?;
    store.get_record(&id).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn delete_history_item(
    _state: tauri::State<'_, Arc<AppState>>,
    id: String,
) -> Result<(), String> {
    let store = HistoryStore::new().map_err(|e| e.to_string())?;
    store.delete_record(&id).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn search_history(
    _state: tauri::State<'_, Arc<AppState>>,
    query: String,
) -> Result<Vec<crate::state::TranscriptionRecord>, String> {
    let store = HistoryStore::new().map_err(|e| e.to_string())?;
    store.search(&query).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn export_history(
    _state: tauri::State<'_, Arc<AppState>>,
    format: String,
) -> Result<String, String> {
    let store = HistoryStore::new().map_err(|e| e.to_string())?;
    let records = store.get_all().map_err(|e| e.to_string())?;

    match format.as_str() {
        "json" => {
            serde_json::to_string_pretty(&records).map_err(|e| e.to_string())
        }
        "csv" => {
            let mut wtr = csv::Writer::from_writer(Vec::new());
            for record in &records {
                wtr.serialize(record).map_err(|e| e.to_string())?;
            }
            let data = wtr.into_inner().map_err(|e| e.to_string())?;
            String::from_utf8(data).map_err(|e| e.to_string())
        }
        _ => Err("Unsupported export format".to_string()),
    }
}

#[tauri::command]
pub async fn clear_history(
    _state: tauri::State<'_, Arc<AppState>>,
) -> Result<(), String> {
    let store = HistoryStore::new().map_err(|e| e.to_string())?;
    store.clear_all().map_err(|e| e.to_string())
}
