import type { Scene } from "phaser";
import {
  HERO_CARD,
  PLACED_ORDER_SIZE,
  SHELVED_ORDER_SIZE,
  SIDEBAR,
  STARTING_ORDERS,
} from "../config";
import { resolvableOrders } from "../ecs/actions";
import {
  activeController,
  ordersAt,
  rivalTeams,
} from "../ecs/queries";
import { perTeam, type Entity, type World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import {
  actionTokens,
  createHeroCard,
  showCardBox,
} from "../graphics/heroCard";
import { heroSpot } from "../graphics/heroSpot";
import { createOrderToken, dressOrder } from "../graphics/orderToken";
import { heroSlot, orderSlot } from "../graphics/shelf";
import { rivalHeroSlot } from "../graphics/sidebar";
import type { Point } from "../map/geometry";

export const renderOrders = (
  world: World,
  scene: Scene,
  sprites: Sprites,
) => {
  const { orders, heroes, teams, locations, resources, spots } =
    world;
  const orderSpot = (at: Entity) =>
    spots.get(at)![resources.has(at) ? "order" : "resource"];
  const besideOthers = (
    order: Entity,
    at: Entity,
    { x, y }: Point,
  ) => {
    const index = ordersAt(world, at).indexOf(order);
    return { x: x + index * PLACED_ORDER_SIZE, y };
  };
  const rivals = rivalTeams(world);
  const ready =
    world.phase === "order" || world.activeOrder === undefined
      ? resolvableOrders(world)
      : [world.activeOrder];
  const slotsTaken = perTeam(() => 0);
  for (const [order, granted] of orders) {
    const team = teams.get(order)!;
    const index = slotsTaken[team]++;
    const isViewed = !rivals.includes(team);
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
          spot: (at: Entity) => heroSpot(world, at),
          shelvedSize: isViewed
            ? HERO_CARD.width
            : SIDEBAR.cardWidth,
          placedSize: HERO_CARD.placedWidth,
        }
      : {
          create: () => createOrderToken(scene, granted[0]),
          slot: orderSlot(index),
          spot: orderSpot,
          shelvedSize: SHELVED_ORDER_SIZE,
          placedSize: PLACED_ORDER_SIZE,
        };
    const territory = locations.get(order);
    const isPlaced = territory !== undefined;
    const placement = isPlaced
      ? {
          ...besideOthers(order, territory, look.spot(territory)),
          size: look.placedSize,
        }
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
