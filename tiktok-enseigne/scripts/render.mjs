#!/usr/bin/env node
// Usage : npm run render -- <slug>
// Chaîne complète : validation → voix off → musique sur mesure → rendu → volume -14 LUFS → contrôle du son.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const slug = process.argv[2];
if (!slug) {
  console.error("Usage : npm run render -- <slug>");
  process.exit(1);
}
const run = (cmd, args, env = process.env) => {
  const r = spawnSync(cmd, args, { stdio: "inherit", env });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
const capture = (cmd, args) => spawnSync(cmd, args, { encoding: "utf8" });

const isReel = JSON.parse(readFileSync(`src/data/${slug}.json`, "utf8")).format === "reel";
if (isReel) {
  // Format reel : voix ElevenLabs déjà téléchargée (voice.mp3 + words.json) → accélération + minutage.
  run("node", ["scripts/reel.mjs", slug]);
} else run("node", ["scripts/validate.mjs", slug]);

if (isReel) {
  // pas de synthèse locale
} else if (existsSync(".models/kokoro-v1.0.int8.onnx")) {
  run("python3", ["scripts/voice.py", slug]);
} else {
  console.warn("⚠ Pas de voix off : lancer `npm run setup-voice` (sinon minutage fixe 45 s).");
}
run("node", ["scripts/audio.mjs", slug]);

const env = { ...process.env };
const localShell = "/opt/pw-browsers/chromium_headless_shell";
if (!env.REMOTION_BROWSER_EXECUTABLE && existsSync(localShell)) env.REMOTION_BROWSER_EXECUTABLE = localShell;
const out = `out/${slug}.mp4`;
run("npx", ["remotion", "render", "src/index.ts", slug, out, ...process.argv.slice(3)], env);

// Volume au standard réseaux sociaux (-14 LUFS), vidéo copiée sans ré-encodage.
const tmp = `out/${slug}.tmp.mp4`;
run("npx", ["remotion", "ffmpeg", "-y", "-v", "error", "-i", out, "-c:v", "copy",
  "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp]);
renameSync(tmp, out);

// Contrôle : piste audio présente, non muette, durée ≤ 45 s.
const probe = capture("npx", ["remotion", "ffprobe", "-v", "error", "-show_entries", "stream=codec_type:format=duration", "-of", "json", out]);
const info = JSON.parse(probe.stdout || "{}");
const hasAudio = (info.streams ?? []).some((s) => s.codec_type === "audio");
const duration = Number(info.format?.duration ?? 0);
// Niveau moyen (dBFS) calculé sur le PCM décodé.
const pcm = spawnSync("npx", ["remotion", "ffmpeg", "-v", "error", "-i", out, "-vn", "-ac", "1", "-ar", "8000", "-c:a", "pcm_s16le", "-f", "wav", "-"], {
  maxBuffer: 1 << 28,
}).stdout;
const dataAt = pcm ? pcm.indexOf("data") + 8 : -1;
let sum = 0;
const n = dataAt > 8 ? Math.floor((pcm.length - dataAt) / 2) : 0;
for (let i = 0; i < n; i++) sum += (pcm.readInt16LE(dataAt + i * 2) / 32768) ** 2;
const mean = n ? Number((10 * Math.log10(sum / n + 1e-12)).toFixed(1)) : -99;
const problems = [];
if (!hasAudio) problems.push("aucune piste audio");
if (mean < -35) problems.push(`audio quasi muet (${mean} dB)`);
if (duration > 45.5) problems.push(`durée ${duration.toFixed(1)} s > 45 s`);
if (problems.length) {
  console.error(`✗ ${out} : ${problems.join(", ")}`);
  process.exit(1);
}
// Miniature (fin de l'accroche : titre + chiffre choc affichés) et kit de publication.
const data = JSON.parse(readFileSync(`src/data/${slug}.json`, "utf8"));
const timingPath = `public/voice/${slug}/timing.json`;
const hookEnd = existsSync(timingPath) ? JSON.parse(readFileSync(timingPath, "utf8")).scenes[0].end : 4;
run("npx", ["remotion", "still", "src/index.ts", slug, `out/${slug}-cover.jpg`, `--frame=${Math.max(0, Math.round(hookEnd * 30) - 6)}`, "--log=error"], env);
const kit = [
  `${data.post.caption}`,
  "",
  data.post.hashtags.join(" "),
  "",
  "— Publication —",
  `Miniature : out/${slug}-cover.jpg (ou choisir l'image à ${(hookEnd - 0.2).toFixed(1)} s)`,
  "Épingler un commentaire qui relance la question finale.",
  "Activer l'étiquette « contenu généré par IA » (voix de synthèse).",
  ...(data.credits ? ["", "— Crédits —", ...data.credits] : []),
  "",
  "— Sources —",
  ...data.sources.map((s) => `${s.label} : ${s.url}`),
].join("\n");
writeFileSync(`out/${slug}.txt`, kit + "\n");
console.log(`\n✓ Vidéo : ${out} — ${duration.toFixed(1)} s, son OK (moyenne ${mean} dB)`);
console.log(`✓ Miniature : out/${slug}-cover.jpg · Légende + hashtags : out/${slug}.txt`);
