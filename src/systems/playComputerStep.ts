import { planMarch } from "../ai/planMarch";
import { planOrder } from "../ai/planOrder";
import { bestRecruit } from "../ai/planMuster";
import { planRetreat } from "../ai/planRetreat";
import { planSiege } from "../ai/planSiege";
import { planStrike } from "../ai/planStrike";
import { condemnedUnits } from "../ecs/retreats";
import { availableHeroes } from "../ecs/heroes";
import {
  isReady,
  marchOrigin,
  musterSite,
  resolvableOrders,
} from "../ecs/actions";
import type { Entity, OrderKind, World } from "../ecs/world";
import { between, pick } from "../map/random";
import { besiegeOrder } from "./besiegeOrder";
import { changeBid } from "./bidDominance";
import { endTurn } from "./endTurn";
import { extractGold } from "./extractGold";
import { commitMarch, marchGrabbed } from "./marchUnits";
import { musterUnit } from "./musterUnit";
import { openOrder } from "./openOrder";
import { placeOrder } from "./placeOrder";
import { presentHero } from "./presentHero";
import { recruitHero } from "./recruitHero";
import { chooseRetreat, strikeUnit } from "./retreatUnits";

const finishOrders = (world: World) => {
  const gold = world.gold[world.activeTeam];
  changeBid(world, Math.floor(between(0, gold / 2 + 1)));
  endTurn(world);
};

const orderStep = (world: World) => {
  let plan = planOrder(world);
  if (!plan) return finishOrders(world);
  while (plan) {
    placeOrder(world, plan.token, plan.territory);
    plan = planOrder(world);
  }
};

const ACTION_PRIORITY: OrderKind[] = ["siege", "march", "muster"];

const chooseOrder = (world: World) => {
  const tokens = resolvableOrders(world);
  const isWorthwhile = (token: Entity, kind: OrderKind) =>
    isReady(world, token, kind) &&
    (kind !== "march" ||
      planMarch(world, token, world.locations.get(token)!));
  for (const kind of ACTION_PRIORITY) {
    const token = tokens.find((t) => isWorthwhile(t, kind));
    if (token !== undefined) return openOrder(world, token, kind);
  }
  endTurn(world);
};

const marchStep = (world: World, origin: Entity) => {
  const plan = planMarch(world, world.activeOrder!, origin);
  if (!plan) return commitMarch(world);
  world.grabbed = new Set(plan.units);
  marchGrabbed(world, plan.destination);
};

const actionStep = (world: World) => {
  if (condemnedUnits(world).length > 0)
    return strikeUnit(world, planStrike(world));
  if (world.retreats.length > 0)
    return chooseRetreat(world, planRetreat(world));
  const besieged = planSiege(world);
  if (besieged !== undefined) return besiegeOrder(world, besieged);
  const origin = marchOrigin(world);
  if (origin !== undefined) return marchStep(world, origin);
  if (musterSite(world) !== undefined)
    return musterUnit(
      world,
      bestRecruit(world, world.activeOrder!)!,
    );
  chooseOrder(world);
};

const refreshStep = (world: World) => {
  const token = recruitHero(world, pick(availableHeroes(world)));
  if (token !== undefined) presentHero(world, token);
};

const COMPUTER_STEPS = {
  order: orderStep,
  reveal: endTurn,
  action: actionStep,
  extract: extractGold,
  refresh: refreshStep,
};

export const playComputerStep = (world: World) =>
  COMPUTER_STEPS[world.phase](world);
