import { PIECE_STRENGTH } from "../config";
import { marchOrigin } from "./actions";
import {
  alliesAt,
  enemiesAt,
  grantedOrder,
  hasAlliesAt,
  ordersAt,
} from "./queries";
import type { Entity, Strength, World } from "./world";

export interface Battle {
  territory: Entity;
  attackers: Entity[];
  defenders: Entity[];
  attack: number;
  defense: number;
}

export const totalStrength = (
  { pieces, routed }: World,
  units: Iterable<Entity>,
  stat: keyof Strength,
) =>
  [...units]
    .filter((unit) => !routed.has(unit))
    .map((unit) => PIECE_STRENGTH[pieces.get(unit)!][stat])
    .reduce((sum, strength) => sum + strength, 0);

const defenseBonus = (world: World, territory: Entity) =>
  ordersAt(world, territory)
    .filter(
      (token) =>
        world.teams.get(token) !== world.activeTeam &&
        hasAlliesAt(world, token, territory),
    )
    .flatMap((token) => world.orders.get(token)!)
    .filter(({ kind }) => kind === "defend" || kind === "muster")
    .reduce((sum, { bonus }) => sum + bonus, 0);

export const UNDEFENDED = -Infinity;

export const defenseOf = (world: World, territory: Entity) => {
  const enemies = enemiesAt(world, territory);
  return enemies.every((unit) => world.routed.has(unit))
    ? UNDEFENDED
    : totalStrength(world, enemies, "defense") +
        defenseBonus(world, territory);
};

export const pendingBattles = (world: World): Battle[] => {
  const { activeOrder, marched } = world;
  if (marchOrigin(world) === undefined) return [];
  const { bonus } = grantedOrder(world, activeOrder!, "march")!;
  const invaded = new Set(
    [...marched].map((unit) => world.locations.get(unit)!),
  );
  return [...invaded]
    .map((territory) => {
      const attackers = alliesAt(world, territory);
      return {
        territory,
        attackers,
        defenders: enemiesAt(world, territory),
        attack: totalStrength(world, attackers, "attack") + bonus,
        defense: defenseOf(world, territory),
      };
    })
    .filter(({ defenders }) => defenders.length > 0);
};

export const attackerWins = ({ attack, defense }: Battle) =>
  attack > defense;
