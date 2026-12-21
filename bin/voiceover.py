#!/usr/bin/env python3
"""Voix-off locale et gratuite (Kokoro-82M, voix ff_siwis), calée sur les repères [mm:ss].

pip install kokoro-onnx soundfile ; python3 bin/voiceover.py [data/x.json]
Écrit meta.audio et meta.timing (début/fin réels de chaque phrase, utilisés pour le SRT).
"""
import json, pathlib, re, subprocess, sys, tarfile
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache/kokoro"
GAP = 0.22  # respiration entre deux phrases (s)


def fetch_model():
    model, voices = CACHE / "model.onnx", CACHE / "voices.npz"
    if model.exists() and voices.exists():
        return model, voices
    CACHE.mkdir(parents=True, exist_ok=True)
    packed = {}
    for pkg in ("kokoro-q8-shards@1.0.0", "kokoro-js@1.2.1"):
        out = subprocess.run(["npm", "pack", pkg, "--silent"], cwd=CACHE, check=True, capture_output=True, text=True).stdout.split()[-1]
        packed[pkg.split("@")[0]] = tarfile.open(CACHE / out)
    read = lambda pkg, name: packed[pkg].extractfile(f"package/{name}").read()
    voice = np.frombuffer(read("kokoro-js", "voices/ff_siwis.bin"), dtype=np.float32).reshape(-1, 1, 256)
    np.savez(voices, ff_siwis=voice)
    model.write_bytes(b"".join(read("kokoro-q8-shards", f"kokoro-q8.part{i}.bin") for i in range(6)))
    return model, voices


def trim(x, sr):
    loud = np.flatnonzero(np.abs(x) > 0.008)
    a, b = max(0, loud[0] - int(0.02 * sr)), min(len(x), loud[-1] + int(0.06 * sr))
    y = x[a:b].copy()
    f = int(0.008 * sr)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y


def main():
    meta = json.loads((ROOT / (sys.argv[1] if len(sys.argv) > 1 else "data/suez_timeline.json")).read_text())["meta"]
    tts = Kokoro(*map(str, fetch_model()))
    parts = re.findall(r"\[(\d+):(\d+(?:\.\d+)?)\]([\s\S]*?)(?=\[\d+:\d|$)", (ROOT / meta["voiceover"]).read_text())
    segs = [(int(m) * 60 + float(s), re.split(r"(?<=[.?!])\s+", re.sub(r"\[PAUSE[^\]]*\]", "", b).strip())) for m, s, b in parts]
    timing, track = [], None
    for i, (start, sentences) in enumerate(segs):
        slot = (segs[i + 1][0] if i + 1 < len(segs) else meta["durationSec"] - 0.4) - start - 0.12
        speed = 1.0
        for _ in range(6):  # accélère juste assez pour tenir avant le repère suivant
            clips = []
            for s in sentences:
                for k, v in meta.get("pronunciations", {}).items():
                    s = s.replace(k, v)
                x, sr = tts.create(s, voice="ff_siwis", speed=speed, lang="fr-fr", trim=False)
                clips.append(trim(x, sr))
            total = sum(map(len, clips)) / sr + GAP * (len(clips) - 1)
            if total <= slot:
                break
            speed *= max(1.02, total / slot * 1.005)
        print(f"[{start:5.1f}s] {total:4.1f}/{slot:4.1f} s  vitesse ×{speed:.2f}")
        if total > slot:
            sys.exit("✗ segment trop long : raccourcir le texte ou écarter les repères")
        if track is None:
            track = np.zeros(int(meta["durationSec"] * sr), np.float32)
        t = start
        for s, c in zip(sentences, clips):
            a = int(t * sr); track[a:a + len(c)] += c
            timing.append({"start": round(t, 3), "end": round(t + len(c) / sr, 3), "text": s})
            t += len(c) / sr + GAP
    wav = CACHE / "voice.wav"
    sf.write(wav, track, sr)
    # Présence, compression douce et niveau TikTok (≈ −14 LUFS).
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-af",
                    "highpass=f=70,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000",
                    "-c:a", "aac", "-b:a", "192k", str(ROOT / meta["audio"])], check=True)
    (ROOT / meta["timing"]).write_text(json.dumps(timing, ensure_ascii=False, indent=1) + "\n")
    print(f"✓ {meta['audio']}")


main()
