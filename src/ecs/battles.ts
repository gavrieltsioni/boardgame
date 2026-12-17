import { PIECE_STRENGTH } from "../config";
import { marchOrigin } from "./actions";
import {
  alliesAt,
  enemiesAt,
  grantedOrder,
  hasAlliesAt,
  ordersAt,
  unitsAt,
} from "./queries";
import type { Entity, Strength, Team, World } from "./world";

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

export const supportFrom = (
  world: World,
  token: Entity,
  territory: Entity,
  stat: keyof Strength,
) => {
  const { teams, routed, marched } = world;
  const support = grantedOrder(world, token, "support");
  const supporters = unitsAt(world, territory).filter(
    (unit) =>
      teams.get(unit) === teams.get(token) &&
      !routed.has(unit) &&
      !marched.has(unit),
  );
  return support && supporters.length > 0
    ? totalStrength(world, supporters, stat) + support.bonus
    : 0;
};

const supportFor = (
  world: World,
  team: Team | undefined,
  territory: Entity,
  stat: keyof Strength,
) =>
  [...world.territories.get(territory)!]
    .flatMap((neighbor) =>
      ordersAt(world, neighbor)
        .filter((token) => world.teams.get(token) === team)
        .map((token) => supportFrom(world, token, neighbor, stat)),
    )
    .reduce((sum, strength) => sum + strength, 0);

export const attackOn = (
  world: World,
  territory: Entity,
  units: Iterable<Entity>,
  bonus: number,
) =>
  totalStrength(world, units, "attack") +
  bonus +
  supportFor(world, world.activeTeam, territory, "attack");

export const defenseOf = (world: World, territory: Entity) => {
  const defenders = enemiesAt(world, territory);
  const team = world.teams.get(defenders[0]);
  return (
    totalStrength(world, defenders, "defense") +
    defenseBonus(world, territory) +
    supportFor(world, team, territory, "defense")
  );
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
        attack: attackOn(world, territory, attackers, bonus),
        defense: defenseOf(world, territory),
      };
    })
    .filter(({ defenders }) => defenders.length > 0);
};

export const attackerWins = ({ attack, defense }: Battle) =>
  attack > defense;
