import {
  extractableAt,
  grantedOrder,
  hasAlliesAt,
} from "../ecs/queries";
import type { World } from "../ecs/world";
import { capitalize } from "../graphics/capitalize";

export const extractResources = (world: World) => {
  for (const token of world.orders.keys()) {
    const extract = grantedOrder(world, token, "extract");
    const territory = world.locations.get(token);
    if (!extract || territory === undefined) continue;
    if (!hasAlliesAt(world, token, territory)) continue;
    const resource = extractableAt(world, territory);
    if (!resource) continue;
    const amount = 1 + extract.bonus;
    const team = world.teams.get(token)!;
    world.stockpiles[team][resource] += amount;
    const text = `+${amount} ${capitalize(resource)}`;
    world.announcements.push({ territory, text });
  }
};
