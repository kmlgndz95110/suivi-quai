---
name: tiktok-enseigne
description: Génère une vidéo TikTok 9:16 (1080x1920, 30 fps, 45 s, MP4) racontant l'histoire d'une enseigne (succès, tournant, crise/fermeture ou domination) avec Remotion, dans la direction artistique « Éditorial / Infographie Pop ». À utiliser dès qu'on demande une vidéo TikTok/Reels/Shorts sur une marque, un magasin, une chaîne ou une enseigne (« fais la vidéo sur Camaïeu », « TikTok sur la chute de Pimkie », « vidéo enseigne Action »).
---

# tiktok-enseigne

Projet Remotion : `tiktok-enseigne/` (racine du dépôt). Une enseigne = un fichier `src/data/<slug>.json`.
Le code (design, timing, safe zones, animations) est **déjà fixé** : pour une nouvelle vidéo, on n'écrit **que le JSON**.

## Workflow (à suivre dans l'ordre)

1. **Recherche** (WebSearch) : dates, chiffres, procédure en cours. Ne garder que des faits sourcés ; si les sources divergent, prendre la formulation la plus prudente. Jamais de chiffre inventé.
2. **Écrire** `tiktok-enseigne/src/data/<slug>.json` à partir de `template.json` (dans ce dossier de skill). `slug` = nom de fichier, minuscules/chiffres/tirets.
3. **Enregistrer** l'enseigne dans `src/data/index.ts` (import + ajout au tableau `ENSEIGNES`).
4. **Valider** : `cd tiktok-enseigne && npm run validate -- <slug>` (bloquant, doit afficher ✓).
5. **Prévisualiser** une image par scène (frames 90, 400, 760, 1120, 1330) et la regarder :
   `npx remotion still src/index.ts <slug> out/still-<f>.png --frame=<f>` — vérifier qu'aucun bloc ne déborde de la zone sûre.
6. **Rendre** : `npm run render -- <slug>` → `out/<slug>.mp4` (valide, génère l'audio, rend, normalise le volume ; utilise `/opt/pw-browsers/chromium_headless_shell` s'il existe, sinon `REMOTION_BROWSER_EXECUTABLE`).
7. Lister les sources à l'utilisateur.

Installation (1re fois) : `cd tiktok-enseigne && npm install`. Studio : `npm run dev` (génère l'audio). Audio seul : `npm run audio`.

## Règles imposées

### Stack & export
- Remotion 4 + React + TypeScript. 1080x1920, 30 fps, 1350 frames, H.264 CRF 18, yuv420p.
- Données séparées du code : `src/data/<slug>.json` (schéma : `src/types.ts`).

### Direction artistique (Éditorial / Infographie Pop) — tokens dans `src/theme.ts`
- Fond crème `#F7F5F0` + grille éditoriale 60px légère + guides de colonnes.
- Titres / gros chiffres : Montserrat 800-900 (fallback Plus Jakarta Sans). Étiquettes d'étapes : JetBrains Mono (polices locales `@fontsource`, pas de réseau au rendu).
- Cartes : bordure `2px solid #111111`, ombre `4px 4px 0px #111111`, angles droits.
- Palette sémantique via `tone` : `succes` #16A34A (succès/leader), `tournant` #D97706, `crise` #DC2626 (crise/fermeture), `neutre` #111111.
- Mettre 1 mot-clé du titre entre `**...**` → surlignage animé dans la couleur du tone.

### Safe zones TikTok (px)
Haut 150 · bas 320 · droite 140 · gauche 60 → zone de contenu 880 px de large. Tout le contenu vit dedans (géré par `Scene.tsx`).

### Densité
- Par scène : 1 titre + **1 à 2 blocs** (≤ 3 éléments visuels).
- **≤ 12 mots** par bloc de texte (titre, légende, fait, étape, question). Viser 6-10.
- Types de blocs : `stat` (chiffre animé, `suffix` ≤ 4 car. : `M€`, `Md€`, `%`), `fact`, `timeline` (2-3 étapes), `question`.
- Une frise + un 2e bloc déclenchent automatiquement le mode compact.
- Animations : `spring()` Remotion uniquement (entrées en glissé, cartes « pop », compteur, surlignage) ; pas de transitions agressives.

### Son (automatique, toujours présent)
- Bande-son **originale générée par code** (`scripts/audio.mjs` → `public/audio/`, sans droits ni réseau) : musique 120 BPM calée sur les 5 scènes (montée avant chaque transition), ambiance `crise` (mineure) ou `domination` (majeure) selon `angle`.
- Bruitages synchronisés dans les composants : whoosh (changement de scène), pop (carte, étape de frise), compteur + ding (chiffre), impact (chiffre de l'accroche), notification (question finale).
- Volumes dans `AUDIO` (`src/theme.ts`) ; le rendu normalise à **-14 LUFS** (standard TikTok). `"music": false` dans le JSON coupe la musique (bruitages conservés), par ex. pour poser un son tendance dans TikTok.
- Pas de voix off intégrée (pas de moteur TTS) : utiliser la voix de synthèse de TikTok, ou en ajouter une via `<Html5Audio>` si un fichier voix est fourni.

### Structure narrative (45 s, fixe, `SCENE_TIMING`)
| id | Temps | Contenu | tone conseillé |
|---|---|---|---|
| `hook` | 0-4 s | Accroche + **chiffre choc** (bloc `stat` obligatoire) | crise / succes |
| `origine` | 4-14 s | Fondation, concept, ascension | succes |
| `tournant` | 14-26 s | La décision stratégique qui change tout | tournant |
| `denouement` | 26-38 s | Crise/fermeture **ou** domination actuelle (`angle`) | crise / succes |
| `bilan` | 38-45 s | Bilan + **question ouverte** (bloc `question` obligatoire, avec « ? ») | neutre |

`angle` : `crise` | `fermeture` | `domination`. Au moins une entrée dans `sources`.

## Écriture
- Ton éditorial, phrases nominales, chiffres arrondis et datés.
- Accroche = tension (« Le roi du discount au tribunal »), pas de question dans le hook.
- Question finale clivante mais ouverte (« X peut-il encore être sauvé ? »).
- Le validateur (`scripts/validate.mjs`) refuse : ordre de scènes faux, > 2 blocs, > 12 mots, tone invalide, hook sans chiffre, bilan sans question, slug non enregistré, sources absentes.

## Fichiers clés
`src/theme.ts` (tokens/timing/safe zones) · `src/types.ts` (schéma) · `src/scenes/Scene.tsx` (mise en page) · `src/components/*` (blocs) · `scripts/validate.mjs` · `scripts/audio.mjs` · `scripts/render.mjs` · `src/components/Sfx.tsx`.
Exemple complet : `src/data/gifi.json`.
