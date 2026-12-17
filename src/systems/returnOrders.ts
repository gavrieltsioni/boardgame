import type { World } from "../ecs/world";

export const returnOrders = (world: World) => {
  world.spentOrders.clear();
  for (const token of world.orders.keys())
    world.locations.delete(token);
};
