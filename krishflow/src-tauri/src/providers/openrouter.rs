use std::path::Path;

pub async fn transcribe(
    audio_path: &str,
    api_key: &str,
    model: &str,
    language: &str,
) -> Result<String, String> {
    let client = reqwest::Client::new();

    let audio_data = std::fs::read(audio_path)
        .map_err(|e| format!("Failed to read audio file: {}", e))?;

    let filename = Path::new(audio_path)
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("audio.wav");

    let part = reqwest::multipart::Part::bytes(audio_data)
        .file_name(filename.to_string())
        .mime_str("audio/wav")
        .map_err(|e| format!("Failed to create multipart: {}", e))?;

    let form = reqwest::multipart::Form::new()
        .part("file", part)
        .text("model", model.to_string())
        .text("language", language.to_string());

    let response = client
        .post("https://openrouter.ai/api/v1/audio/transcriptions")
        .header("Authorization", format!("Bearer {}", api_key))
        .header("HTTP-Referer", "https://github.com/krishflow/krishflow")
        .header("X-Title", "KrishFlow")
        .multipart(form)
        .send()
        .await
        .map_err(|e| format!("OpenRouter request failed: {}", e))?;

    if !response.status().is_success() {
        let status = response.status();
        let body = response.text().await.unwrap_or_default();
        return Err(format!("OpenRouter API error {}: {}", status, body));
    }

    let json: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse response: {}", e))?;

    let text = json["text"]
        .as_str()
        .unwrap_or("")
        .to_string();

    Ok(text.trim().to_string())
}
