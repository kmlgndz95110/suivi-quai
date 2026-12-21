import { AbsoluteFill } from "remotion";
import { ease, fmt, lerp, pop } from "../lib/math";
import { BODY, C, DISPLAY, H, W } from "../lib/theme";
import type { buildTimeline } from "../lib/timeline";
import type { SeriesId, TimelineData } from "../lib/types";

// Cadre calculé pour rester dans la zone safe même au zoom caméra maximal.
const L = 114, R = 966, X0 = 176, X1 = 908, Y0 = 622, Y1 = 1226;
const CARD = { w: 470, h: 122, top: 478 };
const ORIGIN = { x: 540, y: 850 };

const Header: React.FC<{ t: number; data: TimelineData }> = ({ t, data }) => (
  <>
    {data.stages.map((s, i) => {
      const next = data.stages[i + 1];
      const inAt = i === 0 ? data.chart.from : s.at - 0.75;
      const outAt = next ? next.at - 0.75 : Infinity;
      if (t < inAt || t > outAt + 0.3) return null;
      const p = pop(t, inAt + 0.12, 20, 130), q = pop(t, inAt + 0.28, 20, 130);
      const o = next ? ease(t, outAt - 0.1, outAt + 0.25) : 0;
      return (
        <div key={i} style={{ position: "absolute", left: 86, top: 314, width: 908, opacity: 1 - o, transform: `translateY(${-30 * o}px)` }}>
          <div style={{ overflow: "hidden", height: 92, display: "flex", alignItems: "baseline", gap: 24, whiteSpace: "nowrap" }}>
            <span data-safe={s.period} style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 84, lineHeight: "88px", letterSpacing: "-0.05em", color: C.text, transform: `translateY(${(1 - p) * 110}%)` }}>{s.period}</span>
            <span data-safe={s.title} style={{ fontFamily: DISPLAY, fontWeight: 500, fontSize: 46, letterSpacing: "-0.025em", color: C.muted, transform: `translateY(${(1 - q) * 190}%)` }}>{s.title}</span>
          </div>
          <span data-safe={s.tag} style={{ position: "absolute", left: 2, top: 94, display: "inline-flex", alignItems: "center", gap: 12, fontFamily: BODY, fontWeight: 600, fontSize: 30, letterSpacing: "-0.01em", color: C.text, whiteSpace: "nowrap", opacity: q, transform: `translateX(${(1 - q) * 26}px)` }}>
            <i style={{ width: 26 * q, height: 4, borderRadius: 2, background: C.tension }} />{s.tag}
          </span>
        </div>
      );
    })}
  </>
);

export const Chart: React.FC<{ t: number; data: TimelineData; tl: ReturnType<typeof buildTimeline> }> = ({ t, data, tl }) => {
  const { chart, stages, series, annotations, scenes } = data;
  const n = stages.length - 1;
  const [lo, hi] = chart.domain;
  const X = (u: number) => X0 + (u / n) * (X1 - X0);
  const Y = (v: number) => Y1 - ((v - lo) / (hi - lo)) * (Y1 - Y0);

  const u = tl.head(t), hx = X(u);
  const val = { primary: tl.value.primary(u), secondary: tl.value.secondary(u) };
  const y0 = Y(0), hyP = Y(val.primary), hyS = Y(val.secondary);
  const negative = val.secondary < 0;
  const stress = lerp(val.secondary, [lo, 0, 4], [1, 0.45, 0]);
  const enter = pop(t, chart.from, 22, 90);
  const dots = pop(t, stages[0].at - 0.1, 12, 160);

  const trace = (id: SeriesId) => {
    let d = `M${X0} ${Y(tl.value[id](0)).toFixed(2)}`;
    for (let x = X0 + 2; x < hx; x += 2) d += `L${x} ${Y(tl.value[id](((x - X0) / (X1 - X0)) * n)).toFixed(2)}`;
    return `${d}L${hx.toFixed(2)} ${Y(val[id]).toFixed(2)}`;
  };
  const dP = trace("primary"), dS = trace("secondary");

  // Push-in sur le pic, relâché avant la conclusion.
  const peak = stages[chart.camera.focusStage], after = stages[chart.camera.focusStage + 1];
  const cam = ease(t, peak.at - 2.4, peak.at + 0.4) * (1 - ease(t, (after?.at ?? peak.at + 4) + 2.5, (after?.at ?? peak.at + 4) + 5));
  const zoom = 1 + (chart.camera.zoom - 1) * cam;

  const c = scenes.cascade;
  const hidden = c ? ease(t, c.from, c.from + 0.5) * (1 - ease(t, c.to - 0.5, c.to)) : 0;
  const ending = ease(t, scenes.outro.from, scenes.outro.from + 0.7);
  const vis = lerp(t, [chart.from - 0.1, chart.from + 0.5], [0, 1]) * (1 - hidden);
  if (vis <= 0) return null;

  const cardX = Math.min(R - CARD.w, Math.max(L, hx - CARD.w / 2));
  const pulse = (t * 0.85) % 1;
  const active = Math.round(u);

  return (
    <AbsoluteFill style={{ opacity: vis * (1 - 0.88 * ending), transform: `scale(${1 - 0.06 * hidden})` }}>
      <Header t={t} data={data} />
      <AbsoluteFill style={{ transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`, transform: `translateY(${(1 - enter) * 46}px) scale(${zoom})` }}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="cashStroke" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y0 - 7} y2={y0 + 7}><stop offset="0" stopColor={C.cash} /><stop offset="1" stopColor={C.danger} /></linearGradient>
            <linearGradient id="areaP" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={Y(100)} y2={y0}><stop offset="0" stopColor={C.tension} stopOpacity=".34" /><stop offset=".55" stopColor={C.tension} stopOpacity=".10" /><stop offset="1" stopColor={C.tension} stopOpacity="0" /></linearGradient>
            <linearGradient id="areaN" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y0} y2={Y1}><stop offset="0" stopColor={C.danger} stopOpacity=".05" /><stop offset="1" stopColor={C.danger} stopOpacity=".5" /></linearGradient>
            <linearGradient id="cross" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={CARD.top + CARD.h} y2={Y1}><stop offset="0" stopColor={C.text} stopOpacity=".85" /><stop offset="1" stopColor={C.text} stopOpacity=".18" /></linearGradient>
            <linearGradient id="hatchFade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity=".35" /></linearGradient>
            <mask id="hatchMask"><rect x={L} y={y0} width={R - L} height={Y1 - y0} fill="url(#hatchFade)" /></mask>
            <pattern id="hatch" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="13" fill={C.danger} /></pattern>
            <filter id="glowL" filterUnits="userSpaceOnUse" x={L - 80} y={Y0 - 80} width={R - L + 160} height={Y1 - Y0 + 160}><feGaussianBlur stdDeviation="17" /></filter>
            <filter id="glowS" filterUnits="userSpaceOnUse" x={L - 80} y={Y0 - 80} width={R - L + 160} height={Y1 - Y0 + 160}><feGaussianBlur stdDeviation="5" /></filter>
            <clipPath id="below"><rect x={0} y={y0} width={W} height={Y1 - y0 + 10} /></clipPath>
          </defs>

          {/* Zone critique */}
          <g mask="url(#hatchMask)">
            <rect x={L} y={y0} width={R - L} height={Y1 - y0} fill={C.danger} opacity={0.03 + 0.1 * stress} />
            <rect x={L} y={y0} width={R - L} height={Y1 - y0} fill="url(#hatch)" opacity={0.13 + stress * (0.26 + 0.06 * Math.sin(t * 4.2))} />
          </g>

          {/* Axes */}
          {chart.ticks.map((v) => (
            <g key={v}>
              <line x1={L} x2={L + (R - L) * enter} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? C.text : C.muted} strokeOpacity={v === 0 ? 0.65 : 0.16} strokeWidth={v === 0 ? 2 : 1.2} />
              <text x={L} y={Y(v) - 9} fontFamily={DISPLAY} fontSize={24} fontWeight={500} fill={C.muted} style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(v)}</text>
            </g>
          ))}
          <text x={L} y={y0 + 31} fontFamily={BODY} fontWeight={600} fontSize={20} letterSpacing="0.08em" fill={C.danger} fillOpacity={0.65 + 0.35 * stress}>{chart.thresholdLabel}</text>
          {stages.map((s, i) => {
            const on = i <= u + 0.02, cur = i === active;
            return (
              <g key={i}>
                <line x1={X(i)} x2={X(i)} y1={Y1} y2={Y1 + (cur ? 15 : 9)} stroke={cur ? C.text : C.muted} strokeOpacity={cur ? 1 : 0.5} strokeWidth={2} />
                <text data-safe={`axe ${s.axis}`} x={X(i)} y={Y1 + 44} textAnchor="middle" fontFamily={DISPLAY} fontSize={25} fontWeight={cur ? 700 : 500} fill={cur ? C.text : C.muted} fillOpacity={cur || on ? 1 : 0.55}>{s.axis}</text>
              </g>
            );
          })}

          {/* Aires */}
          <path d={`${dP}L${hx} ${y0}L${X0} ${y0}Z`} fill="url(#areaP)" />
          <path d={`${dS}L${hx} ${y0}L${X0} ${y0}Z`} fill="url(#areaN)" clipPath="url(#below)" />

          {/* Réticule */}
          <line x1={hx} x2={hx} y1={CARD.top + CARD.h} y2={Y1} stroke="url(#cross)" strokeWidth={2} opacity={dots} />

          {/* Courbes : halo large, halo serré, trait net */}
          {([[dS, "url(#cashStroke)"], [dP, C.tension]] as const).map(([d, stroke], i) => (
            <g key={i} fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
              <path d={d} strokeWidth={16} opacity={0.42} filter="url(#glowL)" />
              <path d={d} strokeWidth={9} opacity={0.55} filter="url(#glowS)" />
              <path d={d} strokeWidth={6} />
            </g>
          ))}

          {/* Paliers franchis */}
          {stages.map((s, i) => {
            const p = pop(t, s.at + 0.05, 12, 180);
            return p > 0 && i < u ? (["primary", "secondary"] as const).map((id) => {
              const v = tl.value[id](i);
              return <circle key={id + i} cx={X(i)} cy={Y(v)} r={6.5 * p} fill={C.bg} stroke={id === "primary" ? C.tension : v < 0 ? C.danger : C.cash} strokeWidth={3.5} />;
            }) : null;
          })}

          {/* Têtes pulsantes */}
          {([[hyP, C.tension], [hyS, negative ? C.danger : C.cash]] as const).map(([y, col], i) => (
            <g key={i} transform={`translate(${hx} ${y}) scale(${dots})`}>
              <circle r={12 + 34 * pulse} fill="none" stroke={col} strokeWidth={3} opacity={(1 - pulse) * 0.75} />
              <circle r={24} fill={col} opacity={0.28} />
              <circle r={12} fill={col} stroke={C.bg} strokeWidth={2} />
              <circle r={5} fill="#fff" />
            </g>
          ))}

          {/* Micro-annotations éditoriales */}
          {annotations.map((a, i) => {
            const p = ease(t, a.at, a.at + 0.7), tip = pop(t, a.at + 0.55, 14, 200), tx = pop(t, a.at, 20, 140);
            if (tx <= 0) return null;
            const lx = X(a.labelU), ly = Y(a.labelValue), gx = X(a.u), gy = Y(tl.value[a.series](a.u));
            const s = a.from === "top" ? { x: lx + (a.arrowDx ?? 30), y: ly - 34 } : { x: lx + 14, y: ly - 10 };
            const len = Math.hypot(gx - s.x, gy - s.y) || 1, ux = (gx - s.x) / len, uy = (gy - s.y) / len;
            const bend = len * 0.24;
            const q = { x: (s.x + gx) / 2 - uy * -bend, y: (s.y + gy) / 2 + ux * -bend + (a.from === "right" ? 2 * bend : 0) };
            const ang = Math.atan2(gy - q.y, gx - q.x), e = { x: gx - Math.cos(ang) * 19, y: gy - Math.sin(ang) * 19 };
            return (
              <g key={i}>
                <path d={`M${s.x} ${s.y}Q${q.x} ${q.y} ${e.x} ${e.y}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={C.text} strokeOpacity={p > 0.01 ? 0.9 : 0} strokeWidth={2.8} strokeLinecap="round" />
                <path d="M-13 -8L0 0L-13 8" transform={`translate(${e.x} ${e.y}) rotate(${(ang * 180) / Math.PI}) scale(${tip})`} fill="none" stroke={C.text} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
                <text data-safe={a.label} x={lx} y={ly + (1 - tx) * 14} opacity={tx} textAnchor={a.from === "right" ? "end" : "start"} fontFamily={DISPLAY} fontWeight={700} fontSize={30} letterSpacing="-0.02em" fill={C.text} stroke={C.bg} strokeWidth={8} strokeLinejoin="round" paintOrder="stroke">{a.label}</text>
              </g>
            );
          })}
        </svg>

        {/* Carte glassmorphism : suit le réticule, bornée au cadre */}
        <div data-safe="carte" style={{ position: "absolute", left: cardX, top: CARD.top, width: CARD.w, height: CARD.h, boxSizing: "border-box", display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center", borderRadius: 22, background: "linear-gradient(160deg, rgba(148,163,184,.20), rgba(30,41,59,.30))", backdropFilter: "blur(12px)", border: "1px solid rgba(248,250,252,.18)", boxShadow: `0 18px 50px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.16)${negative ? `, 0 0 ${44 * stress}px rgba(239,68,68,.35)` : ""}`, opacity: Math.min(1, dots) }}>
          {([["primary", C.tension], ["secondary", negative ? C.danger : C.cash]] as const).map(([id, col], i) => (
            <div key={id} style={{ padding: "0 20px", borderLeft: i ? "1px solid rgba(248,250,252,.14)" : "none", whiteSpace: "nowrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9, fontFamily: BODY, fontWeight: 500, fontSize: 21, letterSpacing: "-0.015em", color: "#CBD5E1" }}><i style={{ width: 16, height: 5, borderRadius: 3, background: col, boxShadow: `0 0 10px ${col}` }} />{series[id].label}</div>
              <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 60, lineHeight: "64px", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", color: id === "secondary" && negative ? "#FF6B6B" : C.text }}>{fmt(val[id])}</div>
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, width: W, top: 1298, textAlign: "center", fontFamily: BODY, fontWeight: 500, fontSize: 21, color: C.muted, opacity: 0.85 }}><span data-safe="source">{data.meta.footnote}</span></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
