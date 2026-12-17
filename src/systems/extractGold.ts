import { resolvableOrders } from "../ecs/actions";
import { grantedOrder } from "../ecs/queries";
import type { World } from "../ecs/world";
import { endTurn } from "./endTurn";
import { openOrder } from "./openOrder";

export const extractGold = (world: World) => {
  const { activeOrder, activeTeam: team } = world;
  const [token] = resolvableOrders(world);
  if (token === undefined) return endTurn(world);
  if (activeOrder === undefined)
    return openOrder(world, token, "extract");
  const amount = 1 + grantedOrder(world, token, "extract")!.bonus;
  world.gold[team] += amount;
  world.spentOrders.add(token);
  world.activeOrder = undefined;
  world.announcements.push({
    text: `+${amount} Gold`,
    team,
    isGold: true,
  });
};
