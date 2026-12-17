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
import { TEAMS, type ResourceKind } from "../ecs/world";
import { addText } from "./addText";
import { explain, ICONS } from "./describeIcon";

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

const addStat = (
  scene: Scene,
  x: number,
  y: number,
  resource: ResourceKind,
) => {
  explain(
    scene.add.image(x, y, resource).setDisplaySize(24, 24),
    ICONS[resource],
  );
  return addText(scene, x + 16, y, "", 18).setOrigin(0, 0.5);
};

const addRival = (scene: Scene, rival: number) => {
  const y = sectionTop(rival);
  return {
    disc: scene.add
      .circle(MAP.width + 28, y, 12)
      .setStrokeStyle(2, HIGHLIGHT_COLOR),
    name: addText(scene, MAP.width + 50, y, "", 18).setOrigin(0, 0.5),
    castle: addStat(scene, MAP.width + 134, y, "castle"),
    gold: addStat(scene, MAP.width + 188, y, "gold"),
  };
};

export const createSidebar = (scene: Scene) => {
  scene.add
    .rectangle(MAP.width, -BANNER_HEIGHT, width, SCREEN.height)
    .setOrigin(0)
    .setFillStyle(PANEL_COLOR);
  return TEAMS.slice(1).map((_, rival) => addRival(scene, rival));
};
