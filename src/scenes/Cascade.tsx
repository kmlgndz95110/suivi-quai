import { AbsoluteFill } from "remotion";
import { Lines } from "../components/Lines";
import { ease, fmt, lerp, pop } from "../lib/math";
import { BODY, C, DISPLAY, H, W } from "../lib/theme";
import type { TimelineData } from "../lib/types";

const TOP = 560, BOTTOM = 1300, XL = 102, XR = 700;
// Même impulsion à chaque maillon : seule l'amplitude change (sur-commande, puis contrecoup).
const wave = (k: number) => Math.exp(-(((k - 0.45) / 0.1) ** 2)) - 0.42 * Math.exp(-(((k - 0.72) / 0.1) ** 2)) + 0.14 * Math.exp(-(((k - 0.92) / 0.07) ** 2));

export const Cascade: React.FC<{ t: number; data: TimelineData }> = ({ t, data }) => {
  const c = data.scenes.cascade;
  if (!c || t < c.from || t > c.to) return null;
  const vis = ease(t, c.from + 0.1, c.from + 0.6) * (1 - ease(t, c.to - 0.5, c.to - 0.05));
  const max = Math.max(...c.levels.map((l) => l.value));
  // Hauteur de rangée proportionnelle à l'amplitude, avec un minimum lisible.
  const w = c.levels.map((l) => 0.45 + l.value / max), sum = w.reduce((a, b) => a + b, 0);
  let acc = TOP;
  const rows = w.map((k) => { const h = (k / sum) * (BOTTOM - TOP); acc += h; return { top: acc - h, h }; });
  const amp = Math.min(...rows.map((r, i) => (r.h * 0.62) / (c.levels[i].value / max)));
  return (
    <AbsoluteFill style={{ opacity: vis, transform: `scale(${0.96 + 0.04 * ease(t, c.from, c.from + 0.8) + 0.018 * lerp(t, [c.from, c.to], [0, 1])})`, transformOrigin: "540px 900px" }}>
      <div style={{ position: "absolute", left: 98, top: 326 }}>
        <Lines t={t} size={84} lines={[{ text: c.title, at: c.from + 0.35 }, { text: c.subtitle, small: true, at: c.from + 0.6 }]} />
      </div>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <filter id="cg" filterUnits="userSpaceOnUse" x="0" y="400" width={W} height="1000"><feGaussianBlur stdDeviation="13" /></filter>
          {rows.map((r, i) => <linearGradient key={i} id={`cw${i}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={r.top} y2={r.top + r.h * 0.74}><stop offset="0" stopColor={C.tension} stopOpacity=".42" /><stop offset="1" stopColor={C.tension} stopOpacity="0" /></linearGradient>)}
        </defs>
        {rows.map((r, i) => {
          const l = c.levels[i], base = r.top + r.h * 0.74, a = (l.value / max) * amp;
          const p = ease(t, l.at, l.at + 1.1), on = pop(t, l.at, 18, 130), end = XL + (XR - XL) * p;
          let d = "";
          for (let x = XL; x <= end; x += 3) d += `${d ? "L" : "M"}${x} ${(base - a * wave((x - XL) / (XR - XL)) * (1 + 0.035 * Math.sin(t * 5 - i))).toFixed(2)}`;
          const n = l.value * ease(t, l.at, l.at + 0.8);
          return (
            <g key={i}>
              <line x1={XL} x2={954} y1={base} y2={base} stroke={C.muted} strokeOpacity={0.12 + 0.2 * Math.min(1, on)} strokeWidth={1.5} strokeDasharray="3 8" />
              {p > 0.01 ? <>
                <path d={`${d}L${end} ${base}L${XL} ${base}Z`} fill={`url(#cw${i})`} />
                <path d={d} fill="none" stroke={C.tension} strokeWidth={12} opacity={0.5} filter="url(#cg)" />
                <path d={d} fill="none" stroke={C.tension} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
              </> : null}
              <g opacity={Math.min(1, on)} transform={`translate(0 ${(1 - on) * 18})`}>
                <text data-safe={l.label} x={XL} y={base - 18} fontFamily={DISPLAY} fontWeight={600} fontSize={34} fill={C.text} stroke={C.bg} strokeWidth={7} paintOrder="stroke">{l.label}</text>
                <text data-safe={`${l.label} valeur`} x={954} y={base - 14} textAnchor="end" fontFamily={DISPLAY} fontWeight={700} fontSize={74 + 74 * (l.value / max)} letterSpacing="-0.05em" fill={C.text} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(n)}</text>
                <text x={954} y={base + 32} textAnchor="end" fontFamily={BODY} fontWeight={500} fontSize={24} fill={C.muted}>{c.unit}</text>
              </g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
