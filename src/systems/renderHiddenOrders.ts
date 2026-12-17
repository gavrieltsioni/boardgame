import type { Scene } from "phaser";
import {
  BANNER,
  MAP,
  ORDER_FLIGHT,
  PLACED_HERO_SIZE,
  PLACED_ORDER_SIZE,
} from "../config";
import { isSecret, viewingTeam } from "../ecs/queries";
import type { World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import { orderPlacement } from "../graphics/orderPlacement";
import { createToken } from "../graphics/orderToken";

const ENTRANCE = {
  from: {
    x: MAP.width / 2,
    y: MAP.height / 2,
    size: BANNER.iconSize,
  },
  duration: ORDER_FLIGHT,
};

export const renderHiddenOrders = (
  world: World,
  scene: Scene,
  backs: Sprites,
  sprites: Sprites,
) => {
  const { orders, heroes, locations } = world;
  const viewer = viewingTeam(world);
  for (const token of orders.keys()) {
    const territory = locations.get(token);
    if (territory !== undefined && isSecret(world, token, viewer)) {
      if (backs.has(token)) continue;
      const isHero = heroes.has(token);
      const size = isHero ? PLACED_HERO_SIZE : PLACED_ORDER_SIZE;
      const face = isHero ? "hero-back" : "order-back";
      const placement = orderPlacement(world, token, territory);
      const create = () => createToken(scene, face);
      glideSprite(
        scene,
        backs,
        token,
        create,
        { ...placement, size },
        ENTRANCE,
      )
        .setInteractive()
        .setData("description", {
          title: isHero ? "Hidden Hero" : "Hidden Order",
          body: "Turned face up in the Action phase",
        });
      continue;
    }
    const back = backs.get(token);
    if (!back) continue;
    sprites.get(token)?.copyPosition(back).setScale(0);
    back.destroy();
    backs.delete(token);
  }
};
