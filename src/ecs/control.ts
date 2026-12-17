import { FINAL_ROUND, VICTORY_POINTS_TO_WIN } from "../config";
import { homeTeam, isRetreating, unitsAt } from "./queries";
import { TEAMS, type Entity, type Team, type World } from "./world";

export const isStanding = ({ fallen }: World, team: Team) =>
  !fallen.has(team);

const occupyingTeam = (world: World, territory: Entity) => {
  const settled = unitsAt(world, territory).find(
    (unit) =>
      !world.marched.has(unit) && !isRetreating(world, unit),
  );
  return settled === undefined ? undefined : world.teams.get(settled);
};

export const standingHomeTeam = (
  world: World,
  territory: Entity,
) => {
  const team = homeTeam(world, territory);
  return team && isStanding(world, team) ? team : undefined;
};

export const territoryTeam = (world: World, territory: Entity) =>
  standingHomeTeam(world, territory) ??
  occupyingTeam(world, territory);

const controllingTeam = (world: World, territory: Entity) =>
  occupyingTeam(world, territory) ??
  standingHomeTeam(world, territory);

export const hasCastle = (world: World, territory: Entity) =>
  homeTeam(world, territory) !== undefined ||
  world.castles.has(territory);

export const victoryPoints = (world: World, team: Team) =>
  isStanding(world, team)
    ? [...world.territories.keys()].filter(
        (territory) =>
          hasCastle(world, territory) &&
          controllingTeam(world, territory) === team,
      ).length
    : 0;

export const income = (world: World, team: Team) =>
  [...world.goldDeposits]
    .filter(
      ([territory]) => controllingTeam(world, territory) === team,
    )
    .reduce((sum, [, amount]) => sum + amount, 0);

export const conqueredTeams = (world: World) =>
  [...world.territories.keys()]
    .filter(
      (territory) =>
        controllingTeam(world, territory) !==
        standingHomeTeam(world, territory),
    )
    .map((territory) => standingHomeTeam(world, territory))
    .filter((team) => team !== undefined);

const leadingTeam = (world: World, teams: Team[]) =>
  teams.reduce((leader, team) =>
    victoryPoints(world, team) > victoryPoints(world, leader)
      ? team
      : leader,
  );

export const winningTeam = (world: World) => {
  const standing = world.dominance.filter((team) =>
    isStanding(world, team),
  );
  const isOver = world.round > FINAL_ROUND || standing.length === 1;
  return isOver
    ? leadingTeam(world, standing)
    : TEAMS.find(
        (team) =>
          victoryPoints(world, team) >= VICTORY_POINTS_TO_WIN,
      );
};
