import { resolvableOrders } from "../ecs/actions";
import { grantedOrder } from "../ecs/queries";
import type { World } from "../ecs/world";
import { endTurn } from "./endTurn";

export const extractGold = (world: World) => {
  const [token] = resolvableOrders(world);
  if (token === undefined) return endTurn(world);
  const { bonus } = grantedOrder(world, token, "extract")!;
  const amount = 1 + bonus;
  world.gold[world.activeTeam] += amount;
  world.spentOrders.add(token);
  world.announcements.push({
    at: token,
    text: `Extract: +${amount} Gold`,
  });
};
