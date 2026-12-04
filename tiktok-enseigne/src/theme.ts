import type { Tone, SceneId } from "./types";

export const VIDEO = { width: 1080, height: 1920, fps: 30 } as const;

/** Zones de sécurité TikTok (px). Aucun contenu en dehors. */
export const SAFE = { top: 150, bottom: 320, left: 60, right: 140 } as const;
export const CONTENT_WIDTH = VIDEO.width - SAFE.left - SAFE.right; // 880

/** Structure narrative standard : 45 s. */
export const SCENE_TIMING: Record<SceneId, { from: number; to: number }> = {
  hook: { from: 0, to: 4 },
  origine: { from: 4, to: 14 },
  tournant: { from: 14, to: 26 },
  denouement: { from: 26, to: 38 },
  bilan: { from: 38, to: 45 },
};
export const SCENE_ORDER: SceneId[] = ["hook", "origine", "tournant", "denouement", "bilan"];
export const TOTAL_SECONDS = 45;

export const COLORS = {
  bg: "#F7F5F0",
  ink: "#111111",
  paper: "#FFFFFF",
  grid: "rgba(17,17,17,0.07)",
  gridStrong: "rgba(17,17,17,0.13)",
  muted: "#5C5A55",
  succes: "#16A34A",
  tournant: "#D97706",
  crise: "#DC2626",
  neutre: "#111111",
} as const;

export const toneColor = (t: Tone = "neutre") => COLORS[t];

export const TONE_TAG: Record<Tone, string> = {
  succes: "SUCCÈS",
  tournant: "TOURNANT",
  crise: "CRISE",
  neutre: "BILAN",
};

export const FONTS = {
  display: "'Montserrat', 'Plus Jakarta Sans', sans-serif",
  mono: "'JetBrains Mono', monospace",
} as const;

export const CARD = {
  border: `2px solid ${COLORS.ink}`,
  shadow: `4px 4px 0px ${COLORS.ink}`,
  radius: 0,
} as const;

export const SPRING = {
  smooth: { damping: 200 },
  pop: { damping: 14, stiffness: 160, mass: 0.8 },
} as const;

/** Bande-son générée par scripts/audio.mjs (public/audio). Volumes 0-1. */
export const AUDIO = {
  music: {
    crise: "audio/music-crise.wav",
    fermeture: "audio/music-crise.wav",
    domination: "audio/music-domination.wav",
    volume: 0.42,
  },
  sfx: {
    whoosh: { file: "audio/whoosh.wav", volume: 0.55 },
    pop: { file: "audio/pop.wav", volume: 0.45 },
    counterShort: { file: "audio/counter-1100.wav", volume: 0.6 },
    counterLong: { file: "audio/counter-1400.wav", volume: 0.6 },
    impact: { file: "audio/impact.wav", volume: 0.9 },
    notif: { file: "audio/notif.wav", volume: 0.7 },
  },
} as const;
