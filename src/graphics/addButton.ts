import type { Scene } from "phaser";
import { BUTTON_COLOR } from "../config";
import { addText } from "./addText";

export const addButton = (
  scene: Scene,
  x: number,
  y: number,
  label = "",
) =>
  addText(scene, x, y, label, 20)
    .setColor("#2f2a25")
    .setBackgroundColor(BUTTON_COLOR)
    .setPadding(20, 14)
    .setInteractive({ useHandCursor: true });
