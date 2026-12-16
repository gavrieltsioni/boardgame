import type { GameObjects } from "phaser";
import { HIGHLIGHT_COLOR } from "../config";
import type { World } from "../ecs/world";
import { drawOutline } from "../graphics/drawOutline";
import { destinations } from "./movePieces";

export const renderHighlights = (
  world: World,
  graphics: GameObjects.Graphics,
) => {
  graphics
    .clear()
    .lineStyle(4, HIGHLIGHT_COLOR)
    .fillStyle(HIGHLIGHT_COLOR, 0.35);
  for (const territory of destinations(world))
    drawOutline(graphics, world.outlines.get(territory)!);
};
