import {
  STARTING_ARMIES,
  STARTING_HEROES,
  STARTING_ORDERS,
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
  STARTING_ARMIES.forEach((army, index) => {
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

export const setUpOrders = (world: World) => {
  for (const order of STARTING_ORDERS)
    world.orders.set(createEntity(world), [order]);
};

export const setUpHeroes = (world: World) => {
  for (const hero of STARTING_HEROES) {
    const entity = createEntity(world);
    world.heroes.set(entity, hero);
    world.orders.set(entity, hero.orders);
  }
};
