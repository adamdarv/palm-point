import type { System } from "../state";
import { updateTerrainSlice } from "../terrain";

export const terrainSystem: System = (state) => {
  if (!state.terrain) return;
  const { heightmap, slice } = state.terrain;
  const { x, z } = state.camera.position;

  updateTerrainSlice(slice, heightmap, x, z);
};
