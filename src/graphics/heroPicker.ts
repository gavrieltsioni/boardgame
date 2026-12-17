import type { Scene } from "phaser";
import {
  BUTTON_COLOR,
  HERO_CARD,
  HERO_PICKER,
  HEROES,
  HIGHLIGHT_COLOR,
  MAP,
  PANEL_COLOR,
} from "../config";
import type { Hero } from "../ecs/world";
import { addText } from "./addText";
import { createHeroCard } from "./heroCard";

const { width, height, scale } = HERO_PICKER;

export type HeroPicker = ReturnType<typeof createHeroPicker>;

export const createHeroPicker = (
  scene: Scene,
  choose: (hero: Hero) => void,
) => {
  const panel = scene.add
    .rectangle(0, 0, width, height, PANEL_COLOR, 0.95)
    .setStrokeStyle(3, HIGHLIGHT_COLOR);
  const title = addText(scene, 0, 40 - height / 2, "", 26)
    .setText("Choose a Hero")
    .setColor(BUTTON_COLOR);
  const cards = HEROES.map((hero) => {
    const card = createHeroCard(scene, hero)
      .setScale(scale)
      .setData("hero", hero)
      .setInteractive({ useHandCursor: true })
      .on("pointerup", () => choose(hero));
    return { hero, card: card.setY(HERO_CARD.height * 0.2) };
  });
  const picker = scene.add
    .container(MAP.width / 2, MAP.height / 2, [
      panel,
      title,
      ...cards.map(({ card }) => card),
    ])
    .setDepth(1);
  return { picker, cards };
};
