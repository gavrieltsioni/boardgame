import type { GameObjects, Scene } from "phaser";
import {
  ORDER_SWELL,
  SHELVED_ORDER_SIZE,
  SPENT_ORDER_ALPHA,
} from "../config";
import type { Order } from "../ecs/world";
import { addNumber } from "./addText";
import { formatModifier } from "./formatBonus";

const FACE = "face";
const GLOW = "glow";

export const createToken = (
  scene: Scene,
  image: string,
  text = "",
) => {
  const size = SHELVED_ORDER_SIZE;
  const glowSize = size * ORDER_SWELL.glow;
  const glow = scene.add
    .image(0, 0, GLOW)
    .setDisplaySize(glowSize, glowSize)
    .setName(GLOW);
  const icon = scene.add
    .image(0, 0, image)
    .setDisplaySize(size, size);
  const label = addNumber(scene, 0, 25, 28).setText(text);
  const face = scene.add
    .container(0, 0, [glow.setVisible(false), icon, label])
    .setName(FACE);
  return scene.add
    .container(0, 0, [face])
    .setSize(size, size)
    .setName(image);
};

export const createOrderToken = (
  scene: Scene,
  order: Order,
) => createToken(scene, order.kind, formatModifier(order));

export const dressOrder = (
  { tweens }: Scene,
  token: GameObjects.Container,
  { isReady, isSpent }: { isReady: boolean; isSpent: boolean },
) => {
  const face = token.getByName<GameObjects.Container>(FACE);
  const glow = face.getByName<GameObjects.Image>(GLOW);
  face.setAlpha(isSpent ? SPENT_ORDER_ALPHA : 1);
  if (glow.visible === isReady) return;
  glow.setVisible(isReady);
  tweens.killTweensOf(face.setScale(1));
  if (isReady)
    tweens.add({
      targets: face,
      scale: ORDER_SWELL.scale,
      duration: ORDER_SWELL.duration,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });
};
