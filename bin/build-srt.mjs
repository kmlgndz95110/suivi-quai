// Génère un SRT (3–4 mots par bloc) depuis une voix-off repérée [mm:ss] / [PAUSE x.xs].
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const MAX_WORDS = 4;
// Mots qui ne doivent pas rester orphelins en fin de bloc.
const WEAK = /^(le|la|les|un|une|des|du|de|d|et|en|à|au|aux|par|que|qui|votre|est|sous|plus|se|six|tout|coup|n’est|fonds)$/i;
const stamp = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
// Durée parlée ≈ longueur du mot + respiration sur la ponctuation.
const weight = (w) => (/\d/.test(w) ? 9 : w.length) + 2.2 + (/[.?!]$/.test(w) ? 5 : /[,:]$/.test(w) ? 2.5 : 0);

const chunk = (words) => {
  // Découpe optimale phrase par phrase : coût = blocs trop courts + coupures faibles.
  const n = words.length;
  const best = Array(n + 1).fill(Infinity), prev = Array(n + 1).fill(0);
  best[0] = 0;
  for (let i = 1; i <= n; i++)
    for (let k = 1; k <= Math.min(MAX_WORDS, i); k++) {
      const text = words.slice(i - k, i).join(" ");
      let c = best[i - k] + 1 + (k === 1 ? 2.5 : k === 2 ? 0.5 : 0) + (text.length > 27 ? 4 : 0);
      if (i < n && WEAK.test(words[i - 1])) c += 2;
      if (c < best[i]) (best[i] = c), (prev[i] = i - k);
    }
  const out = [];
  for (let i = n; i > 0; i = prev[i]) out.unshift(words.slice(prev[i], i));
  return out;
};

export const buildSrt = (text, durationSec) => {
  const segs = [...text.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]([\s\S]*?)(?=\[\d+:\d|$)/g)].map((m) => ({ start: +m[1] * 60 + +m[2], body: m[3] }));
  if (!segs.length) throw new Error("voix-off : aucun repère [mm:ss] trouvé");
  const cues = [];
  segs.forEach((s, i) => {
    const pause = [...s.body.matchAll(/\[PAUSE\s+([\d.]+)s\]/g)].reduce((a, m) => a + +m[1], 0);
    // Espaces insécables avant la ponctuation double : « leçon ? » reste un seul mot.
    const body = s.body.replace(/\[PAUSE[^\]]*\]/g, " ").replace(/\s+([:?!;])/g, "\u00a0$1").trim();
    const words = body.split(/[ \n\t]+/);
    const total = words.reduce((a, w) => a + weight(w), 0);
    const avail = (segs[i + 1]?.start ?? durationSec - 0.5) - s.start - pause;
    const k = Math.min(avail / total, 0.075); // ne ralentit pas artificiellement un segment court
    let t = s.start, sentence = [];
    const flush = () => {
      for (const c of chunk(sentence)) {
        const d = c.reduce((a, w) => a + weight(w), 0) * k;
        cues.push({ start: t, end: t + d, text: c.join(" ") });
        t += d;
      }
      sentence = [];
    };
    for (const w of words) { sentence.push(w); if (/[.?!:]$/.test(w)) flush(); }
    if (sentence.length) flush();
  });
  return cues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join("\n");
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { meta } = JSON.parse(fs.readFileSync(process.argv[2] ?? "data/suez_timeline.json", "utf8"));
  const srt = buildSrt(fs.readFileSync(meta.voiceover, "utf8"), meta.durationSec);
  fs.writeFileSync(meta.subtitles, srt);
  console.log(`✓ ${meta.subtitles} (${srt.match(/-->/g).length} blocs)`);
}
