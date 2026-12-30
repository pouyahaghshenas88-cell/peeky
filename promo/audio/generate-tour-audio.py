"""Original sound design for the 30 s product tour. Everything is synthesised here: no samples, no licensed music.
Outputs (in promo/public/audio/ and promo/tour-sound/):
  tour-music.wav  30 s bed: a slow pad of sine chords with a soft pulse, and a short fade in/out.
  tour-sfx.wav    one soft cue per feature label, placed at the label's start time.
  tour-cues.json  the cue list (time, name) used by the composition and the sound-design sheet.
Run: python3 generate-tour-audio.py   (needs numpy)
"""
import json, os, wave
import numpy as np

SR = 48000
DUR = 30.0
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, '..', 'public', 'audio')
DESIGN = os.path.join(HERE, '..', 'tour-sound')
os.makedirs(PUB, exist_ok=True)
os.makedirs(DESIGN, exist_ok=True)

# label starts from src/TourPromo.tsx, and whether the cue is a 'soft' or 'bright' one
CUES = [
    (0.0, 'media', 'soft'), (0.9, 'settings', 'soft'), (2.3, 'toolbar', 'soft'), (3.6, 'themes', 'bright'),
    (5.9, 'spider-man', 'bright'), (6.9, 'iron-man', 'bright'), (7.9, 'eyes', 'soft'), (9.4, 'otp', 'bright'),
    (10.6, 'keyboard', 'soft'), (11.4, 'mic', 'soft'), (12.4, 'pin', 'soft'), (13.1, 'ocr', 'soft'),
    (13.8, 'qr', 'soft'), (14.5, 'recording', 'soft'), (16.1, 'command', 'soft'), (17.2, 'notes', 'soft'),
    (20.4, 'power', 'soft'), (21.8, 'shelf', 'soft'), (22.8, 'smart-copy', 'soft'), (23.4, 'download', 'soft'),
    (24.2, 'beam', 'bright'), (26.8, 'monitor', 'soft'), (28.8, 'vault', 'soft'),
]

t = np.arange(int(DUR * SR)) / SR
rng = np.random.default_rng(11)

def chord(freqs, start, length, amp):
    seg = np.zeros_like(t)
    m = (t >= start) & (t < start + length)
    tt = t[m] - start
    env = np.minimum(1, tt / 1.2) * np.minimum(1, (length - tt) / 1.5)
    for f in freqs:
        seg[m] += np.sin(2 * np.pi * f * tt) * env
    return seg * amp / len(freqs)

# a slow D-major pad, two chords per 7.5 s bar, very low level
music = np.zeros_like(t)
progression = [(146.8, 220.0, 293.7, 369.0), (110.0, 164.8, 220.0, 277.2), (123.5, 185.0, 246.9, 293.7), (146.8, 220.0, 293.7, 440.0)]
for i in range(4):
    music += chord(progression[i], i * 7.5, 7.5, 0.10)
# a soft pulse on each beat (approx. 92 bpm) so the bed has a gentle movement
pulse_t = np.arange(0, DUR, 60 / 92)
for p in pulse_t:
    m = (t >= p) & (t < p + 0.35)
    tt = t[m] - p
    music[m] += 0.04 * np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 18)
music += rng.normal(0, 0.002, t.shape)  # faint air, so the bed never sounds digitally empty
fade = np.minimum(1, t / 0.6) * np.minimum(1, (DUR - t) / 0.8)
music = music * fade * 0.8

# cues: a short sine blip with a decaying envelope; 'bright' ones have a higher partial
sfx = np.zeros_like(t)
for start, _name, kind in CUES:
    i0 = int(start * SR)
    n = int(0.22 * SR)
    tt = np.arange(n) / SR
    f0 = 880 if kind == 'bright' else 660
    blip = np.sin(2 * np.pi * f0 * tt) * np.exp(-tt * 22) + 0.35 * np.sin(2 * np.pi * f0 * 2 * tt) * np.exp(-tt * 30)
    sfx[i0:i0 + n] += 0.16 * blip

def write(path, x):
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype('<i2')
    stereo = np.repeat(pcm[:, None], 2, axis=1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(stereo.tobytes())

write(os.path.join(PUB, 'tour-music.wav'), music)
write(os.path.join(PUB, 'tour-sfx.wav'), sfx)
write(os.path.join(DESIGN, 'tour-music.wav'), music)
write(os.path.join(DESIGN, 'tour-sfx.wav'), sfx)
with open(os.path.join(DESIGN, 'tour-cues.json'), 'w') as fh:
    json.dump([{'time_s': s, 'name': n, 'kind': k} for s, n, k in CUES], fh, indent=2)
print('ok', len(CUES), 'cues')
