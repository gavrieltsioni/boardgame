import type { GameObjects, Scene } from "phaser";
import {
  BANNER_HEIGHT,
  HIGHLIGHT_COLOR,
  MAP,
  PANEL_COLOR,
  SHELF_HEIGHT,
  STARTING_ORDERS,
} from "../config";
import { TEAMS, type ResourceKind } from "../ecs/world";
import { addButton } from "./addButton";
import { addNumber, addText } from "./addText";
import { capitalize } from "./capitalize";
import { explain, ICONS } from "./describeIcon";
import { SHELF_CENTER, orderSlot } from "./shelf";
import { createSidebar } from "./sidebar";

type PhaseLabel = "order" | "action" | "refresh";
type BidPart = "title" | "lower" | "amount" | "raise";

export interface Hud {
  badge: { disc: GameObjects.Arc; name: GameObjects.Text };
  rivals: ReturnType<typeof createSidebar>;
  phases: Record<PhaseLabel, GameObjects.Text>;
  resources: Record<ResourceKind, GameObjects.Text>;
  victory: GameObjects.Text;
  turnGlow: GameObjects.Image;
  dominance: GameObjects.Arc[];
  bid: Record<BidPart, GameObjects.Text>;
  hint: GameObjects.Text;
  roster: GameObjects.Text;
  primary: GameObjects.Text;
  secondary: GameObjects.Text;
}

const CENTER = MAP.width / 2;
const BANNER_CENTER = -BANNER_HEIGHT / 2;
const PHASE_Y = BANNER_CENTER - 10;
const PHASE_OFFSET = 140;
const BID_X = 1030;
const ROSTER_X = 1108;

const addPanel = (scene: Scene, y: number, height: number) =>
  scene.add.rectangle(CENTER, y, MAP.width, height, PANEL_COLOR);

const addCounter = (
  scene: Scene,
  x: number,
  resource: ResourceKind,
) => {
  explain(
    scene.add
      .image(x, BANNER_CENTER, resource)
      .setDisplaySize(36, 36),
    ICONS[resource],
  );
  return addText(scene, x + 28, BANNER_CENTER, "", 20).setOrigin(
    0,
    0.5,
  );
};

const addDisc = (scene: Scene, x: number) =>
  scene.add
    .circle(x, BANNER_CENTER, 15)
    .setStrokeStyle(2, HIGHLIGHT_COLOR);

const addTeamBadge = (scene: Scene) => ({
  disc: addDisc(scene, 30),
  name: addText(scene, 56, BANNER_CENTER, "", 20).setOrigin(0, 0.5),
});

const addDominance = (scene: Scene) => {
  addText(scene, 308, BANNER_CENTER, "Dominance", 20);
  return TEAMS.map((_, index) => {
    const x = 388 + index * 37;
    const disc = addDisc(scene, x);
    addNumber(scene, x, BANNER_CENTER, 18).setText(`${index + 1}`);
    return disc;
  });
};

const addShelfLabels = (scene: Scene) =>
  STARTING_ORDERS.forEach(({ kind }, index) => {
    const { x } = orderSlot(index);
    addText(scene, x, SHELF_CENTER + 38, capitalize(kind), 16);
  });

const addBid = (scene: Scene) => {
  const addStep = (label: string, offset: number) =>
    addButton(
      scene,
      BID_X + offset,
      SHELF_CENTER + 14,
      label,
    ).setPadding(14, 8);
  return {
    title: addText(scene, BID_X, SHELF_CENTER - 30, "", 18),
    lower: addStep("−", -56),
    amount: addText(scene, BID_X, SHELF_CENTER + 14, "", 26),
    raise: addStep("+", 56),
  };
};

export const createHud = (scene: Scene): Hud => {
  addPanel(scene, BANNER_CENTER, BANNER_HEIGHT);
  addPanel(scene, SHELF_CENTER, SHELF_HEIGHT);
  for (const offset of [-72, 66])
    addText(scene, CENTER + offset, PHASE_Y, "›", 26);
  addShelfLabels(scene);

  const addPhase = (label: string, offset: number) =>
    addText(scene, CENTER + offset, PHASE_Y, label, 28);

  return {
    badge: addTeamBadge(scene),
    rivals: createSidebar(scene),
    phases: {
      order: addPhase("Order", -PHASE_OFFSET),
      action: addPhase("Action", 0),
      refresh: addPhase("Refresh", PHASE_OFFSET),
    },
    resources: {
      castle: addCounter(scene, MAP.width - 370, "castle"),
      gold: addCounter(scene, MAP.width - 130, "gold"),
    },
    victory: addText(scene, CENTER, MAP.height / 2, "", 88)
      .setDepth(1),
    turnGlow: scene.add
      .image(0, BANNER_CENTER, "glow")
      .setDisplaySize(64, 64),
    dominance: addDominance(scene),
    bid: addBid(scene),
    hint: addText(scene, CENTER, BANNER_CENTER + 20, "", 16),
    roster: addButton(scene, ROSTER_X, BANNER_CENTER).setPadding(
      14,
      8,
    ),
    primary: addButton(scene, MAP.width - 40, SHELF_CENTER)
      .setOrigin(1, 0.5),
    secondary: addButton(scene, 0, SHELF_CENTER).setOrigin(1, 0.5),
  };
};
