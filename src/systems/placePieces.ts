import { STARTING_PIECES } from "../config";
import { createEntity, type World } from "../ecs/world";
import { pick } from "../map/random";
import { pieceAt } from "./movePieces";

export const placePieces = (world: World) => {
  for (const kind of STARTING_PIECES) {
    const vacant = [...world.territories.keys()].filter(
      (territory) => pieceAt(world, territory) === undefined,
    );
    const piece = createEntity(world);
    world.pieces.set(piece, kind);
    world.locations.set(piece, pick(vacant));
  }
};
