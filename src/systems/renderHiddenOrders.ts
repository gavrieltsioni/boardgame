import type { Scene } from "phaser";
import { HIDDEN_HERO_SIZE } from "../config";
import { isSecret, viewingTeam } from "../ecs/queries";
import type { World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import { orderPlacement } from "../graphics/orderPlacement";
import { createToken } from "../graphics/orderToken";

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
      const isHero = heroes.has(token);
      const face = isHero ? "hero-back" : "order-back";
      const placement = orderPlacement(world, token, territory);
      const create = () => createToken(scene, face);
      glideSprite(scene, backs, token, create, {
        ...placement,
        size: isHero ? HIDDEN_HERO_SIZE : placement.size,
      })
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
