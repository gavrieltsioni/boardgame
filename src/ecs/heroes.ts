import { FINAL_ROUND } from "../config";
import { HERO_ROUNDS, HEROES } from "../heroes";
import { isStanding } from "./control";
import { isPlanning } from "./queries";
import { TEAMS, type Phase, type Team, type World } from "./world";

export const heroRoster = ({ heroes }: World) => {
  const recruited = [...heroes.values()];
  return HEROES.filter((hero) => !recruited.includes(hero));
};

const heroChoices = (world: World) =>
  HERO_ROUNDS.includes(world.round - 1) ? heroRoster(world) : [];

export const availableHeroes = (world: World) =>
  world.phase === "refresh" ? heroChoices(world) : [];

const teamsYetToRefresh = (world: World) => {
  const { phase, activeTeam } = world;
  const dominance = world.dominance.filter(
    (team) => isStanding(world, team) || team === activeTeam,
  );
  const turn = dominance.indexOf(activeTeam);
  if (phase === "refresh") return dominance.slice(turn);
  return phase === "order" ? dominance.slice(turn + 1) : [];
};

export const teamPhase = (world: World, team: Team): Phase => {
  if (!isPlanning(world)) return world.phase;
  return teamsYetToRefresh(world).includes(team) &&
    heroChoices(world).length > 0
    ? "refresh"
    : "order";
};

export const markedRound = (world: World) =>
  TEAMS.some((team) => teamPhase(world, team) === "refresh")
    ? world.round - 1
    : Math.min(world.round, FINAL_ROUND);
