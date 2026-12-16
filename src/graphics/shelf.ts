import { MAP, SHELF_HEIGHT } from "../config";

const SLOT_WIDTH = 110;

export const SHELF_CENTER = MAP.height + SHELF_HEIGHT / 2;

const slotX = (index: number) => 80 + index * SLOT_WIDTH;

export const orderSlot = (index: number) => ({
  x: slotX(index),
  y: SHELF_CENTER - 12,
});

export const heroSlot = (index: number) => ({
  x: slotX(index) + 25,
  y: SHELF_CENTER,
});
