import type { GameObjects } from "phaser";
import { HIGHLIGHT_COLOR } from "../config";
import { availableTerritories } from "../ecs/queries";
import type { World } from "../ecs/world";
import { drawOutline } from "../graphics/drawOutline";

export const renderHighlights = (
  world: World,
  graphics: GameObjects.Graphics,
) => {
  graphics
    .clear()
    .lineStyle(4, HIGHLIGHT_COLOR)
    .fillStyle(HIGHLIGHT_COLOR, 0.35);
  for (const territory of availableTerritories(world))
    drawOutline(graphics, world.outlines.get(territory)!);
};
