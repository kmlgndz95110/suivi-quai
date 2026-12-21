import { AbsoluteFill } from "remotion";
import { Lines } from "../components/Lines";
import { ease } from "../lib/math";
import { C } from "../lib/theme";
import type { TimelineData } from "../lib/types";

export const Outro: React.FC<{ t: number; data: TimelineData }> = ({ t, data }) => {
  const { from, lines } = data.scenes.outro;
  if (t < from) return null;
  const last = lines[lines.length - 1].at ?? from;
  const bar = ease(t, last + 0.25, last + 0.9) * (1 - ease(t, data.meta.durationSec - 0.75, data.meta.durationSec - 0.4));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: ease(t, from, from + 0.7), background: "radial-gradient(760px 420px at 540px 850px, rgba(7,10,15,.85), rgba(7,10,15,0))" }} />
      <div style={{ position: "absolute", left: 86, right: 86, top: 0, height: 1700, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
        <Lines t={t} lines={lines} size={86} align="center" out={data.meta.durationSec - 0.4} />
        <div style={{ marginTop: 26, height: 6, width: 260 * bar, borderRadius: 3, background: C.tension, boxShadow: `0 0 26px ${C.tension}` }} />
      </div>
    </AbsoluteFill>
  );
};
