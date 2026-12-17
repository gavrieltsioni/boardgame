import { AI_WEIGHTS } from "../config";
import { totalStrength } from "../ecs/battles";
import {
  activeOrders,
  alliesAt,
  extractableAt,
  grantedOrder,
  isSecured,
  orderableTerritories,
} from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { resourceValue, threatTo } from "./assess";
import { musterScore } from "./planMuster";
import { planMarch } from "./planMarch";

const extractScore = (
  world: World,
  token: Entity,
  territory: Entity,
) => {
  const extract = grantedOrder(world, token, "extract");
  return extract &&
    isSecured(world, token, territory) &&
    extractableAt(world, territory)
    ? resourceValue(world, territory) * (1 + extract.bonus)
    : 0;
};

const defendScore = (
  world: World,
  token: Entity,
  territory: Entity,
) => {
  const defend = grantedOrder(world, token, "defend");
  const threat = threatTo(world, territory);
  if (!defend || threat === 0) return 0;
  const allies = alliesAt(world, territory);
  const defense = totalStrength(world, allies, "defense");
  const isDecisive =
    threat > defense && threat <= defense + defend.bonus;
  return defend.bonus + (isDecisive ? AI_WEIGHTS.rescue : 0);
};

export const planOrder = (world: World) =>
  activeOrders(world)
    .filter((token) => !world.locations.has(token))
    .flatMap((token) =>
      orderableTerritories(world, token).map((territory) => ({
        token,
        territory,
        score:
          (planMarch(world, token, territory)?.score ?? 0) +
          extractScore(world, token, territory) +
          musterScore(world, token, territory) +
          defendScore(world, token, territory),
      })),
    )
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .at(0);
