import type { GameObjects, Scene } from "phaser";
import {
  BANNER_HEIGHT,
  BUTTON_COLOR,
  HIGHLIGHT_COLOR,
  MAP,
  PANEL_COLOR,
  SHELF_HEIGHT,
  STARTING_ORDERS,
  TEAM_COLORS,
} from "../config";
import type { Phase, ResourceKind, Team } from "../ecs/world";
import { addText } from "./addText";
import { capitalize } from "./capitalize";
import { SHELF_CENTER, orderSlot } from "./shelf";

export interface Hud {
  phases: Record<Phase, GameObjects.Text>;
  stockpile: Record<ResourceKind, GameObjects.Text>;
  hint: GameObjects.Text;
  button: GameObjects.Text;
  cancel: GameObjects.Text;
}

const CENTER = MAP.width / 2;
const BANNER_CENTER = -BANNER_HEIGHT / 2;
const PHASE_Y = BANNER_CENTER - 10;
const PHASE_OFFSET = 90;

const addPanel = (scene: Scene, y: number, height: number) =>
  scene.add.rectangle(CENTER, y, MAP.width, height, PANEL_COLOR);

const addCounter = (
  scene: Scene,
  x: number,
  resource: ResourceKind,
) => {
  scene.add.image(x, BANNER_CENTER, resource).setDisplaySize(36, 36);
  return addText(scene, x + 28, BANNER_CENTER, "", 20).setOrigin(
    0,
    0.5,
  );
};

const addTeamBadge = (scene: Scene, team: Team) => {
  scene.add
    .circle(48, BANNER_CENTER, 15, TEAM_COLORS[team])
    .setStrokeStyle(2, HIGHLIGHT_COLOR);
  const label = `${capitalize(team)} Team`;
  addText(scene, 76, BANNER_CENTER, label, 20).setOrigin(0, 0.5);
};

const addShelfLabels = (scene: Scene) =>
  STARTING_ORDERS.forEach(({ kind }, index) => {
    const { x } = orderSlot(index);
    addText(scene, x, SHELF_CENTER + 38, capitalize(kind), 16);
  });

const addButton = (scene: Scene, x: number, label = "") =>
  addText(scene, x, SHELF_CENTER, label, 20)
    .setColor("#2f2a25")
    .setBackgroundColor(BUTTON_COLOR)
    .setPadding(20, 14)
    .setInteractive({ useHandCursor: true });

export const createHud = (scene: Scene, team: Team): Hud => {
  addPanel(scene, BANNER_CENTER, BANNER_HEIGHT);
  addPanel(scene, SHELF_CENTER, SHELF_HEIGHT);
  addText(scene, CENTER, PHASE_Y, "›", 26);
  addTeamBadge(scene, team);
  addShelfLabels(scene);

  const addPhase = (label: string, offset: number) =>
    addText(scene, CENTER + offset, PHASE_Y, label, 28);

  return {
    phases: {
      order: addPhase("Order", -PHASE_OFFSET),
      action: addPhase("Action", PHASE_OFFSET),
    },
    stockpile: {
      castle: addCounter(scene, MAP.width - 340, "castle"),
      gold: addCounter(scene, MAP.width - 130, "gold"),
    },
    hint: addText(scene, CENTER, BANNER_CENTER + 20, "", 16),
    button: addButton(scene, MAP.width - 150),
    cancel: addButton(scene, MAP.width - 290, "Cancel"),
  };
};
