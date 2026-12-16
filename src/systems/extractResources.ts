import { grantedOrder } from "../ecs/queries";
import type { World } from "../ecs/world";

export const extractResources = (world: World) => {
  for (const token of world.orders.keys()) {
    const extract = grantedOrder(world, token, "extract");
    const territory = world.locations.get(token);
    if (!extract || territory === undefined) continue;
    const resource = world.resources.get(territory);
    if (!resource) continue;
    const amount = 1 + extract.bonus;
    world.stockpile[resource] += amount;
    world.extractions.push({ territory, resource, amount });
  }
};
