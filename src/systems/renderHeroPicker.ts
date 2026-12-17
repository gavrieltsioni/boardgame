import { HERO_CARD, HERO_PICKER } from "../config";
import { availableHeroes, heroRoster } from "../ecs/heroes";
import { activeController } from "../ecs/queries";
import type { Hero, World } from "../ecs/world";
import { resizePopup } from "../graphics/addPopup";
import type { HeroPicker } from "../graphics/heroPicker";

const { columns, gap, heading, scale, width } = HERO_PICKER;
const COLUMN_PITCH = HERO_CARD.width * scale + gap;
const ROW_PITCH = HERO_CARD.height * scale + gap;

const cardSpot = (index: number, count: number) => {
  const row = Math.floor(index / columns);
  const lastRow = Math.ceil(count / columns) - 1;
  const rowLength = Math.min(columns, count - row * columns);
  const column = index % columns;
  return {
    x: (column - (rowLength - 1) / 2) * COLUMN_PITCH,
    y: heading / 2 + (row - lastRow / 2) * ROW_PITCH,
  };
};

const renderHeroes = (
  heroes: Hero[],
  { picker, cards }: HeroPicker,
) => {
  const rows = Math.ceil(heroes.length / columns);
  picker.setVisible(rows > 0);
  resizePopup(picker, {
    width,
    height: heading + rows * ROW_PITCH + gap / 2,
  });
  for (const { hero, card } of cards) {
    const index = heroes.indexOf(hero);
    const { x, y } = cardSpot(index, heroes.length);
    card.setVisible(index >= 0).setPosition(x, y);
  }
};

export const renderHeroPicker = (world: World, picker: HeroPicker) =>
  renderHeroes(
    activeController(world) === "human" ? availableHeroes(world) : [],
    picker,
  );

export const renderHeroRoster = (world: World, roster: HeroPicker) =>
  renderHeroes(world.isRosterOpen ? heroRoster(world) : [], roster);
