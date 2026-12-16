import type { GameObjects, Scene } from "phaser";
import { HERO_CARD, SPENT_ORDER_ALPHA } from "../config";
import type { Hero } from "../ecs/world";
import { addText } from "./addText";
import { createOrderToken } from "./orderToken";

const BOX = "box";

export const createHeroCard = (
  scene: Scene,
  { name, portrait, orders }: Hero,
) => {
  const { width, height, portraitSize, iconSize, gap } = HERO_CARD;

  const box = scene.add
    .rectangle(0, 0, width, height, HERO_CARD.color)
    .setStrokeStyle(4, HERO_CARD.borderColor)
    .setName(BOX);
  const face = scene.add
    .image(0, -30, portrait)
    .setDisplaySize(portraitSize, portraitSize);
  const title = addText(scene, 0, 13, name, 18)
    .setColor("#2f2a25")
    .setStroke("#f6ecd2", 4)
    .setResolution(2);
  const icons = orders.map((order, index) => {
    const offset = index - (orders.length - 1) / 2;
    const token = createOrderToken(scene, order);
    return token
      .setPosition(offset * (iconSize + gap), 41)
      .setScale(iconSize / token.width);
  });

  return scene.add
    .container(0, 0, [box, face, title, ...icons])
    .setSize(width, height);
};

export const showCardBox = (
  card: GameObjects.Container,
  visible: boolean,
) => card.getByName<GameObjects.Rectangle>(BOX).setVisible(visible);

export const fadeSpentMarch = (
  card: GameObjects.Container,
  spent: boolean,
) => {
  const march = card.getByName<GameObjects.Container>("march");
  march?.setAlpha(spent ? SPENT_ORDER_ALPHA : 1);
};
