#!/usr/bin/env python3
"""Voix off : synthétise chaque phrase `voice` du JSON et écrit le minutage.

Usage : python3 scripts/voice.py <slug>
Sortie : public/voice/<slug>/<scene>-<i>.wav + public/voice/<slug>/timing.json
Le minutage pilote la vidéo : chaque élément apparaît quand sa phrase commence.
"""
import json, sys, hashlib
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
VOICE = "ff_siwis"
SPEED = 1.3           # débit TikTok : rapide mais intelligible
GAP = 0.06            # silence entre deux phrases d'une scène (s)
SCENE_TAIL = 0.12     # respiration en fin de scène (s)
HOOK_LEAD = 0.03      # la voix démarre dès la 1re image
END_HOLD = 0.9       # fin courte : la vidéo reboucle vite (re-visionnages)
TRIM_DB = -45
TARGET_RMS_DB = -16   # voix bien devant la musique

def trim(audio, sr):
    """Coupe les silences de début/fin pour un enchaînement serré."""
    thr = 10 ** (TRIM_DB / 20) * np.max(np.abs(audio))
    idx = np.where(np.abs(audio) > thr)[0]
    if len(idx) == 0:
        return audio
    pad = int(0.03 * sr)
    return audio[max(0, idx[0] - pad): min(len(audio), idx[-1] + pad)]

def normalize(audio):
    rms = np.sqrt(np.mean(audio ** 2)) + 1e-9
    audio = audio * (10 ** (TARGET_RMS_DB / 20) / rms)
    peak = np.max(np.abs(audio))
    return audio * (0.97 / peak) if peak > 0.97 else audio

def main(slug):
    data = json.loads((ROOT / "src" / "data" / f"{slug}.json").read_text())
    out = ROOT / "public" / "voice" / slug
    out.mkdir(parents=True, exist_ok=True)
    tts = Kokoro(str(ROOT / ".models" / "kokoro-v1.0.int8.onnx"), str(ROOT / ".models" / "voices-v1.0.bin"))

    t = HOOK_LEAD
    scenes = []
    for si, scene in enumerate(data["scenes"]):
        start = 0.0 if si == 0 else t
        cues, files = [], []
        for i, sentence in enumerate(scene["voice"]):
            name = f"{scene['id']}-{i}.wav"
            key = hashlib.sha1(f"{VOICE}|{SPEED}|{TARGET_RMS_DB}|{sentence}".encode()).hexdigest()[:12]
            cache = out / f".{name}.{key}"
            if cache.exists() and (out / name).exists():
                audio, sr = sf.read(out / name)
            else:
                audio, sr = tts.create(sentence, voice=VOICE, speed=SPEED, lang="fr-fr")
                audio = normalize(trim(np.asarray(audio), sr))
                sf.write(out / name, audio, sr)
                for old in out.glob(f".{name}.*"):
                    old.unlink()
                cache.touch()
            dur = len(audio) / sr
            cues.append(round(t, 3))
            files.append({"src": f"voice/{slug}/{name}", "start": round(t, 3), "duration": round(dur, 3)})
            t += dur + GAP
        t += SCENE_TAIL - GAP
        if si == len(data["scenes"]) - 1:
            t += END_HOLD
        scenes.append({"id": scene["id"], "start": round(start, 3), "end": round(t, 3), "cues": cues, "files": files})

    timing = {"slug": slug, "total": round(t, 3), "scenes": scenes}
    (out / "timing.json").write_text(json.dumps(timing, indent=2, ensure_ascii=False))
    print(f"✓ Voix off {slug} : {t:.1f} s — " + " | ".join(f"{s['id']} {s['end'] - s['start']:.1f}s" for s in scenes))

if __name__ == "__main__":
    main(sys.argv[1])
