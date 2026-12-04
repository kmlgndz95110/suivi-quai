import type { EnseigneData, EtapesData, ReelData } from "../types";
import gifi from "./gifi.json";
import bhvMarais from "./bhv-marais.json";
import afibel from "./afibel.json";
import carrefour from "./carrefour.json";
import normal from "./normal.json";
import maisonsDuMonde from "./maisons-du-monde.json";
import eauVive from "./eau-vive.json";
import puce from "./puce.json";
import puceReel from "./puce-reel.json";

/** Registre : une ligne par enseigne (src/data/<slug>.json). */
export const ENSEIGNES: EnseigneData[] = [gifi, bhvMarais, afibel, carrefour, normal, maisonsDuMonde, eauVive] as EnseigneData[];

/** Registre « Construis-le » (format étapes animées). */
export const ETAPES: EtapesData[] = [puce] as EtapesData[];

/** Registre « reel » (vrais plans + voix ElevenLabs + sous-titres mot à mot). */
export const REELS: ReelData[] = [puceReel] as ReelData[];
