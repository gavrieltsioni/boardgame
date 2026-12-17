import type { Scene } from "phaser";
import { SHELVED_ORDER_SIZE } from "../config";
import type { Order } from "../ecs/world";
import { addNumber } from "./addText";
import { formatBonus } from "./formatBonus";

export const createOrderToken = (
  scene: Scene,
  { kind, bonus, discount }: Order,
) => {
  const size = SHELVED_ORDER_SIZE;
  const icon = scene.add.image(0, 0, kind).setDisplaySize(size, size);
  const label = addNumber(scene, 0, 25, 28).setText(
    formatBonus(discount ?? bonus),
  );
  return scene.add
    .container(0, 0, [icon, label])
    .setSize(size, size)
    .setName(kind);
};
