---
name: tiktok-construis
description: Génère une vidéo TikTok 9:16 « Construis-le » (1080x1920, 30 fps, 30-40 s, MP4 prêt à publier) qui explique la fabrication ou la construction d'un objet hors norme étape par étape (puce électronique, gratte-ciel, pont, fusée, tunnel, barrage…) avec une animation SVG par étape, une voix off française, une musique et des bruitages, puis un final « Bravo ! Tu viens de construire… ». À utiliser dès qu'on demande une vidéo explicative animée, « comment c'est fabriqué », « construis un… en N étapes », ou une vidéo pédagogique dynamique pour TikTok/Reels/Shorts.
---

# tiktok-construis — format « Construis-le »

Même projet Remotion que `tiktok-enseigne` (`tiktok-enseigne/`), même DA (fond crème, grille, cartes à bordure 2px + ombre 4px, Montserrat / JetBrains Mono, vert/ambre/rouge), même chaîne voix + musique + contrôle du son.
Exemple complet : `src/data/puce.json` + `src/builds/puce.tsx`.

**Skills à charger pour un rendu pro (pas « effet IA »)** : `short-form-video` (hook, coupes irrégulières 2-4 s, boucle), `caption-animation` + `remotion-captions` (sous-titres mot à mot calés sur la voix), `remotion-best-practices` → `remotion-markup` (vidéos, transitions, motion blur, effets). Voix réelle ElevenLabs plutôt que Kokoro ; vraies images (b-roll vidIQ) plutôt que du SVG plat.

## Structure imposée
| Scène | Durée | Contenu |
|---|---|---|
| `hook` | ~3 s | « Fabrique un(e) **X** en N étapes » ; animation : matière première → objet final ; voix : défi + teaser (« Et tout commence… avec du sable. ») |
| `step-1` … `step-N` (4-10) | 2-4,5 s chacune | Badge « ÉTAPE 03/08 » + pastilles de progression, titre à l'impératif (« Tire un **lingot** »), **animation qui construit l'objet**, fiche chiffrée (`chip`) |
| `finale` | ~6 s | « **BRAVO !** » + « Tu viens de fabriquer… », objet final + rayons + confettis + fanfare, fiche « en vrai » (durée, coût, record), puis question « Prochain défi ? » |

Total visé : **30-40 s**, une nouvelle image toutes les 2-4 s.

## Workflow
1. **Recherche** : étapes réelles du procédé, 1 chiffre vérifiable par étape (température, taille, durée, quantité). Simplifier sans fausser.
2. **JSON** `tiktok-enseigne/src/data/<slug>.json` avec `"format": "etapes"`, `sujet`, `build`, `series` (« CONSTRUIS-LE »), `episode`, `post`, `sources`, `scenes` (voir `puce.json`). L'enregistrer dans `ETAPES` (`src/data/index.ts`).
3. **Animation** `src/builds/<build>.tsx` : exporter un composant `({ step, f, dur })` qui dessine en SVG (viewBox 880x820) la scène `step` (0 = hook, N+1 = finale) à la frame `f`. Le déclarer dans `src/builds/index.ts`.
   - Outils dans `src/builds/kit.tsx` : `sp()` (spring), `lin()`, `ease()`, `rand()` déterministe, `Ground`, `ChipIcon` (à imiter pour l'objet final).
   - Style : traits encre `#111` 3-5 px, ombres franches décalées (forme dupliquée en `#111` à +6/+7 px), aplats de la palette, étiquettes JetBrains Mono en capitales.
   - **Chaque étape part de l'état de la précédente** et montre l'action (verser, chauffer, découper, empiler, assembler) avec 2-3 mouvements visibles : chute avec spring, croissance, balayage, rotation, zoom.
   - Garder le contenu dans le viewBox : rien au-dessus de y≈40 ni sous y≈810 (le titre est juste au-dessus).
4. **Rendre** : `cd tiktok-enseigne && npm run render -- <slug>` (validation → voix → musique « build » → rendu → -14 LUFS → contrôle du son → miniature + `out/<slug>.txt`).
5. **Contrôler** une image à 80 % de chaque scène (`npx remotion still … --frame=… --scale=0.3`, assembler avec ffmpeg) et corriger les chevauchements avant le rendu final.
6. Livrer le MP4 + le `.txt` (SendUserFile) et lister les sources.

## Règles d'écriture
- Titres ≤ 8 mots, à l'impératif, en tutoyant ; 1 mot-clé en `**...**`.
- Voix : 1-3 phrases par scène, ≤ 20 mots, commençant par « Étape N : » pour les étapes ; unités en toutes lettres ; **éviter les nombres à rallonge** (« 99,9999999 % » est mal lu → « pur à presque cent pour cent »).
- `chip.value` ≤ 14 caractères (« 1 414 °C », « 300 mm », « +10 »), `chip.caption` court.
- Finale : 3 phrases (bravo, fait réel, « Prochain défi ? Dis-le en commentaire. »), `subtitle` et `question` obligatoires.
- Le validateur (`scripts/validate.mjs`) refuse un JSON hors de ces règles.

## Variante « reel » (recommandée : rendu réel, pas « effet IA ») — exemple `src/data/puce-reel.json`
1. Script voix (même structure hook → « Étape un : … » → « Bravo ! … Prochain défi ? Dis-le en commentaire. »).
2. Voix : ElevenLabs `creative_generate_speech`, modèle `eleven_v4`, voix Hugo `3Tp5mYhT9wrfnry9pzvV`. Télécharger le mp3 dans `public/voice/<slug>/voice.mp3` et écrire `words.json` ({ words: [{text,start,end}] }) à partir des `words` renvoyés par `creative_get_flow_run_status`.
3. Plans : `vidiq_find_broll` (1 crédit/recherche ; requêtes anglaises précises, sans filtre portrait pour plus de choix), télécharger dans `public/broll/<slug>/` (non versionné), vérifier une image par clip, puis lister `shots` ({at, src, from, zoom?}, `at` en secondes de la voix d'origine) : 1 plan toutes les 1,5-3 s, coupes irrégulières, dernier plan = premier (boucle).
4. `chips` : chiffre clé affiché quand la voix le dit. `tempo` : 1.1-1.15 pour viser ≤ 43 s.
5. `npm run render -- <slug>` (scripts/reel.mjs → musique → rendu → -14 LUFS → contrôle). Créditer les vidéastes Pexels (`credits`).
Hôtes réseau nécessaires : `videos.pexels.com`, `elevenlabsusercontent.com`.
