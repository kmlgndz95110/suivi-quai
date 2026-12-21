export type Accent = "danger" | "tension" | "cash";
export type Line = { text: string; at?: number; accent?: Accent; small?: boolean };
export type SeriesId = "primary" | "secondary";
export type Stage = { period: string; axis: string; title: string; tag: string; at: number; travel?: number } & Record<string, unknown>;
export type Annotation = { label: string; series: SeriesId; u: number; labelU: number; labelValue: number; from: "top" | "right"; arrowDx?: number; at: number };

export type TimelineData = {
  meta: { id: string; title: string; kicker: string; footnote: string; durationSec: number; fps: number };
  series: Record<SeriesId, { key: string; label: string }>;
  chart: { from: number; domain: [number, number]; ticks: number[]; thresholdLabel: string; camera: { focusStage: number; zoom: number } };
  stages: Stage[];
  annotations: Annotation[];
  scenes: {
    intro: { type: "canal" | "title"; to: number; headlines: { at: number; lines: Line[] }[]; callout?: { text: string; at: number } };
    cascade?: { from: number; to: number; title: string; subtitle: string; unit: string; levels: { label: string; value: number; at: number }[] };
    outro: { from: number; lines: Line[] };
  };
};
export type Cue = { start: number; end: number; text: string };
export type VideoProps = { data: TimelineData; cues: Cue[]; guides: boolean; audit: boolean };
