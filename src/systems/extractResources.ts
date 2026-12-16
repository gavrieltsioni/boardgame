import { grantsOrder } from "../ecs/queries";
import type { World } from "../ecs/world";

export const extractResources = (world: World) => {
  for (const order of world.orders.keys()) {
    const territory = world.locations.get(order);
    if (!grantsOrder(world, order, "extract")) continue;
    if (territory === undefined) continue;
    const resource = world.resources.get(territory);
    if (!resource) continue;
    world.stockpile[resource]++;
    world.extractions.push(territory);
  }
};
