import { grantedOrder } from "../ecs/queries";
import type { OrderKind, World } from "../ecs/world";

export const spendOrder = (world: World, kind: OrderKind) => {
  const token = world.activeOrder!;
  world.spentOrders.add(grantedOrder(world, token, kind)!);
  world.activeOrder = undefined;
};
