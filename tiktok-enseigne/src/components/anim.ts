import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SPRING } from "../theme";

/** Progression 0→1 d'une entrée animée (spring Remotion). */
export const useEnter = (delay: number, kind: keyof typeof SPRING = "smooth") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: SPRING[kind] });
};

/** Style d'entrée standard : glisse vers le haut + fondu. */
export const enterStyle = (p: number, distance = 60): React.CSSProperties => ({
  opacity: interpolate(p, [0, 0.6], [0, 1], { extrapolateRight: "clamp" }),
  transform: `translateY(${(1 - p) * distance}px)`,
});

/** Style « pop » pour les cartes : léger scale + ombre qui s'installe. */
export const popStyle = (p: number): React.CSSProperties => ({
  opacity: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
  transform: `translate(${(1 - Math.min(p, 1)) * 4}px, ${(1 - p) * 50}px) scale(${0.94 + 0.06 * p})`,
});

export const formatNumber = (value: number, decimals = 0) =>
  new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
    .format(value)
    .replace(/ /g, " ");
