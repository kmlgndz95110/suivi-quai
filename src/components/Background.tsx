import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, H, W } from "../lib/theme";
import { rand } from "../lib/math";

const STEP = 60;
export const Background: React.FC<{ t: number; duration: number }> = ({ t, duration }) => {
  const phase = (2 * Math.PI * t) / duration; // périodique => boucle propre
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(900px 760px at ${540 + 90 * Math.sin(phase)}px ${820 + 60 * Math.cos(phase)}px, rgba(56,100,150,.17), transparent 72%)` }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <g stroke={C.grid} strokeOpacity={0.35} strokeWidth={1}>
          {Array.from({ length: 19 }, (_, i) => <line key={i} x1={i * STEP} x2={i * STEP} y1={0} y2={H} />)}
          {Array.from({ length: 33 }, (_, i) => <line key={i} y1={i * STEP} y2={i * STEP} x1={0} x2={W} />)}
        </g>
        <g stroke={C.muted} strokeOpacity={0.22} strokeWidth={1.5}>
          {Array.from({ length: 129 }, (_, i) => {
            const l = i % 4 === 0 ? 16 : 7;
            return <path key={i} d={`M0 ${i * 15}h${l}M${W} ${i * 15}h${-l}`} />;
          })}
          {[4, 9, 14].flatMap((c) => [6, 13, 20, 27].map((r) => <path key={`${c}-${r}`} d={`M${c * STEP - 6} ${r * STEP}h12M${c * STEP} ${r * STEP - 6}v12`} />))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Vignettage + grain, au-dessus de tout. Grain renouvelé à 20 i/s (cadence « pellicule »). */
export const Finish: React.FC<{ frame: number }> = ({ frame }) => {
  const g = Math.floor(frame / 3);
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 92% 72% at 50% 47%, transparent 60%, rgba(2,4,8,.62) 100%)" }} />
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.03 }}>
        <Img src={staticFile("grain.png")} style={{ display: "none" }} />
        <div style={{ position: "absolute", inset: -512, backgroundImage: `url(${staticFile("grain.png")})`, transform: `translate(${Math.floor(rand(g) * 512)}px, ${Math.floor(rand(g + 999) * 512)}px)` }} />
      </AbsoluteFill>
    </>
  );
};
