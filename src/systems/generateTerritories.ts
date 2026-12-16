import type { World } from "../ecs/world";
import { createBorderTracer } from "../map/borders";
import { carveLandmass } from "../map/landmass";
import { createDiagram } from "../map/voronoi";

export const generateTerritories = (world: World) => {
  const diagram = createDiagram();
  const land = carveLandmass(diagram.cells);
  const outlineOf = createBorderTracer(diagram);
  for (const [entity, cell] of land) {
    const neighbors = cell.edges
      .map(({ neighbor }) => neighbor)
      .filter((neighbor) => land.has(neighbor));
    world.territories.set(entity, new Set(neighbors));
    world.outlines.set(entity, outlineOf(cell));
  }
};
