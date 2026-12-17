import { HERO_ROUNDS, HEROES } from "../heroes";
import type { Team, World } from "./world";

const teamHeroes = ({ heroes, teams }: World, team: Team) =>
  [...heroes]
    .filter(([token]) => teams.get(token) === team)
    .map(([, hero]) => hero);

const heroChoices = (world: World, team: Team) => {
  const finishedRound = world.round - 1;
  if (!HERO_ROUNDS.includes(finishedRound)) return [];
  const owned = teamHeroes(world, team);
  return HEROES.filter((hero) => !owned.includes(hero));
};

export const availableHeroes = (world: World) =>
  world.phase === "refresh"
    ? heroChoices(world, world.activeTeam)
    : [];

const teamsYetToRefresh = (world: World) => {
  const { phase, dominance, activeTeam } = world;
  const turn = dominance.indexOf(activeTeam);
  if (phase === "refresh") return dominance.slice(turn);
  return phase === "order" ? dominance.slice(turn + 1) : [];
};

export const markedRound = (world: World) => {
  const isChoosing = teamsYetToRefresh(world).some(
    (team) => heroChoices(world, team).length > 0,
  );
  return isChoosing ? world.round - 1 : world.round;
};
