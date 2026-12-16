import type { World } from "../ecs/world";

export const extractResources = (world: World) => {
  for (const [order, kinds] of world.orders) {
    const territory = world.locations.get(order);
    if (!kinds.includes("extract")) continue;
    if (territory === undefined) continue;
    const resource = world.resources.get(territory);
    if (!resource) continue;
    world.stockpile[resource]++;
    world.extractions.push(territory);
  }
};
