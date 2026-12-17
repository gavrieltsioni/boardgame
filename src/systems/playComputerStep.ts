import { planMarch } from "../ai/planMarch";
import { planOrder } from "../ai/planOrder";
import { bestRecruit } from "../ai/planMuster";
import { planRetreat } from "../ai/planRetreat";
import { availableHeroes } from "../ecs/heroes";
import { marchOrigin, resolvableOrders } from "../ecs/actions";
import type { World } from "../ecs/world";
import { between, pick } from "../map/random";
import { changeBid } from "./bidDominance";
import { endTurn } from "./endTurn";
import { commitMarch, marchGrabbed } from "./marchUnits";
import { musterUnit } from "./musterUnit";
import { placeOrder } from "./placeOrder";
import { recruitHero } from "./recruitHero";
import { chooseRetreat } from "./retreatUnits";

const finishOrders = (world: World) => {
  const gold = world.gold[world.activeTeam];
  changeBid(world, Math.floor(between(0, gold / 2 + 1)));
  endTurn(world);
};

const orderStep = (world: World) => {
  const plan = planOrder(world);
  if (plan) placeOrder(world, plan.token, plan.territory);
  else finishOrders(world);
};

const openMarch = (world: World) => {
  world.activeOrder = resolvableOrders(world).find((token) =>
    planMarch(world, token, world.locations.get(token)!),
  );
  if (world.activeOrder === undefined) endTurn(world);
};

const marchStep = (world: World) => {
  if (world.retreats.length > 0)
    return chooseRetreat(world, planRetreat(world));
  const origin = marchOrigin(world);
  if (origin === undefined) return openMarch(world);
  const plan = planMarch(world, world.activeOrder!, origin);
  if (!plan) return commitMarch(world);
  world.grabbed = new Set(plan.units);
  marchGrabbed(world, plan.destination);
};

const musterStep = (world: World) => {
  const unit = bestRecruit(world);
  if (world.activeOrder !== undefined && unit)
    return musterUnit(world, unit);
  world.activeOrder = resolvableOrders(world).at(0);
  if (world.activeOrder === undefined) endTurn(world);
};

const refreshStep = (world: World) =>
  recruitHero(world, pick(availableHeroes(world)));

const COMPUTER_STEPS = {
  order: orderStep,
  reveal: endTurn,
  march: marchStep,
  muster: musterStep,
  refresh: refreshStep,
};

export const playComputerStep = (world: World) =>
  COMPUTER_STEPS[world.phase](world);
