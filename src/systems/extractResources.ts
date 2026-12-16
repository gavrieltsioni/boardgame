import { grantedOrder, hasAlliesAt } from "../ecs/queries";
import type { World } from "../ecs/world";

const UNITS = {
  castle: "VP",
  influence: "Influence",
  gold: "Gold",
};

export const extractResources = (world: World) => {
  for (const token of world.orders.keys()) {
    const extract = grantedOrder(world, token, "extract");
    const territory = world.locations.get(token);
    if (!extract || territory === undefined) continue;
    if (!hasAlliesAt(world, token, territory)) continue;
    const resource = world.resources.get(territory);
    if (!resource) continue;
    const amount = 1 + extract.bonus;
    const team = world.teams.get(token)!;
    world.stockpiles[team][resource] += amount;
    const text = `+${amount} ${UNITS[resource]}`;
    world.announcements.push({ territory, text });
  }
};
