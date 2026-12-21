import { monotone } from "./math";
import type { TimelineData } from "./types";

/** Tout ce qui est synchronisé (tracé, réticule, compteurs, flash) dérive de ces fonctions. */
export const buildTimeline = (data: TimelineData) => {
  const { stages, series, meta } = data;
  const idx = stages.map((_, i) => i);
  const primary = monotone(idx, stages.map((s) => Number(s[series.primary.key])));
  const secondary = monotone(idx, stages.map((s) => Number(s[series.secondary.key])));

  // Tête de lecture : pause au palier, légère dérive, puis trajet vers le palier suivant.
  const ts: number[] = [], us: number[] = [];
  stages.forEach((s, i) => {
    ts.push(s.at); us.push(i);
    const next = stages[i + 1];
    if (!next) return;
    const leave = next.at - (next.travel ?? 2.2), hold = s.at + 0.8;
    if (leave > hold + 0.2) { ts.push(hold, leave); us.push(i, i + 0.008); }
  });
  const head = monotone(ts, us);

  let zeroAt: number | null = null;
  for (let f = 0; f < meta.durationSec * meta.fps && zeroAt === null; f++)
    if (secondary(head(f / meta.fps)) < 0) zeroAt = f / meta.fps;
  return { head, value: { primary, secondary }, zeroAt };
};
