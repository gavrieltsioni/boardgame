import type { GameObjects, Scene } from "phaser";
import { MOVE_DURATION } from "../config";
import type { Entity } from "../ecs/world";
import type { Point } from "../map/geometry";

export type Sprites = Map<Entity, GameObjects.Image>;

interface Placement extends Point {
  size: number;
  alpha?: number;
}

export const glideSprite = (
  scene: Scene,
  sprites: Sprites,
  entity: Entity,
  texture: string,
  { x, y, size, alpha = 1 }: Placement,
) => {
  const sprite =
    sprites.get(entity) ??
    scene.add
      .image(x, y, texture)
      .setDisplaySize(size, size)
      .setData("entity", entity);
  sprites.set(entity, sprite);
  scene.tweens.killTweensOf(sprite);
  scene.tweens.add({
    targets: sprite,
    x,
    y,
    alpha,
    displayWidth: size,
    displayHeight: size,
    duration: MOVE_DURATION,
    ease: "Sine.easeInOut",
  });
  return sprite;
};
