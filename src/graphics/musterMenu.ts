import type { Input, Scene, Types } from "phaser";
import {
  BUTTON_COLOR,
  HIGHLIGHT_COLOR,
  MUSTER_MENU,
  PANEL_COLOR,
  TERRITORY_COLOR,
} from "../config";
import { PIECE_KINDS, type PieceKind } from "../ecs/world";
import { addText } from "./addText";
import { capitalize } from "./capitalize";
import { describePiece } from "./describeIcon";

const { width, rowHeight, padding, iconSize } = MUSTER_MENU;
const HEADER = 44;

export const MENU_HEIGHT =
  HEADER + PIECE_KINDS.length * (rowHeight + padding);

type PressArguments = [
  pointer: Input.Pointer,
  x: number,
  y: number,
  event: Types.Input.EventData,
];

export type MusterMenu = ReturnType<typeof createMusterMenu>;

const addRow = (
  scene: Scene,
  kind: PieceKind,
  index: number,
  choose: (kind: PieceKind) => void,
) => {
  const back = scene.add
    .rectangle(0, 0, width - padding * 2, rowHeight, TERRITORY_COLOR)
    .setInteractive({ useHandCursor: true })
    .setData("description", describePiece(kind));
  const figure = scene.add
    .image(-width / 2 + 36, 0, kind)
    .setDisplaySize(iconSize, iconSize);
  const name = addText(scene, -width / 2 + 64, 0, "", 18)
    .setText(capitalize(kind))
    .setOrigin(0, 0.5)
    .setColor("#2f2a25");
  const coin = scene.add
    .image(width / 2 - 56, 0, "gold")
    .setDisplaySize(26, 26);
  const cost = addText(scene, width / 2 - 28, 0, "", 18)
    .setColor("#2f2a25");
  back.on("pointerdown", (...[, , , event]: PressArguments) => {
    event.stopPropagation();
    choose(kind);
  });
  const y = HEADER + rowHeight / 2 + index * (rowHeight + padding);
  const row = scene.add.container(width / 2, y, [
    back,
    figure,
    name,
    coin,
    cost,
  ]);
  return { kind, row, back, figure, cost };
};

export const createMusterMenu = (
  scene: Scene,
  choose: (kind: PieceKind) => void,
) => {
  const panel = scene.add
    .rectangle(0, 0, width, MENU_HEIGHT, PANEL_COLOR, 0.95)
    .setStrokeStyle(2, HIGHLIGHT_COLOR)
    .setOrigin(0);
  const title = addText(scene, width / 2, HEADER / 2, "Muster", 18);
  title.setColor(BUTTON_COLOR);
  const rows = PIECE_KINDS.map((kind, index) =>
    addRow(scene, kind, index, choose),
  );
  const menu = scene.add
    .container(0, 0, [panel, title, ...rows.map(({ row }) => row)])
    .setDepth(1);
  for (const { back } of rows) back.setData("anchor", menu);
  return { menu, rows };
};
