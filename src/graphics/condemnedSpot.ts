import { CONDEMNED } from "../config";
import { condemnedUnits } from "../ecs/retreats";
import type { Entity, World } from "../ecs/world";

export const condemnedSpot = (world: World, unit: Entity) => {
  const units = condemnedUnits(world);
  const territory = world.locations.get(unit)!;
  const { x, y } = world.spots.get(territory)!.footman;
  const offset = units.indexOf(unit) - (units.length - 1) / 2;
  return {
    x: x + offset * CONDEMNED.spacing,
    y: y + CONDEMNED.drop,
  };
};
