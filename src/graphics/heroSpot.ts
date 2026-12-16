import { HERO_CARD, PIECE_SIZE } from "../config";
import type { Entity, World } from "../ecs/world";
import type { Point } from "../map/geometry";

const clearance = (a: Point, b: Point) => {
  const { placedWidth, pieceDistance } = HERO_CARD;
  const reach = (placedWidth + PIECE_SIZE) / 2;
  const beside = Math.abs(a.x - b.x) / reach;
  const stacked = Math.abs(a.y - b.y) / pieceDistance;
  return Math.max(beside, stacked);
};

export const heroSpot = (
  { spots, resources }: World,
  territory: Entity,
): Point => {
  const { footman, knight, resource, order } = spots.get(territory)!;
  const obstacles = resources.has(territory)
    ? [footman, knight, resource]
    : [footman, knight];
  const crowding = (spot: Point) =>
    Math.min(...obstacles.map((o) => clearance(spot, o)), 1);
  const offset = HERO_CARD.pieceDistance;
  return [footman, knight]
    .flatMap(({ x, y }) => [
      { x, y: y - offset },
      { x, y: y + offset },
    ])
    .reduce(
      (best, spot) =>
        crowding(spot) > crowding(best) ? spot : best,
      order,
    );
};
