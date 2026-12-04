// Boîte à outils pour les animations « Construis-le » (SVG, viewBox 880x820).
import { interpolate, spring } from "remotion";
import { COLORS } from "../theme";

export const W = 880;
export const H = 820;
export const INK = COLORS.ink;
export const FPS = 30;

export type StageProps = {
  /** 0 = accroche, 1..N = étapes, N+1 = finale */
  step: number;
  /** frame dans la scène */
  f: number;
  /** durée de la scène en frames */
  dur: number;
};

export const sp = (f: number, delay = 0, config: Parameters<typeof spring>[0]["config"] = { damping: 16, stiffness: 170 }) =>
  spring({ frame: f - delay, fps: FPS, config });

export const lin = (f: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(f, [from, to], [a, b], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** Pseudo-aléatoire déterministe (rendu identique à chaque image). */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

export const Ground: React.FC<{ y?: number }> = ({ y = 720 }) => (
  <g>
    <line x1={40} x2={W - 40} y1={y} y2={y} stroke={INK} strokeWidth={4} />
    {Array.from({ length: 20 }, (_, i) => (
      <line key={i} x1={50 + i * 40} x2={30 + i * 40} y1={y + 4} y2={y + 22} stroke={INK} strokeWidth={2} opacity={0.35} />
    ))}
  </g>
);

/** Puce finale en boîtier (corps noir, broches cuivre, die visible). */
export const ChipIcon: React.FC<{ x: number; y: number; size: number; shine?: number }> = ({ x, y, size, shine = -1 }) => {
  const s = size;
  const pins = 6;
  const pin = Array.from({ length: pins }, (_, i) => -s / 2 + (s / (pins + 1)) * (i + 1));
  return (
    <g transform={`translate(${x} ${y})`}>
      {pin.map((p, i) => (
        <g key={i} fill={COLORS.tournant} stroke={INK} strokeWidth={3}>
          <rect x={p - s * 0.035} y={-s / 2 - s * 0.14} width={s * 0.07} height={s * 0.16} />
          <rect x={p - s * 0.035} y={s / 2 - s * 0.02} width={s * 0.07} height={s * 0.16} />
          <rect y={p - s * 0.035} x={-s / 2 - s * 0.14} height={s * 0.07} width={s * 0.16} />
          <rect y={p - s * 0.035} x={s / 2 - s * 0.02} height={s * 0.07} width={s * 0.16} />
        </g>
      ))}
      <rect x={-s / 2 + 8} y={-s / 2 + 8} width={s} height={s} rx={s * 0.06} fill={INK} />
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.06} fill="#26262B" stroke={INK} strokeWidth={4} />
      <rect x={-s * 0.3} y={-s * 0.3} width={s * 0.6} height={s * 0.6} fill="#3B3B44" stroke="#5A5A66" strokeWidth={3} />
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i} stroke="#6B6B78" strokeWidth={2}>
          <line x1={-s * 0.3} x2={s * 0.3} y1={-s * 0.3 + (s * 0.6 * (i + 1)) / 5} y2={-s * 0.3 + (s * 0.6 * (i + 1)) / 5} />
          <line y1={-s * 0.3} y2={s * 0.3} x1={-s * 0.3 + (s * 0.6 * (i + 1)) / 5} x2={-s * 0.3 + (s * 0.6 * (i + 1)) / 5} />
        </g>
      ))}
      <circle cx={-s * 0.36} cy={-s * 0.36} r={s * 0.04} fill={COLORS.bg} opacity={0.7} />
      {shine >= 0 && shine <= 1 ? (
        <g clipPath="url(#chipClip)">
          <rect
            x={-s + shine * s * 2.2}
            y={-s}
            width={s * 0.18}
            height={s * 2}
            fill="#FFFFFF"
            opacity={0.25}
            transform="rotate(25)"
          />
        </g>
      ) : null}
      <defs>
        <clipPath id="chipClip">
          <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.06} />
        </clipPath>
      </defs>
    </g>
  );
};
