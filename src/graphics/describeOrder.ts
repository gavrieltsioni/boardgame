import type { Hero, Order, OrderKind } from "../ecs/world";
import { capitalize } from "./capitalize";
import { formatBonus } from "./formatBonus";

export interface Description {
  title: string;
  body: string;
}

const signed = (bonus: number, stat: string) =>
  bonus === 0 ? "" : `, ${formatBonus(bonus)} ${stat}`;

const surcharge = (bonus: number) => {
  const change = bonus > 0 ? "less" : "more";
  return bonus === 0
    ? ""
    : ` for ${Math.abs(bonus)} ${change} gold`;
};

const EFFECTS: Record<OrderKind, (order: Order) => string> = {
  march: ({ bonus }) => `Move to neighbors${signed(bonus, "attack")}`,
  defend: ({ bonus }) => `${formatBonus(bonus)} defense here`,
  muster: ({ bonus }) => `Buy 1 unit at a castle${surcharge(bonus)}`,
  extract: ({ bonus }) =>
    `Collect the gold here${signed(bonus, "gold")}`,
  support: ({ bonus }) =>
    "Units here add their strength to neighboring battles" +
    signed(bonus, "strength"),
};

const describeOrder = (order: Order): Description => {
  const { kind, bonus } = order;
  return {
    title: `${capitalize(kind)} (${formatBonus(bonus)})`,
    body: EFFECTS[kind](order),
  };
};

const describeSwords = (swords: number) =>
  `Sword: Destroys ${swords} losing unit${swords > 1 ? "s" : ""} ` +
  "when helping to win a battle";

const describeHero = ({ name, orders, swords }: Hero) => {
  const effects = orders.map(
    (order) =>
      `${capitalize(order.kind)}: ${EFFECTS[order.kind](order)}`,
  );
  if (swords) effects.push(describeSwords(swords));
  return { title: name, body: effects.join("\n") };
};

export const describeToken = (orders: Order[], hero?: Hero) =>
  hero ? describeHero(hero) : describeOrder(orders[0]);
