import {
  marchDestinations,
  marchOrigins,
  orderAt,
  pieceAt,
} from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { finishResolvedActions } from "./advancePhase";

const march = (world: World, piece: Entity, territory: Entity) => {
  const origin = world.locations.get(piece)!;
  world.spentOrders.add(orderAt(world, origin)!);
  world.locations.set(piece, territory);
  world.selected = undefined;
  finishResolvedActions(world);
};

const toggleSelection = (world: World, piece?: Entity) => {
  world.selected = piece === world.selected ? undefined : piece;
};

export const activateTerritory = (
  world: World,
  territory?: Entity,
) => {
  if (territory === undefined) toggleSelection(world);
  else if (marchDestinations(world).includes(territory))
    march(world, world.selected!, territory);
  else if (marchOrigins(world).includes(territory))
    toggleSelection(world, pieceAt(world, territory));
  else toggleSelection(world);
};
