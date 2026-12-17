import type { Scene } from "phaser";
import { SIDEBAR } from "../config";
import { rivalTeams } from "../ecs/queries";
import { perTeam, type World } from "../ecs/world";
import { glideSprite, type Sprites } from "../graphics/glideSprite";
import { createHeroCard } from "../graphics/heroCard";
import { rivalHeroSlot } from "../graphics/sidebar";

export const renderRivalHeroes = (
  world: World,
  scene: Scene,
  shadows: Sprites,
) => {
  const rivals = rivalTeams(world);
  const slotsTaken = perTeam(() => 0);
  for (const [token, hero] of world.heroes) {
    const team = world.teams.get(token)!;
    const rival = rivals.indexOf(team);
    const create = () => createHeroCard(scene, hero);
    glideSprite(scene, shadows, token, create, {
      ...rivalHeroSlot(rival, slotsTaken[team]++),
      size: SIDEBAR.cardWidth,
      alpha: SIDEBAR.absentAlpha,
    })
      .setVisible(rival >= 0)
      .setInteractive();
  }
};
