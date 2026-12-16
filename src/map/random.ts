export const between = (min: number, max: number) =>
  min + Math.random() * (max - min);

export const pick = <T>(items: T[]): T =>
  items[Math.floor(between(0, items.length))];

export const shuffle = <T>(items: T[]): T[] =>
  items
    .map((item) => ({ item, rank: Math.random() }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
