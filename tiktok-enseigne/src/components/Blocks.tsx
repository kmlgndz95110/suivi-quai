import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { FactBlock, QuestionBlock, StatBlock, TimelineBlock, Tone } from "../types";
import { CARD, COLORS, CONTENT_WIDTH, FONTS, TONE_TAG, toneColor } from "../theme";
import { Card, ToneTag } from "./Card";
import { enterStyle, formatNumber, useEnter } from "./anim";
import { Sfx } from "./Sfx";

export const StatCard: React.FC<{ block: StatBlock; tone: Tone; delay: number; hero?: boolean; compact?: boolean }> = ({
  block,
  tone,
  delay,
  hero,
  compact,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = block.tone ?? tone;
  const color = toneColor(t);
  const count = interpolate(frame - delay, [4, 4 + fps * (hero ? 1.1 : 1.4)], [0, block.value], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (x) => 1 - Math.pow(1 - x, 3),
  });
  const text = `${block.prefix ?? ""}${formatNumber(count, block.decimals ?? 0)}`;
  const finalLen = `${block.prefix ?? ""}${formatNumber(block.value, block.decimals ?? 0)}${block.suffix ?? ""}`.length;
  const inner = CONTENT_WIDTH - 80 - 20;
  const fontSize = Math.min(hero ? 300 : compact ? 150 : 210, inner / (finalLen * 0.66));

  return (
    <Card delay={delay}>
      <Sfx name={hero ? "counterShort" : "counterLong"} at={delay + 4} />
      {hero ? <Sfx name="impact" at={delay} /> : null}
      <ToneTag text={TONE_TAG[t]} color={color} />
      <div
        style={{
          fontFamily: FONTS.display,
          fontWeight: 900,
          fontSize,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          color,
          marginTop: 18,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
        }}
      >
        {text}
        {block.suffix ? <span style={{ fontSize: fontSize * 0.62, marginLeft: 10, letterSpacing: "-0.01em" }}>{block.suffix}</span> : null}
      </div>
      <div style={{ fontFamily: FONTS.display, fontWeight: 600, fontSize: compact ? 34 : 40, lineHeight: 1.2, color: COLORS.ink, marginTop: compact ? 8 : 14 }}>
        {block.caption}
      </div>
    </Card>
  );
};

export const FactCard: React.FC<{ block: FactBlock; tone: Tone; delay: number }> = ({ block, tone, delay }) => {
  const color = toneColor(block.tone ?? tone);
  return (
    <Card delay={delay} accent={color}>
      {block.tag ? (
        <div style={{ marginBottom: 16 }}>
          <ToneTag text={block.tag.toUpperCase()} color={color} />
        </div>
      ) : null}
      <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 48, lineHeight: 1.18, color: COLORS.ink, letterSpacing: "-0.01em" }}>
        {block.text}
      </div>
    </Card>
  );
};

const TimelineRow: React.FC<{ year: string; text: string; color: string; delay: number; last: boolean; compact?: boolean }> = ({
  year,
  text,
  color,
  delay,
  last,
  compact,
}) => {
  const p = useEnter(delay);
  return (
    <div style={{ display: "flex", gap: 24, ...enterStyle(p, 40) }}>
      <Sfx name="pop" at={delay} volume={0.6} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 28 }}>
        <div style={{ width: 28, height: 28, backgroundColor: color, border: CARD.border, flexShrink: 0, marginTop: 6 }} />
        {!last ? <div style={{ width: 2, flex: 1, backgroundColor: COLORS.ink }} /> : null}
      </div>
      <div style={{ paddingBottom: last ? 0 : compact ? 18 : 30, flex: 1 }}>
        <div style={{ fontFamily: FONTS.mono, fontWeight: 700, fontSize: 30, color, letterSpacing: 1 }}>{year}</div>
        <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: compact ? 36 : 42, lineHeight: 1.15, color: COLORS.ink, marginTop: 4 }}>{text}</div>
      </div>
    </div>
  );
};

export const TimelineCard: React.FC<{ block: TimelineBlock; tone: Tone; delay: number; step: number; compact?: boolean }> = ({
  block,
  tone,
  delay,
  step,
  compact,
}) => (
  <Card delay={delay}>
    {block.items.map((item, i) => (
      <TimelineRow
        key={i}
        year={item.year}
        text={item.text}
        color={toneColor(item.tone ?? tone)}
        delay={delay + 6 + i * step}
        last={i === block.items.length - 1}
        compact={compact}
      />
    ))}
  </Card>
);

export const QuestionCard: React.FC<{ block: QuestionBlock; delay: number }> = ({ block, delay }) => {
  const frame = useCurrentFrame();
  const bounce = Math.sin(((frame - delay) / 30) * Math.PI * 2) * 6;
  return (
    <Card delay={delay} background={COLORS.ink} style={{ boxShadow: `4px 4px 0px ${COLORS.tournant}` }}>
      <Sfx name="notif" at={delay + 8} />
      <div style={{ fontFamily: FONTS.display, fontWeight: 900, fontSize: 58, lineHeight: 1.12, color: COLORS.bg, letterSpacing: "-0.02em" }}>
        {block.text}
      </div>
      <div
        style={{
          marginTop: 24,
          fontFamily: FONTS.mono,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: 2,
          color: COLORS.tournant,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span style={{ display: "inline-block", transform: `translateY(${bounce}px)` }}>↓</span>
        RÉPONDS EN COMMENTAIRE
      </div>
    </Card>
  );
};
