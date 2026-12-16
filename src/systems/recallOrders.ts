import { activeOrders } from "../ecs/queries";
import type { World } from "../ecs/world";

export const recallOrders = (world: World) => {
  for (const token of activeOrders(world))
    world.locations.delete(token);
};
