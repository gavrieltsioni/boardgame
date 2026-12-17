import { HERO_CARD } from "../config";
import { resourcesAt, unitsAt } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { contains, type Point } from "../map/geometry";

const { x: BESIDE, y: BELOW } = HERO_CARD.pieceDistance;
const OVERLAP_PENALTY = 3;

const clearance = (a: Point, b: Point) =>
  Math.min(
    Math.max(
      Math.abs(a.x - b.x) / BESIDE,
      Math.abs(a.y - b.y) / BELOW,
    ),
    1,
  );

const coverage = (outline: Point[], { x, y }: Point) => {
  const samples = [-50, 0, 50].map((dy) => ({ x, y: y + dy }));
  const inside = samples.filter((p) => contains(outline, p));
  return inside.length / samples.length;
};

const findObstacles = (world: World, territory: Entity) => {
  const spots = world.spots.get(territory)!;
  const units = unitsAt(world, territory).map(
    (unit) => spots[world.pieces.get(unit)!],
  );
  const { homeCastle, resources } = spots;
  const { length } = resourcesAt(world, territory);
  return [
    ...units,
    ...(homeCastle ? [homeCastle] : []),
    ...resources.slice(0, length),
  ];
};

export const heroSpot = (world: World, territory: Entity): Point => {
  const outline = world.outlines.get(territory)!;
  const spots = Object.values(
    world.spots.get(territory)!,
  ).flat();
  const obstacles = findObstacles(world, territory);
  const score = (spot: Point) =>
    coverage(outline, spot) +
    OVERLAP_PENALTY *
      Math.min(...obstacles.map((o) => clearance(spot, o)), 1);
  return spots
    .flatMap(({ x, y }) => [
      { x, y },
      { x, y: y - BELOW },
      { x, y: y + BELOW },
      { x: x - BESIDE, y },
      { x: x + BESIDE, y },
    ])
    .reduce((best, spot) =>
      score(spot) > score(best) ? spot : best,
    );
};
