import type { Order } from "../ecs/world";

export const formatBonus = (bonus: number) =>
  bonus > 0 ? `+${bonus}` : `${bonus}`;

export const formatModifier = ({ kind, bonus }: Order) =>
  kind === "siege" ? "" : formatBonus(bonus);
