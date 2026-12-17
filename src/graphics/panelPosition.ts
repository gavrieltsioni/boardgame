import { Math as PhaserMath } from "phaser";
import { BANNER_HEIGHT, MAP, SIDEBAR, TOOLTIP } from "../config";
import type { Sprite } from "./glideSprite";

export const panelPosition = (
  sprite: Sprite,
  width: number,
  height: number,
) => {
  const { gap } = TOOLTIP;
  const { centerX, top, bottom } = sprite.getBounds();
  const above = top - gap - height;
  return {
    x: PhaserMath.Clamp(
      centerX - width / 2,
      gap,
      MAP.width + SIDEBAR.width - gap - width,
    ),
    y: above > -BANNER_HEIGHT ? above : bottom + gap,
  };
};
