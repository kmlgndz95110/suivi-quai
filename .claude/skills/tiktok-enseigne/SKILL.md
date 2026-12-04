---
name: tiktok-enseigne
description: Génère une vidéo TikTok 9:16 (1080x1920, 30 fps, 25-30 s, MP4, prête à publier avec miniature + légende + hashtags) avec voix off française, musique et bruitages, racontant l'histoire d'une enseigne (succès, tournant, crise/fermeture ou domination) avec Remotion, dans la direction artistique « Éditorial / Infographie Pop ». À utiliser dès qu'on demande une vidéo TikTok/Reels/Shorts sur une marque, un magasin, une chaîne ou une enseigne, ou sur l'actualité du commerce (« fais la vidéo sur Camaïeu », « TikTok sur la chute de Pimkie », « 3 vidéos sur l'actu des enseignes »).
---

# tiktok-enseigne

Projet Remotion : `tiktok-enseigne/` (racine du dépôt). Une enseigne = un fichier `src/data/<slug>.json`.
Le code (design, rythme, safe zones, animations, son) est **déjà fixé** : pour une nouvelle vidéo, on n'écrit **que le JSON**.

## Workflow (à suivre dans l'ordre)

1. **Recherche** (WebSearch, mode extended pour l'actu) : dates, chiffres, procédure en cours. Ne garder que des faits sourcés ; si les sources divergent, prendre la formulation la plus prudente. Jamais de chiffre inventé. Pour « l'actualité récente », viser les 4-6 dernières semaines.
2. **Écrire** `tiktok-enseigne/src/data/<slug>.json` à partir de `template.json` (dans ce dossier de skill) : textes à l'écran + `voice` (script voix off). `slug` = nom de fichier, minuscules/chiffres/tirets.
3. **Enregistrer** l'enseigne dans `src/data/index.ts` (import + ajout au tableau `ENSEIGNES`).
4. **Rendre** : `cd tiktok-enseigne && npm run render -- <slug>` → `out/<slug>.mp4`.
   Chaîne automatique : validation → voix off → musique sur mesure → rendu → -14 LUFS → **contrôle du son** (échec si pas de piste audio, audio muet ou > 45 s).
   Produit aussi `out/<slug>-cover.jpg` (miniature) et `out/<slug>.txt` (légende, hashtags, conseils, sources).
   Viser **25-30 s** au total, accroche parlée ≤ 4 s ; si plus long, raccourcir les phrases `voice`.
5. **Contrôler** une image par scène (fin de chaque scène, minutage dans `public/voice/<slug>/timing.json`) avec ffmpeg et la regarder : rien ne doit déborder.
6. Livrer chaque MP4 + son `out/<slug>.txt` un par un (SendUserFile) et lister les sources.

Installation (1re fois) : `cd tiktok-enseigne && npm install && npm run setup-voice` (Kokoro TTS + voix française `ff_siwis` depuis GitHub, ~120 Mo dans `.models/`).
Studio : `npm run dev`. Étapes isolées : `npm run voice -- <slug>`, `node scripts/audio.mjs <slug>`, `npm run validate -- <slug>`.

## Règles imposées

### Stack & export
- Remotion 4 + React + TypeScript. 1080x1920, 30 fps, H.264 CRF 18, AAC 192 kb/s, durée = voix off (≤ 45 s).
- Données séparées du code : `src/data/<slug>.json` (schéma : `src/types.ts`).

### Direction artistique (Éditorial / Infographie Pop) — tokens dans `src/theme.ts`
- Fond crème `#F7F5F0` + grille éditoriale 60px légère + guides de colonnes.
- Titres / gros chiffres : Montserrat 800-900 (fallback Plus Jakarta Sans). Étiquettes d'étapes : JetBrains Mono (polices locales `@fontsource`).
- Cartes : bordure `2px solid #111111`, ombre `4px 4px 0px #111111`, angles droits.
- Palette sémantique via `tone` : `succes` #16A34A (succès/leader), `tournant` #D97706, `crise` #DC2626 (crise/fermeture), `neutre` #111111.
- Mettre 1 mot-clé du titre entre `**...**` → surlignage animé dans la couleur du tone.

### Safe zones TikTok (px)
Haut 150 · bas 320 · droite 140 · gauche 60 → zone de contenu 880 px de large. Géré par `Scene.tsx`.

### Densité & rythme
- Par scène : 1 titre + **1 à 2 blocs** (≤ 3 éléments visuels). **≤ 12 mots** par texte à l'écran.
- Types de blocs : `stat` (chiffre animé, `suffix` ≤ 4 car. : `M€`, `Md€`, `%`, `ans`), `fact`, `timeline` (2-3 étapes), `question`.
- Une frise + un 2e bloc déclenchent automatiquement le mode compact.
- Rythme rapide : chaque élément apparaît **au moment où la voix le dit** (cues du minutage), springs nerveux (`SPRING`), compteur 0,8 s, légère poussée caméra, sortie en 5 frames.

### Voix off (obligatoire)
- `voice` par scène : **1 phrase pour le titre + 1 phrase par bloc**, dans l'ordre (le validateur l'impose). ≤ 22 mots, viser 4-12.
- Unités en toutes lettres (« millions d'euros », jamais « M€ ») ; les nombres en chiffres sont bien lus.
- Accroche parlée ≤ 3-4 s. Dernière phrase : la question + « Dis-le en commentaire. »
- Kokoro `ff_siwis`, vitesse 1,25, silences coupés, voix normalisée à -16 dB RMS (`scripts/voice.py`).

### Son (automatique)
- Musique **originale générée par code** (`scripts/audio.mjs`, sans droits) : 128 BPM, arrangement calé sur les scènes de la voix, montée avant chaque transition ; mineure (`crise`/`fermeture`) ou majeure (`domination`). Volume 0,18 sous la voix (~11 dB d'écart).
- Bruitages synchronisés : whoosh (scène), pop (carte, étape), compteur + ding (chiffre), impact (chiffre d'accroche), notification (question).
- `"music": false` coupe la musique (voix + bruitages conservés), pour poser un son tendance dans TikTok.

### Structure narrative (5 scènes, durée pilotée par la voix)
| id | Durée cible | Contenu | tone conseillé |
|---|---|---|---|
| `hook` | 3-4 s | Accroche + **chiffre choc** (bloc `stat` obligatoire) | crise / succes |
| `origine` | 5-7 s | Fondation, concept, ascension | succes |
| `tournant` | 5-8 s | La décision stratégique qui change tout | tournant |
| `denouement` | 5-8 s | Crise/fermeture **ou** domination actuelle (`angle`) | crise / succes |
| `bilan` | 6-8 s | Bilan + **question ouverte** (bloc `question` obligatoire, avec « ? ») | neutre |

`angle` : `crise` | `fermeture` | `domination`. Au moins une entrée dans `sources`.
Sans voix off installée, repli automatique sur l'ancien minutage fixe de 45 s (`SCENE_TIMING`).

### Viralité (intégré au moteur — ne pas désactiver)
- **1re image = titre de l'accroche déjà affiché** (jamais d'écran vide), punch-in + secousse sur le chiffre choc, voix dès 0 s.
- Pulsation de l'image à chaque phrase, un nouvel élément visuel toutes les 1,5-3 s.
- Fin courte (0,9 s après la question) : la vidéo reboucle vite → re-visionnages.
- Série : `episode` affiché dans l'en-tête (« HISTOIRE D'ENSEIGNE · ÉP. 05 ») → incite à s'abonner. Incrémenter à chaque nouvelle vidéo.
- `post` obligatoire : `caption` ≤ 150 car. (chiffre choc + question, 1-2 émojis), 3-6 `hashtags` (marque + `#commerce` + `#histoiredenseigne` + `#apprendresurtiktok`).

## Écriture (pour la rétention)
- **Accroche = chiffre ou contraste + teaser** : « 229 magasins. Et ce n'est que le début. », « Sauvée il y a deux ans… elle rechute. »
- **Tutoyer** le spectateur, phrases de 4-10 mots, verbes forts (envahit, rechute, s'effondre, verrouille).
- Relances entre scènes : « Puis… », « Sauf que… », « Mais… ».
- Choisir des sujets d'actu **< 6 semaines**, ou une marque très connue ; alterner crises et succès.
- Ton éditorial, chiffres arrondis et datés ; jamais de chiffre attribué à un périmètre plus large que la source.
- Accroche = tension (« Le BHV rouvre… avec 120 millions de dettes »), pas de question dans le hook.
- Question finale clivante mais ouverte (« Faut-il sauver le BHV ? »).
- Le validateur refuse : `post` absent ou invalide, ordre de scènes faux, > 2 blocs, > 12 mots à l'écran, voix mal découpée ou trop longue, symboles d'unités dans la voix, tone invalide, hook sans chiffre, bilan sans question, slug non enregistré, sources absentes.

## Fichiers clés
`src/theme.ts` (tokens, safe zones, springs, volumes) · `src/types.ts` (schéma) · `src/timing.ts` · `src/scenes/Scene.tsx` · `src/components/*` · `scripts/voice.py` · `scripts/audio.mjs` · `scripts/validate.mjs` · `scripts/render.mjs`.
Exemples : `src/data/bhv-marais.json`, `afibel.json`, `carrefour.json`, `gifi.json`.
