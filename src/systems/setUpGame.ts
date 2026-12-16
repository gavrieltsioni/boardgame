import {
  PLAYER_TEAM,
  STARTING_ORDERS,
  STARTING_PIECES,
  STARTING_RESOURCES,
} from "../config";
import { createEntity, type World } from "../ecs/world";
import { shuffle } from "../map/random";

export const setUpPieces = (world: World) => {
  const territories = shuffle([...world.territories.keys()]);
  STARTING_PIECES.forEach((kind, index) => {
    const piece = createEntity(world);
    world.pieces.set(piece, kind);
    world.teams.set(piece, PLAYER_TEAM);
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
    world.orders.set(createEntity(world), kind);
};
