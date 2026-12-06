#!/usr/bin/env python3
"""Build the soundtrack for a film: an original synthesized music bed plus sound
effects placed on the film's own events (cuts, whips, labels, counters, parts landing).

    python3 tools/audio.py out/<film>/events.json out/<film>/audio.wav
"""
import json, sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
src, dst = sys.argv[1], sys.argv[2]
data = json.load(open(src))
meta, events = data["meta"], data["events"]
DUR, BPM = meta["duration"], meta.get("bpm", 120)
N = int(DUR * SR)
rng = np.random.default_rng(7)
BEAT = 60 / BPM


def tt(d):
    return np.arange(int(d * SR)) / SR


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, np.asarray(f) / (SR / 2), kind, output="sos"), x)


def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / r)


def put(buf, t, x, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0:
        return
    x = x[: N - i] * gain
    buf[i:i + len(x), 0] += x * np.sqrt(0.5 * (1 - pan))
    buf[i:i + len(x), 1] += x * np.sqrt(0.5 * (1 + pan))


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- sound effects
def whoosh(d):
    d = max(0.35, d + 0.15)
    n = rng.standard_normal(int(d * SR))
    t = np.linspace(0, 1, len(n))
    out = np.zeros_like(n)
    for k in range(8):  # band-pass swept upward then down, in slices
        a, b = k * len(n) // 8, (k + 1) * len(n) // 8
        fc = 500 + 3800 * np.sin(np.pi * (k + 0.5) / 8) ** 1.5
        out[a:b] = filt(n, "bandpass", [fc * 0.6, fc * 1.6])[a:b]
    return out * np.sin(np.pi * t) ** 2.2


def click(f=2600, r=0.012):
    t = tt(0.06)
    return (np.sin(2 * np.pi * f * t) + 0.5 * rng.standard_normal(len(t))) * np.exp(-t / r)


def blip(f0, f1, d=0.09):
    t = tt(d)
    return np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / SR) * np.exp(-t / (d * 0.45))


def thunk():
    t = tt(0.3)
    body = np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 22) + 48) / SR) * np.exp(-t / 0.07)
    return body + 0.35 * filt(rng.standard_normal(len(t)), "highpass", 1800) * np.exp(-t / 0.012)


def impact():
    t = tt(1.6)
    sub = np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 9) + 36) / SR) * np.exp(-t / 0.45)
    air = filt(rng.standard_normal(len(t)), "lowpass", 1400) * np.exp(-t / 0.25) * 0.5
    return sub + air


def riser(d):
    t = tt(d)
    k = t / d
    n = filt(rng.standard_normal(len(t)), "highpass", 900) * k ** 2.5 * 0.7
    tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (k * 2)) / SR) * k ** 3 * 0.25
    return n + tone


def servo(d):
    t = tt(d + 0.1)
    k = np.sin(np.pi * np.clip(t / d, 0, 1))
    f = 180 + 520 * k
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.4 + np.sin(ph * 2.01) * 0.6
    return filt(x, "bandpass", [300, 2600]) * k ** 0.7


def cutnoise(d):
    t = tt(d)
    n = filt(rng.standard_normal(len(t)), "bandpass", [1800, 7000])
    whine = np.sin(2 * np.pi * 3100 * t) * 0.12 + np.sin(2 * np.pi * 4650 * t) * 0.05
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * 23 * t)
    e = np.minimum(1, t / 0.12) * np.minimum(1, (d - t) / 0.15)
    return (n * 0.5 * trem + whine) * e


def shimmer():
    t = tt(2.2)
    x = sum(np.sin(2 * np.pi * hz(m) * t + i) for i, m in enumerate([62, 69, 74, 77, 81, 86]))
    return x / 6 * np.minimum(1, t / 0.03) * np.exp(-t / 0.9)


sfx = np.zeros((N, 2))
for i, e in enumerate(events):
    t, k = e["t"], e["type"]
    pan = ((i * 37) % 11 - 5) / 9
    if k == "whoosh": put(sfx, t - 0.08, whoosh(e.get("dur", 0.5)), 0.5, -pan * 0.6)
    elif k == "cut": put(sfx, t - 0.3, whoosh(0.3), 0.45); put(sfx, t, click(900, 0.03), 0.4)
    elif k == "header": put(sfx, t, blip(520, 780, 0.12), 0.16); put(sfx, t, click(4200, 0.006), 0.1)
    elif k == "label": put(sfx, t + 0.05, click(3400, 0.008), 0.22, pan); put(sfx, t + 0.2, blip(1250, 1650, 0.07), 0.13, pan)
    elif k == "count": put(sfx, t, blip(880, 880, 0.06), 0.2); put(sfx, t + 0.09, blip(1320, 1320, 0.1), 0.2)
    elif k == "thunk": put(sfx, t, thunk(), 0.6, pan * 0.5)
    elif k == "impact": put(sfx, t, impact(), 0.85)
    elif k == "riser": put(sfx, t, riser(e["dur"]), 0.3)
    elif k == "servo": put(sfx, t, servo(e["dur"]), 0.085, pan * 0.4)
    elif k == "cut_noise" or k == "cut": pass
    elif k == "drill": put(sfx, t, cutnoise(0.22), 0.16)
    elif k == "end": put(sfx, t, shimmer(), 0.5); put(sfx, t, impact(), 0.6)
for e in events:  # machining noise (film-declared, has a duration)
    if e["type"] == "cut" and "dur" in e:
        put(sfx, e["t"], cutnoise(e["dur"]), 0.1)

# ---------------------------------------------------------------- music bed
# D minor loop, two bars per chord: Dm  Bb  F  C. Layers come in section by section.
CHORDS = [(38, [62, 65, 69, 72]), (34, [58, 62, 65, 69]), (41, [60, 65, 69, 72]), (36, [60, 64, 67, 72])]
sections = sorted(e["t"] for e in events if e["type"] == "impact") or [4.0]
t_in = sections[0]
t_end = next((e["t"] for e in events if e["type"] == "end"), DUR)


def level(t):  # how many layers are playing: grows at each section start
    return sum(1 for s in sections if t >= s)


music = np.zeros((N, 2))


def kick():
    t = tt(0.28)
    return np.sin(2 * np.pi * np.cumsum(150 * np.exp(-t * 28) + 46) / SR) * np.exp(-t / 0.11)


def hat(r=0.02):
    t = tt(0.08)
    return filt(rng.standard_normal(len(t)), "highpass", 7500) * np.exp(-t / r)


def clap():
    t = tt(0.22)
    n = filt(rng.standard_normal(len(t)), "bandpass", [900, 3800])
    return n * (np.exp(-t / 0.05) + 0.6 * np.exp(-np.abs(t - 0.02) / 0.004))


def pluck(m, d=0.3, bright=2400):
    t = tt(d)
    f = hz(m)
    x = sum(np.sin(2 * np.pi * f * h * t) / h for h in (1, 2, 3, 4, 5))
    return filt(x, "lowpass", bright) * env(len(t), 0.003, d * 0.3)


def bass(m, d):
    t = tt(d)
    f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sign(np.sin(2 * np.pi * f * t))
    return filt(x, "lowpass", 420) * env(len(t), 0.008, d * 0.6)


def pad(notes, d):
    t = tt(d)
    x = np.zeros(len(t))
    for m in notes:
        for det in (-0.07, 0.07):
            f = hz(m + det)
            x += sum(np.sin(2 * np.pi * f * h * t + m) / h for h in (1, 2, 3))
    e = np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.8)
    return filt(x, "lowpass", 900) * e / len(notes)


step = BEAT / 4
nsteps = int(DUR / step)
breaks = [(s - 1.0, s) for s in sections[1:]]  # drums drop out for the riser before each section
for s in range(nsteps):
    t = s * step
    if t >= t_end:
        break
    bar = int(t // (BEAT * 4))
    root, notes = CHORDS[(bar // 2) % 4]
    lv = level(t)
    in_break = any(a <= t < b for a, b in breaks)
    pos = s % 16
    if s % 32 == 0:
        put(music, t, pad(notes, BEAT * 8 + 0.8), 0.07 if lv else 0.11)
    if lv == 0:
        if pos % 4 == 0: put(music, t, pluck(notes[(s // 4) % 4] + 12, 0.5, 1800), 0.05, 0.3)
        continue
    if not in_break:
        if pos % 4 == 0: put(music, t, kick(), 0.62)
        if lv >= 2 and pos in (4, 12): put(music, t, clap(), 0.2)
        if pos % 2 == 0 or lv >= 3: put(music, t, hat(0.035 if pos % 4 == 2 else 0.012), 0.07 if pos % 4 == 2 else 0.035, 0.2)
    if pos in (0, 3, 6, 10, 12) or (lv >= 2 and pos == 14):
        put(music, t, bass(root if pos != 10 else root + 12, step * 2.2), 0.3 if not in_break else 0.15)
    # arpeggio thickens with each section
    pat = [0, 2, 1, 3, 2, 1, 3, 2]
    if pos % 2 == 0 or lv >= 2:
        n = notes[pat[(s // (2 if lv < 2 else 1)) % 8]] + (12 if (lv >= 3 and pos % 4 == 3) else 0)
        g = 0.07 + 0.015 * lv
        x = pluck(n, 0.32, 1700 + 600 * lv)
        put(music, t, x, g, -0.35)
        put(music, t + step * 3, x, g * 0.35, 0.5)   # dotted-eighth echo
        put(music, t + step * 6, x, g * 0.15, -0.5)
# pumping: duck the bed slightly on every kick
tb = np.arange(N) / SR
duck = 1 - 0.3 * np.exp(-((tb - t_in) % BEAT) / 0.12) * (tb >= t_in) * (tb < t_end)
music *= duck[:, None]
fade = np.clip((t_end + 0.6 - tb) / 0.6, 0, 1)
music *= fade[:, None]

mix = music + sfx
mix = np.tanh(mix * 1.5) / np.tanh(1.5)
out_fade = np.clip((DUR - tb) / 0.4, 0, 1)
mix *= out_fade[:, None]
mix *= 0.89 / np.abs(mix).max()
wavfile.write(dst, SR, (mix * 32767).astype(np.int16))
print("wrote", dst, f"{DUR}s, peak {np.abs(mix).max():.2f}, rms {20*np.log10(np.sqrt((mix**2).mean())):.1f} dBFS")
