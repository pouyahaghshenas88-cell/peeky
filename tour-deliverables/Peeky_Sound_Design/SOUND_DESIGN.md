# Peeky 30 s tour: sound design

All sounds are synthesised by `promo/audio/generate-tour-audio.py` (numpy). No samples, no licensed or recognisable music.

- `tour-music.wav`: 30 s stereo, 48 kHz. Slow sine-chord pad (four chords, 7.5 s each) with a soft 92 bpm pulse and faint air. Fades in over 0.6 s and out at the end.
- `tour-sfx.wav`: one short cue per feature label (23 cues), placed at the label's start time. Soft cues use 660 Hz; bright cues (themes, Spider-Man, Iron Man, login code, phone beam) use 880 Hz.
- `tour-cues.json`: the cue list with times and names.
- `tour-music-public.wav`: the same bed as used in the render.

Mix in the MP4: music at 0.85, cues at 0.9.
