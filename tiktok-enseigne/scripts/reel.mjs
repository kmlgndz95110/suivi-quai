#!/usr/bin/env node
// Préparation d'un « reel » (vraie voix + vrais plans) : node scripts/reel.mjs <slug>
// Entrées : src/data/<slug>.json, public/voice/<slug>/voice.mp3 + words.json (minutage mot à mot ElevenLabs)
// Sorties : public/voice/<slug>/voice.wav (accéléré, -16 LUFS) + timing.json (scènes, mots, plans, fiches)
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const slug = process.argv[2];
if (!slug) throw new Error("Usage : node scripts/reel.mjs <slug>");
const data = JSON.parse(readFileSync(`src/data/${slug}.json`, "utf8"));
const dir = `public/voice/${slug}`;
for (const f of ["voice.mp3", "words.json"]) if (!existsSync(`${dir}/${f}`)) throw new Error(`Manque ${dir}/${f}`);

const tempo = data.tempo ?? 1;
const END_HOLD = 0.9;
const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", `${dir}/voice.mp3`,
  "-af", `atempo=${tempo},loudnorm=I=-16:TP=-1.5:LRA=11`, "-ar", "48000", "-ac", "1", `${dir}/voice.wav`], { stdio: "inherit" });
if (r.status !== 0) process.exit(1);

const k = (t) => Number((t / tempo).toFixed(3));
// Ponctuation isolée (« : », « ! », « ? ») recollée au mot précédent.
const words = [];
for (const w of JSON.parse(readFileSync(`${dir}/words.json`, "utf8")).words) {
  if (/^[:!?;]$/.test(w.text) && words.length) words[words.length - 1].text += w.text === ":" ? "" : w.text;
  else words.push({ text: w.text, start: k(w.start), end: k(w.end) });
}

// Scènes : accroche, puis une scène par « Étape », puis la finale à « Bravo ».
const marks = words.map((w, i) => ({ w, i })).filter(({ w }) => /^(Étape|Bravo)\b/.test(w.text));
const bounds = [0, ...marks.map(({ w }) => Math.max(0, w.start - 0.08))];
const total = Number((words[words.length - 1].end + END_HOLD).toFixed(3));
const ids = ["hook", ...marks.map(({ w }, n) => (/^Bravo/.test(w.text) ? "finale" : `step-${n + 1}`))];
const scenes = ids.map((id, n) => ({ id, start: bounds[n], end: bounds[n + 1] ?? total, cues: [], files: [] }));

const shots = data.shots.map((s, n) => ({ ...s, at: n === 0 ? 0 : k(s.at) }));
const chips = (data.chips ?? []).map((c) => ({ ...c, at: k(c.at) }));
writeFileSync(`${dir}/timing.json`, JSON.stringify({ total, scenes, words, shots, chips }, null, 1));
console.log(`✓ ${slug} : ${total} s, ${scenes.length} scènes, ${words.length} mots, ${shots.length} plans`);
