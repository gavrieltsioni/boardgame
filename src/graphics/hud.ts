import type { GameObjects, Scene } from "phaser";
import {
  BANNER_HEIGHT,
  BUTTON_COLOR,
  FONT,
  MAP,
  PANEL_COLOR,
  SHELF_HEIGHT,
  STARTING_ORDERS,
  TEXT_COLOR,
} from "../config";
import type { Phase } from "../ecs/world";
import { SHELF_CENTER, shelfSlot } from "./shelf";

export interface Hud {
  phases: Record<Phase, GameObjects.Text>;
  hint: GameObjects.Text;
  button: GameObjects.Text;
}

const PHASE_OFFSET = 90;

export const createHud = (scene: Scene): Hud => {
  const center = MAP.width / 2;

  const addPanel = (y: number, height: number) =>
    scene.add.rectangle(center, y, MAP.width, height, PANEL_COLOR);

  const addText = (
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

  addPanel(-BANNER_HEIGHT / 2, BANNER_HEIGHT);
  addPanel(SHELF_CENTER, SHELF_HEIGHT);
  addText(center, -46, "›", 26);
  STARTING_ORDERS.forEach((kind, index) => {
    const { x } = shelfSlot(index);
    const label = kind[0].toUpperCase() + kind.slice(1);
    addText(x, SHELF_CENTER + 38, label, 16);
  });

  return {
    phases: {
      order: addText(center - PHASE_OFFSET, -46, "Order", 28),
      action: addText(center + PHASE_OFFSET, -46, "Action", 28),
    },
    hint: addText(center, -16, "", 16),
    button: addText(MAP.width - 150, SHELF_CENTER, "", 20)
      .setColor("#2f2a25")
      .setBackgroundColor(BUTTON_COLOR)
      .setPadding(20, 14)
      .setInteractive({ useHandCursor: true }),
  };
};
