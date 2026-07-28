<p align="center">
  <img src="https://raw.githubusercontent.com/krishflow/krishflow/main/public/icon.svg" alt="KrishFlow Logo" width="128" />
</p>

<h1 align="center">KrishFlow</h1>

<p align="center">
  <strong>The best open-source alternative to Wispr Flow.</strong><br />
  Speak freely. Write instantly. Anywhere on your computer.
</p>

<p align="center">
  <a href="https://github.com/krishflow/krishflow/actions"><img src="https://github.com/krishflow/krishflow/actions/workflows/build.yml/badge.svg" alt="Build Status" /></a>
  <a href="https://github.com/krishflow/krishflow/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT" /></a>
  <a href="https://github.com/krishflow/krishflow/releases"><img src="https://img.shields.io/github/v/release/krishflow/krishflow" alt="Release" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey" alt="Platform" />
</p>

---

## What is KrishFlow?

KrishFlow is a **production-quality, open-source speech-to-text dictation desktop application** built with Tauri v2, React, TypeScript, and Rust. It lets you dictate text anywhere on your computer using a global hotkey, with real-time transcription powered by **whisper.cpp** (offline) or cloud APIs (OpenAI, Gemini, OpenRouter).

## Features

### Core Dictation
- **Global Push-to-Talk Hotkey** -- Hold a customizable shortcut and speak. Release to transcribe instantly.
- **Floating Recording Overlay** -- Visual feedback with a real-time waveform while recording.
- **Auto-Paste** -- Transcribed text is automatically pasted into the focused application.
- **Clipboard Fallback** -- Text is also copied to the clipboard as a backup.

### Transcription Engine
- **Offline Mode** -- Powered by `whisper.cpp` models (tiny, base, small, medium). Runs entirely on your device. No internet required.
- **Cloud Mode** -- Support for OpenAI Whisper API, Google Gemini, and OpenRouter.
- **Model Selection** -- Choose from 8 whisper models with different speed/accuracy tradeoffs.
- **Multi-language Support** -- English, French, German, Spanish, Italian, Portuguese, Japanese, Chinese, Korean, and auto-detect.

### AI Text Cleanup
- **Automatic Cleanup** -- Process transcribed text through AI prompts to fix grammar, formatting, punctuation.
- **Prompt Templates** -- Create and manage reusable AI prompt templates for different use cases (emails, notes, code comments).
- **Voice Commands** -- Execute actions via spoken commands (new line, delete, capitalize, etc.).

### History & Search
- **Local Transcription History** -- All transcriptions stored locally in SQLite with full-text search.
- **Search History** -- Find past transcriptions instantly with FTS5-powered search.
- **Export History** -- Export to JSON or CSV format.

### Customization
- **Per-Application Profiles** -- Configure different settings for different applications.
- **Custom Vocabulary** -- Add domain-specific words for improved recognition.
- **Dark/Light Mode** -- Follows system preference or manual toggle.
- **Keyboard Shortcut Customization** -- Fully configurable global hotkey.

### System Integration
- **System Tray** -- Runs in the system tray with quick-access menu.
- **Startup with Windows** -- Option to launch automatically on system startup.
- **Cross-Platform** -- Windows, macOS, and Linux support.

## Architecture

```
krishflow/
├── src-tauri/                    # Rust backend (Tauri v2)
│   ├── src/
│   │   ├── main.rs               # Entry point
│   │   ├── lib.rs                # Plugin registration & command handlers
│   │   ├── state.rs              # Application state management
│   │   ├── recording.rs          # Audio capture (cpal + hound)
│   │   ├── tray.rs               # System tray icon and menu
│   │   ├── history.rs            # SQLite history store with FTS5
│   │   ├── commands/
│   │   │   ├── audio.rs          # Start/stop recording, device enumeration
│   │   │   ├── transcription.rs  # Offline + cloud transcription
│   │   │   ├── settings.rs       # CRUD for application settings
│   │   │   ├── history.rs        # History CRUD, search, export
│   │   │   ├── clipboard.rs      # Paste and clipboard operations
│   │   │   ├── hotkey.rs         # Global hotkey registration
│   │   │   └── cleanup.rs        # Storage management
│   │   ├── whisper/
│   │   │   ├── mod.rs            # Whisper module
│   │   │   ├── model.rs          # Model info, download, path resolution
│   │   │   └── engine.rs         # whisper.cpp CLI integration
│   │   └── providers/
│   │       ├── mod.rs            # Provider module
│   │       ├── openai.rs         # OpenAI Whisper API client
│   │       ├── gemini.rs         # Google Gemini API client
│   │       └── openrouter.rs     # OpenRouter API client
│   ├── Cargo.toml                # Rust dependencies
│   ├── tauri.conf.json           # Tauri configuration
│   └── capabilities/default.json # Plugin permissions
├── src/                          # React frontend (TypeScript)
│   ├── main.tsx                  # React entry point
│   ├── App.tsx                   # Root component with routing
│   ├── index.css                 # Tailwind CSS + custom styles
│   ├── components/
│   │   ├── common/               # Reusable UI primitives
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Toggle.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── Toast.tsx
│   │   ├── layout/               # App shell components
│   │   │   ├── MainLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Header.tsx
│   │   └── overlay/              # Recording UI
│   │       ├── RecordingOverlay.tsx
│   │       └── Waveform.tsx
│   ├── pages/                    # Application pages
│   │   ├── Home.tsx
│   │   ├── Settings.tsx
│   │   ├── History.tsx
│   │   ├── Prompts.tsx
│   │   └── VoiceCommands.tsx
│   ├── hooks/                    # Custom React hooks
│   │   ├── useRecording.ts
│   │   ├── useSettings.ts
│   │   └── useHistory.ts
│   ├── store/                    # Zustand state stores
│   │   ├── settingsStore.ts
│   │   ├── historyStore.ts
│   │   └── appStore.ts
│   ├── services/                 # Tauri invoke wrappers
│   │   └── api.ts
│   ├── types/                    # TypeScript type definitions
│   │   └── index.ts
│   └── utils/                    # Utility functions
│       ├── formatters.ts
│       └── keyboard.ts
├── .github/workflows/            # CI/CD
│   ├── build.yml                 # Build & release pipeline
│   └── test.yml                  # Daily test suite
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── LICENSE                       # MIT
└── README.md
```

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Desktop Framework** | [Tauri v2](https://v2.tauri.app/) (Rust) |
| **Frontend** | React 18 + TypeScript |
| **Build Tool** | Vite 5 |
| **Styling** | Tailwind CSS 3 |
| **State Management** | Zustand |
| **Icons** | Lucide React |
| **Routing** | React Router v6 |
| **Audio Capture** | cpal (Cross-Platform Audio Library) |
| **Offline STT** | whisper.cpp (via CLI) |
| **History DB** | SQLite + FTS5 (via rusqlite) |
| **Clipboard** | arboard (Rust) |
| **Global Hotkeys** | Tauri global-shortcut plugin |

## Quick Start

### Prerequisites

- **Node.js** 20+
- **Rust** 1.75+ (with `rustup`)
- **System Dependencies**: See [Tauri Prerequisites](https://v2.tauri.app/start/prerequisites/)

### Install Dependencies

```bash
# Clone the repository
git clone https://github.com/krishflow/krishflow.git
cd krishflow

# Install Node.js dependencies
npm install

# Install whisper.cpp (for offline transcription)
# Follow instructions at: https://github.com/ggerganov/whisper.cpp
```

### Development

```bash
# Start the development server with hot reload
npm run tauri dev
```

### Build

```bash
# Build for production
npm run tauri build
```

The built application will be in `src-tauri/target/release/bundle/`.

## Configuration

All settings are stored locally in your system's data directory (`~/.local/share/KrishFlow/` on Linux, `%APPDATA%/KrishFlow/` on Windows, `~/Library/Application Support/KrishFlow/` on macOS).

### Offline Mode (Default)

1. Download a whisper model from the Settings page
2. Select your preferred model and language
3. Start dictating -- everything runs locally

### Cloud Mode

1. Go to Settings > Transcription Engine > Cloud API
2. Select your provider (OpenAI, Gemini, OpenRouter)
3. Enter your API key
4. Transcriptions are processed via the cloud API

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+R` (configurable) | Start/Stop recording |
| `Escape` | Close modals |

## Roadmap

- [ ] Speaker diarization
- [ ] Real-time streaming transcription
- [ ] Built-in whisper.cpp via Rust FFI (no CLI dependency)
- [ ] Local LLM integration for text cleanup
- [ ] Voice activity detection (VAD)
- [ ] Multiple audio format support
- [ ] Plugin system
- [ ] Mobile companion app

## Contributing

Contributions are welcome. Please see the [issues page](https://github.com/krishflow/krishflow/issues) for open tasks.

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

## License

MIT License. See [LICENSE](LICENSE) for details.

## Acknowledgments

- [whisper.cpp](https://github.com/ggerganov/whisper.cpp) by Georgi Gerganov
- [Tauri](https://tauri.app/) for the excellent desktop framework
- [Wispr Flow](https://wisprflow.ai/) for the original inspiration
