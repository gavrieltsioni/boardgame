import { HERO_CARD, HERO_PICKER } from "../config";
import { availableHeroes } from "../ecs/heroes";
import { activeController } from "../ecs/queries";
import type { World } from "../ecs/world";
import type { HeroPicker } from "../graphics/heroPicker";

const { gap, scale } = HERO_PICKER;
const CARD_PITCH = HERO_CARD.width * scale + gap;

export const renderHeroPicker = (
  world: World,
  { picker, cards }: HeroPicker,
) => {
  const available =
    activeController(world) === "human" ? availableHeroes(world) : [];
  picker.setVisible(available.length > 0);
  for (const { hero, card } of cards) {
    const index = available.indexOf(hero);
    const offset = index - (available.length - 1) / 2;
    card.setVisible(index >= 0).setX(offset * CARD_PITCH);
  }
};
