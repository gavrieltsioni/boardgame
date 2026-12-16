import type { GameObjects } from "phaser";
import { HIGHLIGHT_COLOR, ORIGIN_COLOR } from "../config";
import { availableTerritories, marchOrigin } from "../ecs/queries";
import type { World } from "../ecs/world";
import { drawOutline } from "../graphics/drawOutline";

export const renderHighlights = (
  world: World,
  graphics: GameObjects.Graphics,
) => {
  const highlight = (territories: number[], color: number) => {
    graphics.lineStyle(4, color).fillStyle(color, 0.35);
    for (const territory of territories)
      drawOutline(graphics, world.outlines.get(territory)!);
  };
  const origin = marchOrigin(world);
  graphics.clear();
  highlight(availableTerritories(world), HIGHLIGHT_COLOR);
  if (origin !== undefined) highlight([origin], ORIGIN_COLOR);
};
