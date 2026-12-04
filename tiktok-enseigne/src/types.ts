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
};

export type EnseigneData = {
  slug: string;
  enseigne: string;
  angle: "crise" | "fermeture" | "domination";
  /** false pour couper la musique (bruitages conservés). */
  music?: boolean;
  sources: { label: string; url: string }[];
  scenes: SceneData[];
};
