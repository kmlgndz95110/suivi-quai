#!/usr/bin/env node
// Génère la bande-son originale (musique 45 s + bruitages) dans public/audio/.
// 100 % synthétisée par code : pas de droits d'auteur, pas de réseau, déterministe.
import { mkdirSync, writeFileSync, existsSync, readFileSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "audio");
const SR = 44100;
const force = process.argv.includes("--force");
mkdirSync(OUT, { recursive: true });

// ---------- utilitaires ----------
let seed = 1337;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const buf = (sec) => new Float32Array(Math.ceil(sec * SR));
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const TAU = Math.PI * 2;

function writeWav(name, data, gain = 1) {
  const path = join(OUT, name);
  if (existsSync(path) && !force) return;
  // normalisation douce + limiteur tanh
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  const norm = peak > 0 ? 0.89 / peak : 1;
  const b = Buffer.alloc(44 + data.length * 2);
  b.write("RIFF", 0);
  b.writeUInt32LE(36 + data.length * 2, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(data.length * 2, 40);
  for (let i = 0; i < data.length; i++) {
    const v = Math.tanh(data[i] * norm * gain * 1.1) / Math.tanh(1.1);
    b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), 44 + i * 2);
  }
  writeFileSync(path, b);
  console.log(`♪ ${name}`);
}

function add(dst, src, atSec, gain = 1) {
  const o = Math.round(atSec * SR);
  for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * gain;
}

// ---------- instruments ----------
function kick(len = 0.4) {
  const b = buf(len);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (45 + 110 * Math.exp(-t * 28))) / SR;
    b[i] = Math.sin(ph) * Math.exp(-t * 9) + (t < 0.004 ? rnd() * 0.3 : 0);
  }
  return b;
}
function hat(len = 0.05) {
  const b = buf(len);
  let lp = 0;
  for (let i = 0; i < b.length; i++) {
    const n = rnd();
    lp += 0.35 * (n - lp);
    b[i] = (n - lp) * Math.exp((-i / SR) * 90);
  }
  return b;
}
function clap(len = 0.22) {
  const b = buf(len);
  let lp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const n = rnd();
    lp += 0.25 * (n - lp);
    const env = Math.exp(-t * 22) + (t < 0.02 ? 0.6 * Math.exp(-((t * 300) % 1) * 6) : 0);
    b[i] = (n - lp * 0.6) * env;
  }
  return b;
}
function pluck(note, len = 0.45) {
  const b = buf(len);
  const f = midi(note);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const e = Math.exp(-t * 9) * Math.min(1, t * 400);
    b[i] = (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * 2 * f * t) * Math.exp(-t * 18) + 0.12 * Math.sin(TAU * 3 * f * t)) * e;
  }
  return b;
}
function padChord(notes, len, bright = 1) {
  const b = buf(len);
  for (const n of notes) {
    const f = midi(n);
    for (const det of [-0.12, 0.12]) {
      const fd = f * Math.pow(2, det / 12);
      for (let h = 1; h <= 5; h++) {
        const a = (1 / h) * (h > 2 ? bright : 1);
        for (let i = 0; i < b.length; i++) b[i] += Math.sin((TAU * fd * h * i) / SR + h) * a;
      }
    }
  }
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] *= Math.min(1, t / 0.25) * Math.min(1, (len - t) / 0.2) * 0.12;
  }
  return b;
}
function bassNote(note, len) {
  const b = buf(len);
  const f = midi(note);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (Math.sin(TAU * f * t) + 0.25 * Math.sin(TAU * 2 * f * t)) * Math.min(1, t * 200) * Math.min(1, (len - t) * 60);
  }
  return b;
}
function riser(len) {
  const b = buf(len);
  let lp = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / b.length;
    lp += (0.02 + 0.5 * x * x) * (rnd() - lp);
    b[i] = lp * x * x * 0.8;
  }
  return b;
}

// ---------- musique : 128 BPM, arrangement calé sur les scènes (minutage de la voix off) ----------
const BPM = 128;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const FALLBACK_SECTIONS = [
  { id: "hook", start: 0, end: 4 },
  { id: "origine", start: 4, end: 14 },
  { id: "tournant", start: 14, end: 26 },
  { id: "denouement", start: 26, end: 38 },
  { id: "bilan", start: 38, end: 45 },
];
// accords en MIDI (triades)
const CH = {
  Am: [57, 60, 64], F: [53, 57, 60], C: [48, 52, 55], G: [55, 59, 62], Dm: [50, 53, 57], E: [52, 56, 59],
};
const MOODS = {
  build: {
    hook: ["C", "C"],
    step: ["C", "G", "Am", "F"],
    finale: ["F", "G", "C", "C"],
  },
  crise: {
    hook: ["Am", "Am"],
    origine: ["C", "G", "Am", "F"],
    tournant: ["Am", "F", "C", "G"],
    denouement: ["Am", "F", "Dm", "E"],
    bilan: ["F", "G", "Am", "Am"],
  },
  domination: {
    hook: ["C", "C"],
    origine: ["C", "G", "Am", "F"],
    tournant: ["Am", "F", "C", "G"],
    denouement: ["F", "G", "C", "Am"],
    bilan: ["F", "G", "C", "C"],
  },
};

function music(mood, sections) {
  const total = sections[sections.length - 1].end;
  const pad = buf(total), drums = buf(total), bass = buf(total), arp = buf(total), fx = buf(total);
  const K = kick(), H = hat(), C = clap();
  const sectionAt = (t) => sections.find((s) => t >= s.start && t < s.end) ?? sections[sections.length - 1];
  // Les étapes (step-N) jouent le groove complet ; la finale se comporte comme un bilan festif.
  const kindOf = (id) => (id.startsWith("step") ? "step" : id === "finale" ? "finale" : id);
  const progOf = (id) => MOODS[mood][kindOf(id)] ?? MOODS[mood].tournant ?? MOODS[mood].step;

  // pad : un accord par mesure, coupé aux changements de scène
  for (const s of sections) {
    const prog = progOf(s.id);
    for (let t0 = s.start, bi = 0; t0 < s.end - 0.05; t0 += BAR, bi++) {
      const len = Math.min(BAR, s.end - t0);
      const ch = CH[prog[bi % prog.length]];
      add(pad, padChord(ch.map((n) => n + 12), len + 0.05, s.id === "denouement" ? 0.6 : 1), t0);
    }
    if (!["bilan", "finale"].includes(s.id) && s.end - s.start > 2) add(fx, riser(1.2), s.end - 1.2, 0.2);
  }

  // rythmique sur grille globale de croches
  for (let k = 0; k * (BEAT / 2) < total; k++) {
    const t = k * (BEAT / 2);
    const s = sectionAt(t);
    const kind = kindOf(s.id);
    const prog = progOf(s.id);
    const bi = Math.floor((t - s.start) / BAR);
    const ch = CH[prog[Math.max(0, bi) % prog.length]];
    const b8 = k % 8;
    const onBeat = b8 % 2 === 0;
    const beatIdx = Math.floor(b8 / 2);
    const full = ["origine", "tournant", "denouement", "step"].includes(kind);

    if (kind === "finale") {
      if (onBeat) add(drums, K, t, 0.9);
      add(drums, H, t, 0.3);
      if (onBeat && (beatIdx === 1 || beatIdx === 3)) add(drums, C, t, 0.45);
    }
    if (s.id === "hook" && onBeat) add(drums, K, t, beatIdx === 0 ? 1 : 0.6);
    if (full) {
      if (onBeat) add(drums, K, t, 1);
      add(drums, H, t, onBeat ? 0.15 : 0.35);
      if (s.id !== "origine" && onBeat && (beatIdx === 1 || beatIdx === 3)) add(drums, C, t, s.id === "denouement" ? 0.5 : 0.3);
    }
    if (s.id === "bilan" && b8 === 0) add(drums, K, t, 0.5);
    if (!["origine", "bilan"].includes(s.id)) add(bass, bassNote(ch[0] - 12, BEAT / 2 - 0.02), t, onBeat ? 0.55 : 0.4);
    const seq = [0, 1, 2, 1, 0, 2, 1, 2];
    add(arp, pluck(ch[seq[b8]] + 24), t, s.id === "bilan" ? 0.15 : kind === "finale" ? 0.28 : 0.22);
  }

  // sidechain (pompe) sur chaque temps
  const out = buf(total);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const ph = (t % BEAT) / BEAT;
    const duck = 0.45 + 0.55 * Math.min(1, ph * 3);
    out[i] = pad[i] * duck + bass[i] * 0.5 * duck + drums[i] * 0.55 + arp[i] + fx[i];
  }
  const fade = Math.min(1.2, total / 4) * SR;
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return out;
}

// ---------- bruitages ----------
function tada() {
  // fanfare : arpège majeur montant + accord final brillant
  const b = buf(1.8);
  [72, 76, 79].forEach((n, i) => add(b, pluck(n, 0.4), i * 0.09, 0.8));
  for (const n of [72, 76, 79, 84]) add(b, bell(midi(n), 1.5), 0.3, 0.45);
  add(b, kick(), 0.3, 0.6);
  return b;
}
function confetti() {
  // crépitement de petits « pops » aléatoires
  const b = buf(1.4);
  const click = buf(0.015);
  for (let i = 0; i < click.length; i++) click[i] = rnd() * Math.exp((-i / SR) * 400);
  for (let k = 0; k < 60; k++) add(b, click, Math.pow(rnd() * 0.5 + 0.5, 2) * 1.3, 0.3 + 0.5 * Math.abs(rnd()));
  return b;
}

function whoosh() {
  const len = 0.55;
  const b = buf(len);
  let lp = 0, lp2 = 0;
  for (let i = 0; i < b.length; i++) {
    const x = i / b.length;
    const cut = 0.02 + 0.3 * Math.sin(Math.PI * x);
    lp += cut * (rnd() - lp);
    lp2 += cut * (lp - lp2);
    b[i] = lp2 * Math.pow(Math.sin(Math.PI * Math.pow(x, 0.7)), 2);
  }
  return b;
}
function pop() {
  const b = buf(0.14);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (300 + 700 * Math.exp(-t * 45))) / SR;
    b[i] = Math.sin(ph) * Math.exp(-t * 32) * Math.min(1, t * 2000);
  }
  return b;
}
function bell(f, len = 0.7) {
  const b = buf(len);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 6)) * Math.exp(-t * 5) * Math.min(1, t * 1500);
  }
  return b;
}
function counter(durSec) {
  // tics qui ralentissent comme la courbe ease-out du compteur, puis « ding »
  const b = buf(durSec + 0.8);
  const tick = buf(0.02);
  for (let i = 0; i < tick.length; i++) tick[i] = Math.sin((TAU * 2400 * i) / SR) * Math.exp((-i / SR) * 260);
  let t = 0;
  while (t < durSec - 0.06) {
    const x = t / durSec;
    add(b, tick, t, 0.5);
    t += 0.028 + 0.16 * x * x;
  }
  add(b, bell(1318.5), durSec, 0.7);
  add(b, bell(1975.5), durSec + 0.01, 0.35);
  return b;
}
function impact() {
  const b = buf(1.4);
  let ph = 0, lp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (38 + 90 * Math.exp(-t * 14))) / SR;
    lp += 0.08 * (rnd() - lp);
    b[i] = Math.sin(ph) * Math.exp(-t * 3.2) + lp * 2.2 * Math.exp(-t * 7) + (t < 0.006 ? rnd() : 0);
  }
  return b;
}
function notif() {
  const b = buf(1.0);
  add(b, bell(1318.5, 0.6), 0, 0.8);
  add(b, bell(1760, 0.8), 0.12, 0.8);
  return b;
}

// Bruitages communs
writeWav("whoosh.wav", whoosh());
writeWav("pop.wav", pop());
writeWav("counter.wav", counter(0.8));
writeWav("impact.wav", impact());
writeWav("notif.wav", notif());
writeWav("tada.wav", tada());
writeWav("confetti.wav", confetti());

// Musique sur mesure : node scripts/audio.mjs <slug>
const slug = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (slug) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const data = JSON.parse(readFileSync(join(root, "src", "data", `${slug}.json`), "utf8"));
  const timingPath = join(root, "public", "voice", slug, "timing.json");
  const sections = existsSync(timingPath) ? JSON.parse(readFileSync(timingPath, "utf8")).scenes : FALLBACK_SECTIONS;
  const mood = data.format === "etapes" || data.format === "reel" ? "build" : data.angle === "domination" ? "domination" : "crise";
  const name = `music-${slug}.wav`;
  if (existsSync(join(OUT, name))) unlinkSync(join(OUT, name)); // toujours régénérée : suit le minutage
  writeWav(name, music(mood, sections));
}
