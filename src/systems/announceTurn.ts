import { winningTeam } from "../ecs/queries";
import type { Phase, World } from "../ecs/world";
import { turnAnnouncement } from "./describeTurn";

const ANNOUNCED_PHASES: Phase[] = ["order", "action"];

export const announceTurn = (world: World) => {
  const { phase, activeTeam, announcedTurn, announcements } = world;
  if (winningTeam(world)) {
    announcements.length = 0;
    return;
  }
  const text = ANNOUNCED_PHASES.includes(phase)
    ? turnAnnouncement(world)
    : undefined;
  world.announcedTurn = text;
  if (text && text !== announcedTurn)
    announcements.push({ text, team: activeTeam });
};
