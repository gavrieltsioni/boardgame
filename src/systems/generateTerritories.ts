import type { World } from "../ecs/world";
import { carveLandmass } from "../map/landmass";
import {
  findBorders,
  OCEAN,
  smoothOutline,
  traceLoop,
  type Border,
} from "../map/outlines";
import { growRegions } from "../map/regions";
import { createDiagram } from "../map/voronoi";

const createTerritoryMap = () => {
  const { cells, corners } = createDiagram();
  const land = carveLandmass(cells);
  const borders = findBorders(land, growRegions(land));
  return { borders, corners };
};

const hasEnclaves = (borders: Map<number, Border[]>) =>
  [...borders.values()].some(
    (border) => traceLoop(border).length < border.length,
  );

export const generateTerritories = (world: World) => {
  let map = createTerritoryMap();
  while (hasEnclaves(map.borders)) map = createTerritoryMap();
  for (const [entity, border] of map.borders) {
    const neighbors = border
      .map(({ beyond }) => beyond)
      .filter((beyond) => beyond !== OCEAN);
    world.territories.set(entity, new Set(neighbors));
    world.outlines.set(
      entity,
      smoothOutline(traceLoop(border), map.corners),
    );
  }
};
