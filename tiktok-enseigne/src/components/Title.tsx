import { interpolate } from "remotion";
import type { Tone } from "../types";
import { COLORS, FONTS, toneColor } from "../theme";
import { enterStyle, useEnter } from "./anim";

/** Titre fort ; les segments entre **...** sont surlignés dans la couleur sémantique. */
export const Title: React.FC<{ text: string; tone: Tone; delay?: number; size?: number }> = ({ text, tone, delay = 0, size }) => {
  const p = useEnter(delay);
  const hl = useEnter(delay + 12);
  const plain = text.replace(/\*\*/g, "");
  const fontSize = size ?? (plain.length <= 34 ? 92 : plain.length <= 52 ? 80 : 68);
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  const color = tone === "neutre" ? COLORS.ink : toneColor(tone);

  return (
    <h1
      style={{
        margin: 0,
        fontFamily: FONTS.display,
        fontWeight: 900,
        fontSize,
        lineHeight: 1.08,
        letterSpacing: "-0.03em",
        color: COLORS.ink,
        ...enterStyle(p),
      }}
    >
      {parts.map((part, i) =>
        part.startsWith("**") ? (
          <span
            key={i}
            style={{
              backgroundImage: `linear-gradient(${color}, ${color})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${interpolate(hl, [0, 1], [0, 100])}% 100%`,
              boxDecorationBreak: "clone",
              WebkitBoxDecorationBreak: "clone",
              padding: "0 12px",
              color: hl < 0.35 ? COLORS.ink : COLORS.paper,
            }}
          >
            {part.slice(2, -2)}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </h1>
  );
};
