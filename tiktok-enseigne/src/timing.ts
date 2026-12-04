import { staticFile } from "remotion";
import type { EnseigneData, Timing } from "./types";
import { SCENE_ORDER, SCENE_TIMING } from "./theme";

/** Minutage de secours : structure fixe, éléments répartis dans la scène. */
export const fallbackTiming = (data: EnseigneData): Timing => ({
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

export const loadTiming = async (data: EnseigneData): Promise<{ timing: Timing; hasVoice: boolean }> => {
  try {
    const res = await fetch(staticFile(`voice/${data.slug}/timing.json`));
    if (!res.ok) throw new Error(String(res.status));
    return { timing: (await res.json()) as Timing, hasVoice: true };
  } catch {
    return { timing: fallbackTiming(data), hasVoice: false };
  }
};
