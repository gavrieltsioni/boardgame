import { PIECE_COST } from "../config";
import { hasCastle } from "./control";
import {
  activeOrders,
  grantedOrder,
  isSecured,
  orderableTerritories,
  ordersAt,
  readyAlliesAt,
  unspentOrder,
} from "./queries";
import { retreatOptions } from "./retreats";
import {
  ORDER_KINDS,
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
  return Math.max(0, PIECE_COST[kind] - (muster?.bonus ?? 0));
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

const siegeableFrom = (world: World, territory: Entity) =>
  [...world.territories.get(territory)!]
    .flatMap((neighbor) => ordersAt(world, neighbor))
    .filter(
      (token) =>
        world.teams.get(token) !== world.activeTeam &&
        unspentOrder(world, token, "muster") !== undefined,
    );

const canSiege = (world: World, _: Entity, territory: Entity) =>
  readyAlliesAt(world, territory).length > 0 &&
  siegeableFrom(world, territory).length > 0;

const CHECKS: Partial<Record<OrderKind, typeof canMuster>> = {
  march: canMarch,
  muster: canMuster,
  siege: canSiege,
};

export const isReady = (
  world: World,
  token: Entity,
  kind: OrderKind,
) => {
  const territory = world.locations.get(token);
  const isAllowed = CHECKS[kind];
  return (
    world.phase === "action" &&
    isAllowed !== undefined &&
    territory !== undefined &&
    world.retreats.length === 0 &&
    unspentOrder(world, token, kind) !== undefined &&
    isAllowed(world, token, territory)
  );
};

export const resolvableOrders = (world: World): Entity[] =>
  activeOrders(world).filter((token) =>
    ORDER_KINDS.some((kind) => isReady(world, token, kind)),
  );

export const resolvingTerritory = ({
  phase,
  activeOrder,
  locations,
}: World) =>
  phase === "action" && activeOrder !== undefined
    ? locations.get(activeOrder)
    : undefined;

export const marchOrigin = (world: World) => {
  const territory = resolvingTerritory(world);
  return territory !== undefined &&
    unspentOrder(world, world.activeOrder!, "march")
    ? territory
    : undefined;
};

const readySite = (world: World, kind: OrderKind) => {
  const territory = resolvingTerritory(world);
  return territory !== undefined &&
    isReady(world, world.activeOrder!, kind)
    ? territory
    : undefined;
};

export const musterSite = (world: World) =>
  readySite(world, "muster");

export const siegeTargets = (world: World) => {
  const territory = readySite(world, "siege");
  const isMarching = world.grabbed.size + world.marched.size > 0;
  return territory === undefined || isMarching
    ? []
    : siegeableFrom(world, territory);
};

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
