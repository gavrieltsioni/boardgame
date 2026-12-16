import type { Scene } from "phaser";
import {
  PLACED_ORDER_SIZE,
  SHELVED_ORDER_SIZE,
  SPENT_ORDER_ALPHA,
} from "../config";
import type { World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import { shelfSlot } from "../graphics/shelf";

export const renderOrders = (
  { phase, orders, locations, orderSpots, spentOrders }: World,
  scene: Scene,
  sprites: Sprites,
) => {
  [...orders].forEach(([order, kind], index) => {
    const territory = locations.get(order);
    const placement =
      territory === undefined
        ? { ...shelfSlot(index), size: SHELVED_ORDER_SIZE }
        : { ...orderSpots.get(territory)!, size: PLACED_ORDER_SIZE };
    const sprite = glideSprite(scene, sprites, order, kind, {
      ...placement,
      alpha: spentOrders.has(order) ? SPENT_ORDER_ALPHA : 1,
    });
    sprite.setInteractive({ useHandCursor: true });
    scene.input.setDraggable(sprite, phase === "order");
  });
};
