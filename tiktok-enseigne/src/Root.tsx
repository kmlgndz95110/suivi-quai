import "./fonts";
import { Composition, staticFile } from "remotion";
import { ENSEIGNES, ETAPES, REELS } from "./data";
import { ReelVideo, type ReelVideoProps } from "./ReelVideo";
import type { ReelTiming } from "./types";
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
    {REELS.map((data) => (
      <Composition
        key={data.slug}
        id={data.slug}
        component={ReelVideo}
        durationInFrames={40 * VIDEO.fps}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ data, timing: { total: 40, scenes: [{ id: "hook", start: 0, end: 40 }], words: [], shots: [], chips: [] } } satisfies ReelVideoProps}
        calculateMetadata={async ({ props }) => {
          const timing = (await (await fetch(staticFile(`voice/${props.data.slug}/timing.json`))).json()) as ReelTiming;
          return { durationInFrames: Math.ceil(timing.total * VIDEO.fps), props: { ...props, timing } };
        }}
      />
    ))}
  </>
);
