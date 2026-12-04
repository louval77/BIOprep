import type { DiagramId } from "@/content/types";
import { CellCycle } from "./cell-cycle";
import { Cladogram } from "./cladogram";
import { EnergyPyramid } from "./energy-pyramid";
import { GrowthCurves } from "./growth-curves";
import { PunnettDihybrid } from "./punnett-dihybrid";

const DIAGRAMS: Record<DiagramId, () => React.ReactElement> = {
  cladogram: Cladogram,
  "cell-cycle": CellCycle,
  "growth-curves": GrowthCurves,
  "energy-pyramid": EnergyPyramid,
  "punnett-dihybrid": PunnettDihybrid,
};

export function Diagram({ id }: { id: DiagramId }) {
  const Component = DIAGRAMS[id];
  return <Component />;
}
