import { resolvableMarches } from "../ecs/queries";
import type { World } from "../ecs/world";
import { extractResources } from "./extractResources";

const finishActionPhase = (world: World) => {
  extractResources(world);
  world.phase = "order";
  world.activeOrder = undefined;
  world.spentOrders.clear();
  for (const order of world.orders.keys())
    world.locations.delete(order);
};

export const finishResolvedMarches = (world: World) => {
  if (resolvableMarches(world).length === 0) finishActionPhase(world);
};

export const advancePhase = (world: World) => {
  if (world.phase === "action") return finishActionPhase(world);
  world.phase = "action";
  finishResolvedMarches(world);
};
