# Moteur vidéo éditorial 9:16

Remotion (React + SVG) → MP4 1080×1920, 60 fps, H.264 CRF 16, `yuv420p`, `faststart`.
Prérequis : Node ≥ 20.11 et `ffmpeg`.

```bash
npm install
npm run render -- --data data/suez_timeline.json   # → output/<meta.id>_premium_tiktok.mp4
```

**Autre sujet** : dupliquer le JSON, changer `meta.id`, `meta.voiceover`, `meta.subtitles` et le contenu, puis relancer avec `--data data/mon_sujet.json`.

| Commande | Rôle |
|---|---|
| `npm run preview` | image de contrôle au pic → `output/preview_peak.png` |
| `npm run check` | vérifie les zones safe TikTok, une image toutes les 0,7 s |
| `npm run subtitles -- data/x.json` | régénère le SRT depuis la voix-off (écrase les retouches) |
| `npm run voiceover -- data/x.json` | génère la voix-off en local (Kokoro, gratuit ; `pip install kokoro-onnx soundfile`), puis relancer `subtitles` |
| `npm run render -- --audio voix.mp3` | remplace la voix de `meta.audio` par une autre |
| `npm run render -- --still 12.5,37 --guides` | images à la seconde voulue, cadre safe visible (`.cache/`) |

## JSON
- `stages[]` : paliers. `at` = seconde d'arrivée de la tête de lecture, `travel` = durée du trajet. Les valeurs sont lues via `series.*.key`.
- `annotations[]` : `u` = position visée sur la courbe (en paliers, 2.5 = entre le 3ᵉ et le 4ᵉ), `labelU`/`labelValue` = position du texte.
- `chart.camera.focusStage` : palier du push-in.
- `scenes.intro.type` : `canal` (Suez) ou `title` (générique). `scenes.cascade` est optionnelle.
- Le flash rouge se cale seul sur le passage de la 2ᵉ courbe sous 0.

Les indices sont illustratifs. Avec `meta.timing`, les sous-titres suivent la durée réelle de chaque phrase ; sinon ils sont estimés depuis les repères `[mm:ss]`.
