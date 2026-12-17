import type { Scene } from "phaser";
import { HERO_PICKER } from "../config";
import { HEROES } from "../heroes";
import type { Hero } from "../ecs/world";
import { addPopup } from "./addPopup";
import { createHeroCard } from "./heroCard";

export type HeroPicker = ReturnType<typeof createHeroPicker>;

export const createHeroPicker = (
  scene: Scene,
  title: string,
  choose?: (hero: Hero) => void,
) => {
  const cards = HEROES.map((hero) => {
    const card = createHeroCard(scene, hero)
      .setScale(HERO_PICKER.scale)
      .setData("hero", hero)
      .setInteractive({ useHandCursor: choose !== undefined })
      .on("pointerup", () => choose?.(hero));
    return { hero, card };
  });
  const picker = addPopup(
    scene,
    { width: HERO_PICKER.width, height: 0 },
    title,
    cards.map(({ card }) => card),
  );
  return { picker, cards };
};
