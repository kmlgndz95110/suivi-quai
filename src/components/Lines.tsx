import { C, DISPLAY } from "../lib/theme";
import { ease, pop } from "../lib/math";
import type { Line } from "../lib/types";

/** Titres révélés ligne à ligne derrière un masque (jamais de texte « posé » brutalement). */
export const Lines: React.FC<{ t: number; lines: Line[]; size: number; align?: "left" | "center"; out?: number }> = ({ t, lines, size, align = "left", out = Infinity }) => {
  const o = Number.isFinite(out) ? ease(t, out - 0.35, out) : 0;
  return (
    <div style={{ textAlign: align, opacity: 1 - o, transform: `translateY(${-24 * o}px)` }}>
      {lines.map((l, i) => {
        // at absent ou 0 : déjà présent à l'image 0 (accroche + boucle).
        const p = l.at ? pop(t, l.at, 20, 110) : 1;
        const s = l.small ? size * 0.42 : size;
        return (
          <div key={i} style={{ overflow: "hidden", padding: "0 6px 0.14em", marginBottom: l.small ? 0 : "-0.04em" }}>
            <span data-safe={l.text} style={{ display: "inline-block", fontFamily: DISPLAY, fontWeight: l.small ? 500 : 700, fontSize: s, lineHeight: 1.06, letterSpacing: l.small ? "-0.005em" : "-0.045em", whiteSpace: "nowrap", color: l.accent ? C[l.accent] : l.small ? C.muted : C.text, transform: `translateY(${(1 - p) * 118}%)`, opacity: p > 0.01 ? 1 : 0 }}>{l.text}</span>
          </div>
        );
      })}
    </div>
  );
};
