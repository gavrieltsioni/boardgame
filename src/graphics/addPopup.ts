import type { GameObjects, Scene } from "phaser";
import {
  BUTTON_COLOR,
  HIGHLIGHT_COLOR,
  MAP,
  PANEL_COLOR,
} from "../config";
import { addText } from "./addText";

const PANEL = "panel";
const HEADING = "heading";

const headingY = (height: number) => 36 - height / 2;

export const resizePopup = (
  popup: GameObjects.Container,
  { width, height }: { width: number; height: number },
) => {
  popup
    .getByName<GameObjects.Rectangle>(PANEL)
    .setSize(width, height);
  popup
    .getByName<GameObjects.Text>(HEADING)
    .setY(headingY(height));
};

export const addPopup = (
  scene: Scene,
  size: { width: number; height: number },
  title: string,
  contents: GameObjects.GameObject[],
) => {
  const { width, height } = size;
  const panel = scene.add
    .rectangle(0, 0, width, height, PANEL_COLOR, 0.95)
    .setName(PANEL)
    .setStrokeStyle(3, HIGHLIGHT_COLOR)
    .setInteractive();
  const heading = addText(scene, 0, headingY(height), title, 26)
    .setName(HEADING)
    .setColor(BUTTON_COLOR);
  return scene.add
    .container(MAP.width / 2, MAP.height / 2, [
      panel,
      heading,
      ...contents,
    ])
    .setDepth(1);
};
