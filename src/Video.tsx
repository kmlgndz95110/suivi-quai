import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { Background, Finish } from "./components/Background";
import { Subtitles } from "./components/Subtitles";
import { ease, lerp } from "./lib/math";
import { BODY, C, fontsReady, SAFE } from "./lib/theme";
import { buildTimeline } from "./lib/timeline";
import type { VideoProps } from "./lib/types";
import { Cascade } from "./scenes/Cascade";
import { Chart } from "./scenes/Chart";
import { Intro } from "./scenes/Intro";
import { Outro } from "./scenes/Outro";

const LOOP = 0.5;

export const Video: React.FC<VideoProps> = ({ data, cues, guides, audit }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps, duration = durationInFrames / fps;
  const tl = buildTimeline(data);
  const flash = tl.zeroAt === null ? 0 : lerp(t, [tl.zeroAt, tl.zeroAt + 0.05, tl.zeroAt + 0.2], [0, 0.3, 0]);
  // Les 0,5 dernières secondes se fondent dans l'image 0.
  const loop = ease(t, duration - LOOP, duration - 1 / fps);

  // Contrôle des zones safe : mesuré après chargement des polices, relativement à l'image.
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!audit) return;
    const handle = delayRender("Contrôle zones safe");
    fontsReady.then(() => setTimeout(() => {
      const o = root.current!.getBoundingClientRect(), k = 1080 / o.width;
      const els = root.current!.querySelectorAll("[data-safe]");
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        const [l, rt, tp, b] = [(r.left - o.left) * k, (r.right - o.left) * k, (r.top - o.top) * k, (r.bottom - o.top) * k];
        if (l < SAFE.left - 1 || rt > SAFE.right + 1 || tp < SAFE.top - 1 || b > SAFE.bottom + 1)
          console.log(`SAFE_FAIL t=${t.toFixed(2)} « ${el.getAttribute("data-safe")} » x ${l.toFixed(0)}–${rt.toFixed(0)} y ${tp.toFixed(0)}–${b.toFixed(0)}`);
      });
      console.log(`SAFE_MEASURED ${els.length}`);
      continueRender(handle);
    }, 0));
  }, [audit, t]);

  return (
    <AbsoluteFill ref={root} style={{ background: C.bg }}>
      <Background t={t} duration={duration} />
      {t < data.scenes.intro.to ? <Intro t={t} data={data} /> : null}
      {t >= data.chart.from - 0.1 ? <Chart t={t} data={data} tl={tl} /> : null}
      <Cascade t={t} data={data} />
      <Outro t={t} data={data} />
      {loop > 0 ? <AbsoluteFill style={{ opacity: loop }}><Background t={0} duration={duration} /><Intro t={0} data={data} /></AbsoluteFill> : null}
      <div data-safe="kicker" style={{ position: "absolute", left: 86, top: 274, display: "flex", alignItems: "center", gap: 14, fontFamily: BODY, fontWeight: 600, fontSize: 24, lineHeight: "30px", letterSpacing: "0.11em", color: C.muted }}>
        <i style={{ width: 11, height: 11, borderRadius: 6, background: C.tension, boxShadow: `0 0 14px ${C.tension}` }} />{data.meta.kicker}
      </div>
      {/* En conclusion, le grand titre porte déjà le texte : pas de doublon incrusté. */}
      {t < (data.scenes.outro.lines[0].at ?? data.scenes.outro.from) - 0.2 ? <Subtitles t={t} cues={cues} /> : null}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(239,68,68,.55), ${C.danger})`, opacity: flash }} />
      <Finish frame={frame} />
      {guides ? <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top, width: SAFE.right - SAFE.left, height: SAFE.bottom - SAFE.top, outline: "2px dashed #22D3EE", boxSizing: "border-box" }} /> : null}
    </AbsoluteFill>
  );
};
