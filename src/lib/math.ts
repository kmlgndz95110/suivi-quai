import { Easing, interpolate, spring } from "remotion";

/** Interpolation cubique monotone (Fritsch–Carlson) : lisse, et sans dépassement des données. */
export const monotone = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  d.forEach((dk, i) => {
    if (dk === 0) { m[i] = m[i + 1] = 0; return; }
    const a = m[i] / dk, b = m[i + 1] / dk, s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * dk; m[i + 1] = k * b * dk; }
  });
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (t: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(t, [a, b], [from, to], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
export const lerp = (t: number, input: number[], output: number[]) => interpolate(t, input, output, clamp);
/** Ressort physique démarrant à `at` (secondes). */
export const pop = (t: number, at: number, damping = 18, stiffness = 120) =>
  t <= at ? 0 : spring({ frame: (t - at) * 60, fps: 60, config: { damping, stiffness, mass: 0.9 } });
export const rand = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const fmt = (v: number) => { const r = Math.round(v); return r < 0 ? `−${-r}` : `${r}`; };
