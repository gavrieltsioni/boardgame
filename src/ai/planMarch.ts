import { AI_WEIGHTS } from "../config";
import { attackOn, defenseOf, totalStrength } from "../ecs/battles";
import {
  alliesAt,
  enemiesAt,
  grantedOrder,
  readyAlliesAt,
} from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { shuffle } from "../map/random";
import {
  goalDistances,
  isHeld,
  territoryValue,
  threatTo,
} from "./assess";

export interface MarchPlan {
  units: Entity[];
  destination: Entity;
  score: number;
}

const battleScore = (
  world: World,
  units: Entity[],
  destination: Entity,
  bonus: number,
) => {
  const enemies = enemiesAt(world, destination);
  if (enemies.length === 0) return 0;
  const attack = attackOn(world, destination, units, bonus);
  if (attack <= defenseOf(world, destination)) return -Infinity;
  const routed = enemies.filter((unit) => world.routed.has(unit));
  return (
    AI_WEIGHTS.rout * totalStrength(world, enemies, "defense") +
    AI_WEIGHTS.kill * routed.length
  );
};

const dangerScore = (
  world: World,
  units: Entity[],
  destination: Entity,
) => {
  const defense = totalStrength(world, units, "defense");
  return threatTo(world, destination) > defense
    ? -AI_WEIGHTS.danger
    : 0;
};

export const planMarch = (
  world: World,
  token: Entity,
  origin: Entity,
): MarchPlan | undefined => {
  const march = grantedOrder(world, token, "march");
  if (!march) return undefined;
  const available = readyAlliesAt(world, origin);
  const garrison = alliesAt(world, origin).length;
  const groups = [available, ...available.map((unit) => [unit])];
  const distances = goalDistances(world);
  const distance = (territory: Entity) =>
    distances.get(territory) ?? Infinity;

  const score = (units: Entity[], destination: Entity) => {
    const abandoned =
      units.length === garrison
        ? territoryValue(world, origin)
        : 0;
    const gained = territoryValue(world, destination) - abandoned;
    const approaches = distance(destination) < distance(origin);
    return (
      gained * AI_WEIGHTS.territory +
      (approaches ? AI_WEIGHTS.approach : 0) +
      battleScore(world, units, destination, march.bonus) +
      dangerScore(world, units, destination)
    );
  };

  return shuffle([...world.territories.get(origin)!])
    .filter((destination) => !isHeld(world, destination))
    .flatMap((destination) =>
      groups
        .filter((units) => units.length > 0)
        .map((units) => ({
          units,
          destination,
          score: score(units, destination),
        })),
    )
    .filter((plan) => plan.score > 0)
    .sort((a, b) => b.score - a.score)
    .at(0);
};
