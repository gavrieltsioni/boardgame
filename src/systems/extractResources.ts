import type { World } from "../ecs/world";

export const extractResources = (world: World) => {
  for (const [order, kind] of world.orders) {
    const territory = world.locations.get(order);
    if (kind !== "extract" || territory === undefined) continue;
    const resource = world.resources.get(territory);
    if (!resource) continue;
    world.stockpile[resource]++;
    world.extractions.push(territory);
  }
};
