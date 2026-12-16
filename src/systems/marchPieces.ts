import {
  availableTerritories,
  marchOrigins,
  orderAt,
  pieceAt,
} from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { finishResolvedMarches } from "./advancePhase";

const march = (world: World, piece: Entity, territory: Entity) => {
  const origin = world.locations.get(piece)!;
  world.spentOrders.add(orderAt(world, origin)!);
  world.locations.set(piece, territory);
  world.selected = undefined;
  finishResolvedMarches(world);
};

export const activateTerritory = (
  world: World,
  territory?: Entity,
) => {
  if (world.phase !== "action") return;
  const { selected } = world;
  if (territory === undefined) {
    world.selected = undefined;
    return;
  }
  const available = availableTerritories(world).includes(territory);
  if (available && selected !== undefined)
    return march(world, selected, territory);
  const piece = marchOrigins(world).includes(territory)
    ? pieceAt(world, territory)
    : undefined;
  world.selected = piece === selected ? undefined : piece;
};
