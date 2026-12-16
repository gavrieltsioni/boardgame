import {
  STARTING_ARMIES,
  STARTING_HEROES,
  STARTING_ORDERS,
  STARTING_RESOURCES,
} from "../config";
import {
  createEntity,
  TEAMS,
  type Order,
  type Team,
  type World,
} from "../ecs/world";
import { shuffle } from "../map/random";

export const setUpPieces = (world: World) => {
  const territories = shuffle([...world.territories.keys()]);
  const armies = TEAMS.flatMap((team) =>
    STARTING_ARMIES.map((army) => ({ team, army })),
  );
  armies.forEach(({ team, army }, index) => {
    for (const kind of army) {
      const piece = createEntity(world);
      world.pieces.set(piece, kind);
      world.teams.set(piece, team);
      world.locations.set(piece, territories[index]);
    }
  });
};

export const setUpResources = (world: World) => {
  const territories = shuffle([...world.territories.keys()]);
  STARTING_RESOURCES.forEach((kind, index) =>
    world.resources.set(territories[index], kind),
  );
};

const addOrderToken = (world: World, team: Team, orders: Order[]) => {
  const token = createEntity(world);
  world.orders.set(token, orders);
  world.teams.set(token, team);
  return token;
};

export const setUpOrders = (world: World) => {
  for (const team of TEAMS) {
    for (const order of STARTING_ORDERS)
      addOrderToken(world, team, [order]);
    for (const hero of STARTING_HEROES) {
      const token = addOrderToken(world, team, hero.orders);
      world.heroes.set(token, hero);
    }
  }
};
