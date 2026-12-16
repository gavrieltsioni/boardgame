import type { GameObjects } from "phaser";
import { HIGHLIGHT_COLOR } from "../config";
import { marchDestinations, marchOrigins } from "../ecs/queries";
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
  const clickable =
    world.selected === undefined
      ? marchOrigins(world)
      : marchDestinations(world);
  for (const territory of clickable)
    drawOutline(graphics, world.outlines.get(territory)!);
};
