import { Math as PhaserMath, type Scene } from "phaser";
import {
  BANNER_HEIGHT,
  HIGHLIGHT_COLOR,
  MAP,
  PANEL_COLOR,
  TOOLTIP,
} from "../config";
import { addText } from "./addText";
import type { Description } from "./describeOrder";
import type { Sprite } from "./glideSprite";

export const createTooltip = (scene: Scene) => {
  const { width, padding, gap } = TOOLTIP;
  const panel = scene.add
    .rectangle(0, 0, 0, 0, PANEL_COLOR, 0.95)
    .setStrokeStyle(2, HIGHLIGHT_COLOR)
    .setOrigin(0);
  const title = addText(scene, padding, padding, "", 18)
    .setOrigin(0)
    .setFontStyle("bold");
  const body = addText(scene, padding, 0, "", 15)
    .setOrigin(0)
    .setLineSpacing(4)
    .setWordWrapWidth(width - padding * 2);
  const tooltip = scene.add
    .container(0, 0, [panel, title, body])
    .setDepth(1)
    .setVisible(false);

  const show = (sprite: Sprite, description: Description) => {
    title.setText(description.title);
    body.setText(description.body).setY(padding + title.height + 4);
    const contentWidth = Math.max(title.width, body.width);
    const boxWidth = contentWidth + padding * 2;
    const boxHeight = body.y + body.height + padding;
    panel.setSize(boxWidth, boxHeight);

    const { centerX, top, bottom } = sprite.getBounds();
    const above = top - gap - boxHeight;
    const fitsAbove = above > -BANNER_HEIGHT;
    tooltip
      .setPosition(
        PhaserMath.Clamp(
          centerX - boxWidth / 2,
          gap,
          MAP.width - gap - boxWidth,
        ),
        fitsAbove ? above : bottom + gap,
      )
      .setVisible(true);
  };

  return { show, hide: () => tooltip.setVisible(false) };
};
