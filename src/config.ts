import type {
  OrderKind,
  PieceKind,
  ResourceKind,
} from "./ecs/world";

export const MAP = {
  width: 1280,
  height: 720,
  cells: 700,
  relaxations: 1,
  territories: 45,
  borderSmoothing: 3,
};

export const BANNER_HEIGHT = 72;
export const SHELF_HEIGHT = 116;

export const OCEAN_COLOR = 0xa9cbd6;
export const BORDER_COLOR = 0x4a4238;
export const HIGHLIGHT_COLOR = 0xffffff;
export const PANEL_COLOR = 0x3b342c;
export const BUTTON_COLOR = "#e9c46a";
export const TEXT_COLOR = "#fffaf0";
export const FONT = "Georgia, serif";

export const TERRITORY_PALETTE = [
  0xe9c46a, 0xf4a261, 0xe07a5f, 0x81b29a,
  0xa3b18a, 0xd4a5a5, 0x8e9aaf, 0xf2e2ba,
];

export const PIECE_SIZE = 40;
export const SELECTED_PIECE_SIZE = 52;
export const PLACED_ORDER_SIZE = 34;
export const SHELVED_ORDER_SIZE = 60;
export const SPENT_ORDER_ALPHA = 0.35;
export const RESOURCE_SIZE = 30;
export const MOVE_DURATION = 250;
export const EXTRACTION_DURATION = 1600;

export const STARTING_PIECES: PieceKind[] = [
  "footman", "footman", "footman", "footman",
  "knight", "knight",
];

export const STARTING_ORDERS: OrderKind[] = [
  "march", "march", "defend", "defend",
  "extract", "extract",
];

export const STARTING_RESOURCES: ResourceKind[] = [
  "castle", "castle", "castle", "castle",
  "gold", "gold", "gold", "gold",
  "gold", "gold", "gold", "gold",
];
