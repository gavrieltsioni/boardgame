import type { GameObjects, Scene } from "phaser";
import { PIECE_SIZE } from "../config";
import type { PieceKind } from "../ecs/world";
import { addNumber } from "./addText";

const COUNT = "count";

export const createUnitToken = (
  scene: Scene,
  kind: PieceKind,
  color: number,
) => {
  const size = PIECE_SIZE;
  const figure = scene.add
    .image(0, 0, kind)
    .setDisplaySize(size, size)
    .setTint(color);
  const count = addNumber(scene, size * 0.4, size * 0.35, 18);
  return scene.add
    .container(0, 0, [figure, count.setName(COUNT)])
    .setSize(size, size);
};

export const showCount = (
  token: GameObjects.Container,
  count: number,
) =>
  token
    .getByName<GameObjects.Text>(COUNT)
    .setText(count > 1 ? `${count}` : "");
