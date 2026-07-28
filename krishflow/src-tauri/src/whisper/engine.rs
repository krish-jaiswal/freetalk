use crate::whisper::model::{TranscriptionResult, TranscriptionSegment};
use std::process::Command;
use std::path::Path;

pub fn transcribe_file(
    audio_path: &str,
    model_path: &str,
    language: Option<&str>,
) -> Result<TranscriptionResult, String> {
    let model_path = Path::new(model_path);
    if !model_path.exists() {
        return Err(format!("Model not found at: {}", model_path.display()));
    }

    let audio_path = Path::new(audio_path);
    if !audio_path.exists() {
        return Err(format!("Audio file not found at: {}", audio_path.display()));
    }

    let output_dir = audio_path
        .parent()
        .unwrap_or_else(|| Path::new("."));

    let mut cmd = Command::new("whisper-cli");

    cmd.arg("-m").arg(model_path);
    cmd.arg("-f").arg(audio_path);
    cmd.arg("-of").arg(output_dir);
    cmd.arg("-oj");
    cmd.arg("--no-timestamps").arg("false");

    if let Some(lang) = language {
        if !lang.is_empty() {
            cmd.arg("-l").arg(lang);
        }
    }

    let output = cmd
        .output()
        .map_err(|e| format!("Failed to execute whisper-cli: {}. Ensure whisper.cpp is installed.", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("Whisper process failed: {}", stderr));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let text = stdout.trim().to_string();

    if text.is_empty() {
        return Ok(TranscriptionResult {
            text: String::new(),
            segments: Vec::new(),
            language: language.unwrap_or("en").to_string(),
            duration_seconds: 0.0,
        });
    }

    let json_path = audio_path.with_extension("json");
    let segments = if json_path.exists() {
        let json_content = std::fs::read_to_string(&json_path)
            .unwrap_or_default();
        serde_json::from_str::<serde_json::Value>(&json_content)
            .ok()
            .and_then(|v| {
                v["transcription"].as_array().map(|arr| {
                    arr.iter()
                        .enumerate()
                        .map(|(i, seg)| {
                            TranscriptionSegment {
                                id: i as i32,
                                start: seg["offsets"]["from"].as_f64().unwrap_or(0.0) / 100.0,
                                end: seg["offsets"]["to"].as_f64().unwrap_or(0.0) / 100.0,
                                text: seg["text"].as_str().unwrap_or("").to_string(),
                                confidence: 0.9,
                            }
                        })
                        .collect()
                })
            })
            .unwrap_or_default()
    } else {
        Vec::new()
    };

    Ok(TranscriptionResult {
        text,
        segments,
        language: language.unwrap_or("en").to_string(),
        duration_seconds: 0.0,
    })
}
