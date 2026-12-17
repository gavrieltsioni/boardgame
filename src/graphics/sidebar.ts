import type { Scene } from "phaser";
import {
  BANNER_HEIGHT,
  HIGHLIGHT_COLOR,
  MAP,
  PANEL_COLOR,
  SCREEN,
  SIDEBAR,
} from "../config";
import { HERO_ROUNDS } from "../heroes";
import { TEAMS } from "../ecs/world";
import { addText } from "./addText";

const { width, cardWidth, cardGap, top, sectionHeight } = SIDEBAR;
const CENTER = MAP.width + width / 2;

const sectionTop = (rival: number) => top + rival * sectionHeight;

export const rivalHeroSlot = (rival: number, hero: number) => {
  const offset = hero - (HERO_ROUNDS.length - 1) / 2;
  return {
    x: CENTER + offset * (cardWidth + cardGap),
    y: sectionTop(rival) + sectionHeight / 2,
  };
};

const addRival = (scene: Scene, rival: number) => {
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
