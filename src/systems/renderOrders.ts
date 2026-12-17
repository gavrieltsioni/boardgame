import type { Scene } from "phaser";
import {
  HERO_CARD,
  SHELVED_ORDER_SIZE,
  SIDEBAR,
  STARTING_ORDERS,
} from "../config";
import { resolvableOrders } from "../ecs/actions";
import {
  activeController,
  isSecret,
  rivalTeams,
  viewingTeam,
} from "../ecs/queries";
import { perTeam, type World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import {
  actionTokens,
  createHeroCard,
  showCardBox,
} from "../graphics/heroCard";
import { orderPlacement } from "../graphics/orderPlacement";
import { createOrderToken, dressOrder } from "../graphics/orderToken";
import { heroSlot, orderSlot } from "../graphics/shelf";
import { rivalHeroSlot } from "../graphics/sidebar";

export const renderOrders = (
  world: World,
  scene: Scene,
  sprites: Sprites,
) => {
  const { orders, heroes, teams, locations } = world;
  const viewer = viewingTeam(world);
  const rivals = rivalTeams(world);
  const ready =
    world.phase === "order" || world.activeOrder === undefined
      ? resolvableOrders(world)
      : [world.activeOrder];
  const slotsTaken = perTeam(() => 0);
  for (const [order, granted] of orders) {
    const team = teams.get(order)!;
    const index = slotsTaken[team]++;
    const isViewed = team === viewer;
    const hero = heroes.get(order);
    const look = hero
      ? {
          create: () => createHeroCard(scene, hero),
          slot: isViewed
            ? heroSlot(index)
            : rivalHeroSlot(
                rivals.indexOf(team),
                index - STARTING_ORDERS.length,
              ),
          shelvedSize: isViewed
            ? HERO_CARD.width
            : SIDEBAR.cardWidth,
        }
      : {
          create: () => createOrderToken(scene, granted[0]),
          slot: orderSlot(index),
          shelvedSize: SHELVED_ORDER_SIZE,
        };
    const territory = isSecret(world, order, viewer)
      ? undefined
      : locations.get(order);
    const isPlaced = territory !== undefined;
    const placement = isPlaced
      ? orderPlacement(world, order, territory)
      : { ...look.slot, size: look.shelvedSize };
    const sprite = glideSprite(
      scene,
      sprites,
      order,
      look.create,
      placement,
    );
    if (hero) showCardBox(sprite, !isPlaced);
    for (const token of hero ? actionTokens(sprite) : [sprite])
      dressOrder(scene, token, {
        isReady: ready.includes(order),
        isSpent: world.spentOrders.has(order),
      });
    sprite
      .setVisible(isViewed || isPlaced || hero !== undefined)
      .setInteractive({ useHandCursor: true });
    scene.input.setDraggable(
      sprite,
      isViewed &&
        world.phase === "order" &&
        activeController(world) === "human",
    );
  }
};
