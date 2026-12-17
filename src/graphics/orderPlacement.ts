import {
  HERO_CARD,
  PLACED_HERO_SIZE,
  PLACED_ORDER_SIZE,
  PLACED_ORDER_SPACING,
} from "../config";
import { ordersAt, resourcesAt } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";

const HERO_SIZE =
  (HERO_CARD.width * PLACED_HERO_SIZE) / HERO_CARD.portraitSize;

export const orderPlacement = (
  world: World,
  token: Entity,
  territory: Entity,
) => {
  const { order, resources } = world.spots.get(territory)!;
  const isOccupied = resourcesAt(world, territory).length > 0;
  const { x, y } = isOccupied ? order : resources[0];
  const index = ordersAt(world, territory).indexOf(token);
  return {
    x: x + index * PLACED_ORDER_SPACING,
    y,
    size: world.heroes.has(token) ? HERO_SIZE : PLACED_ORDER_SIZE,
  };
};
