import { MAP, SHELF_HEIGHT } from "../config";

const SLOT_WIDTH = 110;

export const SHELF_CENTER = MAP.height + SHELF_HEIGHT / 2;

export const shelfSlot = (index: number) => ({
  x: 80 + index * SLOT_WIDTH,
  y: SHELF_CENTER - 12,
});
