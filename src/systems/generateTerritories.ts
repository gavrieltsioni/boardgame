import { createEntity, type World } from "../ecs/world";
import { floodRegions } from "../map/flooding";
import { carveLandmass } from "../map/landmass";
import {
  findBorders,
  findCoast,
  OCEAN,
  smoothOutline,
  traceLoop,
  type Border,
} from "../map/outlines";
import { growRegions } from "../map/regions";
import { findSpots } from "../map/spots";
import { createDiagram } from "../map/voronoi";

const createTerritoryMap = () => {
  const { cells, corners } = createDiagram();
  const land = carveLandmass(cells);
  const regions = floodRegions(land, growRegions(land));
  const borders = findBorders(land, regions);
  return { borders, corners };
};

const hasEnclaves = (borders: Map<number, Border[]>) =>
  [...borders.values()].some(
    (border) => traceLoop(border).length < border.length,
  );

export const generateTerritories = (world: World) => {
  world.territories.clear();
  world.outlines.clear();
  world.spots.clear();
  let map = createTerritoryMap();
  while (hasEnclaves(map.borders)) map = createTerritoryMap();
  const entities = new Map(
    [...map.borders.keys()].map((r) => [r, createEntity(world)]),
  );
  for (const [region, border] of map.borders) {
    const entity = entities.get(region)!;
    const outline = smoothOutline(traceLoop(border), map.corners);
    const neighbors = border
      .filter(({ beyond }) => beyond !== OCEAN)
      .map(({ beyond }) => entities.get(beyond)!);
    world.territories.set(entity, new Set(neighbors));
    world.outlines.set(entity, outline);
    world.spots.set(entity, findSpots(outline));
  }
  world.coast = new Set(
    [...findCoast(map.borders, map.corners)].map(
      (region) => entities.get(region)!,
    ),
  );
};
