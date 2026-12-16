import type { GameObjects, Scene } from "phaser";
import {
  MOVE_DURATION,
  PIECE_SIZE,
  SELECTED_PIECE_SCALE,
} from "../config";
import type { Entity, World } from "../ecs/world";

export type Sprites = Map<Entity, GameObjects.Image>;

export const renderPieces = (
  { pieces, locations, centers, selected }: World,
  scene: Scene,
  sprites: Sprites,
) => {
  for (const [piece, kind] of pieces) {
    const { x, y } = centers.get(locations.get(piece)!)!;
    const sprite =
      sprites.get(piece) ??
      scene.add.image(x, y, kind).setDisplaySize(
        PIECE_SIZE,
        PIECE_SIZE,
      );
    const size =
      PIECE_SIZE * (piece === selected ? SELECTED_PIECE_SCALE : 1);
    sprites.set(piece, sprite);
    scene.tweens.killTweensOf(sprite);
    scene.tweens.add({
      targets: sprite,
      x,
      y,
      displayWidth: size,
      displayHeight: size,
      duration: MOVE_DURATION,
      ease: "Sine.easeInOut",
    });
  }
};
