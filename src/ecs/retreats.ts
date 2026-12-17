import { standingHomeTeam } from "./control";
import { unitsAt } from "./queries";
import type { Entity, World } from "./world";

export const retreatingTeam = ({ retreats, teams }: World) =>
  retreats.length > 0 ? teams.get(retreats[0].units[0]) : undefined;

export const condemnedUnits = ({ retreats }: World): Entity[] =>
  retreats.length > 0 && retreats[0].swords > 0
    ? retreats[0].units
    : [];

export const retreatOptions = (world: World): Entity[] => {
  const team = retreatingTeam(world);
  if (team === undefined || condemnedUnits(world).length > 0)
    return [];
  const origin = world.locations.get(world.retreats[0].units[0])!;
  return [...world.territories.get(origin)!].filter(
    (territory) =>
      (standingHomeTeam(world, territory) ?? team) === team &&
      unitsAt(world, territory).every(
        (unit) => world.teams.get(unit) === team,
      ),
  );
};
