"""Writes data/peaks.json: for each clip its length in seconds and 1,000 loudness steps, 0 to 63, as one string. Run: python3 build/peaks.py"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np

STEPS, RATE = 1000, 8000
CODE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
clips = json.load(open("data/clips.json"))
folder = sys.argv[1] if len(sys.argv) > 1 else "site/clips"

def peaks(clip):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-threads", "1", "-i", f"{folder}/{clip['file']}", "-vn", "-ac", "1", "-ar", str(RATE), "-f", "s16le", "-"], capture_output=True).stdout
    wave = np.frombuffer(raw, np.int16).astype(np.float32)
    if len(wave) < STEPS: return clip["id"], None
    loud = np.array([np.sqrt((part ** 2).mean()) for part in np.array_split(wave, STEPS)])
    return clip["id"], [round(len(wave) / RATE), "".join(CODE[int(x)] for x in loud / max(loud.max(), 1) * 63)]

with ThreadPoolExecutor(10) as pool: found = dict(pool.map(peaks, clips))
print("no audio:", [k for k, v in found.items() if not v])
json.dump({k: v for k, v in found.items() if v}, open("data/peaks.json", "w"), separators=(",", ":"))
