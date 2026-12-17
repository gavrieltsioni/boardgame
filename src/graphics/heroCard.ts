import type { GameObjects, Scene } from "phaser";
import { HERO_CARD } from "../config";
import type { Hero, OrderKind } from "../ecs/world";
import { addText } from "./addText";
import { createOrderToken, createToken } from "./orderToken";

const BOX = "box";
const FACE = "face";
const TITLE = "title";
const ICONS = "icons";
const SHELVED_LAYOUT = { face: -30, icons: 41 };
const PLACED_LAYOUT = { face: 0, icons: 34 };
const ACTION_KINDS: OrderKind[] = [
  "march",
  "muster",
  "extract",
  "siege",
];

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
    .image(0, SHELVED_LAYOUT.face, portrait)
    .setDisplaySize(portraitSize, portraitSize)
    .setName(FACE);
  const title = addText(scene, 0, 13, name, 18)
    .setColor("#2f2a25")
    .setStroke("#f6ecd2", 4)
    .setResolution(2)
    .setName(TITLE);
  const tokens = orders.map((order) =>
    createOrderToken(scene, order),
  );
  if (swords) tokens.push(createToken(scene, "sword", `${swords}`));
  const icons = tokens.map((token, index) => {
    const offset = index - (tokens.length - 1) / 2;
    return token
      .setX(offset * (iconSize + gap))
      .setScale(iconSize / token.width);
  });

  const row = scene.add
    .container(0, SHELVED_LAYOUT.icons, icons)
    .setName(ICONS);

  return scene.add
    .container(0, 0, [box, face, title, row])
    .setSize(width, height);
};

const iconRow = (card: GameObjects.Container) =>
  card.getByName<GameObjects.Container>(ICONS);

export const arrangeCard = (
  card: GameObjects.Container,
  isPlaced: boolean,
) => {
  const layout = isPlaced ? PLACED_LAYOUT : SHELVED_LAYOUT;
  card.getByName<GameObjects.Rectangle>(BOX).setVisible(!isPlaced);
  card.getByName<GameObjects.Text>(TITLE).setVisible(!isPlaced);
  card.getByName<GameObjects.Image>(FACE).setY(layout.face);
  iconRow(card).setY(layout.icons);
};

export const actionTokens = (card: GameObjects.Container) =>
  ACTION_KINDS.map((kind) =>
    iconRow(card).getByName<GameObjects.Container>(kind),
  ).filter((token) => token !== null);
