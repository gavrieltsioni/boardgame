import { MUSTER_MENU, TEAM_COLORS } from "../config";
import { canAfford, musterSite } from "../ecs/actions";
import { activeController } from "../ecs/queries";
import type { World } from "../ecs/world";
import type { Sprites } from "../graphics/glideSprite";
import { MENU_HEIGHT, type MusterMenu } from "../graphics/musterMenu";
import { panelPosition } from "../graphics/panelPosition";

export const renderMusterMenu = (
  world: World,
  { menu, rows }: MusterMenu,
  sprites: Sprites,
) => {
  const isOpen =
    musterSite(world) !== undefined &&
    activeController(world) === "human";
  menu.setVisible(isOpen);
  if (!isOpen) return;
  const { activeTeam, activeOrder } = world;
  const token = sprites.get(activeOrder!)!;
  const { x, y } = panelPosition(
    token,
    MUSTER_MENU.width,
    MENU_HEIGHT,
  );
  menu.setPosition(x, y);
  for (const { kind, row, figure } of rows) {
    row.setAlpha(canAfford(world, kind) ? 1 : 0.4);
    figure.setTint(TEAM_COLORS[activeTeam]);
  }
};
