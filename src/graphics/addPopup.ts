import type { GameObjects, Scene } from "phaser";
import {
  BUTTON_COLOR,
  HIGHLIGHT_COLOR,
  MAP,
  PANEL_COLOR,
} from "../config";
import { addText } from "./addText";

export const addPopup = (
  scene: Scene,
  size: { width: number; height: number },
  title: string,
  contents: GameObjects.GameObject[],
) => {
  const { width, height } = size;
  const panel = scene.add
    .rectangle(0, 0, width, height, PANEL_COLOR, 0.95)
    .setStrokeStyle(3, HIGHLIGHT_COLOR)
    .setInteractive();
  const heading = addText(scene, 0, 40 - height / 2, title, 26)
    .setColor(BUTTON_COLOR);
  return scene.add
    .container(MAP.width / 2, MAP.height / 2, [
      panel,
      heading,
      ...contents,
    ])
    .setDepth(1);
};
