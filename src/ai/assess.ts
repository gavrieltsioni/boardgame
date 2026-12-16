import { RESOURCE_VALUE } from "../config";
import { totalStrength } from "../ecs/battles";
import { alliesAt, enemiesAt } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { distancesFrom } from "../map/distances";

const EXPECTED_MARCH_BONUS = 1;

export const isHeld = (world: World, territory: Entity) =>
  alliesAt(world, territory).length > 0;

export const resourceValue = (world: World, territory: Entity) => {
  const resource = world.resources.get(territory);
  return resource ? RESOURCE_VALUE[resource] : 0;
};

export const threatTo = (world: World, territory: Entity) => {
  const strengths = [...world.territories.get(territory)!]
    .map((neighbor) => enemiesAt(world, neighbor))
    .filter((enemies) => enemies.length > 0)
    .map((enemies) => totalStrength(world, enemies, "attack"));
  return strengths.length > 0
    ? Math.max(...strengths) + EXPECTED_MARCH_BONUS
    : 0;
};

const isGoal = (world: World, territory: Entity) =>
  !isHeld(world, territory) &&
  (resourceValue(world, territory) > 0 ||
    enemiesAt(world, territory).length > 0);

export const goalDistances = (world: World) =>
  distancesFrom(
    world.territories,
    [...world.territories.keys()].filter((territory) =>
      isGoal(world, territory),
    ),
  );
