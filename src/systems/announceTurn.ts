import { winningTeam } from "../ecs/queries";
import type { World } from "../ecs/world";
import { turnAnnouncement } from "./describeTurn";

export const announceTurn = (world: World) => {
  const { activeTeam, announcedTurn, announcements } = world;
  if (winningTeam(world)) {
    announcements.length = 0;
    return;
  }
  const text = turnAnnouncement(world);
  world.announcedTurn = text;
  if (text && text !== announcedTurn)
    announcements.push({ text, team: activeTeam, isTurn: true });
};
