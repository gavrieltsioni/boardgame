import { marchOrigins } from "../ecs/queries";
import type { World } from "../ecs/world";

const startOrderPhase = (world: World) => {
  world.phase = "order";
  world.selected = undefined;
  world.spentOrders.clear();
  for (const order of world.orders.keys())
    world.locations.delete(order);
};

export const finishResolvedActions = (world: World) => {
  if (marchOrigins(world).length === 0) startOrderPhase(world);
};

export const advancePhase = (world: World) => {
  if (world.phase === "action") return startOrderPhase(world);
  world.phase = "action";
  finishResolvedActions(world);
};
