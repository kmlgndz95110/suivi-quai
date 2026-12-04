import { staticFile } from "remotion";
import type { EnseigneData, EtapesData, Timing } from "./types";
import { SCENE_ORDER, SCENE_TIMING } from "./theme";

/** Minutage de secours : structure fixe, éléments répartis dans la scène. */
export const fallbackTiming = (data: EnseigneData | EtapesData): Timing =>
  data.format === "etapes" ? fallbackEtapes(data) : fallbackEnseigne(data);

/** Étapes sans voix off : 3,5 s par scène. */
const fallbackEtapes = (data: EtapesData): Timing => ({
  slug: data.slug,
  total: data.scenes.length * 3.5,
  scenes: data.scenes.map((s, i) => ({
    id: s.id as Timing["scenes"][number]["id"],
    start: i * 3.5,
    end: (i + 1) * 3.5,
    cues: s.voice.map((_, j) => i * 3.5 + 0.1 + j * 1.2),
    files: [],
  })),
});

const fallbackEnseigne = (data: EnseigneData): Timing => ({
  slug: data.slug,
  total: 45,
  scenes: SCENE_ORDER.map((id) => {
    const { from, to } = SCENE_TIMING[id];
    const blocks = data.scenes.find((s) => s.id === id)?.blocks.length ?? 1;
    const step = (to - from) / (blocks + 1.5);
    return {
      id,
      start: from,
      end: to,
      cues: Array.from({ length: blocks + 1 }, (_, i) => from + 0.2 + i * step),
      files: [],
    };
  }),
});

export const loadTiming = async (data: EnseigneData | EtapesData): Promise<{ timing: Timing; hasVoice: boolean }> => {
  try {
    const res = await fetch(staticFile(`voice/${data.slug}/timing.json`));
    if (!res.ok) throw new Error(String(res.status));
    return { timing: (await res.json()) as Timing, hasVoice: true };
  } catch {
    return { timing: fallbackTiming(data), hasVoice: false };
  }
};
