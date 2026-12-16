import { STARTING_ORDERS, STARTING_PIECES } from "../config";
import { pieceAt } from "../ecs/queries";
import { createEntity, type World } from "../ecs/world";
import { pick } from "../map/random";

export const setUpPieces = (world: World) => {
  for (const kind of STARTING_PIECES) {
    const vacant = [...world.territories.keys()].filter(
      (territory) => pieceAt(world, territory) === undefined,
    );
    const piece = createEntity(world);
    world.pieces.set(piece, kind);
    world.locations.set(piece, pick(vacant));
  }
};

export const setUpOrders = (world: World) => {
  for (const kind of STARTING_ORDERS)
    world.orders.set(createEntity(world), kind);
};
