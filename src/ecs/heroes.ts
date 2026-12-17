import { HERO_ROUNDS, HEROES } from "../heroes";
import { TEAMS, type Phase, type Team, type World } from "./world";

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

export const teamPhase = (world: World, team: Team): Phase => {
  const { phase } = world;
  if (phase === "reveal" || phase === "action") return phase;
  return teamsYetToRefresh(world).includes(team) &&
    heroChoices(world, team).length > 0
    ? "refresh"
    : "order";
};

export const markedRound = (world: World) =>
  TEAMS.some((team) => teamPhase(world, team) === "refresh")
    ? world.round - 1
    : world.round;
