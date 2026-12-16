import type { Entity, World } from "./world";

const occupant = (
  { locations }: World,
  candidates: Map<Entity, unknown>,
  territory: Entity,
) =>
  [...candidates.keys()].find(
    (entity) => locations.get(entity) === territory,
  );

export const pieceAt = (world: World, territory: Entity) =>
  occupant(world, world.pieces, territory);

export const orderAt = (world: World, territory: Entity) =>
  occupant(world, world.orders, territory);

export const vacantNeighbors = (world: World, territory: Entity) =>
  [...world.territories.get(territory)!].filter(
    (neighbor) => pieceAt(world, neighbor) === undefined,
  );

const canMarchFrom = (world: World, territory: Entity) => {
  const order = orderAt(world, territory);
  return (
    order !== undefined &&
    world.orders.get(order) === "march" &&
    !world.spentOrders.has(order) &&
    pieceAt(world, territory) !== undefined &&
    vacantNeighbors(world, territory).length > 0
  );
};

export const marchOrigins = (world: World): Entity[] =>
  world.phase === "action"
    ? [...world.territories.keys()].filter((territory) =>
        canMarchFrom(world, territory),
      )
    : [];

export const marchDestinations = (world: World): Entity[] =>
  world.selected === undefined
    ? []
    : vacantNeighbors(world, world.locations.get(world.selected)!);
