#!/usr/bin/env node
// Usage : npm run render -- <slug>   (ex. npm run render -- gifi)
import { spawnSync } from "node:child_process";
import { existsSync, renameSync } from "node:fs";

const slug = process.argv[2];
if (!slug) {
  console.error("Usage : npm run render -- <slug>");
  process.exit(1);
}
const run = (cmd, args, env = process.env) => {
  const r = spawnSync(cmd, args, { stdio: "inherit", env });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

run("node", ["scripts/validate.mjs", slug]);
run("node", ["scripts/audio.mjs"]);

const env = { ...process.env };
const localShell = "/opt/pw-browsers/chromium_headless_shell";
if (!env.REMOTION_BROWSER_EXECUTABLE && existsSync(localShell)) env.REMOTION_BROWSER_EXECUTABLE = localShell;

run("npx", ["remotion", "render", "src/index.ts", slug, `out/${slug}.mp4`, ...process.argv.slice(3)], env);
// Normalisation du volume au standard réseaux sociaux (-14 LUFS), vidéo copiée sans ré-encodage.
const tmp = `out/${slug}.tmp.mp4`;
run("npx", ["remotion", "ffmpeg", "-y", "-v", "error", "-i", `out/${slug}.mp4`, "-c:v", "copy",
  "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp]);
renameSync(tmp, `out/${slug}.mp4`);
console.log(`\n✓ Vidéo : out/${slug}.mp4`);
