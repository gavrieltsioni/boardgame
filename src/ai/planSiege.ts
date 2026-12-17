import { AI_WEIGHTS } from "../config";
import { hasCastle } from "../ecs/control";
import {
  enemiesAt,
  grantedOrder,
  readyAlliesAt,
} from "../ecs/queries";
import type { Entity, World } from "../ecs/world";

const isWorthSieging = (world: World, territory: Entity) =>
  enemiesAt(world, territory).length > 0 &&
  hasCastle(world, territory);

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
