import {
  createEntity,
  type Entity,
  type PieceKind,
  type Team,
  type World,
} from "../ecs/world";

export const createUnit = (
  world: World,
  team: Team,
  kind: PieceKind,
  territory: Entity,
) => {
  const unit = createEntity(world);
  world.pieces.set(unit, kind);
  world.teams.set(unit, team);
  world.locations.set(unit, territory);
  return unit;
};
