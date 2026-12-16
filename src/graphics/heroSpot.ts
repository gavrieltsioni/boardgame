import { HERO_CARD } from "../config";
import type { Entity, World } from "../ecs/world";

export const heroSpot = (
  { pieceSpots, resourceSpots, resources }: World,
  territory: Entity,
) => {
  const { x, y } = pieceSpots.get(territory)!;
  const resourceAbove =
    resources.has(territory) && resourceSpots.get(territory)!.y < y;
  const offset = HERO_CARD.pieceDistance;
  return { x, y: resourceAbove ? y + offset : y - offset };
};
