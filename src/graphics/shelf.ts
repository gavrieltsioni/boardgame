import {
  HERO_CARD,
  MAP,
  SHELF_HEIGHT,
  STARTING_ORDERS,
} from "../config";

const SLOT_WIDTH = 92;
const HERO_MARGIN = 24;
const HERO_SLOT_WIDTH = HERO_CARD.width + 16;

export const SHELF_CENTER = MAP.height + SHELF_HEIGHT / 2;

export const orderSlot = (index: number) => ({
  x: 66 + index * SLOT_WIDTH,
  y: SHELF_CENTER - 12,
});

export const heroSlot = (index: number) => {
  const orderCount = STARTING_ORDERS.length;
  const { x } = orderSlot(orderCount);
  return {
    x: x + HERO_MARGIN + (index - orderCount) * HERO_SLOT_WIDTH,
    y: SHELF_CENTER,
  };
};
