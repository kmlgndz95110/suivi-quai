// Format « reel » : vrais plans filmés plein écran, vraie voix, sous-titres mot à mot.
// Règles appliquées : skills short-form-video (accroche à l'image 1, coupes irrégulières, punch-in,
// boucle) et caption-animation (mots calés sur la voix, mot actif surligné, contour épais).
import {
  AbsoluteFill,
  Html5Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { ReelData, ReelTiming, ReelWord } from "./types";
import { AUDIO, CARD, COLORS, FONTS, SAFE } from "./theme";
import { Sfx } from "./components/Sfx";

export type ReelVideoProps = { data: ReelData; timing: ReelTiming };

const FPS = 30;
const fr = (sec: number) => Math.round(sec * FPS);
const ACCENT = "#FFE14D";
const STROKE: React.CSSProperties = { WebkitTextStroke: "12px #000", paintOrder: "stroke fill" };

/* ---------- plans ---------- */
const Shot: React.FC<{ src: string; from: number; dur: number; zoom?: number; slug: string; index: number }> = ({
  src,
  from,
  dur,
  zoom = 1,
  slug,
  index,
}) => {
  const frame = useCurrentFrame();
  // Punch-in à la coupe (part de 118 %, se pose en 6 images) + dérive lente.
  const punch = spring({ frame, fps: FPS, config: { damping: 18, stiffness: 260, mass: 0.5 } });
  const drift = interpolate(frame, [0, dur], [1.04, 1.12]);
  const scale = zoom * drift * interpolate(punch, [0, 1], [1.18, 1]);
  const dir = index % 2 === 0 ? 1 : -1;
  const x = interpolate(frame, [0, dur], [0, 26 * dir]);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <OffthreadVideo
        src={staticFile(`broll/${slug}/${src}`)}
        startFrom={fr(from)}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translateX(${x}px) scale(${scale})`,
          filter: "contrast(1.08) saturate(1.18) brightness(0.96)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------- sous-titres ---------- */
type Page = { words: ReelWord[]; start: number; end: number };
const pagesOf = (words: ReelWord[], total: number): Page[] => {
  const pages: Page[] = [];
  let cur: ReelWord[] = [];
  const flush = () => {
    if (cur.length) pages.push({ words: cur, start: cur[0].start, end: 0 });
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (cur.length && (cur.length >= 3 || /[.,!?…]$/.test(prev.text) || w.start - prev.end > 0.28 || /^(Étape|Bravo)/.test(w.text)))
      flush();
    cur.push(w);
  });
  flush();
  pages.forEach((p, i) => (p.end = pages[i + 1]?.start ?? total));
  return pages;
};
const clean = (t: string) => t.replace(/[.,…]+$/g, "").toUpperCase();

const Captions: React.FC<{ words: ReelWord[]; total: number }> = ({ words, total }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const page = pagesOf(words, total).find((p) => t >= p.start - 0.04 && t < p.end);
  if (!page || page.words.every((w) => /^Bravo/.test(w.text))) return null;
  const pf = frame - fr(page.start);
  const pageIn = spring({ frame: pf, fps: FPS, config: { damping: 14, stiffness: 300, mass: 0.5 } });
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        right: SAFE.right,
        top: 1090,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "0 34px",
        transform: `scale(${interpolate(pageIn, [0, 1], [0.86, 1])})`,
      }}
    >
      {page.words.map((w, i) => {
        const wf = frame - fr(w.start);
        const p = spring({ frame: wf, fps: FPS, config: { damping: 11, stiffness: 320, mass: 0.45 } });
        const active = t >= w.start - 0.03 && t < (page.words[i + 1]?.start ?? page.end);
        const shown = wf >= -1;
        const isStep = /^(ÉTAPE|BRAVO)/.test(clean(w.text));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontFamily: FONTS.display,
              fontWeight: 900,
              fontSize: isStep ? 96 : 88,
              lineHeight: 1.08,
              letterSpacing: -1,
              color: active ? ACCENT : "#FFFFFF",
              ...STROKE,
              textShadow: "0 6px 0 rgba(0,0,0,0.55)",
              opacity: shown ? 1 : 0,
              transformOrigin: "50% 60%",
              transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px) scale(${interpolate(p, [0, 1], [0.6, 1]) * (active ? 1.08 : 1)}) rotate(${active ? -2 : 0}deg)`,
            }}
          >
            {clean(w.text)}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- habillage ---------- */
const Header: React.FC<{ data: ReelData; timing: ReelTiming }> = ({ data, timing }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const steps = timing.scenes.filter((s) => s.id.startsWith("step-"));
  const scene = timing.scenes.find((s) => t >= s.start && t < s.end) ?? timing.scenes[timing.scenes.length - 1];
  const n = scene.id.startsWith("step-") ? Number(scene.id.slice(5)) : 0;
  const label =
    scene.id === "hook" ? `${data.series} · ÉP. ${String(data.episode ?? 1).padStart(2, "0")}` : scene.id === "finale" ? "TERMINÉ ✓" : `ÉTAPE ${n}/${steps.length}`;
  const bg = scene.id === "finale" ? COLORS.succes : scene.id === "hook" ? COLORS.crise : COLORS.ink;
  const pop = spring({ frame: frame - fr(scene.start), fps: FPS, config: { damping: 12, stiffness: 300, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", top: SAFE.top - 10, left: SAFE.left, display: "flex", alignItems: "center", gap: 10 }}>
      <span
        style={{
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: 2,
          color: "#fff",
          background: bg,
          border: CARD.border,
          boxShadow: CARD.shadow,
          padding: "8px 18px",
          transform: `scale(${interpolate(pop, [0, 1], [1.25, 1])})`,
          transformOrigin: "left center",
        }}
      >
        {label}
      </span>
      {n > 0 || scene.id === "finale"
        ? steps.map((_, i) => (
            <span
              key={i}
              style={{
                width: 20,
                height: 20,
                border: CARD.border,
                boxShadow: "2px 2px 0 #111",
                background: scene.id === "finale" || i < n - 1 ? COLORS.succes : i === n - 1 ? ACCENT : "rgba(255,255,255,0.85)",
              }}
            />
          ))
        : null}
    </div>
  );
};

const HookTitle: React.FC<{ data: ReelData; end: number }> = ({ data, end }) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [fr(end) - 6, fr(end)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const parts = data.hook.title.split(/\*\*(.+?)\*\*/);
  const k = spring({ frame: frame - 8, fps: FPS, config: { damping: 12, stiffness: 260, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", top: 330, left: SAFE.left, right: SAFE.right, textAlign: "center", opacity: out }}>
      <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 112, lineHeight: 1.02, color: "#fff", ...STROKE, textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>
        {parts.map((p, i) =>
          i % 2 ? (
            <span key={i} style={{ color: ACCENT }}>
              {p.toUpperCase()}
            </span>
          ) : (
            <span key={i}>{p.toUpperCase()}</span>
          ),
        )}
      </div>
      <div
        style={{
          display: "inline-block",
          marginTop: 26,
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 40,
          letterSpacing: 3,
          color: COLORS.ink,
          background: ACCENT,
          border: CARD.border,
          boxShadow: CARD.shadow,
          padding: "8px 20px",
          transform: `scale(${k}) rotate(-3deg)`,
        }}
      >
        {data.hook.kicker}
      </div>
    </div>
  );
};

const Chip: React.FC<{ value: string; caption: string; dur: number }> = ({ value, caption, dur }) => {
  const frame = useCurrentFrame();
  const p = spring({ frame, fps: FPS, config: { damping: 11, stiffness: 280, mass: 0.5 } });
  const out = interpolate(frame, [dur - 5, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 560, left: SAFE.left, right: SAFE.right, display: "flex", justifyContent: "center", opacity: out }}>
      <div
        style={{
          background: COLORS.paper,
          border: `3px solid ${COLORS.ink}`,
          boxShadow: `8px 8px 0 ${COLORS.ink}`,
          padding: "16px 34px 14px",
          textAlign: "center",
          transform: `scale(${interpolate(p, [0, 1], [0.3, 1])}) rotate(${interpolate(p, [0, 1], [-8, -2])}deg)`,
        }}
      >
        <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 96, color: COLORS.ink, lineHeight: 1 }}>{value}</div>
        <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: COLORS.muted, marginTop: 8 }}>{caption}</div>
      </div>
    </div>
  );
};

const Bravo: React.FC = () => {
  const frame = useCurrentFrame();
  const p = spring({ frame, fps: FPS, config: { damping: 8, stiffness: 220, mass: 0.6 } });
  const shake = frame < 10 ? Math.sin(frame * 2.3) * (10 - frame) * 1.2 : 0;
  return (
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", transform: `translateX(${shake}px)` }}>
      <span
        style={{
          display: "inline-block",
          fontFamily: FONTS.display,
          fontWeight: 900,
          fontSize: 190,
          color: ACCENT,
          ...STROKE,
          WebkitTextStroke: "16px #000",
          textShadow: "0 12px 0 rgba(0,0,0,0.55)",
          transform: `scale(${interpolate(p, [0, 1], [0.2, 1])}) rotate(${interpolate(p, [0, 1], [-14, -4])}deg)`,
        }}
      >
        BRAVO !
      </span>
    </div>
  );
};

const Confetti: React.FC = () => {
  const frame = useCurrentFrame();
  const colors = [ACCENT, COLORS.succes, COLORS.crise, "#3B82F6", "#fff"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 70 }, (_, i) => {
        const r1 = (Math.sin(i * 91.7) + 1) / 2;
        const r2 = (Math.sin(i * 37.3 + 4) + 1) / 2;
        const vx = (r1 - 0.5) * 34;
        const vy = -26 - r2 * 22;
        const x = 540 + vx * frame;
        const y = 760 + vy * frame + 0.9 * frame * frame;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 18,
              height: 30,
              background: colors[i % colors.length],
              border: "2px solid #000",
              transform: `rotate(${frame * (8 + r1 * 20)}deg)`,
              opacity: interpolate(frame, [40, 60], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- composition ---------- */
export const ReelVideo: React.FC<ReelVideoProps> = ({ data, timing }) => {
  const { durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const shots = timing.shots;
  const finale = timing.scenes.find((s) => s.id === "finale");
  const hookEnd = timing.scenes[0].end;
  const question = timing.words.find((w) => /^Prochain/.test(w.text));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shots.map((s, i) => {
        const end = shots[i + 1]?.at ?? timing.total;
        const dur = Math.max(1, fr(end) - fr(s.at));
        return (
          <Sequence key={i} from={fr(s.at)} durationInFrames={dur} name={`plan ${i + 1} · ${s.src}`}>
            <Shot src={s.src} from={s.from} dur={dur} zoom={s.zoom} slug={data.slug} index={i} />
          </Sequence>
        );
      })}

      {/* dégradés de lisibilité */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.45) 70%, rgba(0,0,0,0.2) 100%)",
        }}
      />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 220px rgba(0,0,0,0.55)" }} />

      {/* flash blanc à chaque changement de scène */}
      {timing.scenes.slice(1).map((s) => {
        const o = interpolate(frame - fr(s.start), [0, 1, 5], [0, 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return o > 0 ? <AbsoluteFill key={s.id} style={{ background: "#fff", opacity: o }} /> : null;
      })}

      <Sequence durationInFrames={fr(hookEnd)} name="accroche">
        <HookTitle data={data} end={hookEnd} />
      </Sequence>
      {timing.chips.map((c, i) => {
        const next = timing.scenes.find((s) => s.start > c.at)?.start ?? timing.total;
        const dur = Math.max(10, fr(next) - fr(c.at));
        return (
          <Sequence key={i} from={fr(c.at)} durationInFrames={dur} name={`fiche ${c.value}`}>
            <Chip value={c.value} caption={c.caption} dur={dur} />
            <Sfx name="pop" at={0} />
          </Sequence>
        );
      })}
      {finale ? (
        <Sequence from={fr(finale.start)} name="bravo">
          <Bravo />
          <Confetti />
          <Sfx name="tada" at={2} />
          <Sfx name="confetti" at={2} />
        </Sequence>
      ) : null}
      <Header data={data} timing={timing} />
      <Captions words={timing.words} total={timing.total} />

      {/* son */}
      <Html5Audio src={staticFile(`voice/${data.slug}/voice.wav`)} volume={AUDIO.voice.volume} />
      {data.music !== false ? (
        <Html5Audio
          src={staticFile(`audio/music-${data.slug}.wav`)}
          volume={(f) =>
            0.13 * interpolate(f, [0, 6, durationInFrames - 12, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          }
        />
      ) : null}
      {timing.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={fr(s.start) - 3} volume={0.8} />
      ))}
      {question ? <Sfx name="notif" at={fr(question.start)} /> : null}
    </AbsoluteFill>
  );
};
