import { AI_WEIGHTS } from "../config";
import { supportFrom } from "../ecs/battles";
import { enemiesAt } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { isHeld, threatTo } from "./assess";

const isContested = (
  world: World,
  territory: Entity,
  supporter: Entity,
) =>
  isHeld(world, territory)
    ? threatTo(world, territory) > 0
    : enemiesAt(world, territory).length > 0 &&
      [...world.territories.get(territory)!].some(
        (other) => other !== supporter && isHeld(world, other),
      );

export const supportScore = (
  world: World,
  token: Entity,
  territory: Entity,
) => {
  const isNeeded = [...world.territories.get(territory)!].some(
    (neighbor) => isContested(world, neighbor, territory),
  );
  return isNeeded
    ? AI_WEIGHTS.support *
        supportFrom(world, token, territory, "attack")
    : 0;
};
