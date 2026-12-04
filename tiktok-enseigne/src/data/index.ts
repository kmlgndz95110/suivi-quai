import type { EnseigneData } from "../types";
import gifi from "./gifi.json";
import bhvMarais from "./bhv-marais.json";
import afibel from "./afibel.json";
import carrefour from "./carrefour.json";

/** Registre : une ligne par enseigne (src/data/<slug>.json). */
export const ENSEIGNES: EnseigneData[] = [gifi, bhvMarais, afibel, carrefour] as EnseigneData[];
