import "./fonts";
import { Composition } from "remotion";
import { ENSEIGNES, ETAPES } from "./data";
import { EnseigneVideo, type EnseigneVideoProps } from "./EnseigneVideo";
import { EtapesVideo, type EtapesVideoProps } from "./EtapesVideo";
import { VIDEO } from "./theme";
import { fallbackTiming, loadTiming } from "./timing";

export const RemotionRoot: React.FC = () => (
  <>
    {ENSEIGNES.map((data) => (
      <Composition
        key={data.slug}
        id={data.slug}
        component={EnseigneVideo}
        durationInFrames={45 * VIDEO.fps}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ data, timing: fallbackTiming(data), hasVoice: false } satisfies EnseigneVideoProps}
        calculateMetadata={async ({ props }) => {
          const { timing, hasVoice } = await loadTiming(props.data);
          return { durationInFrames: Math.ceil(timing.total * VIDEO.fps), props: { ...props, timing, hasVoice } };
        }}
      />
    ))}
    {ETAPES.map((data) => (
      <Composition
        key={data.slug}
        id={data.slug}
        component={EtapesVideo}
        durationInFrames={40 * VIDEO.fps}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ data, timing: fallbackTiming(data), hasVoice: false } satisfies EtapesVideoProps}
        calculateMetadata={async ({ props }) => {
          const { timing, hasVoice } = await loadTiming(props.data);
          return { durationInFrames: Math.ceil(timing.total * VIDEO.fps), props: { ...props, timing, hasVoice } };
        }}
      />
    ))}
  </>
);
