import { createEntity, type World } from "../ecs/world";
import { PIECE_SIZE, RESOURCE_SIZE } from "../config";
import { roomiestPoint, squareAround } from "../map/geometry";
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
    const pieceSpot = roomiestPoint(outline);
    world.pieceSpots.set(entity, pieceSpot);
    const pieceArea = squareAround(pieceSpot, PIECE_SIZE);
    const resourceSpot = roomiestPoint(outline, pieceArea);
    const resourceArea = squareAround(resourceSpot, RESOURCE_SIZE);
    world.resourceSpots.set(entity, resourceSpot);
    world.orderSpots.set(
      entity,
      roomiestPoint(outline, pieceArea, resourceArea),
    );
  }
};
