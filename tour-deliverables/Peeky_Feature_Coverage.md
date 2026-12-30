# Peeky 30 s product tour: feature coverage

Video: `Peeky_Complete_Product_Tour.mp4`, 30.06 s, 1920x1080, 30 fps, H.264 + AAC 48 kHz stereo.

Source of the on-screen UI: the real `ui/` code of the Peeky desktop app, rendered in a browser with a demo bridge (`promo/capture/mock-bridge.js`). The native backend (Tauri/Rust) is not running. Values the backend would normally produce are sample data, and every such item is marked **Demo data** on screen.

Status key:
- **Shown**: visible in the video with its label.
- **Shown, demo**: visible with the label "Demo data"; the value is sample data.
- **Label only**: named in the video, but the feature's own UI was not confirmed frame by frame.
- **Not shown**: not in the video.

| # | Feature group (brief) | Time (s) | On-screen label | Status | Notes |
|---|---|---|---|---|---|
| 1 | Media controls | 0.0–0.9 | Now playing, with controls | Shown | Sample track "Midnight Drive" injected through the media helper. |
| 2 | Settings | 0.9–2.2 | Look, eyes and behaviour | Label only | Settings was opened in the capture, but its panel was not visible in sampled frames. |
| 3 | Toolbar | 2.3–3.5 | Time, battery, network and your tools | Shown | Tray opens on hover. |
| 4 | Themes | 3.6–5.9 | Liquid skins, one tap each | Shown | Skins cycled in the capture. |
| 5 | Spider-Man theme | 5.9–6.9 | Red and blue web on the pill | Shown | `spider` theme from `ui/app.js`. |
| 6 | Iron Man theme | 6.9–7.9 | Gold and red armour | Shown | `jarvis` theme from `ui/app.js`. |
| 7 | Eyes | 7.9–8.9 | Robot, cat and visor styles | Label only | Eye styles set in the capture; not confirmed frame by frame. |
| 8 | Notifications and OTP | 9.4–10.5 | Login codes detected, copied in one click | Shown | Sample notification and fictional code 482913. |
| 9 | Keyboard language fix | 10.6–11.3 | Fix the wrong keyboard language | Shown, demo | The converter result is injected sample text; the conversion is not run live. |
| 10 | Microphone and status dot | 11.4–12.3 | Global mute, shown as a status dot | Shown | Mute state set by the capture. |
| 11 | Screenshot pin | 12.4–13.0 | Pin a region above your work | Label only | Only the confirmation message is shown; the pinned window is not captured. |
| 12 | OCR | 13.1–13.7 | Copy text from the screen | Shown, demo | Sample result "Hello world / سلام"; OCR does not run here. |
| 13 | QR scanning | 13.8–14.4 | Scan a code into a link | Shown, demo | Sample QR for http://192.168.1.24:8765/?k=peeky-demo. |
| 14 | Screen recording | 14.5–15.9 | Record the screen (Windows only) | Shown, demo | Recording is Windows-only and cannot run in this environment. Timer state only. |
| 15 | Mini command bar | 16.1–17.1 | Search, calculate, run an action | Shown | Opened and closed with the command shortcut. |
| 16 | Quick notes and reminders | 17.2–20.3 | Type a note, set a reminder | Shown | Note typed in the real input. Reminder parsing is not separately shown. |
| 17 | Timers and power | 20.4–21.7 | Shutdown timer on the pill | Shown, demo | Sample 9-minute timer, then cancelled. |
| 18 | File shelf and processing | 21.8–22.7 | Drop files on the pill, they wait there | Label only | Sample file names. The shelf state was not confirmed in sampled frames. Compression is not shown. |
| 19 | Smart copy | 22.8–23.3 | Links and codes get one action | Shown | Sample link clip. |
| 20 | Downloads | 23.4–24.1 | Progress and speed on the pill | Shown, demo | Sample progress "18.2 MB · 6.4 MB/s". |
| 21 | Phone beam | 24.2–26.7 | Scan once, send files to your phone | Shown, demo | QR and transfer progress are simulated. No real phone connected. |
| 22 | System monitor | 26.8–28.7 | CPU, memory, disk, network, GPU | Shown, demo | Sample readings. The GPU temperature row is sample data and does not show real hardware. |
| 23 | Password manager | 28.8–30.0 | Local vault with fictional entries | Shown, demo | Fictional sites and users only (github.com, mail.example, bank.example). No real credentials. |
| – | Status indicators (internet, VPN, camera) | – | – | Not shown | Only the microphone dot appears (item 10). |
| – | Settings details and updates | – | – | Not shown | Updates are not on screen. |

## Limits of this video
- Items marked "Label only" are named in the video, but their own UI was not confirmed frame by frame. The caption is accurate, but the on-screen detail is not verified.
- Nothing shown is a concept visual. No AI-generated images appear in the interface.
- Recording and OCR run only as staged demo states. The Linux sandbox cannot run the native Windows recorder or the OCR engine.
- Audio is original synthesised sound (see `Peeky_Sound_Design/SOUND_DESIGN.md`).
