# 🎬 Desi Dev Meme — VS Code Extension

> Your code has bugs? Let Bollywood react to them.

A VS Code extension that plays iconic Hindi meme audio clips based on what's happening in your code — errors, legacy code, successful deploys, and more.

## ✨ Features

| Trigger | Sound | When |
|---|---|---|
| 🐛 Small errors (1-50) | **"Band Karo"** | Type errors in the active file |
| ⚠️ Warnings only | **"Dekha aapne, laparwahi ka natija"** | Warnings but zero errors in active file |
| 🔥 Medium errors (51-99) | **Dramatic Bollywood BGM** | Things are getting spicy |
| 💀 100+ errors | **"Khatam Tata Bye Bye"** | Your file is beyond saving |
| 📜 Legacy code opened | **"Yeh Sab Kya Dekhna Pad Raha Hai"** | 2000+ lines, no comments, or `legacy`/`old` in filename |
| ✅ Task/build success | **"All Is Well"** (3 Idiots) | Build passes, task completes |
| 🚀 Deployment success | **"Level Niklenge"** | Deploy/terraform/kubectl task succeeds |

## 🏗️ Architecture

```
src/
├── extension.ts          # Entry point — wires everything up
├── audioEngine.ts        # Dual-mode audio (ffplay → Webview fallback)
└── eventListeners.ts     # All meme triggers (diagnostics, file open, tasks)
```

**Audio Engine** uses a smart dual-mode strategy:
1. **Primary**: `ffplay` (from ffmpeg) — instant playback, no autoplay restrictions
2. **Fallback**: VS Code Webview with AudioContext — works everywhere, needs one click to enable

## 📦 Requirements

- **VS Code** 1.96.0+
- **ffplay** (recommended) — comes with `ffmpeg`, install via:
  - Ubuntu/Debian: `sudo apt install ffmpeg`
  - macOS: `brew install ffmpeg`
  - Windows: [ffmpeg.org/download](https://ffmpeg.org/download.html)
- If `ffplay` is not available, the extension falls back to Webview-based audio automatically.

## 🚀 Getting Started

### Development

```bash
# Clone and install
git clone https://github.com/your-username/desi-dev-meme.git
cd desi-dev-meme
npm install

# Compile
npm run compile

# Launch Extension Development Host
# Press F5 in VS Code
```

### Testing Sounds

Test files are provided in `test_files/` — open them in the **Extension Development Host** window:

| File | Sound |
|---|---|
| `trigger_band_karo.ts` | Band Karo (5 errors) |
| `trigger_dramatic.ts` | Dramatic BGM (60 errors) |
| `trigger_khatam.ts` | Khatam Tata Bye Bye (120 errors) |
| `trigger_legacy.ts` | Dekhna Pad Raha Hai (2005 lines, 0 comments) |
| `Ctrl+Shift+P` → **Hello World** | All Is Well |

> **Tip**: Wait 5 seconds between tests — there's a cooldown to prevent sound spam.

## ⚙️ Extension Commands

| Command | Description |
|---|---|
| `Desi Dev Meme: Hello World` | Test trigger — plays "All Is Well" |

## 🎵 Sound Pack

All audio files live in `media/`:

| File | Clip |
|---|---|
| `error.mp3` | "Band karo, main Modi sahab se guzarish karta hu" |
| `dramatic.mp3` | Dramatic Bollywood serial background music |
| `khatam.mp3` | "Khatam, Tata, Bye Bye, Gaya" |
| `success.mp3` | "All Is Well" — 3 Idiots |
| `dekhna_pad_raha_hai.mp3` | "Yeh sab kya dekhna pad raha hai" |
| `level_niklenge.mp3` | "Level niklenge, level!" |
| `warning.mp3` | "Dekha aapne, laparwahi ka natija" — Amitabh Bachchan |

## 🛣️ Roadmap

See [ROADMAP.md](ROADMAP.md) for the full development plan including:
- Phase 3: User settings (volume, enable/disable, sound packs)
- Phase 4: Marketplace publishing
- Phase 5: Community contributions

## 📝 Release Notes

### 0.0.1 (Preview)

- Initial release with 7 meme sound triggers
- Dual-mode audio engine (ffplay + Webview fallback)
- Diagnostics-based error counting (active file only)
- Legacy code detection (2000+ lines, no comments, filename hints)
- Task completion sounds (deploy vs. general success)

## 📄 License

MIT

---

**Made with ❤️ and Bollywood memes by Indian developers, for Indian developers.**
