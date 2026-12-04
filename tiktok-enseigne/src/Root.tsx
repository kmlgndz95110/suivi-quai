import "./fonts";
import { Composition } from "remotion";
import { ENSEIGNES } from "./data";
import { EnseigneVideo } from "./EnseigneVideo";
import { TOTAL_SECONDS, VIDEO } from "./theme";

export const RemotionRoot: React.FC = () => (
  <>
    {ENSEIGNES.map((data) => (
      <Composition
        key={data.slug}
        id={data.slug}
        component={EnseigneVideo}
        durationInFrames={TOTAL_SECONDS * VIDEO.fps}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ data }}
      />
    ))}
  </>
);
