import type { Scene } from "phaser";
import {
  GRABBED_PIECE_OFFSET,
  GRABBED_PIECE_SIZE,
  PIECE_SIZE,
  TEAM_COLORS,
} from "../config";
import type { Entity, World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import { createUnitToken, showCount } from "../graphics/unitToken";

const stackUnits = ({ pieces, locations, grabbed }: World) => {
  const units = [...pieces.keys()].sort(
    (a, b) => Number(grabbed.has(a)) - Number(grabbed.has(b)),
  );
  return Map.groupBy(units, (unit) =>
    [locations.get(unit), pieces.get(unit), grabbed.has(unit)].join(),
  ).values();
};

const unitPlacement = (world: World, unit: Entity) => {
  const kind = world.pieces.get(unit)!;
  const { x, y } = world.spots.get(world.locations.get(unit)!)![kind];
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
