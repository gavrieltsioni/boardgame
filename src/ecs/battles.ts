import { PIECE_STRENGTH } from "../config";
import { marchOrigin } from "./actions";
import {
  alliesAt,
  enemiesAt,
  grantedOrder,
  hasAlliesAt,
  isSecret,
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
  swords: number;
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

const knownOrdersAt = (world: World, territory: Entity) =>
  ordersAt(world, territory).filter(
    (token) => !isSecret(world, token, world.activeTeam),
  );

const defendingOrders = (world: World, territory: Entity) =>
  knownOrdersAt(world, territory).filter(
    (token) =>
      world.teams.get(token) !== world.activeTeam &&
      hasAlliesAt(world, token, territory),
  );

const defenseBonus = (world: World, territory: Entity) =>
  defendingOrders(world, territory)
    .flatMap((token) => world.orders.get(token)!)
    .filter(({ kind }) => kind === "defend")
    .reduce((sum, { bonus }) => sum + bonus, 0);

const supportersAt = (
  world: World,
  token: Entity,
  territory: Entity,
) =>
  unitsAt(world, territory).filter(
    (unit) =>
      world.teams.get(unit) === world.teams.get(token) &&
      !world.routed.has(unit) &&
      !world.marched.has(unit),
  );

export const supportFrom = (
  world: World,
  token: Entity,
  territory: Entity,
  stat: keyof Strength,
) => {
  const support = grantedOrder(world, token, "support");
  const supporters = supportersAt(world, token, territory);
  return support && supporters.length > 0
    ? Math.max(
        0,
        totalStrength(world, supporters, stat) + support.bonus,
      )
    : 0;
};

const supportingOrders = (
  world: World,
  team: Team | undefined,
  territory: Entity,
) =>
  [...world.territories.get(territory)!].flatMap((neighbor) =>
    knownOrdersAt(world, neighbor).filter(
      (token) =>
        world.teams.get(token) === team &&
        grantedOrder(world, token, "support") &&
        supportersAt(world, token, neighbor).length > 0,
    ),
  );

const supportFor = (
  world: World,
  team: Team | undefined,
  territory: Entity,
  stat: keyof Strength,
) =>
  supportingOrders(world, team, territory)
    .map((token) => {
      const supporting = world.locations.get(token)!;
      return supportFrom(world, token, supporting, stat);
    })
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

export const attackerWins = ({
  attack,
  defense,
}: Pick<Battle, "attack" | "defense">) => attack > defense;

const winningSwords = (
  world: World,
  territory: Entity,
  isAttackWon: boolean,
) => {
  const [defender] = enemiesAt(world, territory);
  const team = isAttackWon
    ? world.activeTeam
    : world.teams.get(defender);
  const engaged = isAttackWon
    ? [world.activeOrder!]
    : defendingOrders(world, territory);
  return [...engaged, ...supportingOrders(world, team, territory)]
    .map((token) => world.heroes.get(token)?.swords ?? 0)
    .reduce((sum, swords) => sum + swords, 0);
};

const battleAt = (world: World, territory: Entity): Battle => {
  const { bonus } = grantedOrder(world, world.activeOrder!, "march")!;
  const attackers = alliesAt(world, territory);
  const attack = attackOn(world, territory, attackers, bonus);
  const defense = defenseOf(world, territory);
  const isAttackWon = attackerWins({ attack, defense });
  return {
    territory,
    attackers,
    defenders: enemiesAt(world, territory),
    attack,
    defense,
    swords: winningSwords(world, territory, isAttackWon),
  };
};

export const pendingBattles = (world: World): Battle[] => {
  if (marchOrigin(world) === undefined) return [];
  const invaded = new Set(
    [...world.marched].map((unit) => world.locations.get(unit)!),
  );
  return [...invaded]
    .filter((territory) => enemiesAt(world, territory).length > 0)
    .map((territory) => battleAt(world, territory));
};
