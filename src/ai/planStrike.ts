import { PIECE_STRENGTH } from "../config";
import { condemnedUnits, retreatingTeam } from "../ecs/retreats";
import type { Entity, World } from "../ecs/world";

export const planStrike = (world: World) => {
  const isOwn = retreatingTeam(world) === world.activeTeam;
  const preference = isOwn ? 1 : -1;
  const strength = (unit: Entity) =>
    PIECE_STRENGTH[world.pieces.get(unit)!].attack;
  return condemnedUnits(world)
    .toSorted((a, b) => preference * (strength(a) - strength(b)))
    .at(0);
};
