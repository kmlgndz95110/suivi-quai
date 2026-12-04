export type Tone = "succes" | "tournant" | "crise" | "neutre";

export type SceneId = "hook" | "origine" | "tournant" | "denouement" | "bilan";

export type StatBlock = {
  type: "stat";
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  caption: string;
  tone?: Tone;
};

export type FactBlock = {
  type: "fact";
  text: string;
  tag?: string;
  tone?: Tone;
};

export type TimelineBlock = {
  type: "timeline";
  items: { year: string; text: string; tone?: Tone }[];
};

export type QuestionBlock = {
  type: "question";
  text: string;
};

export type Block = StatBlock | FactBlock | TimelineBlock | QuestionBlock;

export type SceneData = {
  id: SceneId;
  label: string;
  /** Titre court. Entourer un mot de **...** pour le surligner. */
  title: string;
  tone: Tone;
  blocks: Block[];
  /** Voix off : 1 phrase pour le titre + 1 phrase par bloc (même ordre). */
  voice: string[];
};

export type EnseigneData = {
  format?: "enseigne";
  slug: string;
  enseigne: string;
  angle: "crise" | "fermeture" | "domination";
  /** false pour couper la musique (bruitages conservés). */
  music?: boolean;
  /** Numéro d'épisode de la série (affiché dans l'en-tête). */
  episode?: number;
  /** Kit de publication TikTok (out/<slug>.txt). */
  post?: { caption: string; hashtags: string[] };
  sources: { label: string; url: string }[];
  scenes: SceneData[];
};

/** Minutage produit par scripts/voice.py (secondes, absolues). */
export type SceneTiming = {
  id: SceneId | string;
  start: number;
  end: number;
  /** Début de chaque phrase : [titre, bloc 1, bloc 2]. */
  cues: number[];
  files: { src: string; start: number; duration: number }[];
};

export type Timing = { slug: string; total: number; scenes: SceneTiming[] };

/* ---------- Format « Construis-le » (étapes animées) ---------- */
export type EtapeScene = {
  /** hook | step-1 … step-N | finale */
  id: string;
  /** Titre court ; **mot** surligné. */
  title: string;
  voice: string[];
  /** Fiche chiffrée affichée sous l'animation. */
  chip?: { value: string; caption: string };
  /** Finale uniquement. */
  subtitle?: string;
  question?: string;
};

export type EtapesData = {
  format: "etapes";
  slug: string;
  sujet: string;
  /** Nom du composant d'animation dans src/builds/index.ts */
  build: string;
  series?: string;
  episode?: number;
  music?: boolean;
  post?: { caption: string; hashtags: string[] };
  sources: { label: string; url: string }[];
  scenes: EtapeScene[];
};

/* ---------- Format « reel » (vrais plans + vraie voix + sous-titres mot à mot) ---------- */
export type ReelShot = { at: number; src: string; from: number; zoom?: number };
export type ReelChip = { at: number; value: string; caption: string };
export type ReelWord = { text: string; start: number; end: number };

export type ReelData = {
  format: "reel";
  slug: string;
  sujet: string;
  series?: string;
  episode?: number;
  /** Accélération de la voix (1.12 = +12 %, hauteur conservée). */
  tempo?: number;
  music?: boolean;
  hook: { title: string; kicker: string };
  /** `at` en secondes dans la voix d'origine (avant accélération). */
  shots: ReelShot[];
  chips?: ReelChip[];
  post: { caption: string; hashtags: string[] };
  sources: { label: string; url: string }[];
  credits?: string[];
};

export type ReelTiming = {
  total: number;
  scenes: { id: string; start: number; end: number }[];
  words: ReelWord[];
  shots: ReelShot[];
  chips: ReelChip[];
};
