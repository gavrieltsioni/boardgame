import type { Scene } from "phaser";
import { RESOURCE_SIZE } from "../config";
import type { World } from "../ecs/world";

export const renderResources = (
  { resources, spots }: World,
  scene: Scene,
) => {
  for (const [territory, kind] of resources) {
    const { x, y } = spots.get(territory)!.resource;
    scene.add
      .image(x, y, kind)
      .setDisplaySize(RESOURCE_SIZE, RESOURCE_SIZE);
  }
};
