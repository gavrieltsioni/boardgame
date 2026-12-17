import type { GameObjects, Scene } from "phaser";
import { MOVE_DURATION } from "../config";
import type { Entity } from "../ecs/world";
import type { Point } from "../map/geometry";

export type Sprite = GameObjects.Container;
export type Sprites = Map<Entity, Sprite>;

export interface Placement extends Point {
  size: number;
  alpha?: number;
}

interface Entrance {
  from?: Placement;
  duration?: number;
}

export const glideSprite = (
  scene: Scene,
  sprites: Sprites,
  entity: Entity,
  create: () => Sprite,
  placement: Placement,
  { from = placement, duration = MOVE_DURATION }: Entrance = {},
) => {
  const { x, y, size, alpha = 1 } = placement;
  const existing = sprites.get(entity);
  const sprite = existing ?? create();
  const scale = size / sprite.width;
  if (!existing) {
    sprite
      .setPosition(from.x, from.y)
      .setScale(from.size / sprite.width);
    sprite.setData("entity", entity);
    sprites.set(entity, sprite);
  }
  scene.tweens.killTweensOf(sprite);
  scene.tweens.add({
    targets: sprite,
    x,
    y,
    scale,
    alpha,
    duration,
    ease: "Sine.easeInOut",
  });
  return sprite;
};
