import type { GameObjects } from "phaser";
import { BORDER_COLOR, TERRITORY_COLOR } from "../config";
import type { World } from "../ecs/world";
import { drawOutline } from "../graphics/drawOutline";

export const renderTerritories = (
  { outlines }: World,
  graphics: GameObjects.Graphics,
) => {
  graphics.lineStyle(2, BORDER_COLOR).fillStyle(TERRITORY_COLOR);
  for (const outline of outlines.values())
    drawOutline(graphics, outline);
};
