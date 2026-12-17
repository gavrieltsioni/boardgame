import type { GameObjects } from "phaser";
import { HIGHLIGHT_COLOR, TEAM_COLORS } from "../config";
import {
  availableTerritories,
  resolvingTerritory,
} from "../ecs/actions";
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
  const origin = resolvingTerritory(world);
  graphics.clear();
  highlight(availableTerritories(world), HIGHLIGHT_COLOR);
  if (origin !== undefined)
    highlight([origin], TEAM_COLORS[world.activeTeam]);
};
