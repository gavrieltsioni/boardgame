import { STARTING_ARMY, STARTING_ORDERS } from "../config";
import { TEAMS, type Team, type World } from "../ecs/world";
import { dealFairGold } from "../map/fairGold";
import { findFairStarts, type Start } from "../map/fairStarts";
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

const setUpGold = (world: World, starts: Start[]) => {
  const homes = starts.map(({ home }) => home);
  world.goldDeposits = dealFairGold(world.territories, homes);
  for (const home of homes) world.goldDeposits.set(home, 1);
};

const setUpOrders = (world: World, team: Team) => {
  for (const order of STARTING_ORDERS)
    createOrderToken(world, team, [order]);
};

export const setUpGame = (world: World) => {
  const starts = setUpBoard(world);
  setUpSpots(world, starts);
  setUpGold(world, starts);
  TEAMS.forEach((team, index) => {
    setUpTeam(world, team, starts[index]);
    setUpOrders(world, team);
  });
};
