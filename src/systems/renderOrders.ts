import type { Scene } from "phaser";
import {
  HERO_CARD,
  PLACED_ORDER_SIZE,
  READY_ORDER_SCALE,
  SHELVED_ORDER_SIZE,
  SIDEBAR,
  SPENT_ORDER_ALPHA,
  STARTING_ORDERS,
} from "../config";
import { resolvableOrders } from "../ecs/actions";
import { ordersAt, rivalTeams } from "../ecs/queries";
import { perTeam, type Entity, type World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import {
  createHeroCard,
  fadeSpentMarch,
  showCardBox,
} from "../graphics/heroCard";
import { heroSpot } from "../graphics/heroSpot";
import { createOrderToken } from "../graphics/orderToken";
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
    world.activeOrder === undefined ? resolvableOrders(world) : [];
  const slotsTaken = perTeam(() => 0);
  for (const [order, granted] of orders) {
    const team = teams.get(order)!;
    const index = slotsTaken[team]++;
    const isViewed = !rivals.includes(team);
    const isSpent = world.spentOrders.has(order);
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
    const emphasis =
      ready.includes(order) && !hero ? READY_ORDER_SCALE : 1;
    const placement = isPlaced
      ? {
          ...besideOthers(order, territory, look.spot(territory)),
          size: look.placedSize * emphasis,
        }
      : { ...look.slot, size: look.shelvedSize };
    const sprite = glideSprite(scene, sprites, order, look.create, {
      ...placement,
      alpha: isSpent && !hero ? SPENT_ORDER_ALPHA : 1,
    });
    if (hero) {
      showCardBox(sprite, !isPlaced);
      fadeSpentMarch(sprite, isSpent);
    }
    sprite
      .setVisible(isViewed || isPlaced || hero !== undefined)
      .setInteractive({ useHandCursor: true });
    scene.input.setDraggable(
      sprite,
      isViewed && world.phase === "order",
    );
  }
};
