import type { EnseigneData } from "../types";
import gifi from "./gifi.json";
import bhvMarais from "./bhv-marais.json";
import afibel from "./afibel.json";
import carrefour from "./carrefour.json";
import normal from "./normal.json";
import maisonsDuMonde from "./maisons-du-monde.json";
import eauVive from "./eau-vive.json";

/** Registre : une ligne par enseigne (src/data/<slug>.json). */
export const ENSEIGNES: EnseigneData[] = [gifi, bhvMarais, afibel, carrefour, normal, maisonsDuMonde, eauVive] as EnseigneData[];
