import { Html5Audio, Sequence, staticFile } from "remotion";
import { AUDIO } from "../theme";

export type SfxName = keyof typeof AUDIO.sfx;

/** Bruitage déclenché à la frame `at` (relative à la séquence parente). */
export const Sfx: React.FC<{ name: SfxName; at: number; volume?: number }> = ({ name, at, volume = 1 }) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none" name={`sfx:${name}`}>
    <Html5Audio src={staticFile(AUDIO.sfx[name].file)} volume={AUDIO.sfx[name].volume * volume} />
  </Sequence>
);
