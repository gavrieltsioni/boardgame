import type { GameObjects, Scene } from "phaser";
import { MOVE_DURATION } from "../config";
import type { Entity } from "../ecs/world";
import type { Point } from "../map/geometry";

export type Sprite = GameObjects.Image | GameObjects.Container;
export type Sprites = Map<Entity, Sprite>;

interface Placement extends Point {
  size: number;
  alpha?: number;
}

export const glideSprite = (
  scene: Scene,
  sprites: Sprites,
  entity: Entity,
  create: () => Sprite,
  { x, y, size, alpha = 1 }: Placement,
) => {
  const existing = sprites.get(entity);
  const sprite = existing ?? create();
  const scale = size / sprite.width;
  if (!existing) {
    sprite.setPosition(x, y).setScale(scale);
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
    duration: MOVE_DURATION,
    ease: "Sine.easeInOut",
  });
  return sprite;
};
