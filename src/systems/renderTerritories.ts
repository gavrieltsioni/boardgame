import { Math as PhaserMath, type GameObjects } from "phaser";
import { BORDER_COLOR } from "../config";
import type { World } from "../ecs/world";

export const renderTerritories = (
  { outlines, colors }: World,
  graphics: GameObjects.Graphics,
) => {
  graphics.clear().lineStyle(2, BORDER_COLOR);
  for (const [entity, outline] of outlines) {
    const points = outline.map(
      ({ x, y }) => new PhaserMath.Vector2(x, y),
    );
    graphics
      .fillStyle(colors.get(entity)!)
      .fillPoints(points, true)
      .strokePoints(points, true);
  }
};
