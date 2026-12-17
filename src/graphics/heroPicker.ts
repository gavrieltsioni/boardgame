import type { Scene } from "phaser";
import { HERO_CARD, HERO_PICKER } from "../config";
import { HEROES } from "../heroes";
import type { Hero } from "../ecs/world";
import { addPopup } from "./addPopup";
import { createHeroCard } from "./heroCard";

export type HeroPicker = ReturnType<typeof createHeroPicker>;

export const createHeroPicker = (
  scene: Scene,
  choose: (hero: Hero) => void,
) => {
  const cards = HEROES.map((hero) => {
    const card = createHeroCard(scene, hero)
      .setScale(HERO_PICKER.scale)
      .setData("hero", hero)
      .setInteractive({ useHandCursor: true })
      .on("pointerup", () => choose(hero));
    return { hero, card: card.setY(HERO_CARD.height * 0.2) };
  });
  const picker = addPopup(
    scene,
    HERO_PICKER,
    "Recruit a Hero",
    cards.map(({ card }) => card),
  );
  return { picker, cards };
};
