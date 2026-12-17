import type { Scene } from "phaser";
import { rivalTeams } from "../ecs/queries";
import type { Announcement, World } from "../ecs/world";
import { showBanner, type Banner } from "../graphics/banner";
import type { Sprites } from "../graphics/glideSprite";
import type { Hud } from "../graphics/hud";

const goldCounter = (
  world: World,
  { rivals, resources }: Hud,
  { team }: Announcement,
) => {
  const rival = rivalTeams(world).indexOf(team);
  return rival < 0 ? resources.gold : rivals[rival].disc;
};

export const playAnnouncements = async (
  world: World,
  scene: Scene,
  banner: Banner,
  sprites: Sprites,
  hud: Hud,
) => {
  const queue = world.announcements.splice(0);
  if (queue.length > 0) scene.input.enabled = false;
  const arrivals = queue.map(({ arrival }) =>
    arrival === undefined ? undefined : sprites.get(arrival),
  );
  for (const arrival of arrivals) arrival?.setVisible(false);
  for (const [index, announcement] of queue.entries()) {
    const arrival = arrivals[index];
    const destination =
      announcement.icon === "gold"
        ? goldCounter(world, hud, announcement)
        : arrival;
    await showBanner(scene, banner, announcement, destination);
    arrival?.setVisible(true);
  }
};
