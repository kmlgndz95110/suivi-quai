import type { StageProps } from "./kit";
import { PuceBuild } from "./puce";

/** Registre des animations « Construis-le » : clé = champ `build` du JSON. */
export const BUILDS: Record<string, React.FC<StageProps>> = {
  puce: PuceBuild,
};
