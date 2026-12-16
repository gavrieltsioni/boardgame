import { orderableTerritories } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";

export const placeOrder = (
  world: World,
  order: Entity,
  territory?: Entity,
) => {
  if (world.phase !== "order") return;
  if (territory === undefined) world.locations.delete(order);
  else if (orderableTerritories(world, order).includes(territory))
    world.locations.set(order, territory);
  world.activeOrder = undefined;
};
