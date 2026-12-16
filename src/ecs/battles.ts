import { PIECE_STRENGTH } from "../config";
import {
  grantedOrder,
  marchOrigin,
  ordersAt,
  unitsAt,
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
  { pieces }: World,
  units: Iterable<Entity>,
  stat: keyof Strength,
) =>
  [...units].reduce(
    (sum, unit) => sum + PIECE_STRENGTH[pieces.get(unit)!][stat],
    0,
  );

const defenseBonus = (world: World, territory: Entity) =>
  ordersAt(world, territory)
    .filter((token) => world.teams.get(token) !== world.activeTeam)
    .map((token) => grantedOrder(world, token, "defend")?.bonus ?? 0)
    .reduce((sum, bonus) => sum + bonus, 0);

export const pendingBattles = (world: World): Battle[] => {
  const { activeOrder, activeTeam, marched, teams } = world;
  if (marchOrigin(world) === undefined) return [];
  const { bonus } = grantedOrder(world, activeOrder!, "march")!;
  const isActive = (unit: Entity) => teams.get(unit) === activeTeam;
  const invaded = new Set(
    [...marched].map((unit) => world.locations.get(unit)!),
  );
  return [...invaded]
    .map((territory) => {
      const units = unitsAt(world, territory);
      const attackers = units.filter(isActive);
      const defenders = units.filter((u) => !isActive(u));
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
