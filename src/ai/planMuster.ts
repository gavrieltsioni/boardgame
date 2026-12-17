import { AI_WEIGHTS, PIECE_STRENGTH } from "../config";
import { totalStrength } from "../ecs/battles";
import { canAfford, canMuster } from "../ecs/actions";
import { alliesAt, grantedOrder } from "../ecs/queries";
import { PIECE_KINDS, type Entity, type World } from "../ecs/world";
import { threatTo } from "./assess";

export const bestRecruit = (world: World, token: Entity) =>
  PIECE_KINDS.filter((kind) => canAfford(world, token, kind))
    .sort(
      (a, b) => PIECE_STRENGTH[b].attack - PIECE_STRENGTH[a].attack,
    )
    .at(0);

export const musterScore = (
  world: World,
  token: Entity,
  territory: Entity,
) => {
  if (!canMuster(world, token, territory)) return 0;
  const muster = grantedOrder(world, token, "muster")!;
  const recruit = bestRecruit(world, token)!;
  const allies = alliesAt(world, territory);
  const defense =
    totalStrength(world, allies, "defense") + muster.bonus;
  const isAtRisk =
    allies.length > 0 && threatTo(world, territory) > defense;
  return isAtRisk
    ? 0
    : AI_WEIGHTS.muster + PIECE_STRENGTH[recruit].attack;
};
