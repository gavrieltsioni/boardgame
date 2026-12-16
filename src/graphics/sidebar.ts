import type { Scene } from "phaser";
import {
  BANNER_HEIGHT,
  HIGHLIGHT_COLOR,
  MAP,
  PANEL_COLOR,
  SCREEN,
  SIDEBAR,
  STARTING_HEROES,
  STARTING_ORDERS,
} from "../config";
import { TEAMS } from "../ecs/world";
import { addText } from "./addText";
import { createHeroCard } from "./heroCard";

const { width, cardWidth, cardGap, top, sectionHeight } = SIDEBAR;
const CENTER = MAP.width + width / 2;

const sectionTop = (rival: number) => top + rival * sectionHeight;

const heroPosition = (rival: number, hero: number) => {
  const offset = hero - (STARTING_HEROES.length - 1) / 2;
  return {
    x: CENTER + offset * (cardWidth + cardGap),
    y: sectionTop(rival) + sectionHeight / 2,
  };
};

export const rivalHeroSlot = (rival: number, index: number) =>
  heroPosition(rival, index - STARTING_ORDERS.length);

const addRival = (scene: Scene, rival: number) => {
  STARTING_HEROES.forEach((hero, index) => {
    const { x, y } = heroPosition(rival, index);
    const card = createHeroCard(scene, hero);
    card
      .setPosition(x, y)
      .setScale(cardWidth / card.width)
      .setAlpha(SIDEBAR.absentAlpha);
  });
  const y = sectionTop(rival);
  return {
    disc: scene.add
      .circle(MAP.width + 28, y, 12)
      .setStrokeStyle(2, HIGHLIGHT_COLOR),
    name: addText(scene, MAP.width + 50, y, "", 18).setOrigin(0, 0.5),
  };
};

export const createSidebar = (scene: Scene) => {
  scene.add
    .rectangle(MAP.width, -BANNER_HEIGHT, width, SCREEN.height)
    .setOrigin(0)
    .setFillStyle(PANEL_COLOR);
  return TEAMS.slice(1).map((_, rival) => addRival(scene, rival));
};
