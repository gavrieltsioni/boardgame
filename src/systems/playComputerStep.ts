import { planMarch } from "../ai/planMarch";
import { planOrder } from "../ai/planOrder";
import { marchOrigin, resolvableMarches } from "../ecs/queries";
import type { World } from "../ecs/world";
import { between } from "../map/random";
import { changeBid } from "./bidDominance";
import { endTurn } from "./endTurn";
import { commitMarch, marchGrabbed } from "./marchUnits";
import { placeOrder } from "./placeOrder";

const finishOrders = (world: World) => {
  const { gold } = world.stockpiles[world.activeTeam];
  changeBid(world, Math.floor(between(0, gold + 1)));
  endTurn(world);
};

const orderStep = (world: World) => {
  const plan = planOrder(world);
  if (plan) placeOrder(world, plan.token, plan.territory);
  else finishOrders(world);
};

const openMarch = (world: World) => {
  world.activeOrder = resolvableMarches(world).find((token) =>
    planMarch(world, token, world.locations.get(token)!),
  );
  if (world.activeOrder === undefined) endTurn(world);
};

const marchStep = (world: World) => {
  const origin = marchOrigin(world);
  if (origin === undefined) return openMarch(world);
  const plan = planMarch(world, world.activeOrder!, origin);
  if (!plan) return commitMarch(world);
  world.grabbed = new Set(plan.units);
  marchGrabbed(world, plan.destination);
};

export const playComputerStep = (world: World) =>
  world.phase === "order" ? orderStep(world) : marchStep(world);
