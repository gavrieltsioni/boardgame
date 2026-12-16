import type { GameObjects, Scene } from "phaser";
import { HERO_CARD } from "../config";
import type { Hero } from "../ecs/world";
import { addText } from "./addText";
import { createOrderToken } from "./orderToken";

const BOX = "box";

export const createHeroCard = (
  scene: Scene,
  { name, portrait, orders }: Hero,
) => {
  const { width, height, portraitSize, iconSize, gap } = HERO_CARD;
  const ordersWidth = orders.length * (iconSize + gap);
  const left = -(portraitSize + ordersWidth) / 2;
  const row = -12;

  const box = scene.add
    .rectangle(0, 0, width, height, HERO_CARD.color)
    .setStrokeStyle(4, HERO_CARD.borderColor)
    .setName(BOX);
  const face = scene.add
    .image(left + portraitSize / 2, row, portrait)
    .setDisplaySize(portraitSize, portraitSize);
  const icons = orders.map((order, index) => {
    const offset = portraitSize + gap + iconSize / 2;
    const x = left + offset + index * (iconSize + gap);
    const token = createOrderToken(scene, order);
    return token.setPosition(x, row).setScale(iconSize / token.width);
  });
  const title = addText(scene, 0, height / 2 - 16, name, 19)
    .setColor("#2f2a25")
    .setStroke("#f6ecd2", 4)
    .setResolution(2);

  return scene.add
    .container(0, 0, [box, face, ...icons, title])
    .setSize(width, height);
};

export const showCardBox = (
  card: GameObjects.Container,
  visible: boolean,
) => card.getByName<GameObjects.Rectangle>(BOX).setVisible(visible);
