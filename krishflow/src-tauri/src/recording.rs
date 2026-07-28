use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use hound::{WavSpec, WavWriter};
use std::sync::{Arc, Mutex};
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{AppHandle, Emitter};
use crate::state::AudioFormat;

static RECORDING_ACTIVE: AtomicBool = AtomicBool::new(false);
static RECORDING_PATH: parking_lot::Mutex<Option<String>> = parking_lot::Mutex::new(None);

struct StreamWrapper {
    inner: Option<cpal::Stream>,
}

unsafe impl Send for StreamWrapper {}
unsafe impl Sync for StreamWrapper {}

static CURRENT_STREAM: parking_lot::Mutex<StreamWrapper> = parking_lot::Mutex::new(StreamWrapper { inner: None });

pub struct RecordingHandle {
    _private: (),
}

impl RecordingHandle {
    pub fn new() -> Self {
        Self { _private: () }
    }
}

impl Clone for RecordingHandle {
    fn clone(&self) -> Self {
        Self { _private: () }
    }
}

pub fn start_audio_capture(
    device_name: Option<String>,
    _format: AudioFormat,
    _handle: RecordingHandle,
    app_handle: AppHandle,
) -> Result<(), String> {
    if RECORDING_ACTIVE.load(Ordering::SeqCst) {
        return Err("Recording already in progress".to_string());
    }

    let host = cpal::default_host();

    let device = if let Some(ref name) = device_name {
        let devices = host
            .input_devices()
            .map_err(|e| format!("Failed to enumerate devices: {}", e))?;

        let mut selected = None;
        for d in devices {
            if let Ok(d_name) = d.name() {
                if d_name == *name {
                    selected = Some(d);
                    break;
                }
            }
        }
        selected.ok_or_else(|| format!("Device not found: {}", name))?
    } else {
        host.default_input_device()
            .ok_or("No input device available")?
    };

    let config = device
        .default_input_config()
        .map_err(|e| format!("Failed to get input config: {}", e))?;

    let sample_rate = config.sample_rate().0;
    let channels = config.channels() as u16;

    let recordings_dir = dirs::data_dir()
        .ok_or("Could not find data directory")?
        .join("KrishFlow")
        .join("recordings");

    std::fs::create_dir_all(&recordings_dir)
        .map_err(|e| format!("Failed to create directory: {}", e))?;

    let timestamp = chrono::Utc::now().format("%Y%m%d_%H%M%S");
    let filename = format!("recording_{}.wav", timestamp);
    let file_path = recordings_dir.join(&filename);

    let spec = WavSpec {
        channels,
        sample_rate,
        bits_per_sample: 16,
        sample_format: hound::SampleFormat::Int,
    };

    let writer = Arc::new(Mutex::new(Some(
        WavWriter::create(&file_path, spec)
            .map_err(|e| format!("Failed to create WAV file: {}", e))?)
    ));

    let writer_clone = writer.clone();
    let app_handle_clone = app_handle.clone();

    let stream = device
        .build_input_stream(
            &config.into(),
            move |data: &[f32], _: &cpal::InputCallbackInfo| {
                if !RECORDING_ACTIVE.load(Ordering::SeqCst) {
                    return;
                }

                let mut max_amplitude: f32 = 0.0;
                if let Ok(mut guard) = writer_clone.lock() {
                    if let Some(ref mut w) = *guard {
                        for &sample in data {
                            let amplitude = sample.abs();
                            if amplitude > max_amplitude {
                                max_amplitude = amplitude;
                            }
                            let scaled = (sample * i16::MAX as f32) as i16;
                            let _ = w.write_sample(scaled);
                        }
                    }
                }

                let _ = app_handle_clone.emit("audio-level", max_amplitude);
            },
            |err| {
                log::error!("Audio stream error: {}", err);
            },
            None,
        )
        .map_err(|e| format!("Failed to build input stream: {}", e))?;

    stream.play().map_err(|e| format!("Failed to start stream: {}", e))?;

    let path_str = file_path.to_string_lossy().to_string();
    *RECORDING_PATH.lock() = Some(path_str.clone());
    RECORDING_ACTIVE.store(true, Ordering::SeqCst);

    let mut guard = CURRENT_STREAM.lock();
    guard.inner = Some(stream);

    Ok(())
}

pub fn stop_audio_capture() -> Result<String, String> {
    RECORDING_ACTIVE.store(false, Ordering::SeqCst);

    {
        let mut guard = CURRENT_STREAM.lock();
        guard.inner.take();
    }

    std::thread::sleep(std::time::Duration::from_millis(100));

    let path = RECORDING_PATH
        .lock()
        .take()
        .ok_or("No recording path found")?;

    Ok(path)
}
