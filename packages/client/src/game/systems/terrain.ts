import type { System } from "../state";
import { updateTerrainSlice } from "../terrain";

export const terrainSystem: System = (state) => {
  if (!state.terrain) return;
  const { heightmap, slices } = state.terrain;
  const { x, z } = state.camera.position;

  for (let i = 0; i < slices.length; i++) {
    const slice = slices[i];
    updateTerrainSlice(slice, heightmap, x, z);
  }
};
