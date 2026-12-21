#!/usr/bin/env node
// Usage : npm run render -- --data data/mon_sujet.json [--audio voix.mp3]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { srtFor } from "./build-srt.mjs";

process.chdir(path.join(import.meta.dirname, ".."));
const { values: o } = parseArgs({ options: {
  data: { type: "string", default: "data/suez_timeline.json" },
  out: { type: "string" }, audio: { type: "string" },
  still: { type: "string" },                      // "peak" ou secondes "12.5,37"
  check: { type: "boolean", default: false },     // contrôle des zones safe
  guides: { type: "boolean", default: false },    // affiche le cadre safe
  crf: { type: "string", default: "16" }, concurrency: { type: "string" },
} });

const die = (m) => { console.error(`✗ ${m}`); process.exit(1); };
const data = JSON.parse(fs.readFileSync(o.data, "utf8"));
const { meta, stages, series } = data;
if (!meta?.id || !(meta.durationSec > 0) || !(meta.fps > 0)) die("meta.id, meta.durationSec et meta.fps sont requis");
if (!(stages?.length >= 2)) die("il faut au moins 2 stages");
stages.forEach((s, i) => {
  for (const { key } of Object.values(series)) if (!Number.isFinite(s[key])) die(`stages[${i}].${key} : nombre attendu`);
  if (!Number.isFinite(s.at) || (i && s.at <= stages[i - 1].at)) die(`stages[${i}].at doit être croissant`);
});
if (!stages[data.chart.camera.focusStage]) die("chart.camera.focusStage hors limites");
o.audio ??= meta.audio && fs.existsSync(meta.audio) ? meta.audio : undefined;
if (o.audio && !fs.existsSync(o.audio)) die(`audio introuvable : ${o.audio}`);

// Le SRT est créé s'il manque ; sinon on respecte les retouches manuelles.
if (!fs.existsSync(meta.subtitles)) fs.writeFileSync(meta.subtitles, srtFor(meta));
const sec = (s) => { const [h, m, r] = s.trim().replace(",", ".").split(":").map(Number); return h * 3600 + m * 60 + r; };
const cues = fs.readFileSync(meta.subtitles, "utf8").replace(/\r/g, "").trim().split(/\n\s*\n/).map((b) => {
  const l = b.split("\n"), [a, z] = l[1].split("-->");
  return { start: sec(a), end: sec(z), text: l.slice(2).join(" ") };
});

const local = ["/opt/pw-browsers/headless_shell_as_downloaded", "/opt/pw-browsers/chromium_headless_shell"].find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
const browserExecutable = process.env.CHROME_PATH ?? local ?? null; // null : Remotion télécharge le sien
const bundleDir = path.resolve(`.cache/bundle-${process.pid}`);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx"), publicDir: path.resolve("public"), outDir: bundleDir });
process.on("exit", () => fs.rmSync(bundleDir, { recursive: true, force: true }));
const inputProps = { data, cues, guides: o.guides, audit: o.check };
const base = { serveUrl, inputProps, browserExecutable, logLevel: "error" };
const composition = await selectComposition({ ...base, id: "Editorial" });
fs.mkdirSync("output", { recursive: true });
const cores = o.concurrency ? +o.concurrency : os.availableParallelism();
// Images en parallèle : un navigateur par cœur (les onglets d'un même navigateur se bloquent entre eux).
const pool = async (items, job) => {
  const q = [...items.entries()];
  await Promise.all(Array.from({ length: Math.min(cores, items.length) }, async () => {
    const browser = await openBrowser("chrome", { browserExecutable, logLevel: "error" });
    try { for (let e; (e = q.shift());) await job(browser, e[1], e[0]); } finally { await browser.close({ silent: true }); }
  }));
};
const still = async (browser, t, output, onBrowserLog) => renderStill({ ...base, puppeteerInstance: browser, composition, output, frame: Math.min(composition.durationInFrames - 1, Math.round(t * meta.fps)), imageFormat: "png", onBrowserLog });

if (o.check) {
  const fails = new Set(), measured = new Set();
  const n = Math.floor((meta.durationSec - 0.2) / 0.7) + 1;
  await pool(Array.from({ length: n }, (_, i) => 0.2 + i * 0.7), (browser, t, i) => still(browser, t, `.cache/check_${i}.png`, (l) => { if (l.text.includes("SAFE_FAIL")) fails.add(l.text); if (l.text.includes("SAFE_MEASURED")) measured.add(i); }));
  for (let i = 0; i < n; i++) fs.rmSync(`.cache/check_${i}.png`, { force: true });
  fails.forEach((f) => console.log(f));
  if (measured.size !== n) die(`contrôle incomplet : ${measured.size}/${n} images mesurées`);
  if (fails.size) die(`${fails.size} débordement(s) sur ${n} images`);
  console.log(`✓ zones safe respectées sur ${n} images`);
} else if (o.still) {
  const peak = o.still === "peak";
  const times = peak ? [stages[data.chart.camera.focusStage].at + 0.6] : o.still.split(",").map(Number);
  await pool(times, async (browser, t) => {
    const f = peak ? (o.out ?? "output/preview_peak.png") : `.cache/still_${t}.png`;
    await still(browser, t, f);
    console.log(`✓ ${f}`);
  });
} else {
  const out = o.out ?? `output/${meta.id}_premium_tiktok.mp4`, tmp = out.replace(/\.mp4$/, ".tmp.mp4"), t0 = Date.now();
  let last = -1;
  await renderMedia({ ...base, composition, codec: "h264", crf: +o.crf, pixelFormat: "yuv420p", colorSpace: "bt709", x264Preset: "medium", imageFormat: "jpeg", jpegQuality: 97, muted: true, outputLocation: tmp,
    concurrency: cores,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 20) * 5; if (p > last) { last = p; console.log(`${p} %  (${Math.round((Date.now() - t0) / 1000)} s)`); } } });
  // Remux final : faststart, et voix-off si fournie.
  const args = o.audio ? ["-i", o.audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(meta.durationSec)] : ["-c", "copy"];
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", tmp, ...args, "-movflags", "+faststart", out], { stdio: "inherit" });
  fs.rmSync(tmp);
  console.log(`✓ ${out} — ${(fs.statSync(out).size / 1e6).toFixed(1)} Mo`);
}
