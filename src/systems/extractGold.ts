import { resolvableOrders } from "../ecs/actions";
import { goldAt, grantedOrder } from "../ecs/queries";
import type { World } from "../ecs/world";
import { endTurn } from "./endTurn";
import { openOrder } from "./openOrder";
import { spendOrder } from "./spendOrder";

export const extractGold = (world: World) => {
  const { activeOrder, activeTeam: team } = world;
  const [token] = resolvableOrders(world);
  if (token === undefined) return endTurn(world);
  if (activeOrder === undefined)
    return openOrder(world, token, "extract");
  const { bonus } = grantedOrder(world, token, "extract")!;
  const territory = world.locations.get(token)!;
  const amount = goldAt(world, territory) + bonus;
  world.gold[team] += amount;
  spendOrder(world, "extract");
  world.announcements.push({
    text: `+${amount} Gold`,
    team,
    icon: "gold",
  });
};
