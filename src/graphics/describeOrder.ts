import type { Hero, Order, OrderKind } from "../ecs/world";
import { capitalize } from "./capitalize";
import { formatBonus } from "./formatBonus";

export interface Description {
  title: string;
  body: string;
}

const EFFECTS: Record<OrderKind, (bonus: number) => string> = {
  march: (bonus) =>
    `Move to neighbors${bonus > 0 ? `, +${bonus} attack` : ""}`,
  defend: (bonus) => `${formatBonus(bonus)} defense here`,
  muster: (bonus) =>
    `Buy 1 unit here, ${formatBonus(bonus)} defense`,
  extract: (bonus) =>
    `Collect ${1 + bonus} resource${bonus > 0 ? "s" : ""} here`,
};

const describeOrder = ({ kind, bonus }: Order): Description => ({
  title: `${capitalize(kind)} (${formatBonus(bonus)})`,
  body: EFFECTS[kind](bonus),
});

const describeHero = ({ name, orders }: Hero): Description => ({
  title: name,
  body: orders
    .map(
      ({ kind, bonus }) =>
        `${capitalize(kind)}: ${EFFECTS[kind](bonus)}`,
    )
    .join("\n"),
});

export const describeToken = (orders: Order[], hero?: Hero) =>
  hero ? describeHero(hero) : describeOrder(orders[0]);
