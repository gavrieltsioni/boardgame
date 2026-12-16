import type { Scene } from "phaser";
import {
  GRABBED_PIECE_OFFSET,
  GRABBED_PIECE_SIZE,
  INVADER_DISTANCE,
  PIECE_SIZE,
  TEAM_COLORS,
} from "../config";
import { pendingBattles } from "../ecs/battles";
import { marchOrigin } from "../ecs/queries";
import type { Entity, World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import { createUnitToken, showCount } from "../graphics/unitToken";
import { distance, lerp, type Point } from "../map/geometry";

const stackUnits = ({ pieces, teams, locations, grabbed }: World) => {
  const units = [...pieces.keys()].sort(
    (a, b) => Number(grabbed.has(a)) - Number(grabbed.has(b)),
  );
  return Map.groupBy(units, (unit) =>
    [
      locations.get(unit),
      teams.get(unit),
      pieces.get(unit),
      grabbed.has(unit),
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
  const kind = world.pieces.get(unit)!;
  const territory = world.locations.get(unit)!;
  const spot = world.spots.get(territory)![kind];
  const { x, y } = isInvading(world, unit)
    ? approach(world.spots.get(marchOrigin(world)!)![kind], spot)
    : spot;
  const lift = GRABBED_PIECE_OFFSET;
  return world.grabbed.has(unit)
    ? { x: x + lift, y: y - lift, size: GRABBED_PIECE_SIZE }
    : { x, y, size: PIECE_SIZE };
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
      const color = TEAM_COLORS[world.teams.get(unit)!];
      const token = glideSprite(
        scene,
        sprites,
        unit,
        () => createUnitToken(scene, kind, color),
        unitPlacement(world, unit),
      ).setInteractive({ useHandCursor: true });
      showCount(token, unit === stack.at(-1) ? stack.length : 1);
      scene.children.bringToTop(token);
    }
};
