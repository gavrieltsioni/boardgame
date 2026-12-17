import { AI_WEIGHTS, RESOURCE_VALUE } from "../config";
import { totalStrength } from "../ecs/battles";
import { hasCastle, standingHomeTeam } from "../ecs/control";
import {
  alliesAt,
  enemiesAt,
  goldAt,
  homeTeam,
} from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { distancesFrom } from "../map/distances";

const EXPECTED_MARCH_BONUS = 1;

export const isHeld = (world: World, territory: Entity) =>
  alliesAt(world, territory).length > 0;

export const threatTo = (world: World, territory: Entity) => {
  const strengths = [...world.territories.get(territory)!]
    .map((neighbor) => enemiesAt(world, neighbor))
    .filter((enemies) => enemies.length > 0)
    .map((enemies) => totalStrength(world, enemies, "attack"));
  return strengths.length > 0
    ? Math.max(...strengths) + EXPECTED_MARCH_BONUS
    : 0;
};

const isSafeHome = (world: World, territory: Entity) =>
  homeTeam(world, territory) === world.activeTeam &&
  enemiesAt(world, territory).length === 0 &&
  threatTo(world, territory) === 0;

export const territoryValue = (world: World, territory: Entity) => {
  if (isSafeHome(world, territory)) return 0;
  const { castle, gold } = RESOURCE_VALUE;
  const isHome = standingHomeTeam(world, territory) !== undefined;
  return (
    (hasCastle(world, territory) ? castle : 0) +
    (isHome ? AI_WEIGHTS.home : 0) +
    goldAt(world, territory) * gold
  );
};

const isGoal = (world: World, territory: Entity) =>
  !isHeld(world, territory) &&
  (territoryValue(world, territory) > 0 ||
    enemiesAt(world, territory).length > 0);

export const goalDistances = (world: World) =>
  distancesFrom(
    world.territories,
    [...world.territories.keys()].filter((territory) =>
      isGoal(world, territory),
    ),
  );
