import type { Hero, Order } from "../ecs/world";
import { capitalize } from "./capitalize";
import { formatBonus } from "./formatBonus";

export interface Description {
  title: string;
  body?: string;
}

const describeOrder = ({ kind, bonus }: Order) =>
  bonus === 0
    ? capitalize(kind)
    : `${formatBonus(bonus)} ${capitalize(kind)}`;

const describeSwords = (swords: number) =>
  `${swords} Sword${swords > 1 ? "s" : ""}`;

const describeHero = ({ name, orders, swords }: Hero) => {
  const effects = orders.map(describeOrder);
  if (swords) effects.push(describeSwords(swords));
  return { title: name, body: effects.join("\n") };
};

export const describeToken = (
  orders: Order[],
  hero?: Hero,
): Description =>
  hero ? describeHero(hero) : { title: describeOrder(orders[0]) };
