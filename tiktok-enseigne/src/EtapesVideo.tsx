import { AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { EtapeScene, EtapesData, Timing } from "./types";
import { AUDIO, CARD, COLORS, FONTS, SAFE, VIDEO } from "./theme";
import { EditorialBackground } from "./components/EditorialBackground";
import { Title } from "./components/Title";
import { Card } from "./components/Card";
import { QuestionCard } from "./components/Blocks";
import { Sfx } from "./components/Sfx";
import { enterStyle, useEnter } from "./components/anim";
import { BUILDS } from "./builds";
import { H as STAGE_H, W as STAGE_W } from "./builds/kit";

export type EtapesVideoProps = { data: EtapesData; timing: Timing; hasVoice: boolean };

const f = (sec: number) => Math.round(sec * VIDEO.fps);
const STAGE_HEIGHT = 720;

const StepBadge: React.FC<{ kind: "hook" | "step" | "finale"; n: number; total: number }> = ({ kind, n, total }) => {
  const p = useEnter(-20);
  const text = kind === "hook" ? "DÉFI DU JOUR" : kind === "finale" ? "TERMINÉ ✓" : `ÉTAPE ${String(n).padStart(2, "0")}/${String(total).padStart(2, "0")}`;
  const bg = kind === "finale" ? COLORS.succes : kind === "hook" ? COLORS.crise : COLORS.ink;
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "center", ...enterStyle(p, 20) }}>
      <span style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: COLORS.paper, background: bg, border: CARD.border, padding: "8px 16px" }}>
        {text}
      </span>
      {kind === "step"
        ? Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              style={{
                width: 22,
                height: 22,
                border: CARD.border,
                background: i < n - 1 ? COLORS.succes : i === n - 1 ? COLORS.tournant : COLORS.paper,
              }}
            />
          ))
        : null}
    </div>
  );
};

const ChipCard: React.FC<{ value: string; caption: string; delay: number; color: string }> = ({ value, caption, delay, color }) => (
  <Card delay={delay} accent={color} style={{ padding: "22px 32px", display: "flex", alignItems: "center", gap: 28 }}>
    <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 58, color, whiteSpace: "nowrap", letterSpacing: -1 }}>{value}</div>
    <div style={{ fontFamily: FONTS.display, fontWeight: 700, fontSize: 34, lineHeight: 1.15, color: COLORS.ink }}>{caption}</div>
  </Card>
);

const EtapeView: React.FC<{ data: EtapesData; scene: EtapeScene; index: number; cues: number[] }> = ({ data, scene, index, cues }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const steps = data.scenes.filter((s) => s.id.startsWith("step-")).length;
  const kind = scene.id === "hook" ? "hook" : scene.id === "finale" ? "finale" : "step";
  const Build = BUILDS[data.build];
  const isLast = index === data.scenes.length - 1;
  const stageIn = useEnter(kind === "hook" ? -20 : 0, "pop");
  const titlePop = useEnter(0, "pop");
  const exit = isLast
    ? 0
    : interpolate(frame, [durationInFrames - 5, durationInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cue = (i: number) => Math.max(0, (cues[i] ?? cues[0] + Math.round(durationInFrames * 0.45)) - 3);
  const chipDelay = scene.chip ? (cues[1] !== undefined ? cue(1) : Math.round(durationInFrames * 0.35)) : 0;
  const questionDelay = kind === "finale" && cues[2] !== undefined ? cue(2) : 99999;
  const pulse = cues.reduce((acc, c) => (frame - c >= 0 && frame - c < 8 ? acc + 0.012 * Math.sin((Math.PI * (frame - c)) / 8) : acc), 0);
  const chipColor = kind === "finale" ? COLORS.succes : kind === "hook" ? COLORS.crise : COLORS.tournant;

  return (
    <AbsoluteFill
      style={{
        paddingTop: SAFE.top + 80,
        paddingBottom: SAFE.bottom + 60,
        paddingLeft: SAFE.left,
        paddingRight: SAFE.right,
        opacity: 1 - exit,
        transform: `translateX(${-exit * 80}px) scale(${1 + pulse})`,
      }}
    >
      <Sfx name="whoosh" at={0} />
      {kind === "step" ? <Sfx name="pop" at={Math.round(durationInFrames * 0.4)} volume={0.7} /> : null}
      {kind === "finale" ? (
        <>
          <Sfx name="tada" at={0} />
          <Sfx name="confetti" at={2} />
        </>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 18, height: "100%" }}>
        <StepBadge kind={kind} n={index} total={steps} />
        <div style={{ minHeight: kind === "finale" ? 0 : 190, display: "flex", alignItems: "flex-start" }}>
          {kind === "finale" ? (
            <div style={{ transform: `scale(${1 + 0.6 * (1 - titlePop)})`, transformOrigin: "left center" }}>
              <Title text={scene.title} tone="succes" delay={-20} size={150} />
            </div>
          ) : (
            <Title text={scene.title} tone={kind === "hook" ? "crise" : "tournant"} delay={kind === "hook" ? -20 : 0} size={82} />
          )}
        </div>
        {kind === "finale" && scene.subtitle ? (
          <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 52, lineHeight: 1.1, color: COLORS.ink, marginTop: 14 }}>
            {scene.subtitle}
          </div>
        ) : null}
        <div style={{ height: kind === "finale" ? 560 : STAGE_HEIGHT, transform: `scale(${0.85 + 0.15 * stageIn})`, opacity: Math.min(1, stageIn * 1.5) }}>
          {Build ? (
            <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style={{ overflow: "visible" }}>
              <Build step={index} f={frame} dur={durationInFrames} />
            </svg>
          ) : null}
        </div>
        {frame < questionDelay && scene.chip ? (
          <ChipCard value={scene.chip.value} caption={scene.chip.caption} delay={chipDelay} color={chipColor} />
        ) : null}
        {frame >= questionDelay && scene.question ? <QuestionCard block={{ type: "question", text: scene.question }} delay={questionDelay} /> : null}
      </div>
    </AbsoluteFill>
  );
};

export const EtapesVideo: React.FC<EtapesVideoProps> = ({ data, timing, hasVoice }) => {
  const { durationInFrames } = useVideoConfig();
  const musicVolume = hasVoice ? AUDIO.music.volume : AUDIO.music.volumeNoVoice;
  return (
    <AbsoluteFill>
      <EditorialBackground enseigne={data.sujet} timing={timing} episode={data.episode} series={data.series ?? "CONSTRUIS-LE"} />
      {data.music !== false ? (
        <Html5Audio
          src={staticFile(`audio/music-${data.slug}.wav`)}
          volume={(fr) =>
            musicVolume *
            interpolate(fr, [0, 6, durationInFrames - 24, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          }
        />
      ) : null}
      {timing.scenes.flatMap((s) =>
        s.files.map((file) => (
          <Sequence key={file.src} from={f(file.start)} durationInFrames={f(file.duration) + 6} layout="none">
            <Html5Audio src={staticFile(file.src)} volume={AUDIO.voice.volume} />
          </Sequence>
        )),
      )}
      {timing.scenes.map((s, index) => {
        const scene = data.scenes.find((x) => x.id === s.id);
        if (!scene) return null;
        return (
          <Sequence key={s.id} from={f(s.start)} durationInFrames={f(s.end) - f(s.start)} name={s.id}>
            <EtapeView data={data} scene={scene} index={index} cues={s.cues.map((c) => f(c) - f(s.start))} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
