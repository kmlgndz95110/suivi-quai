import { AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import type { EnseigneData, Timing } from "./types";
import { AUDIO, VIDEO } from "./theme";
import { EditorialBackground } from "./components/EditorialBackground";
import { Scene } from "./scenes/Scene";

export type EnseigneVideoProps = { data: EnseigneData; timing: Timing; hasVoice: boolean };

const f = (sec: number) => Math.round(sec * VIDEO.fps);

export const EnseigneVideo: React.FC<EnseigneVideoProps> = ({ data, timing, hasVoice }) => {
  const { durationInFrames } = useVideoConfig();
  const musicVolume = hasVoice ? AUDIO.music.volume : AUDIO.music.volumeNoVoice;
  return (
    <AbsoluteFill>
      <EditorialBackground enseigne={data.enseigne} timing={timing} episode={data.episode} />

      {data.music !== false ? (
        <Html5Audio
          src={staticFile(`audio/music-${data.slug}.wav`)}
          volume={(fr) =>
            musicVolume *
            interpolate(fr, [0, 6, durationInFrames - 24, durationInFrames], [0, 1, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      ) : null}

      {timing.scenes.flatMap((s) =>
        s.files.map((file) => (
          <Sequence key={file.src} from={f(file.start)} durationInFrames={f(file.duration) + 6} layout="none" name={`voix:${file.src}`}>
            <Html5Audio src={staticFile(file.src)} volume={AUDIO.voice.volume} />
          </Sequence>
        )),
      )}

      {timing.scenes.map((s, index) => {
        const scene = data.scenes.find((x) => x.id === s.id);
        if (!scene) return null;
        return (
          <Sequence key={s.id} from={f(s.start)} durationInFrames={f(s.end) - f(s.start)} name={`${index + 1}. ${s.id}`}>
            <Scene
              scene={scene}
              index={index}
              total={timing.scenes.length}
              cues={s.cues.map((c) => f(c) - f(s.start))}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
