import { retreatingTeam, retreatOptions } from "../ecs/retreats";
import type { World } from "../ecs/world";
import { shuffle } from "../map/random";
import { territoryValue } from "./assess";

export const planRetreat = (world: World) => {
  const isOwn = retreatingTeam(world) === world.activeTeam;
  const preference = isOwn ? 1 : -1;
  return shuffle(retreatOptions(world))
    .sort(
      (a, b) =>
        preference *
        (territoryValue(world, b) - territoryValue(world, a)),
    )
    .at(0);
};
