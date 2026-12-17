import type { Hero } from "./ecs/world";

export const HERO_ROUNDS = [1, 2, 3, 4];

export const HEROES: Hero[] = [
  {
    name: "King Arthur",
    portrait: "king-arthur",
    orders: [
      { kind: "march", bonus: 1 },
      { kind: "defend", bonus: 1 },
    ],
  },
  {
    name: "Merlin",
    portrait: "merlin",
    orders: [
      { kind: "defend", bonus: 2 },
      { kind: "extract", bonus: 1 },
    ],
  },
  {
    name: "Sir Kay",
    portrait: "sir-kay",
    orders: [
      { kind: "muster", bonus: 1 },
      { kind: "defend", bonus: -1 },
    ],
  },
  {
    name: "Galahad",
    portrait: "galahad",
    orders: [
      { kind: "march", bonus: 2 },
      { kind: "defend", bonus: -1 },
    ],
  },
  {
    name: "Sir Lancelot",
    portrait: "sir-lancelot",
    orders: [
      { kind: "support", bonus: 1 },
      { kind: "defend", bonus: -1 },
    ],
    swords: 1,
  },
  {
    name: "Sir Percival",
    portrait: "sir-percival",
    orders: [
      { kind: "support", bonus: 0 },
      { kind: "extract", bonus: 0 },
    ],
  },
  {
    name: "Sir Bedivere",
    portrait: "sir-bedivere",
    orders: [
      { kind: "support", bonus: 2 },
    ],
  },
  {
    name: "Green Knight",
    portrait: "green-knight",
    orders: [
      { kind: "defend", bonus: 3 },
    ],
  },
  {
    name: "Sir Gawain",
    portrait: "sir-gawain",
    orders: [
      { kind: "march", bonus: 1 },
      { kind: "support", bonus: 1 },
    ],
  },
  {
    name: "Mordred",
    portrait: "mordred",
    orders: [
      { kind: "march", bonus: 3 },
      { kind: "support", bonus: -2 },
    ],
  },
  {
    name: "Uther",
    portrait: "uther",
    orders: [
      { kind: "march", bonus: 1 },
      { kind: "siege", bonus: 0 },
    ],
  },
];
