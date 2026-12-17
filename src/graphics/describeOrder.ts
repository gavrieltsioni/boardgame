import type { Hero, Order, OrderKind } from "../ecs/world";
import { capitalize } from "./capitalize";
import { formatBonus } from "./formatBonus";

export interface Description {
  title: string;
  body: string;
}

const signed = (bonus: number, stat: string) =>
  bonus === 0 ? "" : `, ${formatBonus(bonus)} ${stat}`;

const EFFECTS: Record<OrderKind, (order: Order) => string> = {
  march: ({ bonus }) => `Move to neighbors${signed(bonus, "attack")}`,
  defend: ({ bonus }) => `${formatBonus(bonus)} defense here`,
  muster: ({ bonus, discount }) =>
    "Buy 1 unit at a castle" +
    (discount ? ` for ${discount} less gold` : "") +
    signed(bonus, "defense"),
  extract: ({ bonus }) => `Collect ${1 + bonus} gold here`,
  support: ({ bonus }) =>
    "Units here add their strength to neighboring battles" +
    signed(bonus, "strength"),
};

const describeOrder = (order: Order): Description => {
  const { kind, bonus, discount } = order;
  return {
    title: `${capitalize(kind)} (${formatBonus(discount ?? bonus)})`,
    body: EFFECTS[kind](order),
  };
};

const describeHero = ({ name, orders }: Hero): Description => ({
  title: name,
  body: orders
    .map(
      (order) =>
        `${capitalize(order.kind)}: ${EFFECTS[order.kind](order)}`,
    )
    .join("\n"),
});

export const describeToken = (orders: Order[], hero?: Hero) =>
  hero ? describeHero(hero) : describeOrder(orders[0]);
