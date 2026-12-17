import type { Scene } from "phaser";
import { BID_RESULTS, HIGHLIGHT_COLOR } from "../config";
import { TEAMS } from "../ecs/world";
import { addButton } from "./addButton";
import { addPopup } from "./addPopup";
import { addNumber, addText } from "./addText";
import { explain, ICONS } from "./describeIcon";

const { width, height, rowHeight } = BID_RESULTS;
const LEFT = 50 - width / 2;
const RIGHT = width / 2 - 50;

export type BidResults = ReturnType<typeof createBidResults>;

const addRow = (scene: Scene, rank: number) => {
  const y = 100 - height / 2 + rank * rowHeight;
  return {
    disc: scene.add
      .circle(LEFT, y, 16)
      .setStrokeStyle(2, HIGHLIGHT_COLOR),
    rank: addNumber(scene, LEFT, y, 18).setText(`${rank + 1}`),
    name: addText(scene, LEFT + 34, y, "", 20).setOrigin(0, 0.5),
    bid: addText(scene, RIGHT - 84, y, "", 18),
    coin: explain(
      scene.add.image(RIGHT - 38, y, "gold").setDisplaySize(30, 30),
      ICONS.gold,
    ),
    total: addText(scene, RIGHT, y, "", 22),
  };
};

export const createBidResults = (
  scene: Scene,
  confirm: () => void,
) => {
  const rows = TEAMS.map((_, rank) => addRow(scene, rank));
  const ok = addButton(scene, 0, height / 2 - 44, "Ok");
  ok.on("pointerup", confirm);
  const popup = addPopup(scene, BID_RESULTS, "New Dominance", [
    ...rows.flatMap((row) => Object.values(row)),
    ok,
  ]);
  return { popup, rows };
};
