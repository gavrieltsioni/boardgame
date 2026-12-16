import {
  STARTING_HEROES,
  STARTING_ORDERS,
  STARTING_PIECES,
  STARTING_RESOURCES,
} from "../config";
import {
  createEntity,
  LOCAL_PLAYER,
  type World,
} from "../ecs/world";
import { shuffle } from "../map/random";

export const setUpPieces = (world: World) => {
  const territories = shuffle([...world.territories.keys()]);
  const team = world.teams.get(LOCAL_PLAYER)!;
  STARTING_PIECES.forEach((kind, index) => {
    const piece = createEntity(world);
    world.pieces.set(piece, kind);
    world.teams.set(piece, team);
    world.locations.set(piece, territories[index]);
  });
};

export const setUpResources = (world: World) => {
  const territories = shuffle([...world.territories.keys()]);
  STARTING_RESOURCES.forEach((kind, index) =>
    world.resources.set(territories[index], kind),
  );
};

export const setUpOrders = (world: World) => {
  for (const kind of STARTING_ORDERS)
    world.orders.set(createEntity(world), [kind]);
};

export const setUpHeroes = (world: World) => {
  for (const { name, orders } of STARTING_HEROES) {
    const hero = createEntity(world);
    world.heroes.set(hero, name);
    world.orders.set(hero, orders);
  }
};
