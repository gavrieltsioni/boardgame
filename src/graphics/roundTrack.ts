import type { Scene } from "phaser";
import {
  BANNER_HEIGHT,
  FINAL_ROUND,
  HIGHLIGHT_COLOR,
  PANEL_COLOR,
  ROUND_TRACK,
  SCREEN,
  TERRITORY_COLOR,
} from "../config";
import { HERO_ROUNDS } from "../heroes";
import { addNumber, addText } from "./addText";

const { width, top, spacing, radius } = ROUND_TRACK;
const X = 34 - width;
const ARROW = 7;

export type RoundTrack = ReturnType<typeof createRoundTrack>;

export const roundY = (index: number) => top + index * spacing;

const addLink = (scene: Scene, index: number) => {
  const start = roundY(index) + radius;
  const end = roundY(index + 1) - radius - 2;
  const line = scene.add.graphics();
  line.lineStyle(3, HIGHLIGHT_COLOR, 0.6).fillStyle(HIGHLIGHT_COLOR);
  line.lineBetween(X, start, X, end - ARROW);
  line.fillTriangle(
    X - ARROW, end - ARROW * 1.5,
    X + ARROW, end - ARROW * 1.5,
    X, end,
  );
};

const addNode = (scene: Scene, index: number) => {
  const y = roundY(index);
  scene.add
    .circle(X, y, radius, PANEL_COLOR)
    .setStrokeStyle(3, HIGHLIGHT_COLOR, 0.6);
  return y;
};

export const createRoundTrack = (scene: Scene) => {
  scene.add
    .rectangle(-width, -BANNER_HEIGHT, width, SCREEN.height)
    .setOrigin(0)
    .setFillStyle(PANEL_COLOR);
  addText(scene, -width / 2, -BANNER_HEIGHT / 2, "Round", 20);
  const heights = Array.from({ length: FINAL_ROUND }, (_, index) =>
    addNode(scene, index),
  );
  heights.slice(1).forEach((_, index) => addLink(scene, index));
  const marker = scene.add
    .circle(X, roundY(0), radius + 3, TERRITORY_COLOR)
    .setStrokeStyle(3, HIGHLIGHT_COLOR);
  const nodes = heights.map((y, index) => {
    const round = index + 1;
    const text = HERO_ROUNDS.includes(round) ? "Hero" : "";
    const label = addText(scene, X + radius + 10, y, text, 17);
    return [
      addNumber(scene, X, y, 18).setText(`${round}`),
      label.setOrigin(0, 0.5),
    ];
  });
  return { marker, nodes };
};
