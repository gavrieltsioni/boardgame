import type { Scene } from "phaser";
import {
  GRABBED_PIECE_OFFSET,
  GRABBED_PIECE_SIZE,
  INVADER_DISTANCE,
  PIECE_SIZE,
  ROUTED_ALPHA,
  ROUTED_COLORS,
  ROUTED_OFFSET,
  TEAM_COLORS,
} from "../config";
import { pendingBattles } from "../ecs/battles";
import { marchOrigin } from "../ecs/actions";
import { isRetreating } from "../ecs/queries";
import { condemnedUnits } from "../ecs/retreats";
import type { Entity, World } from "../ecs/world";
import { condemnedSpot } from "../graphics/condemnedSpot";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import { createUnitToken, dressUnit } from "../graphics/unitToken";
import { distance, lerp, type Point } from "../map/geometry";

const stackUnits = (world: World) => {
  const { pieces, teams, locations, grabbed, routed } = world;
  const condemned = condemnedUnits(world);
  const units = [...pieces.keys()].sort(
    (a, b) => Number(grabbed.has(a)) - Number(grabbed.has(b)),
  );
  return Map.groupBy(units, (unit) =>
    [
      locations.get(unit),
      teams.get(unit),
      pieces.get(unit),
      grabbed.has(unit),
      routed.has(unit),
      condemned.indexOf(unit),
    ].join(),
  ).values();
};

const isInvading = (world: World, unit: Entity) =>
  pendingBattles(world).some(({ attackers }) =>
    attackers.includes(unit),
  );

const approach = (from: Point, to: Point) =>
  lerp(to, from, INVADER_DISTANCE / distance(from, to));

const removeDestroyed = (
  { pieces, orders }: World,
  sprites: Sprites,
) => {
  for (const [entity, sprite] of sprites) {
    if (pieces.has(entity) || orders.has(entity)) continue;
    sprite.destroy();
    sprites.delete(entity);
  }
};

const unitPlacement = (world: World, unit: Entity) => {
  if (condemnedUnits(world).includes(unit))
    return { ...condemnedSpot(world, unit), size: PIECE_SIZE };
  const kind = world.pieces.get(unit)!;
  const territory = world.locations.get(unit)!;
  const base = world.spots.get(territory)![kind];
  const retreatSteps =
    Number(world.routed.has(unit)) +
    Number(isRetreating(world, unit));
  const spot = {
    x: base.x + retreatSteps * ROUTED_OFFSET,
    y: base.y,
  };
  const { x, y } = isInvading(world, unit)
    ? approach(world.spots.get(marchOrigin(world)!)![kind], spot)
    : spot;
  const lift = GRABBED_PIECE_OFFSET;
  return world.grabbed.has(unit)
    ? { x: x + lift, y: y - lift, size: GRABBED_PIECE_SIZE }
    : {
        x,
        y,
        size: PIECE_SIZE,
        alpha: world.routed.has(unit) ? ROUTED_ALPHA : 1,
      };
};

export const renderPieces = (
  world: World,
  scene: Scene,
  sprites: Sprites,
) => {
  removeDestroyed(world, sprites);
  for (const stack of stackUnits(world))
    for (const unit of stack) {
      const kind = world.pieces.get(unit)!;
      const colors = world.routed.has(unit)
        ? ROUTED_COLORS
        : TEAM_COLORS;
      const color = colors[world.teams.get(unit)!];
      const token = glideSprite(
        scene,
        sprites,
        unit,
        () => createUnitToken(scene, kind),
        unitPlacement(world, unit),
      ).setInteractive({ useHandCursor: true });
      const count = unit === stack.at(-1) ? stack.length : 1;
      dressUnit(token, color, count);
      scene.children.bringToTop(token);
    }
};
