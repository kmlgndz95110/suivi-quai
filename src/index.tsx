import { Composition, registerRoot } from "remotion";
import { H, W } from "./lib/theme";
import type { VideoProps } from "./lib/types";
import { Video } from "./Video";

// Les données arrivent toujours de bin/render.mjs (inputProps).
const Root: React.FC = () => (
  <Composition id="Editorial" component={Video} width={W} height={H} fps={60} durationInFrames={1}
    defaultProps={{ cues: [], guides: false, audit: false } as unknown as VideoProps}
    calculateMetadata={({ props }) => ({ fps: props.data.meta.fps, durationInFrames: Math.round(props.data.meta.durationSec * props.data.meta.fps) })} />
);
registerRoot(Root);
