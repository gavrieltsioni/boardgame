import type { GameObjects, Scene } from "phaser";
import { HERO_CARD } from "../config";
import type { Hero, OrderKind } from "../ecs/world";
import { addText } from "./addText";
import { createOrderToken, createToken } from "./orderToken";

const BOX = "box";
const ACTION_KINDS: OrderKind[] = ["march", "muster", "extract"];

export const createHeroCard = (
  scene: Scene,
  { name, portrait, orders, swords }: Hero,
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
  const tokens = orders.map((order) =>
    createOrderToken(scene, order),
  );
  if (swords) tokens.push(createToken(scene, "sword", `${swords}`));
  const icons = tokens.map((token, index) => {
    const offset = index - (tokens.length - 1) / 2;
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

export const actionTokens = (card: GameObjects.Container) =>
  ACTION_KINDS.map((kind) =>
    card.getByName<GameObjects.Container>(kind),
  ).filter((token) => token !== null);
