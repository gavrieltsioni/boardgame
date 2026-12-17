import {
  availableTerritories,
  marchOrigin,
  resolvableOrders,
  siegeTargets,
} from "../ecs/actions";
import { readyAlliesAt } from "../ecs/queries";
import { condemnedUnits } from "../ecs/retreats";
import type { Entity, World } from "../ecs/world";
import { besiegeOrder } from "./besiegeOrder";
import { knockOutTeams } from "./knockOutTeams";
import { resolveBattles } from "./resolveBattles";
import {
  chooseRetreat,
  settleRetreats,
  strikeUnit,
} from "./retreatUnits";
import { spendOrder } from "./spendOrder";

export interface BoardClick {
  target?: Entity;
  territory?: Entity;
  single: boolean;
}

const grabStack = (world: World, unit: Entity, single: boolean) => {
  const { pieces, grabbed, locations } = world;
  const allies = readyAlliesAt(world, locations.get(unit)!);
  const stack = allies.filter(
    (other) => pieces.get(other) === pieces.get(unit),
  );
  const wanted = new Set(single ? stack.slice(0, 1) : stack);
  const alreadyHeld = wanted.symmetricDifference(grabbed).size === 0;
  world.grabbed = alreadyHeld ? new Set() : wanted;
};

export const marchGrabbed = (world: World, destination?: Entity) => {
  if (
    destination !== undefined &&
    availableTerritories(world).includes(destination)
  )
    for (const unit of world.grabbed) {
      world.locations.set(unit, destination);
      world.marched.add(unit);
    }
  world.grabbed.clear();
};

export const clickBoard = (
  world: World,
  { target, territory, single }: BoardClick,
) => {
  if (world.phase !== "action") return;
  const unit =
    target !== undefined && world.pieces.has(target)
      ? target
      : undefined;
  const clicked =
    unit === undefined ? territory : world.locations.get(unit);
  const origin = marchOrigin(world);
  const targets = siegeTargets(world);

  if (condemnedUnits(world).length > 0) strikeUnit(world, unit);
  else if (world.retreats.length > 0)
    chooseRetreat(world, clicked);
  else if (target !== undefined && targets.includes(target))
    besiegeOrder(world, target);
  else if (origin === undefined)
    world.activeOrder = resolvableOrders(world).find(
      (order) => order === target,
    );
  else if (unit !== undefined && clicked === origin)
    grabStack(world, unit, single);
  else marchGrabbed(world, clicked);
};

const closeMarch = (world: World) => {
  world.activeOrder = undefined;
  world.grabbed.clear();
  world.marched.clear();
};

export const commitMarch = (world: World) => {
  if (world.marched.size === 0) return;
  resolveBattles(world);
  spendOrder(world, "march");
  closeMarch(world);
  knockOutTeams(world);
  settleRetreats(world);
};

export const cancelMarch = (world: World) => {
  const origin = marchOrigin(world);
  if (origin === undefined) return;
  for (const unit of world.marched) world.locations.set(unit, origin);
  closeMarch(world);
};
