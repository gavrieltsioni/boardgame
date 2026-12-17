import type { Scene } from "phaser";
import {
  HIGHLIGHT_COLOR,
  MAP,
  PANEL_COLOR,
  TURN_BANNER,
} from "../config";
import { addText } from "./addText";

export type TurnBanner = ReturnType<typeof createTurnBanner>;

export const createTurnBanner = (scene: Scene) => {
  const { height, fontSize } = TURN_BANNER;
  const strip = scene.add
    .rectangle(0, 0, MAP.width, height, PANEL_COLOR, 0.9);
  const title = addText(scene, 0, 0, "", fontSize).setStroke(
    `#${HIGHLIGHT_COLOR.toString(16)}`,
    8,
  );
  const banner = scene.add
    .container(MAP.width / 2, MAP.height / 2, [strip, title])
    .setDepth(1)
    .setAlpha(0);
  return { banner, title };
};
