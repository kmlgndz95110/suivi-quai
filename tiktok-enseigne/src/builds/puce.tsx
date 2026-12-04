// Animation « Fabrique une puce » : une scène SVG par étape (0 = accroche, 9 = finale).
import { COLORS } from "../theme";
import { ChipIcon, Ground, H, INK, StageProps, W, ease, lin, rand, sp } from "./kit";

const SAND = ["#E9C46A", "#DDB25A", "#F1D58C", "#CFA24A"];
const UV = "#6D28D9";
const COPPER = COLORS.tournant;

/* ---------- éléments réutilisés ---------- */

type Grain = { x: number; y: number; c: string; r: number };
const GRAINS: Grain[] = Array.from({ length: 130 }, (_, i) => {
  const u = rand(i + 1) * 2 - 1;
  const x = u * Math.abs(u) * 280;
  const top = 700 - 250 * (1 - (x / 300) ** 2);
  const y = top + rand(i + 77) * (700 - top) - 10;
  return { x, y, c: SAND[i % SAND.length], r: 9 + rand(i + 5) * 4 };
}).sort((a, b) => b.y - a.y);

const SandPile: React.FC<{ cx: number; scale?: number; f: number; fall?: boolean; keep?: number }> = ({ cx, scale = 1, f, fall = false, keep = 1 }) => (
  <g transform={`translate(${cx} ${720 - 720 * scale}) scale(${scale})`}>
    {GRAINS.slice(0, Math.ceil(GRAINS.length * keep)).map((g, i) => {
      const p = fall ? sp(f, i * 0.22, { damping: 12, stiffness: 190 }) : 1;
      const y = g.y - (1 - p) * 760;
      return <circle key={i} cx={g.x} cy={y} r={g.r} fill={g.c} stroke={INK} strokeWidth={2.5} opacity={p > 0.02 ? 1 : 0} />;
    })}
  </g>
);

const Nugget: React.FC<{ x: number; y: number; s: number; seed: number }> = ({ x, y, s, seed }) => {
  const pts = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2;
    const r = s * (0.7 + rand(seed + i) * 0.4);
    return `${x + Math.cos(a) * r},${y + Math.sin(a) * r * 0.8}`;
  }).join(" ");
  return (
    <g>
      <polygon points={pts} fill="#9CA3AF" stroke={INK} strokeWidth={3} />
      <circle cx={x - s * 0.25} cy={y - s * 0.2} r={s * 0.18} fill="#E5E7EB" />
    </g>
  );
};

const MetalGradient: React.FC<{ id: string; vertical?: boolean; shift?: number }> = ({ id, vertical, shift = 0 }) => (
  <linearGradient id={id} x1="0" y1="0" x2={vertical ? "0" : "1"} y2={vertical ? "1" : "0"}>
    <stop offset="0" stopColor="#5B616B" />
    <stop offset={`${0.35 + shift * 0.3}`} stopColor="#D7DBE0" />
    <stop offset={`${0.45 + shift * 0.3}`} stopColor="#F3F4F6" />
    <stop offset="1" stopColor="#5B616B" />
  </linearGradient>
);

const Wafer: React.FC<{ cx: number; cy: number; r: number; rot: number }> = ({ cx, cy, r, rot }) => (
  <g>
    <defs>
      <linearGradient id="waferG" x1="0" y1="0" x2="1" y2="1" gradientTransform={`rotate(${rot} .5 .5)`}>
        <stop offset="0" stopColor="#8E96A3" />
        <stop offset="0.45" stopColor="#E6E9EE" />
        <stop offset="0.55" stopColor="#C4B5FD" />
        <stop offset="0.65" stopColor="#E6E9EE" />
        <stop offset="1" stopColor="#7B8391" />
      </linearGradient>
    </defs>
    <circle cx={cx + 7} cy={cy + 7} r={r} fill={INK} />
    <circle cx={cx} cy={cy} r={r} fill="url(#waferG)" stroke={INK} strokeWidth={4} />
    <path d={`M ${cx - r * 0.18} ${cy + r * 0.985} L ${cx + r * 0.18} ${cy + r * 0.985}`} stroke={INK} strokeWidth={6} />
  </g>
);

const DieGrid: React.FC<{ cx: number; cy: number; r: number; reveal: number; color?: string; cell?: number }> = ({
  cx,
  cy,
  r,
  reveal,
  color = "#2E2A4F",
  cell = 46,
}) => {
  const n = Math.ceil((r * 2) / cell);
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = cx - r + i * cell + 3;
      const y = cy - r + j * cell + 3;
      const mx = x + cell / 2 - cx;
      const my = y + cell / 2 - cy;
      if (Math.hypot(mx, my) > r - cell * 0.75) continue;
      const shown = (y - (cy - r)) / (r * 2) < reveal;
      if (!shown) continue;
      cells.push(<rect key={`${i}-${j}`} x={x} y={y} width={cell - 6} height={cell - 6} fill={color} opacity={0.85} />);
    }
  }
  return <g>{cells}</g>;
};

/* ---------- scènes ---------- */

const Hook: React.FC<StageProps> = ({ f }) => {
  const chip = sp(f, 16, { damping: 10, stiffness: 150 });
  const arrow = lin(f, 6, 26);
  return (
    <g>
      <Ground />
      <SandPile cx={210} scale={0.55} f={f} />
      <text x={210} y={770} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={30} fill={INK}>
        SABLE
      </text>
      <path
        d="M 360 560 C 430 470, 500 470, 560 540"
        fill="none"
        stroke={INK}
        strokeWidth={8}
        strokeDasharray="300"
        strokeDashoffset={300 * (1 - arrow)}
        strokeLinecap="round"
      />
      <polygon points="560,540 532,532 552,512" fill={INK} opacity={arrow > 0.95 ? 1 : 0} />
      <g transform={`translate(680 540) scale(${chip}) rotate(${(1 - chip) * -30 + Math.sin(f / 9) * 3})`}>
        <ChipIcon x={0} y={0} size={210} shine={lin(f, 30, 60)} />
      </g>
      <text x={680} y={770} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={30} fill={INK} opacity={chip}>
        PUCE
      </text>
    </g>
  );
};

const Step1: React.FC<StageProps> = ({ f }) => (
  <g>
    <Ground />
    <SandPile cx={440} f={f} fall />
    {/* loupe sur un grain */}
    <g opacity={lin(f, 20, 28)} transform={`translate(700 230) scale(${0.6 + 0.4 * sp(f, 20)})`}>
      <circle r={95} fill={COLORS.paper} stroke={INK} strokeWidth={8} />
      <line x1={-68} y1={68} x2={-140} y2={140} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={-45 + (i % 3) * 45} cy={-45 + Math.floor(i / 3) * 45} r={i % 2 ? 11 : 17} fill={i % 2 ? COLORS.crise : "#9CA3AF"} stroke={INK} strokeWidth={2} />
      ))}
      <text y={135} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={26} fill={INK}>
        Si + O₂
      </text>
    </g>
  </g>
);

const Step2: React.FC<StageProps> = ({ f, dur }) => {
  const p = f / dur;
  const glow = 0.6 + 0.4 * Math.sin(f / 4);
  const nuggets = Math.floor(lin(f, dur * 0.25, dur * 0.85, 0, 9));
  return (
    <g>
      <Ground />
      <SandPile cx={140} scale={0.45} f={f} keep={1 - ease(p * 1.3) * 0.85} />
      {/* flux de grains vers le four */}
      {Array.from({ length: 10 }, (_, i) => {
        const t = ((f * 0.04 + i / 10) % 1) * (p < 0.8 ? 1 : 0);
        const x = 190 + t * 150;
        const y = 560 - Math.sin(t * Math.PI) * 180 - t * 60;
        return t > 0 ? <circle key={i} cx={x} cy={y} r={9} fill={SAND[i % 4]} stroke={INK} strokeWidth={2} /> : null;
      })}
      {/* four */}
      <g>
        <rect x={348} y={318} width={230} height={402} fill={INK} />
        <rect x={340} y={310} width={230} height={402} fill="#E5E1D8" stroke={INK} strokeWidth={5} />
        <rect x={380} y={420} width={150} height={150} fill={COLORS.crise} stroke={INK} strokeWidth={5} opacity={0.55 + 0.45 * glow} />
        <rect x={395} y={435} width={120} height={120} fill={COLORS.tournant} opacity={0.5 * glow} />
        <rect x={420} y={250} width={70} height={60} fill="#E5E1D8" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M ${430 + i * 25} 240 q 12 -25 0 -50 q -12 -25 0 -50`}
            fill="none"
            stroke={INK}
            strokeWidth={4}
            opacity={0.25 + 0.25 * Math.sin(f / 5 + i)}
            transform={`translate(0 ${-((f * 1.5 + i * 15) % 30)})`}
          />
        ))}
        <text x={455} y={660} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={28} fill={INK}>
          FOUR
        </text>
      </g>
      {/* silicium purifié */}
      {Array.from({ length: nuggets }, (_, i) => (
        <g key={i} transform={`translate(0 ${(1 - sp(f, dur * 0.25 + i * (dur * 0.6) / 9)) * -120})`}>
          <Nugget x={690 + (i % 3) * 62 - (Math.floor(i / 3) % 2) * 30} y={690 - Math.floor(i / 3) * 52} s={34} seed={i * 11} />
        </g>
      ))}
    </g>
  );
};

const Step3: React.FC<StageProps> = ({ f, dur }) => {
  const grow = ease(lin(f, 8, dur - 10));
  const surface = 600;
  const h = 40 + 400 * grow;
  const top = surface - h;
  const shift = (Math.sin(f / 6) + 1) / 2;
  return (
    <g>
      <defs>
        <MetalGradient id="ingotG" shift={shift} />
        <radialGradient id="melt" cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#FDE68A" />
          <stop offset="0.5" stopColor={COLORS.tournant} />
          <stop offset="1" stopColor={COLORS.crise} />
        </radialGradient>
      </defs>
      {/* tige de tirage */}
      <line x1={440} y1={0} x2={440} y2={top} stroke={INK} strokeWidth={10} />
      {/* lingot */}
      <rect x={358} y={top + 6} width={180} height={h} fill={INK} />
      <path d={`M 350 ${top + 30} Q 440 ${top - 40} 530 ${top + 30} L 530 ${surface} L 350 ${surface} Z`} fill="url(#ingotG)" stroke={INK} strokeWidth={5} />
      {Array.from({ length: Math.floor(h / 40) }, (_, i) => (
        <line key={i} x1={356} x2={524} y1={surface - 20 - i * 40} y2={surface - 20 - i * 40} stroke="#FFFFFF" strokeWidth={2} opacity={0.35} />
      ))}
      {/* creuset */}
      <path d="M 230 560 L 650 560 L 610 720 L 270 720 Z" fill={INK} transform="translate(7 7)" />
      <ellipse cx={440} cy={surface} rx={200} ry={36} fill="url(#melt)" stroke={INK} strokeWidth={4} />
      <path d="M 230 560 L 650 560 L 610 720 L 270 720 Z" fill="#E5E1D8" stroke={INK} strokeWidth={5} />
      <ellipse cx={440} cy={566} rx={205} ry={26} fill="url(#melt)" stroke={INK} strokeWidth={4} />
      <rect x={358} y={566 - 10} width={164} height={14} fill="url(#ingotG)" />
      {[0, 1, 2, 3].map((i) => {
        const t = ((f + i * 8) % 32) / 32;
        return <circle key={i} cx={300 + i * 95} cy={566 - t * 14} r={5 + t * 6} fill="#FDE68A" opacity={1 - t} />;
      })}
      {/* ondes de chaleur */}
      {[0, 1].map((i) => (
        <path
          key={i}
          d={`M ${250 + i * 330} 520 q 14 -26 0 -52 q -14 -26 0 -52`}
          fill="none"
          stroke={COLORS.crise}
          strokeWidth={5}
          opacity={0.5 + 0.3 * Math.sin(f / 4 + i)}
        />
      ))}
      <text x={440} y={780} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={28} fill={INK}>
        SILICIUM EN FUSION
      </text>
    </g>
  );
};

const Step4: React.FC<StageProps> = ({ f, dur }) => {
  const saw = lin(f, 4, dur * 0.5);
  const sawX = 150 + saw * 600;
  const cuts = 9;
  const wafer = sp(f, dur * 0.5, { damping: 13, stiffness: 140 });
  return (
    <g>
      <defs>
        <MetalGradient id="ingotH" vertical />
      </defs>
      <g opacity={1 - 0.45 * wafer} transform={`translate(0 ${-60 * wafer})`}>
        {Array.from({ length: cuts + 1 }, (_, i) => {
          const x0 = 150 + (i * 600) / (cuts + 1);
          const w = 600 / (cuts + 1);
          const cut = sawX > x0 + w;
          const off = cut ? (i - cuts / 2) * 6 * Math.min(1, (sawX - x0 - w) / 60) : 0;
          return (
            <g key={i} transform={`translate(${off} 0)`}>
              <rect x={x0} y={250} width={w} height={180} fill="url(#ingotH)" stroke={INK} strokeWidth={3} />
            </g>
          );
        })}
        <ellipse cx={754 + (cuts / 2) * 6 * Math.min(1, saw * 2)} cy={340} rx={26} ry={90} fill="#D7DBE0" stroke={INK} strokeWidth={4} />
        {saw < 1 ? (
          <g>
            <line x1={sawX} x2={sawX} y1={200} y2={480} stroke={COLORS.crise} strokeWidth={6} />
            <circle cx={sawX} cy={200} r={14} fill={INK} />
            <circle cx={sawX} cy={480} r={14} fill={INK} />
            {Array.from({ length: 5 }, (_, i) => (
              <circle key={i} cx={sawX + (rand(f + i) - 0.5) * 50} cy={430 + rand(f * 3 + i) * 50} r={4} fill="#9CA3AF" />
            ))}
          </g>
        ) : null}
      </g>
      <g transform={`translate(440 590) scale(${wafer})`}>
        <Wafer cx={0} cy={0} r={170} rot={f * 3} />
      </g>
      <text x={440} y={808} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={28} fill={INK} opacity={wafer}>
        WAFER
      </text>
    </g>
  );
};

const Step5: React.FC<StageProps> = ({ f, dur }) => {
  const on = lin(f, 6, 14);
  const reveal = lin(f, 14, dur - 8);
  const pulse = 0.18 + 0.08 * Math.sin(f / 3);
  const scanY = 330 + reveal * 500;
  return (
    <g>
      <defs>
        <clipPath id="waferClip">
          <circle cx={440} cy={580} r={230} />
        </clipPath>
      </defs>
      {/* source UV */}
      <rect x={316} y={16} width={260} height={84} fill={INK} />
      <rect x={310} y={10} width={260} height={84} fill="#E5E1D8" stroke={INK} strokeWidth={5} />
      <text x={440} y={64} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={26} fill={INK}>
        SOURCE UV
      </text>
      {/* faisceau */}
      <polygon points="360,94 520,94 670,580 210,580" fill={UV} opacity={pulse * on} />
      {/* masque */}
      <rect x={250} y={206} width={380} height={30} fill={INK} transform="translate(6 6)" />
      <rect x={250} y={206} width={380} height={30} fill="#F3F0FF" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={262 + i * 30} y={213} width={16} height={16} fill={INK} />
      ))}
      <text x={650} y={230} fontFamily="JetBrains Mono" fontWeight={700} fontSize={24} fill={INK}>
        MASQUE
      </text>
      {/* wafer + motifs */}
      <Wafer cx={440} cy={580} r={230} rot={0} />
      <g clipPath="url(#waferClip)">
        <DieGrid cx={440} cy={580} r={230} reveal={reveal} color={UV} />
        <rect x={200} y={scanY - 4} width={480} height={8} fill="#FFFFFF" opacity={on * (reveal < 1 ? 0.9 : 0)} />
      </g>
    </g>
  );
};

const Step6: React.FC<StageProps> = ({ f, dur }) => {
  const zoom = sp(f, 0, { damping: 15, stiffness: 120 });
  const n = 7;
  const cell = 74;
  const x0 = 440 - (n * cell) / 2;
  const y0 = 430 - (n * cell) / 2;
  return (
    <g transform={`translate(440 430) scale(${0.15 + 0.85 * zoom}) translate(-440 -430)`}>
      <rect x={x0 - 14} y={y0 - 14} width={n * cell + 28} height={n * cell + 28} fill={INK} transform="translate(8 8)" />
      <rect x={x0 - 14} y={y0 - 14} width={n * cell + 28} height={n * cell + 28} fill="#2E2A4F" stroke={INK} strokeWidth={5} />
      {Array.from({ length: n * n }, (_, k) => {
        const i = k % n;
        const j = Math.floor(k / n);
        const land = 10 + rand(k + 3) * (dur - 30);
        const t = lin(f, land - 12, land);
        const done = f >= land;
        const cx = x0 + i * cell + cell / 2;
        const cy = y0 + j * cell + cell / 2;
        return (
          <g key={k}>
            <rect x={cx - 24} y={cy - 24} width={48} height={48} fill="#4C4778" />
            {done ? (
              <g transform={`translate(${cx} ${cy}) scale(${sp(f, land, { damping: 9, stiffness: 200 })})`}>
                <rect x={-22} y={-8} width={44} height={16} fill={COLORS.succes} stroke={INK} strokeWidth={2} />
                <rect x={-5} y={-22} width={10} height={44} fill="#D7DBE0" stroke={INK} strokeWidth={2} />
              </g>
            ) : null}
            {t > 0 && t < 1 ? <line x1={cx} x2={cx} y1={cy - 180 * (1 - t) - 40} y2={cy - 180 * (1 - t)} stroke={COLORS.tournant} strokeWidth={6} strokeLinecap="round" /> : null}
          </g>
        );
      })}
      <text x={440} y={y0 + n * cell + 70} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={28} fill={INK} opacity={zoom}>
        ZOOM × 1 000 000
      </text>
    </g>
  );
};

/* projection isométrique */
const iso = (x: number, y: number, z: number) => [440 + (x - y) * 0.87, 520 + (x + y) * 0.5 - z] as const;
const poly = (pts: (readonly [number, number])[]) => pts.map((p) => p.join(",")).join(" ");

const Slab: React.FC<{ z: number; t: number; top: string; side: string; lines?: "x" | "y"; s?: number; dots?: boolean }> = ({
  z,
  t,
  top,
  side,
  lines,
  s = 230,
  dots,
}) => {
  const a = -s / 2;
  const b = s / 2;
  const topFace = poly([iso(a, a, z + t), iso(b, a, z + t), iso(b, b, z + t), iso(a, b, z + t)]);
  const right = poly([iso(b, a, z + t), iso(b, b, z + t), iso(b, b, z), iso(b, a, z)]);
  const left = poly([iso(a, b, z + t), iso(b, b, z + t), iso(b, b, z), iso(a, b, z)]);
  return (
    <g strokeLinejoin="round">
      <polygon points={left} fill={side} stroke={INK} strokeWidth={3} />
      <polygon points={right} fill={side} stroke={INK} strokeWidth={3} opacity={0.85} />
      <polygon points={topFace} fill={top} stroke={INK} strokeWidth={3} />
      {lines
        ? Array.from({ length: 7 }, (_, i) => {
            const k = a + ((i + 1) * s) / 8;
            const [p1, p2] = lines === "x" ? [iso(a + 8, k, z + t), iso(b - 8, k, z + t)] : [iso(k, a + 8, z + t), iso(k, b - 8, z + t)];
            return <line key={i} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={COPPER} strokeWidth={6} strokeLinecap="round" />;
          })
        : null}
      {dots
        ? Array.from({ length: 25 }, (_, i) => {
            const [x, y] = iso(a + 23 + (i % 5) * 46, a + 23 + Math.floor(i / 5) * 46, z + t);
            return <ellipse key={i} cx={x} cy={y} rx={10} ry={6} fill={COLORS.succes} stroke={INK} strokeWidth={1.5} />;
          })
        : null}
    </g>
  );
};

const Step7: React.FC<StageProps> = ({ f, dur }) => {
  const layers = 6;
  return (
    <g>
      <Slab z={0} t={40} top="#4C4778" side="#2E2A4F" dots />
      {Array.from({ length: layers }, (_, i) => {
        const d = 6 + (i * (dur - 30)) / layers;
        const p = sp(f, d, { damping: 13, stiffness: 160 });
        const z = 40 + i * 34;
        return (
          <g key={i} transform={`translate(0 ${-(1 - p) * 400})`} opacity={p > 0.01 ? 1 : 0}>
            <Slab z={z} t={18} top="#F4E3C3" side="#C9A56A" lines={i % 2 ? "x" : "y"} />
          </g>
        );
      })}
      <text x={440} y={790} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={28} fill={INK}>
        COUCHES DE CUIVRE
      </text>
    </g>
  );
};

const Step8: React.FC<StageProps> = ({ f, dur }) => {
  const pop = lin(f, 4, dur * 0.42);
  const fly = ease(pop);
  const dieX = 200 + (440 - 200) * fly;
  const dieY = 230 + (560 - 230) * fly - Math.sin(fly * Math.PI) * 180;
  const dieS = 40 + 120 * fly;
  const pkg = sp(f, dur * 0.12);
  const lid = sp(f, dur * 0.55, { damping: 12, stiffness: 180 });
  const ok = sp(f, dur * 0.75, { damping: 9, stiffness: 200 });
  return (
    <g>
      <defs>
        <clipPath id="w8">
          <circle cx={200} cy={230} r={150} />
        </clipPath>
      </defs>
      <Wafer cx={200} cy={230} r={150} rot={0} />
      <g clipPath="url(#w8)">
        <DieGrid cx={200} cy={230} r={150} reveal={1} color="#2E2A4F" cell={40} />
      </g>
      {/* boîtier */}
      <g opacity={pkg} transform={`translate(440 560) scale(${0.6 + 0.4 * pkg})`}>
        <ChipIcon x={0} y={0} size={260} shine={lid > 0.9 ? lin(f, dur * 0.65, dur * 0.95) : -1} />
        {lid < 0.98 ? <rect x={-130} y={-130} width={260} height={260} rx={16} fill="#3A3A40" opacity={1 - lid} /> : null}
      </g>
      {/* die qui vole */}
      {lid < 0.5 ? (
        <g>
          <rect x={dieX - dieS / 2 + 5} y={dieY - dieS / 2 + 5} width={dieS} height={dieS} fill={INK} />
          <rect x={dieX - dieS / 2} y={dieY - dieS / 2} width={dieS} height={dieS} fill="#4C4778" stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {/* tampon TEST OK */}
      <g transform={`translate(700 330) rotate(-10) scale(${ok})`} opacity={ok > 0.01 ? 1 : 0}>
        <rect x={-120} y={-50} width={240} height={100} rx={12} fill={COLORS.paper} stroke={COLORS.succes} strokeWidth={8} />
        <path d="M -85 0 L -60 25 L -25 -20" fill="none" stroke={COLORS.succes} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <text x={30} y={14} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill={COLORS.succes}>
          OK
        </text>
      </g>
    </g>
  );
};

const CONFETTI = Array.from({ length: 80 }, (_, i) => ({
  x: rand(i + 400) * W,
  d: rand(i + 900) * 25,
  v: 6 + rand(i + 50) * 7,
  r: rand(i + 13) * 360,
  c: [COLORS.succes, COLORS.tournant, COLORS.crise, INK][i % 4],
  w: 12 + rand(i + 7) * 10,
}));

const Finale: React.FC<StageProps> = ({ f }) => {
  const pop = sp(f, 2, { damping: 9, stiffness: 160 });
  return (
    <g>
      <g transform={`translate(440 420) rotate(${f * 0.8})`} opacity={0.35}>
        {Array.from({ length: 16 }, (_, i) => (
          <polygon key={i} points="0,0 -45,-370 45,-370" fill={i % 2 ? COLORS.tournant : COLORS.succes} transform={`rotate(${i * 22.5})`} />
        ))}
      </g>
      <g transform={`translate(440 420) scale(${0.4 + 0.6 * pop}) rotate(${Math.sin(f / 10) * 4})`}>
        <ChipIcon x={0} y={0} size={300} shine={(f % 45) / 45} />
      </g>
      {CONFETTI.map((c, i) => {
        const t = Math.max(0, f - c.d);
        const y = -40 + t * c.v;
        if (y > H + 40 || t === 0) return null;
        return (
          <rect
            key={i}
            x={c.x + Math.sin(t / 8 + i) * 30}
            y={y}
            width={c.w}
            height={c.w * 0.5}
            fill={c.c}
            transform={`rotate(${c.r + t * 9} ${c.x} ${y})`}
          />
        );
      })}
    </g>
  );
};

const SCENES = [Hook, Step1, Step2, Step3, Step4, Step5, Step6, Step7, Step8, Finale];

export const PuceBuild: React.FC<StageProps> = (props) => {
  const Scene = SCENES[Math.min(props.step, SCENES.length - 1)];
  return <Scene {...props} />;
};
