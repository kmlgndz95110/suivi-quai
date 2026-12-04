import type { Tone } from "../types";
import { CARD, COLORS, FONTS, toneColor } from "../theme";
import { enterStyle, useEnter } from "./anim";

export const StepLabel: React.FC<{ label: string; index: number; total: number; tone: Tone; delay?: number }> = ({
  label,
  index,
  total,
  tone,
  delay = 0,
}) => {
  const p = useEnter(delay);
  const step = `${String(index + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`;
  return (
    <div style={{ display: "flex", alignItems: "stretch", fontFamily: FONTS.mono, fontWeight: 700, fontSize: 28, letterSpacing: 2, ...enterStyle(p, 30) }}>
      <span style={{ backgroundColor: COLORS.ink, color: COLORS.bg, padding: "10px 16px", border: CARD.border }}>{step}</span>
      <span style={{ backgroundColor: COLORS.paper, color: COLORS.ink, padding: "10px 18px", border: CARD.border, borderLeft: "none", display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ width: 16, height: 16, backgroundColor: toneColor(tone), border: `2px solid ${COLORS.ink}` }} />
        {label.toUpperCase()}
      </span>
    </div>
  );
};
