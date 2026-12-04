import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Block, SceneData } from "../types";
import { SAFE } from "../theme";
import { StepLabel } from "../components/StepLabel";
import { Sfx } from "../components/Sfx";
import { Title } from "../components/Title";
import { FactCard, QuestionCard, StatCard, TimelineCard } from "../components/Blocks";

const HEADER_OFFSET = 90; // sous l'en-tête éditorial
const PROGRESS_OFFSET = 70; // au-dessus de la barre de progression
const EXIT_FRAMES = 10;

export const Scene: React.FC<{ scene: SceneData; index: number; total: number }> = ({ scene, index, total }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const isHook = scene.id === "hook";
  const isLast = index === total - 1;
  // Mode compact : une frise + un 2e bloc ne tiennent pas en taille normale dans la zone sûre.
  const compact = scene.blocks.length === 2 && scene.blocks.some((b) => b.type === "timeline");

  // Calendrier d'apparition : titre, puis bloc 1, puis bloc 2 vers 38 % de la scène.
  const blockDelays = [isHook ? 16 : 26, Math.round(durationInFrames * 0.38)];
  const timelineStep = Math.min(40, Math.round((blockDelays[1] - blockDelays[0]) / 3));

  const exit = isLast
    ? 0
    : interpolate(frame, [durationInFrames - EXIT_FRAMES, durationInFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const renderBlock = (block: Block, i: number) => {
    const delay = blockDelays[i] ?? blockDelays[1];
    switch (block.type) {
      case "stat":
        return <StatCard key={i} block={block} tone={scene.tone} delay={delay} hero={isHook} compact={compact} />;
      case "fact":
        return <FactCard key={i} block={block} tone={scene.tone} delay={delay} />;
      case "timeline":
        return <TimelineCard key={i} block={block} tone={scene.tone} delay={delay} step={timelineStep} compact={compact} />;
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
        transform: `translateY(${-exit * 40}px)`,
      }}
    >
      <Sfx name="whoosh" at={0} />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: compact ? 32 : 44, height: "100%" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          <StepLabel label={scene.label} index={index} total={total} tone={scene.tone} delay={2} />
          <Title text={scene.title} tone={scene.tone} delay={6} size={isHook ? 96 : compact ? 70 : undefined} />
        </div>
        {scene.blocks.map(renderBlock)}
      </div>
    </AbsoluteFill>
  );
};
