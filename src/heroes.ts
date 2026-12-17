import type { Hero, Order, OrderKind } from "./ecs/world";

export const HERO_ROUNDS = [2, 3, 4, 5];

const hero = (
  name: string,
  bonuses: Partial<Record<OrderKind, number>>,
  swords?: number,
): Hero => ({
  name,
  portrait: name.toLowerCase().replaceAll(" ", "-"),
  orders: Object.entries(bonuses).map(
    ([kind, bonus]) => ({ kind, bonus }) as Order,
  ),
  swords,
});

export const HEROES: Hero[] = [
  hero("King Arthur", { march: 1, defend: 1 }),
  hero("Merlin", { defend: 2, support: 0 }),
  hero("Sir Kay", { muster: 1, defend: -1 }),
  hero("Galahad", { march: 2, defend: -1 }),
  hero("Sir Lancelot", { support: 1, defend: -1 }, 1),
  hero("Sir Percival", { support: 0, muster: 0 }),
  hero("Sir Bedivere", { support: 2 }),
  hero("Green Knight", { defend: 3 }),
  hero("Sir Gawain", { march: 1, support: 1 }),
  hero("Mordred", { march: 3, support: -2 }),
  hero("Uther", { march: 1, siege: 0 }),
  hero("Guinevere", { muster: 0, defend: 2 }),
  hero("Morgan", { siege: 0, muster: 0 }),
  hero("Nimue", { support: 1, defend: 1 }),
  hero("Sir Tristan", { march: 0, defend: 1 }, 1),
  hero("Isolde", { muster: 1, support: -1 }),
  hero("Sir Bors", { siege: 0, defend: 2 }),
  hero("Sir Ector", { muster: 2, defend: -2 }),
  hero("Sir Gareth", { march: 1, defend: -1 }, 1),
  hero("Sir Agravain", { siege: 0, support: 0 }),
  hero("Pellinore", { march: 0, defend: 2 }),
  hero("King Mark", { muster: 0, defend: 1 }, 1),
  hero("Palamedes", { support: 0 }, 2),
  hero("Morholt", { march: 2, defend: -2 }, 1),
];
