import { C, DISPLAY } from "../lib/theme";
import { lerp, pop } from "../lib/math";
import type { Cue } from "../lib/types";

/** Sous-titres incrustés : les mots s'allument au rythme de la voix. */
export const Subtitles: React.FC<{ t: number; cues: Cue[] }> = ({ t, cues }) => {
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const words = cue.text.split(" ");
  const total = words.reduce((a, w) => a + w.length + 2, 0);
  const span = (cue.end - cue.start) * 0.85;
  let acc = 0;
  const p = pop(t, cue.start, 20, 260);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1372, height: 122, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div data-safe="sous-titre" style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, lineHeight: 1.06, letterSpacing: "-0.02em", textAlign: "center", textWrap: "balance", opacity: lerp(t, [cue.start, cue.start + 0.08], [0, 1]), transform: `scale(${0.95 + 0.05 * p})`, textShadow: "0 2px 18px rgba(4,7,12,.95), 0 0 4px rgba(4,7,12,.9)" }}>
        {words.map((w, i) => {
          const at = cue.start + (acc / total) * span;
          acc += w.length + 2;
          return <span key={i} style={{ color: C.text, opacity: lerp(t, [at - 0.04, at + 0.08], [0.5, 1]) }}>{w}{i < words.length - 1 ? " " : ""}</span>;
        })}
      </div>
    </div>
  );
};
