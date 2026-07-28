use serde::{Deserialize, Serialize};
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WhisperModelInfo {
    pub name: String,
    pub display_name: String,
    pub size_mb: f64,
    pub description: String,
    pub languages: Vec<String>,
    pub is_multilingual: bool,
    pub download_url: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TranscriptionResult {
    pub text: String,
    pub segments: Vec<TranscriptionSegment>,
    pub language: String,
    pub duration_seconds: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TranscriptionSegment {
    pub id: i32,
    pub start: f64,
    pub end: f64,
    pub text: String,
    pub confidence: f32,
}

pub fn get_model_path(model_name: &str) -> Result<String, String> {
    let models_dir = get_models_dir()?;
    let filename = format!("ggml-{}.bin", model_name);
    let path = models_dir.join(&filename);
    Ok(path.to_string_lossy().to_string())
}

pub fn get_available_models() -> Result<Vec<WhisperModelInfo>, String> {
    Ok(vec![
        WhisperModelInfo {
            name: "tiny.en".to_string(),
            display_name: "Tiny (English)".to_string(),
            size_mb: 74.0,
            description: "Smallest model, fastest inference, English only".to_string(),
            languages: vec!["en".to_string()],
            is_multilingual: false,
            download_url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.en.bin".to_string(),
        },
        WhisperModelInfo {
            name: "tiny".to_string(),
            display_name: "Tiny (Multilingual)".to_string(),
            size_mb: 74.0,
            description: "Smallest model, fast inference, multilingual".to_string(),
            languages: vec!["en".to_string(), "fr".to_string(), "de".to_string(), "es".to_string(), "it".to_string(), "pt".to_string(), "ja".to_string(), "zh".to_string(), "ko".to_string()],
            is_multilingual: true,
            download_url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin".to_string(),
        },
        WhisperModelInfo {
            name: "base.en".to_string(),
            display_name: "Base (English)".to_string(),
            size_mb: 142.0,
            description: "Good balance of speed and accuracy, English only".to_string(),
            languages: vec!["en".to_string()],
            is_multilingual: false,
            download_url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin".to_string(),
        },
        WhisperModelInfo {
            name: "base".to_string(),
            display_name: "Base (Multilingual)".to_string(),
            size_mb: 142.0,
            description: "Good balance of speed and accuracy, multilingual".to_string(),
            languages: vec!["en".to_string(), "fr".to_string(), "de".to_string(), "es".to_string(), "it".to_string(), "pt".to_string(), "ja".to_string(), "zh".to_string(), "ko".to_string()],
            is_multilingual: true,
            download_url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin".to_string(),
        },
        WhisperModelInfo {
            name: "small.en".to_string(),
            display_name: "Small (English)".to_string(),
            size_mb: 466.0,
            description: "Improved accuracy, moderate speed".to_string(),
            languages: vec!["en".to_string()],
            is_multilingual: false,
            download_url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.en.bin".to_string(),
        },
        WhisperModelInfo {
            name: "small".to_string(),
            display_name: "Small (Multilingual)".to_string(),
            size_mb: 466.0,
            description: "Improved accuracy, moderate speed, multilingual".to_string(),
            languages: vec!["en".to_string(), "fr".to_string(), "de".to_string(), "es".to_string(), "it".to_string(), "pt".to_string(), "ja".to_string(), "zh".to_string(), "ko".to_string()],
            is_multilingual: true,
            download_url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin".to_string(),
        },
        WhisperModelInfo {
            name: "medium.en".to_string(),
            display_name: "Medium (English)".to_string(),
            size_mb: 1460.0,
            description: "High accuracy, slower inference".to_string(),
            languages: vec!["en".to_string()],
            is_multilingual: false,
            download_url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-medium.en.bin".to_string(),
        },
        WhisperModelInfo {
            name: "medium".to_string(),
            display_name: "Medium (Multilingual)".to_string(),
            size_mb: 1460.0,
            description: "High accuracy, slower inference, multilingual".to_string(),
            languages: vec!["en".to_string(), "fr".to_string(), "de".to_string(), "es".to_string(), "it".to_string(), "pt".to_string(), "ja".to_string(), "zh".to_string(), "ko".to_string()],
            is_multilingual: true,
            download_url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-medium.bin".to_string(),
        },
    ])
}

pub fn get_models_dir() -> Result<PathBuf, String> {
    let dir = dirs::data_dir()
        .ok_or("Could not find data directory")?
        .join("KrishFlow")
        .join("models");

    std::fs::create_dir_all(&dir)
        .map_err(|e| format!("Failed to create models directory: {}", e))?;

    Ok(dir)
}

pub fn download_model(model_name: &str) -> Result<String, String> {
    let models_dir = get_models_dir()?;
    let filename = format!("ggml-{}.bin", model_name);
    let output_path = models_dir.join(&filename);

    if output_path.exists() {
        return Ok(output_path.to_string_lossy().to_string());
    }

    let models = get_available_models()?;
    let model_info = models
        .iter()
        .find(|m| m.name == model_name)
        .ok_or_else(|| format!("Unknown model: {}", model_name))?;

    let runtime = tokio::runtime::Runtime::new()
        .map_err(|e| format!("Failed to create runtime: {}", e))?;

    runtime.block_on(async {
        let response = reqwest::get(&model_info.download_url)
            .await
            .map_err(|e| format!("Download request failed: {}", e))?;

        let _total_size = response.content_length().unwrap_or(0);
        let mut _downloaded: u64 = 0;
        let mut file = std::fs::File::create(&output_path)
            .map_err(|e| format!("Failed to create file: {}", e))?;

        use std::io::Write;
        let mut stream = response.bytes_stream();
        use futures_util::StreamExt;

        while let Some(chunk) = stream.next().await {
            let chunk = chunk.map_err(|e| format!("Download chunk error: {}", e))?;
            file.write_all(&chunk)
                .map_err(|e| format!("Write error: {}", e))?;
            _downloaded += chunk.len() as u64;
        }

        Ok::<String, String>(output_path.to_string_lossy().to_string())
    })
}
