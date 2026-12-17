import type { Scene } from "phaser";
import { HIGHLIGHT_COLOR, PANEL_COLOR, TOOLTIP } from "../config";
import { addText } from "./addText";
import type { Description } from "./describeOrder";
import type { Sprite } from "./glideSprite";
import { panelPosition } from "./panelPosition";

export const createTooltip = (scene: Scene) => {
  const { width, padding } = TOOLTIP;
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
    body
      .setText(description.body ?? "")
      .setVisible(description.body !== undefined)
      .setY(padding + title.height + 4);
    const last = body.visible ? body : title;
    const contentWidth = Math.max(title.width, last.width);
    const boxWidth = contentWidth + padding * 2;
    const boxHeight = last.y + last.height + padding;
    panel.setSize(boxWidth, boxHeight);

    const { x, y } = panelPosition(sprite, boxWidth, boxHeight);
    tooltip.setPosition(x, y).setVisible(true);
  };

  return { show, hide: () => tooltip.setVisible(false) };
};
