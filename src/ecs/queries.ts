import type { Entity, OrderKind, World } from "./world";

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

export const grantedOrder = (
  { orders }: World,
  token: Entity,
  kind: OrderKind,
) => orders.get(token)!.find((order) => order.kind === kind);

const canMarchFrom = (world: World, territory: Entity) => {
  const order = orderAt(world, territory);
  return (
    order !== undefined &&
    grantedOrder(world, order, "march") !== undefined &&
    !world.spentOrders.has(order) &&
    pieceAt(world, territory) !== undefined &&
    vacantNeighbors(world, territory).length > 0
  );
};

export const orderableTerritories = (world: World): Entity[] =>
  [...world.pieces.keys()]
    .map((piece) => world.locations.get(piece)!)
    .filter((territory) => orderAt(world, territory) === undefined);

export const marchOrigins = (world: World): Entity[] =>
  [...world.territories.keys()].filter((territory) =>
    canMarchFrom(world, territory),
  );

export const availableTerritories = (world: World): Entity[] => {
  const { phase, selected } = world;
  if (phase === "order")
    return selected === undefined ? [] : orderableTerritories(world);
  return selected === undefined
    ? marchOrigins(world)
    : vacantNeighbors(world, world.locations.get(selected)!);
};
