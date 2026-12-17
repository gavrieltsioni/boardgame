import type { GameObjects, Scene } from "phaser";
import { HERO_CARD } from "../config";
import {
  ORDER_KINDS,
  type Hero,
  type OrderKind,
} from "../ecs/world";
import { addText } from "./addText";
import {
  createOrderToken,
  createToken,
  dressOrder,
} from "./orderToken";

const BOX = "box";
const PORTRAIT = "portrait";
const TITLE = "title";
const ICONS = "icons";
const SHELVED_LAYOUT = { face: -30, icons: 41 };
const PLACED_LAYOUT = { face: 0, icons: 34 };

export const createHeroCard = (
  scene: Scene,
  { name, portrait, orders, swords }: Hero,
) => {
  const { width, height, portraitSize, iconSize, gap } = HERO_CARD;

  const box = scene.add
    .rectangle(0, 0, width, height, HERO_CARD.color)
    .setStrokeStyle(4, HERO_CARD.borderColor)
    .setName(BOX);
  const face = createToken(scene, portrait);
  face
    .setY(SHELVED_LAYOUT.face)
    .setScale(portraitSize / face.width)
    .setName(PORTRAIT);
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

const part = (card: GameObjects.Container, name: string) =>
  card.getByName<GameObjects.Container>(name);

export const arrangeCard = (
  card: GameObjects.Container,
  isPlaced: boolean,
) => {
  const layout = isPlaced ? PLACED_LAYOUT : SHELVED_LAYOUT;
  card.getByName<GameObjects.Rectangle>(BOX).setVisible(!isPlaced);
  card.getByName<GameObjects.Text>(TITLE).setVisible(!isPlaced);
  part(card, PORTRAIT).setY(layout.face);
  part(card, ICONS).setY(layout.icons);
};

export const dressCard = (
  scene: Scene,
  card: GameObjects.Container,
  isReady: boolean,
  isSpent: (kind: OrderKind) => boolean,
) => {
  dressOrder(scene, part(card, PORTRAIT), {
    isReady,
    isSpent: false,
  });
  for (const kind of ORDER_KINDS) {
    const icon = part(part(card, ICONS), kind);
    if (icon)
      dressOrder(scene, icon, {
        isReady: false,
        isSpent: isSpent(kind),
      });
  }
};
