import {
  availableTerritories,
  marchOrigin,
  resolvableMarches,
  unitsAt,
} from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { finishResolvedMarches } from "./advancePhase";
import { resolveBattles } from "./resolveBattles";

export interface BoardClick {
  target?: Entity;
  territory?: Entity;
  single: boolean;
}

const grabStack = (world: World, unit: Entity, single: boolean) => {
  const { pieces, grabbed, locations } = world;
  const stack = unitsAt(world, locations.get(unit)!).filter(
    (other) => pieces.get(other) === pieces.get(unit),
  );
  const wanted = new Set(single ? stack.slice(0, 1) : stack);
  const alreadyHeld = wanted.symmetricDifference(grabbed).size === 0;
  world.grabbed = alreadyHeld ? new Set() : wanted;
};

const marchGrabbed = (world: World, destination?: Entity) => {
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
  const unit =
    target !== undefined && world.pieces.has(target)
      ? target
      : undefined;
  const clicked =
    unit === undefined ? territory : world.locations.get(unit);
  const origin = marchOrigin(world);

  if (origin === undefined)
    world.activeOrder = resolvableMarches(world).find(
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
  world.spentOrders.add(world.activeOrder!);
  closeMarch(world);
  finishResolvedMarches(world);
};

export const cancelMarch = (world: World) => {
  const origin = marchOrigin(world);
  if (origin === undefined) return;
  for (const unit of world.marched) world.locations.set(unit, origin);
  closeMarch(world);
};
