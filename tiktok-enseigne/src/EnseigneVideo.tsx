import { AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile } from "remotion";
import type { EnseigneData } from "./types";
import { AUDIO, SCENE_ORDER, SCENE_TIMING, TOTAL_SECONDS, VIDEO } from "./theme";
import { EditorialBackground } from "./components/EditorialBackground";
import { Scene } from "./scenes/Scene";

export const EnseigneVideo: React.FC<{ data: EnseigneData }> = ({ data }) => (
  <AbsoluteFill>
    <EditorialBackground enseigne={data.enseigne} />
    {data.music !== false ? (
      <Html5Audio
        src={staticFile(AUDIO.music[data.angle])}
        volume={(f) =>
          AUDIO.music.volume *
          interpolate(f, [0, 8, TOTAL_SECONDS * VIDEO.fps - 30, TOTAL_SECONDS * VIDEO.fps], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
    ) : null}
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
