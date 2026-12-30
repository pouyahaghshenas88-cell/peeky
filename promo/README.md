# Peeky — promo video project

A 40-second, 1920×1080, 30 fps product film for Peeky, built with [Remotion](https://www.remotion.dev/).

The interface in the film is **not** a mock-up. It is the real `ui/` of this repository, opened in a
headless Chromium and recorded frame by frame with a deterministic clock. Only the platform bridge
(`window.qazi`, which the Tauri host normally provides) is replaced with a demo bridge; every pixel of
the pill, the tray, the panels, the QR card and the two themes is drawn by the app's own code.

```
promo/
  capture/                 recording the real UI
    capture.cjs            scripted timeline -> frames (JPEG, 1000x600 css px region @2x)
    mock-bridge.js         demo replacement for ui/bridge.js (window.qazi)
    make-assets.cjs        QR matrix (same format as the Rust beam server) + original cover art
  audio/generate-audio.py  original music bed + sound design, synthesised (no samples)
  src/                     Remotion project
    Promo.tsx              the 40 s timeline: camera, captions, transitions, audio
    scenes/Intro.tsx       0:00-0:04 brand reveal
    scenes/Outro.tsx       0:35-0:40 final card
    components/            Caption, Logo, Backdrop, Themed (Spider-Man / Iron Man overlays), ease
    theme.ts, timing.ts    colours (from the app's THEMES), fonts, frame timing
  public/                  static assets (app icon; generated media lands here)
  out/                     rendered output (gitignored)
```

## Requirements

- Node.js 20+ and npm
- Python 3.9+ with `numpy` (audio) — `pip install numpy`
- `ffmpeg` on PATH (H.264 / AAC encoding of the capture and final MP4)
- A Chrome/Chromium binary for capture and for Remotion's renderer. Set `PEEKY_CHROME=/path/to/chrome`
  if Remotion's own browser download is not available. The capture script uses
  `@sparticuz/chromium` by default; on Linux it also needs `libnss3` (or set `CHROME_PATH` and adapt
  `capture.cjs` to `chromium.launch({ executablePath })`).

## Install

```bash
cd promo
npm ci
pip install numpy
```

## Render the whole film, step by step

```bash
# 1. the interface recording: 1200 frames of the real ui/ (about 15 min on a 2-core sandbox)
#    serve the UI first:  python3 -m http.server 8765 --directory ../ui --bind 127.0.0.1
UI_URL=http://127.0.0.1:8765/index.html node capture/capture.cjs /tmp/peeky-frames 40

# 2. encode the frames into the source clip used by Remotion
ffmpeg -y -framerate 30 -i /tmp/peeky-frames/frame_%05d.jpg -c:v libx264 -preset slow -crf 14 \
  -pix_fmt yuv420p -movflags +faststart public/media/ui-capture.mp4

# 3. demo cover art, QR matrix, sound design
node capture/make-assets.cjs
python3 audio/generate-audio.py          # writes public/audio/music.wav and sfx.wav
cp ../src-tauri/icons/icon.png public/brand/icon.png   # app icon used by the intro and outro

# 4. render the final MP4 (H.264 / AAC, 1920x1080, 30 fps, 40 s)
npx remotion render src/index.ts PeekyPromo out/Peeky_Final_Promo.mp4 --codec=h264 --audio-codec=aac

# 5. still for the thumbnail
npx remotion still src/index.ts PeekyPromo out/Preview.png --frame=165
```

Preview while editing: `npx remotion studio src/index.ts`.

## Editing

- **Timing**: everything is in seconds and converted by `src/timing.ts` (`f(seconds)`).
- **Camera**: `CAM_T / CAM_S / CAM_X / CAM_Y` in `src/Promo.tsx` (scale and origin keyframes on the capture).
- **Captions**: the `CAPTIONS` array in `src/Promo.tsx`.
- **Interface moments**: the `timeline` array in `capture/capture.cjs` (events the app receives: cursor
  position, media, notifications, clipboard, phone transfer, theme changes). To change what is shown,
  change the timeline and re-run steps 1–2. The capture is deterministic, so the same timeline always
  gives the same frames.
- **Sound**: `audio/generate-audio.py` (cue list at the bottom of the file, all times in seconds).

## What is real, and what is staged

Real (taken from the source code of this repository):

- the pill, tray, now-playing view, notification card with the one-click verification-code chip,
  clipboard history, phone-transfer card with QR, transfer progress, and the screen-level Settings
  themes; all are rendered by `ui/app.js` and `ui/style.css`.
- **Spider-Man** (`THEMES.spider`, palette `#D71920 / #1261B5 / #398BE0`) and **Iron Man**
  (`THEMES.jarvis`, palette `#C4161C / #E8BE62 / #5CE1FF`) skins, with their painted web, spider,
  suit weave and arc reactor.
- The verification-code detection (`extractOtp` in `ui/core.js`) and the smart clipboard copy.

Staged for the film (the app code runs, but the input is supplied by the demo bridge):

- the media track ("Midnight Drive / Nova Lane"), the cover art (an original generated gradient, not
  an album cover), and the audio levels that drive the bars;
- the notification from "Telegram" with the code 482913 (a sample message);
- the clipboard entries and the file name "Trip-photos-2026.zip";
- the phone connection and the transfer progress. The QR code encodes a placeholder address
  (`192.168.1.24`), it is not a live server; the phone page (`src-tauri/src/beam.html`) is not shown.

Overlays added for the film (concept visuals, not application features): the red/blue wipe into
Spider-Man, the web drawings, the iris transition and the arc-reactor HUD in the Iron Man scene, and the
brand cards. They are labelled as such in `src/components/Themed.tsx`.

Verification in the repository: the source contains the `spider` and `jarvis` themes, shown as
"Spider-Man" and "Iron Man" in `ui/app.js`, listed in `src-tauri/src/settings.rs` and tested in
`tests/renderer.test.cjs`. Both are selectable in Settings → Look.

## Music and sound

Original material generated by `audio/generate-audio.py`: an 84 BPM pad bed in A minor, a plucked
arpeggio, a soft kick and hats from 8.5 s, and one-shot cues (chimes, ticks, whooshes, a metal hit)
placed on the timeline. No samples and no third-party music are used, so there is no licence to clear.

## Known limits

- The capture runs at about 2–5 frames per second in a software-rendered browser; that is why it is slow.
- The film was produced and checked on Linux with Chromium; the UI is the Windows app's renderer, so
  the system font falls back to a sans-serif in the recording (Segoe UI is not installed here).
- Remotion is free for individuals and small teams; check its licence terms for larger companies.
