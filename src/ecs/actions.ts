import { PIECE_COST } from "../config";
import {
  activeOrders,
  grantedOrder,
  isSecured,
  orderableTerritories,
  readyAlliesAt,
} from "./queries";
import { retreatOptions } from "./retreats";
import {
  PIECE_KINDS,
  type Entity,
  type OrderKind,
  type PieceKind,
  type World,
} from "./world";

export const recruitCost = (
  world: World,
  token: Entity,
  kind: PieceKind,
) => {
  const muster = grantedOrder(world, token, "muster");
  return Math.max(0, PIECE_COST[kind] - (muster?.discount ?? 0));
};

export const canAfford = (
  world: World,
  token: Entity,
  kind: PieceKind,
) =>
  world.gold[world.activeTeam] >= recruitCost(world, token, kind);

const canMarch = (world: World, token: Entity, territory: Entity) =>
  grantedOrder(world, token, "march") !== undefined &&
  readyAlliesAt(world, territory).length > 0;

const canMuster = (world: World, token: Entity, territory: Entity) =>
  grantedOrder(world, token, "muster") !== undefined &&
  isSecured(world, token, territory) &&
  PIECE_KINDS.some((kind) => canAfford(world, token, kind));

const isResolvable = (world: World, token: Entity) => {
  const { phase, locations, spentOrders, retreats } = world;
  const territory = locations.get(token);
  return (
    phase === "action" &&
    retreats.length === 0 &&
    territory !== undefined &&
    !spentOrders.has(token) &&
    (canMarch(world, token, territory) ||
      canMuster(world, token, territory))
  );
};

export const resolvableOrders = (world: World): Entity[] =>
  activeOrders(world).filter((token) => isResolvable(world, token));

export const resolvingTerritory = ({
  phase,
  activeOrder,
  locations,
}: World) =>
  phase === "action" && activeOrder !== undefined
    ? locations.get(activeOrder)
    : undefined;

const resolvingSite = (world: World, kind: OrderKind) => {
  const territory = resolvingTerritory(world);
  return territory !== undefined &&
    grantedOrder(world, world.activeOrder!, kind)
    ? territory
    : undefined;
};

export const marchOrigin = (world: World) =>
  resolvingSite(world, "march");

export const musterSite = (world: World) =>
  resolvingSite(world, "muster");

export const availableTerritories = (world: World): Entity[] => {
  if (world.retreats.length > 0) return retreatOptions(world);
  const origin = marchOrigin(world);
  if (origin !== undefined)
    return world.grabbed.size > 0
      ? [...world.territories.get(origin)!]
      : [];
  return world.phase === "order" && world.activeOrder !== undefined
    ? orderableTerritories(world, world.activeOrder)
    : [];
};
