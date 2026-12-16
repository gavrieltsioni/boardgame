import type { GameObjects } from "phaser";
import { BORDER_COLOR } from "../config";
import type { World } from "../ecs/world";
import { drawOutline } from "../graphics/drawOutline";

export const renderTerritories = (
  { outlines, colors }: World,
  graphics: GameObjects.Graphics,
) => {
  graphics.lineStyle(2, BORDER_COLOR);
  for (const [entity, outline] of outlines)
    drawOutline(graphics.fillStyle(colors.get(entity)!), outline);
};
