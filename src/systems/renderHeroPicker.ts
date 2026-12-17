import { HERO_CARD, HERO_PICKER } from "../config";
import { availableHeroes } from "../ecs/heroes";
import { activeController } from "../ecs/queries";
import type { World } from "../ecs/world";
import type { HeroPicker } from "../graphics/heroPicker";

const { columns, gap, scale } = HERO_PICKER;
const COLUMN_PITCH = HERO_CARD.width * scale + gap;
const ROW_PITCH = HERO_CARD.height * scale + gap;
const CENTER = HERO_CARD.height * 0.2;

const cardSpot = (index: number, count: number) => {
  const row = Math.floor(index / columns);
  const lastRow = Math.ceil(count / columns) - 1;
  const rowLength = Math.min(columns, count - row * columns);
  const column = index % columns;
  return {
    x: (column - (rowLength - 1) / 2) * COLUMN_PITCH,
    y: CENTER + (row - lastRow / 2) * ROW_PITCH,
  };
};

export const renderHeroPicker = (
  world: World,
  { picker, cards }: HeroPicker,
) => {
  const available =
    activeController(world) === "human" ? availableHeroes(world) : [];
  picker.setVisible(available.length > 0);
  for (const { hero, card } of cards) {
    const index = available.indexOf(hero);
    const { x, y } = cardSpot(index, available.length);
    card.setVisible(index >= 0).setPosition(x, y);
  }
};
