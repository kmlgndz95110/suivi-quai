import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/inter/index.css";
import { continueRender, delayRender } from "remotion";

export const C = {
  bg: "#070A0F", grid: "#1E293B", tension: "#F59E0B", cash: "#38BDF8", danger: "#EF4444", text: "#F8FAFC", muted: "#94A3B8",
};
export const DISPLAY = '"Space Grotesk Variable"';
export const BODY = '"Inter Variable"';
export const W = 1080, H = 1920;
// Zones safe TikTok : 14 % haut, 22 % bas, 8 % gauche/droite.
export const SAFE = { top: H * 0.14, bottom: H * 0.78, left: W * 0.08, right: W * 0.92 };

const handle = delayRender("Polices Space Grotesk + Inter");
const probe = "Éàç0123456789−’";
export const fontsReady = Promise.all([700, 600, 500].flatMap((w) => [document.fonts.load(`${w} 64px ${DISPLAY}`, probe), document.fonts.load(`${w} 64px ${BODY}`, probe)]))
  .then((r) => {
    if (r.some((f) => f.length === 0)) throw new Error("Police manquante");
    continueRender(handle);
  });
