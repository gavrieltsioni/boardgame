import { AI_WEIGHTS } from "../config";
import { siegeTargets } from "../ecs/actions";
import { hasCastle } from "../ecs/control";
import {
  enemiesAt,
  goldAt,
  grantedOrder,
  readyAlliesAt,
} from "../ecs/queries";
import { siegeableOrder } from "../ecs/sieges";
import type { Entity, World } from "../ecs/world";

const isWorthSieging = (world: World, territory: Entity) =>
  enemiesAt(world, territory).length > 0 &&
  (hasCastle(world, territory) || goldAt(world, territory) > 0);

export const siegeScore = (
  world: World,
  token: Entity,
  territory: Entity,
) => {
  if (!grantedOrder(world, token, "siege")) return 0;
  if (readyAlliesAt(world, territory).length === 0) return 0;
  const neighbors = [...world.territories.get(territory)!];
  return (
    AI_WEIGHTS.siege *
    neighbors.filter((other) => isWorthSieging(world, other)).length
  );
};

const harm = (world: World, token: Entity) => {
  const { kind, bonus } = siegeableOrder(world, token)!;
  const territory = world.locations.get(token)!;
  return kind === "muster"
    ? AI_WEIGHTS.muster
    : goldAt(world, territory) + bonus;
};

export const planSiege = (world: World) =>
  siegeTargets(world)
    .sort((a, b) => harm(world, b) - harm(world, a))
    .at(0);
