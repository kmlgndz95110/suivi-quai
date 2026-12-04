# tiktok-enseigne

Vidéos TikTok 9:16 (1080x1920, 30 fps, 25-35 s) avec voix off, musique et bruitages, sur l'histoire et l'actualité des enseignes (Remotion).
Règles et workflow : `.claude/skills/tiktok-enseigne/SKILL.md`.

```bash
npm install
npm run setup-voice           # 1re fois : voix off Kokoro (français)
npm run dev                   # studio Remotion
npm run render -- bhv-marais  # → out/bhv-marais.mp4 (voix + musique + contrôle du son)
```
