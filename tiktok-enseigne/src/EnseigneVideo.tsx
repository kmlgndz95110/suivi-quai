import { AbsoluteFill, Sequence } from "remotion";
import type { EnseigneData } from "./types";
import { SCENE_ORDER, SCENE_TIMING, VIDEO } from "./theme";
import { EditorialBackground } from "./components/EditorialBackground";
import { Scene } from "./scenes/Scene";

export const EnseigneVideo: React.FC<{ data: EnseigneData }> = ({ data }) => (
  <AbsoluteFill>
    <EditorialBackground enseigne={data.enseigne} />
    {SCENE_ORDER.map((id, index) => {
      const scene = data.scenes.find((s) => s.id === id);
      if (!scene) return null;
      const { from, to } = SCENE_TIMING[id];
      return (
        <Sequence
          key={id}
          from={from * VIDEO.fps}
          durationInFrames={(to - from) * VIDEO.fps}
          name={`${index + 1}. ${id}`}
        >
          <Scene scene={scene} index={index} total={SCENE_ORDER.length} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
