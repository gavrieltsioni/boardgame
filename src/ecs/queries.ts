import type { Entity, OrderKind, World } from "./world";

const occupants = (
  { locations }: World,
  candidates: Map<Entity, unknown>,
  territory: Entity,
) =>
  [...candidates.keys()].filter(
    (entity) => locations.get(entity) === territory,
  );

export const unitsAt = (world: World, territory: Entity) =>
  occupants(world, world.pieces, territory);

export const orderAt = (world: World, territory: Entity) =>
  occupants(world, world.orders, territory).at(0);

export const grantedOrder = (
  { orders }: World,
  token: Entity,
  kind: OrderKind,
) => orders.get(token)!.find((order) => order.kind === kind);

export const hasPlacedOrders = ({ orders, locations }: World) =>
  [...orders.keys()].some((order) => locations.has(order));

export const orderableTerritories = (
  world: World,
  token: Entity,
): Entity[] => {
  const { teams, territories } = world;
  return [...territories.keys()].filter(
    (territory) =>
      orderAt(world, territory) === undefined &&
      unitsAt(world, territory).some(
        (unit) => teams.get(unit) === teams.get(token),
      ),
  );
};

const canMarch = (world: World, token: Entity) => {
  const territory = world.locations.get(token);
  return (
    territory !== undefined &&
    !world.spentOrders.has(token) &&
    grantedOrder(world, token, "march") !== undefined &&
    unitsAt(world, territory).length > 0
  );
};

export const resolvableMarches = (world: World): Entity[] =>
  world.phase === "action" && world.activeOrder === undefined
    ? [...world.orders.keys()].filter((t) => canMarch(world, t))
    : [];

export const marchOrigin = (world: World): Entity | undefined =>
  world.phase === "action" && world.activeOrder !== undefined
    ? world.locations.get(world.activeOrder)
    : undefined;

export const availableTerritories = (world: World): Entity[] => {
  const origin = marchOrigin(world);
  if (origin !== undefined)
    return world.grabbed.size > 0
      ? [...world.territories.get(origin)!]
      : [];
  return world.activeOrder === undefined
    ? []
    : orderableTerritories(world, world.activeOrder);
};
