"""Original sound design for the Peeky promo. Everything is synthesised here (no samples,
no licensed music). Outputs public/audio/music.wav (40 s bed) and public/audio/sfx.wav
(one-shot cues already placed on the video timeline).
Run: python3 generate-audio.py   (needs numpy)
"""
import os
import wave

import numpy as np

SR = 48000
DUR = 40.0
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'audio')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def env(n, a, d, s, r):
    """Attack / decay / sustain / release envelope, in seconds."""
    e = np.zeros(n)
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    ns = max(0, n - na - nd - nr)
    if na:
        e[:na] = np.linspace(0, 1, na, endpoint=False)
    if nd:
        e[na:na + nd] = np.linspace(1, s, nd, endpoint=False)
    e[na + nd:na + nd + ns] = s
    tail = n - (na + nd + ns)
    if tail > 0:
        e[na + nd + ns:] = np.linspace(s, 0, tail)
    return e


def tone(freq, dur, amp=1.0, a=0.005, d=0.2, s=0.0, r=0.1, harm=(1.0,)):
    t = np.arange(int(dur * SR)) / SR
    sig = sum(h * np.sin(2 * np.pi * freq * (k + 1) * t) for k, h in enumerate(harm))
    return amp * sig * env(len(t), a, d, s, r)


def smooth(x, k):
    """One-pole low-pass (vectorised with a cumulative filter via lfilter-like loop on blocks)."""
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc)
        y[i] = acc
    return y


def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR)
    if i >= len(buf):
        return
    n = min(len(sig), len(buf) - i)
    buf[i:i + n] += gain * sig[:n]


# ------------------------------------------------------------ music bed (84 BPM, A minor)
N = int(DUR * SR)
t_total = np.arange(N) / SR
music_m = np.zeros(N)
music_s = np.zeros(N)
bpm = 84
beat = 60 / bpm
chords = [
    (110.0, [220.0, 261.6, 329.6]),
    (87.3, [174.6, 220.0, 261.6]),
    (130.8, [196.0, 261.6, 329.6]),
    (98.0, [196.0, 246.9, 293.7]),
]
seg = 8 * beat
c = 0
while c * seg < DUR:
    root, notes = chords[c % 4]
    t0 = c * seg
    t1 = min(DUR, t0 + seg)
    for f in notes:
        for det, pan in ((-0.4, -0.3), (0.4, 0.3)):
            sig = tone(f * (1 + det / 1000), t1 - t0, amp=0.05, a=1.6, d=0.8, s=0.8, r=1.8, harm=(1, 0.35, 0.12))
            place(music_m, sig * (1 - pan) * 0.7, t0)
            place(music_s, sig * (1 + pan) * 0.7, t0)
    sub = tone(root / 2, t1 - t0, amp=0.12, a=0.4, d=0.4, s=0.7, r=1.0, harm=(1, 0.2))
    place(music_m, sub, t0)
    place(music_s, sub, t0)
    c += 1

# arpeggio: 8th-note plucks from 2 beats in, panned left/right alternately
plucks = [220.0, 261.6, 329.6, 440.0, 392.0, 329.6, 261.6, 329.6]
step = beat / 2
k = 0
t = 2 * beat
while t < DUR - 1.5:
    f = plucks[k % len(plucks)] * (2 if (k // len(plucks)) % 2 else 1)
    sig = tone(f, 0.5, amp=0.035, a=0.002, d=0.18, s=0.0, r=0.2, harm=(1, 0.5, 0.25, 0.1))
    pan = 0.25 if k % 2 else -0.25
    place(music_m, sig * (1 - pan), t)
    place(music_s, sig * (1 + pan), t)
    k += 1
    t += step

# kick and hats, from 8.5 s (once the island is up), fading out at the end
kick_t = np.arange(int(0.25 * SR)) / SR
kick = np.sin(2 * np.pi * (52 * np.exp(-kick_t * 18) + 30) * kick_t) * np.exp(-kick_t * 14) * 0.55
hat_n = int(0.05 * SR)
hat = rng.standard_normal(hat_n) * np.exp(-np.arange(hat_n) / SR * 90) * 0.05
b = 0
t = 0.0
while t < DUR - 0.5:
    level = 0.0 if t < 8.5 else 1.0
    if t >= 35.2:
        level = max(0.0, 1 - (t - 35.2) / 3.5)
    if level > 0:
        place(music_m, kick * level, t)
        place(music_s, kick * level, t)
        if b % 2 == 1:
            place(music_m, hat * level * 0.8, t + beat / 2)
            place(music_s, hat * level * 0.8, t + beat / 2)
    b += 1
    t += beat

fade = np.clip(t_total / 1.2, 0, 1) * np.clip((DUR - t_total) / 2.5, 0, 1)
music = np.stack([music_m, music_s], axis=1) * fade[:, None] * 0.9

# ------------------------------------------------------------ sound design one-shots
sfx = np.zeros((N, 2))


def put(sig, t0, gain=1.0, pan=0.0):
    place(sfx[:, 0], sig * (1 - pan) * 0.5 * gain, t0)
    place(sfx[:, 1], sig * (1 + pan) * 0.5 * gain, t0)


def whoosh(dur, gain=0.5, rising=True):
    n = int(dur * SR)
    x = rng.standard_normal(n)
    y = smooth(x, 0.02)
    sweep = np.linspace(0, 1, n) ** 2
    if not rising:
        sweep = sweep[::-1]
    y = y * (0.2 + sweep)
    y = y * np.sin(np.pi * np.linspace(0, 1, n))
    return y * gain * 0.6


def bell(freq, dur=1.6, gain=0.4):
    return tone(freq, dur, amp=gain, a=0.002, d=dur * 0.6, s=0.0, r=dur * 0.4, harm=(1, 0.5, 0.22, 0.08, 0.04))


def soft_tick(freq=880, gain=0.35):
    return tone(freq, 0.08, amp=gain, a=0.001, d=0.05, s=0.0, r=0.03, harm=(1, 0.3))


def metal_hit(gain=0.5):
    n = int(0.9 * SR)
    x = rng.standard_normal(n)
    idx = np.arange(n) / SR
    ring = sum(a * np.sin(2 * np.pi * f * idx) * np.exp(-idx * s)
               for f, a, s in [(410, 1, 6), (615, .6, 8), (1230, .35, 10), (1870, .2, 14)])
    return (ring * 0.6 + x * np.exp(-idx * 30) * 0.25) * gain


put(whoosh(1.6, 0.6), 0.2, pan=-0.2)           # intro swell
put(bell(880, 2.2, 0.35), 0.95, pan=0.1)       # logo chime
put(bell(1320, 2.0, 0.22), 1.25, pan=-0.1)
put(whoosh(0.6, 0.25), 3.85)                   # island expands
put(soft_tick(1200, 0.25), 4.0)
put(soft_tick(1040, 0.22), 6.0, pan=0.1)       # track starts
put(soft_tick(1040, 0.22), 10.6, pan=-0.1)
put(bell(1046, 0.9, 0.18), 12.6, pan=0.25)     # notification, two tones
put(bell(1568, 0.9, 0.15), 12.78, pan=0.25)
put(soft_tick(1800, 0.2), 15.2, pan=-0.2)      # code copied
put(whoosh(0.7, 0.25), 16.9, pan=0.2)          # clipboard panel
put(soft_tick(980, 0.18), 17.2, pan=0.2)
put(bell(660, 1.2, 0.2), 22.6, pan=-0.2)       # phone connected
put(bell(990, 1.2, 0.16), 22.78, pan=-0.2)
put(soft_tick(1400, 0.12), 23.5)
put(whoosh(1.1, 0.55), 24.7)                   # into Spider-Man
put(bell(1180, 1.4, 0.2), 25.9)
put(whoosh(1.0, 0.45, rising=False), 29.3)     # into Iron Man
put(metal_hit(0.55), 30.1)
put(bell(523, 1.8, 0.22), 30.3, pan=-0.1)
put(bell(784, 1.8, 0.16), 30.38, pan=0.1)
put(bell(1046, 1.6, 0.14), 30.5)
put(whoosh(1.4, 0.5), 34.6)                    # back to the primary look
put(bell(880, 2.4, 0.25), 36.6)                # final chord
put(bell(1108, 2.4, 0.18), 36.6)
put(bell(1318, 2.4, 0.16), 36.7)
put(soft_tick(1600, 0.12), 38.2)


def write(path, data):
    pcm = (np.clip(data, -1, 1) * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


write(os.path.join(OUT, 'music.wav'), music * 0.5)
write(os.path.join(OUT, 'sfx.wav'), sfx * 0.9)
print('wrote', os.path.abspath(OUT))
