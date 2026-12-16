import { GameObjects, type Scene } from "phaser";
import {
  HERO_CARD,
  PLACED_ORDER_SIZE,
  SHELVED_ORDER_SIZE,
  SPENT_ORDER_ALPHA,
} from "../config";
import type { Entity, World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import { createHeroCard, showCardBox } from "../graphics/heroCard";
import { heroSpot } from "../graphics/heroSpot";
import { heroSlot, orderSlot } from "../graphics/shelf";

export const renderOrders = (
  world: World,
  scene: Scene,
  sprites: Sprites,
) => {
  const { orders, heroes, locations, orderSpots } = world;
  [...orders].forEach(([order, kinds], index) => {
    const hero = heroes.get(order);
    const look = hero
      ? {
          create: () => createHeroCard(scene, hero),
          slot: heroSlot(index),
          spot: (at: Entity) => heroSpot(world, at),
          shelvedSize: HERO_CARD.width,
          placedSize: HERO_CARD.placedWidth,
        }
      : {
          create: () => scene.add.image(0, 0, kinds[0]),
          slot: orderSlot(index),
          spot: (at: Entity) => orderSpots.get(at)!,
          shelvedSize: SHELVED_ORDER_SIZE,
          placedSize: PLACED_ORDER_SIZE,
        };
    const territory = locations.get(order);
    const placement =
      territory === undefined
        ? { ...look.slot, size: look.shelvedSize }
        : { ...look.spot(territory), size: look.placedSize };
    const sprite = glideSprite(scene, sprites, order, look.create, {
      ...placement,
      alpha: world.spentOrders.has(order) ? SPENT_ORDER_ALPHA : 1,
    });
    if (sprite instanceof GameObjects.Container)
      showCardBox(sprite, territory === undefined);
    sprite.setInteractive({ useHandCursor: true });
    scene.input.setDraggable(sprite, world.phase === "order");
  });
};
