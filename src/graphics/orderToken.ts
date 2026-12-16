import type { Scene } from "phaser";
import { NUMBER_FONT, SHELVED_ORDER_SIZE } from "../config";
import type { Order } from "../ecs/world";
import { addText } from "./addText";

const formatBonus = (bonus: number) =>
  bonus > 0 ? `+${bonus}` : `${bonus}`;

export const createOrderToken = (scene: Scene, order: Order) => {
  const size = SHELVED_ORDER_SIZE;
  const icon = scene.add
    .image(0, 0, order.kind)
    .setDisplaySize(size, size);
  const token = scene.add.container(0, 0, [icon]).setSize(size, size);
  if (order.kind === "extract") return token;
  const bonus = addText(scene, 0, 25, formatBonus(order.bonus), 28)
    .setFontFamily(NUMBER_FONT)
    .setFontStyle("bold")
    .setStroke("#2f2a25", 8)
    .setResolution(2);
  return token.add(bonus);
};
