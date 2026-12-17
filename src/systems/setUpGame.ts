import {
  NEUTRAL_RESOURCES,
  STARTING_ARMY,
  STARTING_ORDERS,
} from "../config";
import { TEAMS, type Team, type World } from "../ecs/world";
import { findFairStarts, type Start } from "../map/fairStarts";
import { shuffle } from "../map/random";
import { haveTwoRoutes } from "../map/routes";
import { findHomeSpots } from "../map/spots";
import { createOrderToken } from "./createOrderToken";
import { createUnit } from "./createUnit";
import { generateTerritories } from "./generateTerritories";

const setUpBoard = (world: World): Start[] => {
  generateTerritories(world);
  const starts = findFairStarts(world, TEAMS.length);
  const homes = starts?.map(({ home }) => home);
  return starts && homes && haveTwoRoutes(world.territories, homes)
    ? starts
    : setUpBoard(world);
};

const setUpTeam = (
  world: World,
  team: Team,
  { home, castles }: Start,
) => {
  world.teams.set(home, team);
  world.spots.set(home, findHomeSpots(world.outlines.get(home)!));
  world.resources.set(home, "gold");
  for (const castle of castles) world.resources.set(castle, "castle");
  for (const kind of STARTING_ARMY)
    createUnit(world, team, kind, home);
};

const setUpNeutralResources = (world: World) => {
  const vacant = [...world.territories.keys()].filter(
    (territory) => !world.resources.has(territory),
  );
  const territories = shuffle(vacant);
  NEUTRAL_RESOURCES.forEach((kind, index) =>
    world.resources.set(territories[index], kind),
  );
};

const setUpOrders = (world: World, team: Team) => {
  for (const order of STARTING_ORDERS)
    createOrderToken(world, team, [order]);
};

export const setUpGame = (world: World) => {
  const starts = setUpBoard(world);
  TEAMS.forEach((team, index) => {
    setUpTeam(world, team, starts[index]);
    setUpOrders(world, team);
  });
  setUpNeutralResources(world);
};
