import type { Scene } from "phaser";
import { FONT, TEXT_COLOR } from "../config";

export const addText = (
  scene: Scene,
  x: number,
  y: number,
  text: string,
  fontSize: number,
) =>
  scene.add
    .text(x, y, text, {
      fontFamily: FONT,
      fontSize,
      color: TEXT_COLOR,
    })
    .setOrigin(0.5);
