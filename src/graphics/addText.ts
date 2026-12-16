import type { Scene } from "phaser";
import { FONT, NUMBER_FONT, TEXT_COLOR } from "../config";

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

export const addNumber = (
  scene: Scene,
  x: number,
  y: number,
  fontSize: number,
) =>
  addText(scene, x, y, "", fontSize)
    .setFontFamily(NUMBER_FONT)
    .setFontStyle("bold")
    .setStroke("#2f2a25", fontSize * 0.28)
    .setResolution(2);
