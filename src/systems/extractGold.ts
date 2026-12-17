import { grantedOrder, hasGold, isSecured } from "../ecs/queries";
import type { World } from "../ecs/world";

export const extractGold = (world: World) => {
  for (const token of world.orders.keys()) {
    const extract = grantedOrder(world, token, "extract");
    const territory = world.locations.get(token);
    if (!extract || territory === undefined) continue;
    if (!isSecured(world, token, territory)) continue;
    if (!hasGold(world, territory)) continue;
    const amount = 1 + extract.bonus;
    world.gold[world.teams.get(token)!] += amount;
    const text = `+${amount} Gold`;
    world.announcements.push({ territory, text });
  }
};
