import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Block, SceneData } from "../types";
import { SAFE } from "../theme";
import { StepLabel } from "../components/StepLabel";
import { Sfx } from "../components/Sfx";
import { Title } from "../components/Title";
import { FactCard, QuestionCard, StatCard, TimelineCard } from "../components/Blocks";

const HEADER_OFFSET = 90; // sous l'en-tête éditorial
const PROGRESS_OFFSET = 70; // au-dessus de la barre de progression
const EXIT_FRAMES = 5;
const ANTICIPATION = 3; // l'élément arrive juste avant que la voix le prononce

/**
 * Une scène : étiquette + titre + 1 à 2 blocs.
 * `cues` = frame (relative) où commence chaque phrase de voix off : [titre, bloc 1, bloc 2].
 */
export const Scene: React.FC<{ scene: SceneData; index: number; total: number; cues: number[] }> = ({
  scene,
  index,
  total,
  cues,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const isHook = scene.id === "hook";
  const isLast = index === total - 1;
  const compact = scene.blocks.length === 2 && scene.blocks.some((b) => b.type === "timeline");

  const at = (i: number) => Math.max(0, (cues[i] ?? cues[cues.length - 1] ?? 0) - ANTICIPATION);
  const titleDelay = Math.max(0, Math.min(at(0), 2));

  const exit = isLast
    ? 0
    : interpolate(frame, [durationInFrames - EXIT_FRAMES, durationInFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const push = interpolate(frame, [0, durationInFrames], [1, 1.025]);

  const renderBlock = (block: Block, i: number) => {
    const delay = at(i + 1);
    const nextCue = cues[i + 2] ?? durationInFrames - 8;
    switch (block.type) {
      case "stat":
        return <StatCard key={i} block={block} tone={scene.tone} delay={delay} hero={isHook} compact={compact} />;
      case "fact":
        return <FactCard key={i} block={block} tone={scene.tone} delay={delay} />;
      case "timeline": {
        const step = Math.max(6, Math.min(30, Math.round((nextCue - delay) / (block.items.length + 0.5))));
        return <TimelineCard key={i} block={block} tone={scene.tone} delay={delay} step={step} compact={compact} />;
      }
      case "question":
        return <QuestionCard key={i} block={block} delay={delay} />;
    }
  };

  return (
    <AbsoluteFill
      style={{
        paddingTop: SAFE.top + HEADER_OFFSET,
        paddingBottom: SAFE.bottom + PROGRESS_OFFSET,
        paddingLeft: SAFE.left,
        paddingRight: SAFE.right,
        opacity: 1 - exit,
        transform: `translateY(${-exit * 40}px) scale(${push})`,
        transformOrigin: "50% 45%",
      }}
    >
      <Sfx name="whoosh" at={0} />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: compact ? 32 : 44, height: "100%" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          <StepLabel label={scene.label} index={index} total={total} tone={scene.tone} delay={0} />
          <Title text={scene.title} tone={scene.tone} delay={titleDelay} size={isHook ? 96 : compact ? 70 : undefined} />
        </div>
        {scene.blocks.map(renderBlock)}
      </div>
    </AbsoluteFill>
  );
};
