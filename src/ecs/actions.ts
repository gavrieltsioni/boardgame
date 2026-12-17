import { PIECE_COST } from "../config";
import {
  activeOrders,
  grantedOrder,
  hasCastle,
  hasGold,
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

export const canMuster = (
  world: World,
  token: Entity,
  territory: Entity,
) =>
  grantedOrder(world, token, "muster") !== undefined &&
  hasCastle(world, territory) &&
  isSecured(world, token, territory) &&
  PIECE_KINDS.some((kind) => canAfford(world, token, kind));

export const canExtract = (
  world: World,
  token: Entity,
  territory: Entity,
) =>
  grantedOrder(world, token, "extract") !== undefined &&
  isSecured(world, token, territory) &&
  hasGold(world, territory);

const isResolvable = (world: World, token: Entity) => {
  const territory = world.locations.get(token);
  if (territory === undefined || world.spentOrders.has(token))
    return false;
  if (world.phase === "extract")
    return canExtract(world, token, territory);
  return (
    world.phase === "action" &&
    world.retreats.length === 0 &&
    (canMarch(world, token, territory) ||
      canMuster(world, token, territory))
  );
};

export const resolvableOrders = (world: World): Entity[] => {
  const tokens = activeOrders(world).filter((token) =>
    isResolvable(world, token),
  );
  return world.phase === "extract" ? tokens.slice(0, 1) : tokens;
};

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
