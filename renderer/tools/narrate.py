#!/usr/bin/env python3
"""Record a film's narration as one audio track, each line starting at its moment in the film.

    python3 tools/narrate.py lines.json out/cnc/voice.wav [--voice af_heart] [--models DIR] [--length 60]

lines.json is [[seconds, "line"], ...] (tools/build.sh writes it from the product's narration).
Uses the open Kokoro voice model through kokoro-onnx:  pip install kokoro-onnx soundfile
and needs kokoro-v1.0.onnx and voices-v1.0.bin in DIR (from the kokoro-onnx project's GitHub releases).
A line that would run into the next one is spoken slightly faster, and reported, so the script can be shortened.
"""
import json, sys, os, argparse
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ap = argparse.ArgumentParser(); ap.add_argument("lines"); ap.add_argument("out")
ap.add_argument("--voice", default="af_heart"); ap.add_argument("--models", default=os.environ.get("KOKORO_DIR", "."))
ap.add_argument("--length", type=float, default=60.0); a = ap.parse_args()
lines = json.load(open(a.lines))
k = Kokoro(os.path.join(a.models, "kokoro-v1.0.onnx"), os.path.join(a.models, "voices-v1.0.bin"))
GAP = 0.25                                     # silence to leave before the next line
track, sr = None, None
for i, (t, text) in enumerate(lines):
    slot = (lines[i + 1][0] if i + 1 < len(lines) else a.length) - t - GAP
    speed = 1.0
    wav, sr = k.create(text, voice=a.voice, speed=speed, lang="en-us")
    if len(wav) / sr > slot:                   # too long for its slot: speed up, within reason
        speed = min(1.25, len(wav) / sr / slot * 1.02)
        wav, sr = k.create(text, voice=a.voice, speed=speed, lang="en-us")
    dur = len(wav) / sr
    print(f"{t:5.1f}s  {dur:4.1f}s of {slot:4.1f}s  x{speed:.2f}  {'OVERRUNS  ' if dur > slot else ''}{text}")
    if track is None: track = np.zeros(int(a.length * sr), dtype=np.float32)
    s = int(t * sr); e = min(len(track), s + len(wav)); track[s:e] += wav[: e - s]
sf.write(a.out, track / max(1.0, float(np.abs(track).max())), sr)
print("wrote", a.out)
