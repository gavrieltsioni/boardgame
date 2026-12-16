import { PIECE_STRENGTH } from "../config";
import { grantedOrder, orderAt, unitsAt } from "./queries";
import type { Entity, Strength, World } from "./world";

export interface Battle {
  territory: Entity;
  attackers: Entity[];
  defenders: Entity[];
  attack: number;
  defense: number;
}

export const totalStrength = (
  { pieces }: World,
  units: Iterable<Entity>,
  stat: keyof Strength,
) =>
  [...units].reduce(
    (sum, unit) => sum + PIECE_STRENGTH[pieces.get(unit)!][stat],
    0,
  );

const defenseBonus = (world: World, territory: Entity) => {
  const token = orderAt(world, territory);
  if (token === undefined) return 0;
  return grantedOrder(world, token, "defend")?.bonus ?? 0;
};

export const pendingBattles = (world: World): Battle[] => {
  const { activeOrder, marched, teams, locations } = world;
  if (activeOrder === undefined) return [];
  const team = teams.get(activeOrder);
  const { bonus } = grantedOrder(world, activeOrder, "march")!;
  const invaded = new Set(
    [...marched].map((unit) => locations.get(unit)!),
  );
  return [...invaded]
    .map((territory) => {
      const units = unitsAt(world, territory);
      const attackers = units.filter((u) => teams.get(u) === team);
      const defenders = units.filter((u) => teams.get(u) !== team);
      return {
        territory,
        attackers,
        defenders,
        attack: totalStrength(world, attackers, "attack") + bonus,
        defense:
          totalStrength(world, defenders, "defense") +
          defenseBonus(world, territory),
      };
    })
    .filter(({ defenders }) => defenders.length > 0);
};

export const attackerWins = ({ attack, defense }: Battle) =>
  attack > defense;
