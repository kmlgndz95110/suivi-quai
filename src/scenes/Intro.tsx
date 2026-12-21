import { AbsoluteFill } from "remotion";
import { Lines } from "../components/Lines";
import { ease, lerp, pop, rand } from "../lib/math";
import { C, DISPLAY, H, W } from "../lib/theme";
import type { TimelineData } from "../lib/types";

const CX = 540, CY = 930, IMPACT = 1.9;
const bank = (side: 1 | -1, off: number) => {
  let d = "";
  for (let y = -400; y <= 2300; y += 25) {
    const wob = Math.sin(y / 210 + off / 70) * (5 + off * 0.16) + Math.sin(y / 97 + side * 2 + off / 45) * (3 + off * 0.07);
    d += `${d ? "L" : "M"}${(CX + side * (152 + off + wob)).toFixed(1)} ${y}`;
  }
  return d;
};
const LEFT = bank(-1, 0), RIGHT = bank(1, 0);
const CONTOURS = [26, 58, 98, 146, 202, 266, 338].flatMap((o) => [bank(-1, o), bank(1, o)].map((d) => ({ d, o })));
const BOXES = ["#2F6B5B", "#3B4A5E", "#B7791F", "#54657B", "#24503F", "#7C4A2D", "#6B7C92"];

const Ship: React.FC = () => (
  <g>
    <path d="M-205 -24Q-212 0 -205 24L-188 31H150Q190 28 212 0Q190 -28 150 -31H-188Z" fill="#17463A" stroke="#8FB8A8" strokeWidth={1.5} />
    {Array.from({ length: 17 }, (_, c) => c === 4 ? null : Array.from({ length: 5 }, (_, r) => (
      <rect key={`${c}-${r}`} x={-180 + c * 19.4} y={-26 + r * 10.5} width={17.4} height={9} rx={1} fill={BOXES[Math.floor(rand(c * 7 + r * 3 + 1) * BOXES.length)]} />
    )))}
    <rect x={-102} y={-29} width={14} height={58} rx={2} fill="#E2E8F0" />
    <rect x={-99} y={-20} width={8} height={40} fill="#64748B" />
  </g>
);
const Small: React.FC<{ i: number }> = ({ i }) => (
  <g>
    <path d="M-15 38H15L17 -20Q12 -38 0 -48Q-12 -38 -17 -20Z" fill="#263447" stroke="#7C8DA3" strokeWidth={1.4} />
    {[0, 1, 2, 3].map((r) => <rect key={r} x={-11} y={-20 + r * 11} width={22} height={9} rx={1} fill={BOXES[(i + r * 2) % BOXES.length]} opacity={0.85} />)}
    <rect x={-12} y={27} width={24} height={6} fill="#CBD5E1" />
  </g>
);

const Canal: React.FC<{ t: number; callout?: { text: string; at: number } }> = ({ t, callout }) => {
  // Remontée du canal, puis pivot et impact contre les deux berges.
  const turn = ease(t, 0.55, IMPACT);
  const settle = t > IMPACT ? Math.sin((t - IMPACT) * 22) * Math.exp(-(t - IMPACT) * 6) * 2.2 : 0;
  const angle = -90 + 46 * turn + settle;
  const y = CY + 150 * (1 - ease(t, -0.8, IMPACT));
  const shake = t > IMPACT ? Math.sin((t - IMPACT) * 55) * Math.exp(-(t - IMPACT) * 7) * 9 : 0;
  const cp = callout ? pop(t, callout.at) : 0;
  const zoom = 1 + 0.09 * lerp(t, [0, 9.4], [0, 1]);
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="water" x1="0" x2="1"><stop offset="0" stopColor="#0E2A3F" /><stop offset=".5" stopColor="#0A1D2E" /><stop offset="1" stopColor="#0E2A3F" /></linearGradient>
        <filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16" /></filter>
        <clipPath id="canal"><path d={`${LEFT}L${RIGHT.slice(1).split("L").reverse().join("L")}Z`} /></clipPath>
      </defs>
      <g transform={`translate(${CX + shake} ${CY}) rotate(-9) scale(${zoom}) translate(${-CX} ${-CY})`}>
        {CONTOURS.map(({ d, o }, i) => <path key={i} d={d} fill="none" stroke="#B08D57" strokeOpacity={0.34 * Math.exp(-o / 190)} strokeWidth={1.4} />)}
        <path d={`${LEFT}L${RIGHT.slice(1).split("L").reverse().join("L")}Z`} fill="url(#water)" />
        <g clipPath="url(#canal)" stroke={C.cash} strokeWidth={1.4} fill="none">
          {Array.from({ length: 46 }, (_, i) => {
            const yy = ((i * 58 + t * 26) % 2668) - 340, x = 408 + rand(i) * 210, l = 22 + rand(i + 50) * 46;
            return <path key={i} d={`M${x} ${yy}q${l / 4} -6 ${l / 2} 0t${l / 2} 0`} strokeOpacity={0.13 + rand(i + 9) * 0.14} />;
          })}
        </g>
        <path d={LEFT} fill="none" stroke="#D6B27A" strokeOpacity={0.65} strokeWidth={2.5} />
        <path d={RIGHT} fill="none" stroke="#D6B27A" strokeOpacity={0.65} strokeWidth={2.5} />
        <path d={`M${CX} -300V2300`} stroke={C.text} strokeOpacity={0.12} strokeWidth={1.5} strokeDasharray="14 18" />

        {Array.from({ length: 12 }, (_, i) => {
          const south = i % 2 === 0, row = Math.floor(i / 4), lane = i % 4 < 2 ? -1 : 1;
          const p = pop(t, 2.3 + i * 0.42, 24, 38);
          const slot = CY + (south ? 1 : -1) * (268 + row * 122 + (lane > 0 ? 44 : 0));
          return <g key={i} opacity={Math.min(1, p * 3)} transform={`translate(${CX + lane * 62} ${slot + (south ? 1 : -1) * 520 * (1 - p)}) ${south ? "" : "rotate(180)"}`}><Small i={i} /></g>;
        })}

        {[0, 0.22, 0.44].map((d) => {
          const k = lerp(t, [IMPACT + d, IMPACT + d + 1.5], [0, 1]);
          return k > 0 && k < 1 ? <circle key={d} cx={CX} cy={CY} r={130 + 330 * (1 - (1 - k) ** 3)} fill="none" stroke={C.tension} strokeWidth={4 * (1 - k)} strokeOpacity={0.75 * (1 - k)} /> : null;
        })}
        <g transform={`translate(${CX} ${y}) rotate(${angle})`}>
          <path d="M-205 -31H150Q190 -28 212 0Q190 28 150 31H-205Z" fill={C.tension} opacity={0.42 * ease(t, IMPACT - 0.1, IMPACT + 0.3) * (0.8 + 0.2 * Math.sin(t * 5))} filter="url(#soft)" />
          <Ship />
          {callout && cp > 0 ? (
            <g opacity={Math.min(1, cp * 1.5)}>
              <path d={`M${-208 * cp} 62H${212 * cp}M${-208 * cp} 50v24M${212 * cp} 50v24`} stroke={C.text} strokeWidth={2.5} />
              <g transform="translate(2 62)">
                <rect x={-68} y={-25} width={136} height={50} rx={25} fill="#0B1220" stroke="rgba(248,250,252,.35)" />
                <text textAnchor="middle" y={11} fontFamily={DISPLAY} fontWeight={700} fontSize={32} fill={C.text}>{callout.text}</text>
              </g>
            </g>
          ) : null}
        </g>
      </g>
    </svg>
  );
};

export const Intro: React.FC<{ t: number; data: TimelineData }> = ({ t, data }) => {
  const { type, to, headlines, callout } = data.scenes.intro;
  const out = ease(t, to - 0.6, to);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      {type === "canal" ? <AbsoluteFill style={{ transform: `scale(${1 + 0.22 * out})` }}><Canal t={t} callout={callout} /></AbsoluteFill> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(7,10,15,.96) 0%, rgba(7,10,15,.9) 25%, rgba(7,10,15,0) 40%, rgba(7,10,15,0) 62%, rgba(7,10,15,.82) 75%, rgba(7,10,15,.96) 100%)" }} />
      {headlines.map((h, i) => t >= h.at && t < (headlines[i + 1]?.at ?? Infinity) ? (
        <div key={i} style={{ position: "absolute", left: 86, top: 328 }}>
          <Lines t={t} lines={h.lines.map((l) => ({ ...l, at: l.at ?? (h.at || undefined) }))} size={118} out={headlines[i + 1]?.at} />
        </div>
      ) : null)}
    </AbsoluteFill>
  );
};
