import { Math as PhaserMath, type GameObjects } from "phaser";
import type { Point } from "../map/geometry";

export const drawOutline = (
  graphics: GameObjects.Graphics,
  outline: Point[],
) => {
  const points = outline.map(
    ({ x, y }) => new PhaserMath.Vector2(x, y),
  );
  graphics.fillPoints(points, true).strokePoints(points, true);
};
