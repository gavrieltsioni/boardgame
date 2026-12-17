import { planMarch } from "../ai/planMarch";
import { planOrder } from "../ai/planOrder";
import { bestRecruit } from "../ai/planMuster";
import { planRetreat } from "../ai/planRetreat";
import { planStrike } from "../ai/planStrike";
import { condemnedUnits } from "../ecs/retreats";
import { availableHeroes } from "../ecs/heroes";
import {
  marchOrigin,
  musterSite,
  resolvableOrders,
} from "../ecs/actions";
import { grantedOrder } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { between, pick } from "../map/random";
import { changeBid } from "./bidDominance";
import { endTurn } from "./endTurn";
import { extractGold } from "./extractGold";
import { commitMarch, marchGrabbed } from "./marchUnits";
import { musterUnit } from "./musterUnit";
import { openOrder } from "./openOrder";
import { placeOrder } from "./placeOrder";
import { presentToken } from "./presentToken";
import { recruitHero } from "./recruitHero";
import { chooseRetreat, strikeUnit } from "./retreatUnits";

const finishOrders = (world: World) => {
  const gold = world.gold[world.activeTeam];
  changeBid(world, Math.floor(between(0, gold / 2 + 1)));
  endTurn(world);
};

const orderStep = (world: World) => {
  const plan = planOrder(world);
  if (!plan) return finishOrders(world);
  placeOrder(world, plan.token, plan.territory);
  presentToken(world, plan.token, true);
};

const chooseOrder = (world: World) => {
  const tokens = resolvableOrders(world);
  const march = tokens.find((token) =>
    planMarch(world, token, world.locations.get(token)!),
  );
  const token =
    march ??
    tokens.find((token) => grantedOrder(world, token, "muster"));
  if (token === undefined) return endTurn(world);
  openOrder(world, token, march === undefined ? "muster" : "march");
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
  if (token !== undefined) presentToken(world, token);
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
