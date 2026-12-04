#!/usr/bin/env node
// Garde-fou du skill tiktok-enseigne : refuse le rendu si une règle est violée.
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = join(root, "src", "data");
const registry = readFileSync(join(dataDir, "index.ts"), "utf8");

const ORDER = ["hook", "origine", "tournant", "denouement", "bilan"];
const TONES = ["succes", "tournant", "crise", "neutre"];
const ANGLES = ["crise", "fermeture", "domination"];
const MAX_WORDS = 12;
const MAX_VOICE_WORDS = 22;

const only = process.argv[2];
const files = readdirSync(dataDir).filter((f) => f.endsWith(".json") && (!only || f === `${only}.json`));
if (only && files.length === 0) {
  console.error(`✗ src/data/${only}.json introuvable`);
  process.exit(1);
}

const words = (s) => s.replace(/\*\*/g, "").trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
let errors = 0;

for (const file of files) {
  const slug = file.replace(/\.json$/, "");
  const err = (msg) => {
    errors++;
    console.error(`✗ ${file}: ${msg}`);
  };
  const text = (where, s) => {
    if (typeof s !== "string" || !s.trim()) return err(`${where} : texte manquant`);
    const n = words(s);
    if (n > MAX_WORDS) err(`${where} : ${n} mots (max ${MAX_WORDS}) → « ${s} »`);
  };
  const tone = (where, t, optional = true) => {
    if (t === undefined && optional) return;
    if (!TONES.includes(t)) err(`${where} : tone « ${t} » invalide (${TONES.join(", ")})`);
  };

  let d;
  try {
    d = JSON.parse(readFileSync(join(dataDir, file), "utf8"));
  } catch (e) {
    err(`JSON invalide (${e.message})`);
    continue;
  }
  if (d.slug !== slug) err(`slug « ${d.slug} » ≠ nom de fichier « ${slug} »`);
  if (d.format === "etapes") {
    validateEtapes(d, err, text);
    if (!registry.includes(`./${slug}.json`)) err(`non enregistré dans src/data/index.ts`);
    if (!errors) console.log(`✓ ${file} conforme (format étapes)`);
    continue;
  }
  if (!/^[a-z0-9-]+$/.test(d.slug ?? "")) err("slug : minuscules, chiffres et tirets uniquement");
  if (!d.enseigne) err("enseigne manquante");
  if (!ANGLES.includes(d.angle)) err(`angle invalide (${ANGLES.join(", ")})`);
  if (!Array.isArray(d.sources) || d.sources.length === 0) err("au moins une source est requise");
  if (!registry.includes(`./${slug}.json`)) err(`non enregistré dans src/data/index.ts`);

  if (d.episode !== undefined && !(Number.isInteger(d.episode) && d.episode > 0)) err("episode : entier > 0");
  if (!d.post) err("post manquant (caption + hashtags pour la publication)");
  else {
    if (!d.post.caption || d.post.caption.length > 150) err("post.caption : 1 à 150 caractères");
    const tags = d.post.hashtags ?? [];
    if (tags.length < 3 || tags.length > 6) err("post.hashtags : 3 à 6 hashtags");
    tags.forEach((t) => /^#[\p{L}\p{N}_]+$/u.test(t) || err(`post.hashtags : « ${t} » invalide`));
  }
  const ids = (d.scenes ?? []).map((s) => s.id);
  if (JSON.stringify(ids) !== JSON.stringify(ORDER)) err(`scènes attendues dans l'ordre ${ORDER.join(" → ")}, reçu ${ids.join(" → ")}`);

  for (const s of d.scenes ?? []) {
    const w = `scène ${s.id}`;
    text(`${w}.label`, s.label);
    text(`${w}.title`, s.title);
    tone(`${w}.tone`, s.tone, false);
    const blocks = s.blocks ?? [];
    if (!Array.isArray(s.voice) || s.voice.length !== 1 + blocks.length) {
      err(`${w}.voice : ${1 + blocks.length} phrase(s) attendue(s) (titre + 1 par bloc), reçu ${s.voice?.length ?? 0}`);
    }
    (s.voice ?? []).forEach((v, j) => {
      const n = typeof v === "string" ? words(v) : 0;
      if (!n) err(`${w}.voice[${j}] vide`);
      if (n > MAX_VOICE_WORDS) err(`${w}.voice[${j}] : ${n} mots (max ${MAX_VOICE_WORDS}) → « ${v} »`);
      if (/[€$%]|\bM€|\bMd€/.test(v)) err(`${w}.voice[${j}] : écrire les unités en toutes lettres (« millions d'euros », « pour cent »)`);
    });
    if (blocks.length < 1 || blocks.length > 2) err(`${w} : 1 à 2 blocs (titre + blocs = 3 éléments max), reçu ${blocks.length}`);
    if (s.id === "hook" && !blocks.some((b) => b.type === "stat")) err(`${w} : l'accroche doit contenir un chiffre choc (bloc stat)`);
    if (s.id === "bilan" && !blocks.some((b) => b.type === "question")) err(`${w} : le bilan doit finir par une question (bloc question)`);
    blocks.forEach((b, i) => {
      const bw = `${w}.blocks[${i}]`;
      switch (b.type) {
        case "stat":
          if (typeof b.value !== "number") err(`${bw}.value doit être un nombre`);
          if ((b.suffix ?? "").length > 4) err(`${bw}.suffix trop long (max 4 car., ex. « M€ », « % »)`);
          if ((b.prefix ?? "").length > 2) err(`${bw}.prefix trop long (max 2 car.)`);
          text(`${bw}.caption`, b.caption);
          tone(`${bw}.tone`, b.tone);
          break;
        case "fact":
          text(`${bw}.text`, b.text);
          if (b.tag) text(`${bw}.tag`, b.tag);
          tone(`${bw}.tone`, b.tone);
          break;
        case "timeline":
          if (!Array.isArray(b.items) || b.items.length < 2 || b.items.length > 3) err(`${bw} : 2 à 3 étapes`);
          (b.items ?? []).forEach((it, j) => {
            text(`${bw}.items[${j}].text`, it.text);
            if (!it.year || it.year.length > 12) err(`${bw}.items[${j}].year : 1 à 12 caractères`);
            tone(`${bw}.items[${j}].tone`, it.tone);
          });
          break;
        case "question":
          text(`${bw}.text`, b.text);
          if (!b.text?.includes("?")) err(`${bw} : la question doit contenir « ? »`);
          break;
        default:
          err(`${bw} : type « ${b.type} » inconnu (stat, fact, timeline, question)`);
      }
    });
  }
  if (!errors) console.log(`✓ ${file} conforme`);
}
process.exit(errors ? 1 : 0);

/** Format « Construis-le » : accroche → 4 à 10 étapes → finale « Bravo ». */
function validateEtapes(d, err, text) {
  const builds = readFileSync(join(root, "src", "builds", "index.ts"), "utf8");
  if (!d.build || !new RegExp(`\\b${d.build}\\s*:`).test(builds)) err(`build « ${d.build} » absent de src/builds/index.ts`);
  if (!d.sujet) err("sujet manquant");
  if (!Array.isArray(d.sources) || !d.sources.length) err("au moins une source est requise");
  if (!d.post?.caption || d.post.caption.length > 150) err("post.caption : 1 à 150 caractères");
  const tags = d.post?.hashtags ?? [];
  if (tags.length < 3 || tags.length > 6) err("post.hashtags : 3 à 6 hashtags");
  const sc = d.scenes ?? [];
  const steps = sc.slice(1, -1);
  if (sc[0]?.id !== "hook") err("1re scène : hook");
  if (sc[sc.length - 1]?.id !== "finale") err("dernière scène : finale");
  if (steps.length < 4 || steps.length > 10) err(`4 à 10 étapes, reçu ${steps.length}`);
  steps.forEach((s, i) => s.id !== `step-${i + 1}` && err(`scène ${i + 2} : id attendu step-${i + 1}, reçu ${s.id}`));
  for (const s of sc) {
    const w = `scène ${s.id}`;
    text(`${w}.title`, s.title);
    if (words(s.title ?? "") > 8) err(`${w}.title : 8 mots max (animation = vedette)`);
    if (!Array.isArray(s.voice) || s.voice.length < 1 || s.voice.length > 3) err(`${w}.voice : 1 à 3 phrases`);
    (s.voice ?? []).forEach((v, j) => {
      if (words(v) > 20) err(`${w}.voice[${j}] : 20 mots max → « ${v} »`);
      if (/[€$%]/.test(v)) err(`${w}.voice[${j}] : unités en toutes lettres`);
    });
    if (s.chip) {
      if (!s.chip.value || s.chip.value.length > 14) err(`${w}.chip.value : 1 à 14 caractères`);
      text(`${w}.chip.caption`, s.chip.caption);
    } else if (s.id !== "finale") err(`${w}.chip manquant (chiffre ou mot-clé de l'étape)`);
  }
  const fin = sc[sc.length - 1] ?? {};
  if (!fin.subtitle) err("finale.subtitle manquant (« Tu viens de fabriquer… »)");
  if (!fin.question?.includes("?")) err("finale.question doit contenir « ? »");
  if ((fin.voice ?? []).length !== 3) err("finale.voice : 3 phrases (bravo, fait réel, question)");
}
