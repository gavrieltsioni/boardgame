import type { GameObjects } from "phaser";
import {
  BORDER_COLOR,
  CONTROLLED_COLORS,
  TERRITORY_COLOR,
} from "../config";
import { controllingTeam } from "../ecs/queries";
import type { World } from "../ecs/world";
import { drawOutline } from "../graphics/drawOutline";

export const renderTerritories = (
  world: World,
  graphics: GameObjects.Graphics,
) => {
  graphics.clear().lineStyle(2, BORDER_COLOR);
  for (const [territory, outline] of world.outlines) {
    const team = controllingTeam(world, territory);
    graphics.fillStyle(
      team ? CONTROLLED_COLORS[team] : TERRITORY_COLOR,
    );
    drawOutline(graphics, outline);
  }
};
