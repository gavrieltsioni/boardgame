import type {
  Controller,
  GameMode,
  Hero,
  Order,
  PieceKind,
  ResourceKind,
  Strength,
  Team,
} from "./ecs/world";

export const GAME_MODE: GameMode = "ai";

export const PLAYER_TEAM: Team = "red";
export const RIVAL_CONTROLLERS: Record<GameMode, Controller> = {
  passAndPlay: "human",
  ai: "computer",
  online: "remote",
};

export const COMPUTER_STEP_DELAY = 450;
export const RESOURCE_VALUE: Record<ResourceKind, number> = {
  castle: 3,
  gold: 1,
};
export const AI_WEIGHTS = {
  territory: 3,
  rout: 3,
  kill: 4,
  rescue: 5,
  approach: 2.5,
  danger: 0.5,
  muster: 2,
};

export const MAP = {
  width: 1600,
  height: 720,
  landReach: 0.92,
  landSquareness: 4,
  cells: 700,
  relaxations: 1,
  territories: 45,
  bays: 6,
  lakes: 3,
  borderSmoothing: 3,
};

export const BANNER_HEIGHT = 72;
export const SHELF_HEIGHT = 152;
export const SIDEBAR = {
  width: 240,
  cardWidth: 104,
  cardGap: 10,
  top: 0,
  sectionHeight: 200,
  absentAlpha: 0.3,
};
export const ROUND_TRACK = {
  width: 120,
  count: 10,
  top: 24,
  spacing: 88,
  radius: 18,
};
export const HERO_ROUNDS = [1, 2, 3];
export const HERO_PICKER = {
  width: 440,
  height: 310,
  gap: 28,
  scale: 1.4,
};
export const BID_RESULTS = { width: 380, height: 370, rowHeight: 50 };
export const SCREEN = {
  width: ROUND_TRACK.width + MAP.width + SIDEBAR.width,
  height: BANNER_HEIGHT + MAP.height + SHELF_HEIGHT,
};

export const OCEAN_COLOR = 0xa9cbd6;
export const TERRITORY_COLOR = 0xe9c46a;
export const BORDER_COLOR = 0x4a4238;
export const HIGHLIGHT_COLOR = 0xffffff;
export const PANEL_COLOR = 0x3b342c;
export const BUTTON_COLOR = "#e9c46a";
export const TEXT_COLOR = "#fffaf0";
export const FONT = "Georgia, serif";
export const NUMBER_FONT = "Arial, sans-serif";

export const TEAM_COLORS: Record<Team, number> = {
  red: 0xe0584a,
  blue: 0x5a8fe0,
  green: 0x5fa84f,
  purple: 0xa05fc4,
};

export const ROUTED_COLOR = 0x9a9a9a;

export const CONTROLLED_COLORS: Record<Team, number> = {
  red: 0xe79a82,
  blue: 0x92a8dc,
  green: 0xa3c47a,
  purple: 0xc79ad6,
};

export const PIECE_SIZE = 40;
export const GRABBED_PIECE_SIZE = 50;
export const GRABBED_PIECE_OFFSET = 12;
export const ROUTED_OFFSET = 30;
export const INVADER_DISTANCE = 46;
export const PLACED_ORDER_SIZE = 34;
export const READY_ORDER_SCALE = 1.25;
export const SHELVED_ORDER_SIZE = 60;
export const SPENT_ORDER_ALPHA = 0.35;
export const HERO_CARD = {
  width: 120,
  height: 140,
  placedWidth: 74,
  pieceDistance: 64,
  portraitSize: 64,
  iconSize: 34,
  gap: 4,
  color: 0xf6ecd2,
  borderColor: 0xc9962b,
};

export const TOOLTIP = { width: 300, padding: 12, gap: 10 };

export const MUSTER_MENU = {
  width: 260,
  rowHeight: 48,
  padding: 8,
  iconSize: 36,
};

export const HOME_CASTLE_SIZE = 60;
export const RESOURCE_SIZE = 30;
export const MOVE_DURATION = 250;
export const ANNOUNCEMENT_DURATION = 1600;

export const PIECE_STRENGTH: Record<PieceKind, Strength> = {
  footman: { attack: 1, defense: 1 },
  knight: { attack: 3, defense: 3 },
};

export const PIECE_COST: Record<PieceKind, number> = {
  footman: 1,
  knight: 3,
};

export const STARTING_ARMY: PieceKind[] = ["footman", "footman"];

export const STARTING_GOLD = 5;

export const STARTING_ORDERS: Order[] = [
  { kind: "march", bonus: -1 },
  { kind: "muster", bonus: -1 },
  { kind: "extract", bonus: 0 },
];

export const HEROES: Hero[] = [
  {
    name: "King Arthur",
    portrait: "king-arthur",
    orders: [
      { kind: "march", bonus: 2 },
      { kind: "defend", bonus: 1 },
    ],
  },
  {
    name: "Merlin",
    portrait: "merlin",
    orders: [
      { kind: "defend", bonus: 2 },
      { kind: "extract", bonus: 0 },
    ],
  },
];

export const VICTORY_POINTS_TO_WIN = 6;
export const CASTLES_PER_TEAM = 2;
export const CASTLE_DISTANCE = 2;

export const NEUTRAL_RESOURCES: ResourceKind[] = [
  "gold", "gold", "gold", "gold",
];
