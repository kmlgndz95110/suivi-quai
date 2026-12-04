import { CARD, COLORS } from "../theme";
import { popStyle, useEnter } from "./anim";
import { Sfx } from "./Sfx";

export const Card: React.FC<{
  delay: number;
  children: React.ReactNode;
  background?: string;
  accent?: string;
  style?: React.CSSProperties;
}> = ({ delay, children, background = COLORS.paper, accent, style }) => {
  const p = useEnter(delay, "pop");
  return (
    <div
      style={{
        position: "relative",
        backgroundColor: background,
        border: CARD.border,
        boxShadow: CARD.shadow,
        borderRadius: CARD.radius,
        padding: "36px 40px",
        borderLeft: accent ? `14px solid ${accent}` : CARD.border,
        ...popStyle(p),
        ...style,
      }}
    >
      <Sfx name="pop" at={delay} />
      {children}
    </div>
  );
};

export const ToneTag: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <span
    style={{
      display: "inline-block",
      fontFamily: "'JetBrains Mono', monospace",
      fontWeight: 700,
      fontSize: 24,
      letterSpacing: 2,
      color: COLORS.paper,
      backgroundColor: color,
      border: CARD.border,
      padding: "6px 12px",
    }}
  >
    {text}
  </span>
);
