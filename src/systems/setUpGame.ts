import {
  NEUTRAL_GOLD,
  STARTING_ARMY,
  STARTING_ORDERS,
} from "../config";
import { TEAMS, type Team, type World } from "../ecs/world";
import { findFairStarts, type Start } from "../map/fairStarts";
import { between, shuffle } from "../map/random";
import { findSpots } from "../map/spots";
import { createOrderToken } from "./createOrderToken";
import { createUnit } from "./createUnit";
import { generateTerritories } from "./generateTerritories";

const setUpBoard = (world: World): Start[] => {
  generateTerritories(world);
  return findFairStarts(world, TEAMS.length) ?? setUpBoard(world);
};

const setUpTeam = (
  world: World,
  team: Team,
  { home, castles }: Start,
) => {
  world.teams.set(home, team);
  world.goldDeposits.set(home, 1);
  for (const castle of castles) world.castles.add(castle);
  for (const kind of STARTING_ARMY)
    createUnit(world, team, kind, home);
};

const setUpSpots = (world: World, starts: Start[]) => {
  const homes = new Set(starts.map(({ home }) => home));
  for (const [territory, outline] of world.outlines)
    world.spots.set(
      territory,
      findSpots(outline, homes.has(territory)),
    );
};

const setUpNeutralGold = (world: World) => {
  const goldless = [...world.territories.keys()].filter(
    (territory) => !world.goldDeposits.has(territory),
  );
  const { total, fewestDoubles, mostDoubles } = NEUTRAL_GOLD;
  const doubles = Math.floor(
    between(fewestDoubles, mostDoubles + 1),
  );
  shuffle(goldless)
    .slice(0, total - doubles)
    .forEach((territory, index) =>
      world.goldDeposits.set(territory, index < doubles ? 2 : 1),
    );
};

const setUpOrders = (world: World, team: Team) => {
  for (const order of STARTING_ORDERS)
    createOrderToken(world, team, [order]);
};

export const setUpGame = (world: World) => {
  const starts = setUpBoard(world);
  setUpSpots(world, starts);
  TEAMS.forEach((team, index) => {
    setUpTeam(world, team, starts[index]);
    setUpOrders(world, team);
  });
  setUpNeutralGold(world);
};
