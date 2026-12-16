import type { Scene } from "phaser";
import { HERO_CARD } from "../config";
import type { OrderKind } from "../ecs/world";
import { addText } from "./addText";

export const createHeroCard = (
  scene: Scene,
  name: string,
  orders: OrderKind[],
) => {
  const { width, height, color, borderColor, iconSize } = HERO_CARD;
  const card = scene.add
    .rectangle(0, 0, width, height, color)
    .setStrokeStyle(4, borderColor);
  const title = addText(scene, 0, -height / 2 + 18, name, 18);
  const icons = orders.map((kind, index) =>
    scene.add
      .image(
        (index - (orders.length - 1) / 2) * (iconSize + 8),
        14,
        kind,
      )
      .setDisplaySize(iconSize, iconSize),
  );
  return scene.add
    .container(0, 0, [card, title.setColor("#2f2a25"), ...icons])
    .setSize(width, height);
};
