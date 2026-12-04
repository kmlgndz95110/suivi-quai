import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Timing } from "../types";
import { COLORS, FONTS, SAFE, VIDEO } from "../theme";

const GRID = 60;

export const EditorialBackground: React.FC<{ enseigne: string; timing: Timing; episode?: number; series?: string }> = ({
  enseigne,
  timing,
  episode,
  series = "HISTOIRE D'ENSEIGNE",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const intro = 1; // visible dès la 1re image

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      {/* Grille éditoriale légère, alignée sur la marge gauche */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${COLORS.grid} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.grid} 1px, transparent 1px)`,
          backgroundSize: `${GRID}px ${GRID}px`,
          backgroundPosition: `${SAFE.left}px ${SAFE.top}px`,
        }}
      />
      {/* Guides de colonnes (bords de la zone de contenu) */}
      {[SAFE.left, VIDEO.width - SAFE.right].map((x) => (
        <div
          key={x}
          style={{
            position: "absolute",
            left: x,
            top: 0,
            bottom: 0,
            width: 2,
            backgroundColor: COLORS.gridStrong,
          }}
        />
      ))}

      {/* En-tête éditorial */}
      <div
        style={{
          position: "absolute",
          top: SAFE.top,
          left: SAFE.left,
          right: SAFE.right,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: 2,
          color: COLORS.ink,
          opacity: intro,
          borderBottom: `2px solid ${COLORS.ink}`,
          paddingBottom: 12,
        }}
      >
        <span>{series}{episode ? ` · ÉP. ${String(episode).padStart(2, "0")}` : ""}</span>
        <span style={{ backgroundColor: COLORS.ink, color: COLORS.bg, padding: "4px 12px" }}>
          {enseigne.toUpperCase()}
        </span>
      </div>

      {/* Barre de progression par scène (au-dessus de la zone basse masquée) */}
      <div
        style={{
          position: "absolute",
          left: SAFE.left,
          right: SAFE.right,
          bottom: SAFE.bottom + 20,
          display: "flex",
          gap: 10,
          opacity: intro,
        }}
      >
        {timing.scenes.map(({ id, start: from, end: to }) => {
          const fill = interpolate(t, [from, to], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={id}
              style={{
                flex: to - from,
                height: 10,
                border: `2px solid ${COLORS.ink}`,
                backgroundColor: COLORS.paper,
              }}
            >
              <div style={{ width: `${fill * 100}%`, height: "100%", backgroundColor: COLORS.ink }} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
