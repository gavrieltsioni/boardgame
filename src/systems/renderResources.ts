import type { Scene } from "phaser";
import { RESOURCE_SIZE } from "../config";
import type { World } from "../ecs/world";

export const renderResources = (
  { resources, resourceSpots }: World,
  scene: Scene,
) => {
  for (const [territory, kind] of resources) {
    const { x, y } = resourceSpots.get(territory)!;
    scene.add
      .image(x, y, kind)
      .setDisplaySize(RESOURCE_SIZE, RESOURCE_SIZE);
  }
};
