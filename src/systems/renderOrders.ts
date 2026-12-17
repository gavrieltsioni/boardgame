import type { Scene } from "phaser";
import {
  HERO_CARD,
  SHELVED_ORDER_SIZE,
  SIDEBAR,
  STARTING_ORDERS,
} from "../config";
import {
  isReady,
  resolvableOrders,
  siegeTargets,
} from "../ecs/actions";
import {
  activeController,
  grantedOrder,
  isSecret,
  rivalTeams,
  viewingTeam,
} from "../ecs/queries";
import { siegeableOrder } from "../ecs/sieges";
import {
  ORDER_KINDS,
  perTeam,
  type Entity,
  type OrderKind,
  type World,
} from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import {
  arrangeCard,
  createHeroCard,
  dressCard,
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
  const targets = siegeTargets(world);
  const glows = (token: Entity, kind: OrderKind) =>
    targets.includes(token)
      ? siegeableOrder(world, token)?.kind === kind
      : ready.includes(token) && isReady(world, token, kind);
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
    const isGlowing = ORDER_KINDS.some((kind) => glows(order, kind));
    const isSpent = (kind: OrderKind) =>
      world.spentOrders.has(grantedOrder(world, order, kind)!);
    if (hero) {
      arrangeCard(sprite, isPlaced);
      dressCard(scene, sprite, isGlowing, isSpent);
    } else
      dressOrder(scene, sprite, {
        isReady: isGlowing,
        isSpent: isSpent(granted[0].kind),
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
