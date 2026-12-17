import { HERO_ROUNDS, HEROES } from "../heroes";
import type { Team, World } from "./world";

const teamHeroes = ({ heroes, teams }: World, team: Team) =>
  [...heroes]
    .filter(([token]) => teams.get(token) === team)
    .map(([, hero]) => hero);

export const availableHeroes = (world: World) => {
  const { phase, round, activeTeam } = world;
  const finishedRound = round - 1;
  if (phase !== "refresh" || !HERO_ROUNDS.includes(finishedRound))
    return [];
  const owned = teamHeroes(world, activeTeam);
  return HEROES.filter((hero) => !owned.includes(hero));
};
