import type { PieceKind } from "./ecs/world";

export const MAP = {
  width: 1280,
  height: 720,
  cells: 700,
  relaxations: 1,
  territories: 45,
  borderSmoothing: 3,
};

export const OCEAN_COLOR = 0xa9cbd6;
export const BORDER_COLOR = 0x4a4238;

export const TERRITORY_PALETTE = [
  0xe9c46a, 0xf4a261, 0xe07a5f, 0x81b29a,
  0xa3b18a, 0xd4a5a5, 0x8e9aaf, 0xf2e2ba,
];

export const HIGHLIGHT_COLOR = 0xffffff;

export const PIECE_SIZE = 40;
export const SELECTED_PIECE_SCALE = 1.3;
export const MOVE_DURATION = 250;

export const STARTING_PIECES: PieceKind[] = [
  "footman", "footman", "footman", "footman",
  "knight", "knight",
];
