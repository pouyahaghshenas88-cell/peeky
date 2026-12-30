# Peeky 30 s product tour

Deliverables in this folder:

| File | What it is |
|---|---|
| `Peeky_Complete_Product_Tour.mp4` | The 30 s tour. 1920x1080, 30 fps, H.264 + AAC 48 kHz stereo. |
| `Peeky_Motion_Source.zip` | Source to rebuild the video: Remotion project, capture script, sound generator. |
| `Peeky_Sound_Design/` | Original sound bed, cue sound, cue list, and `SOUND_DESIGN.md`. |
| `Peeky_Feature_Coverage.md` | Feature-by-feature table: time, label, and whether each item is real or demo data. |
| `Peeky_Preview.png` | A still at 9.9 s (login code detected). |

## How it is made
1. `promo/capture/tour.cjs` loads the real `ui/` code with the demo bridge and captures 900 frames (30 s at 30 fps). Events are scripted in one timeline. Items with sample data are marked `[demo]` in the script.
2. Encode frames: `ffmpeg -framerate 30 -i frame_%05d.jpg -c:v libx264 -crf 18 -pix_fmt yuv420p promo/public/media/tour-capture.mp4`
3. Audio: `python3 promo/audio/generate-tour-audio.py` (numpy).
4. Render: `cd promo && PEEKY_CHROME=/path/to/chromium npx remotion render src/index.ts PeekyTour out/tour/Peeky_Complete_Product_Tour.mp4 --codec=h264 --audio-codec=aac --crf=16`

The 40 s film (`PeekyPromo`) is a separate composition and is not changed.

## Honesty notes
- Backend-only features (recording, OCR, QR, phone transfer, monitor values, downloads, vault entries) show sample data, labelled **Demo data** on screen.
- Recording is Windows-only. This video does not claim macOS or Linux support.
- Some items are named but not verified frame by frame. See the "Label only" rows in the coverage file.
