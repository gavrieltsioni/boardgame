import { HERO_CARD, PLACED_ORDER_SIZE } from "../config";
import { ordersAt, resourcesAt } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { heroSpot } from "./heroSpot";

export const orderPlacement = (
  world: World,
  token: Entity,
  territory: Entity,
) => {
  const isHero = world.heroes.has(token);
  const spots = world.spots.get(territory)!;
  const isOccupied = resourcesAt(world, territory).length > 0;
  const { x, y } = isHero
    ? heroSpot(world, territory)
    : isOccupied
      ? spots.order
      : spots.resources[0];
  const index = ordersAt(world, territory).indexOf(token);
  return {
    x: x + index * PLACED_ORDER_SIZE,
    y,
    size: isHero ? HERO_CARD.width : PLACED_ORDER_SIZE,
  };
};
