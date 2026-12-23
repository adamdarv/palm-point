import { createGameState, type System } from "./state";
import { initControls } from "./controls";
import {
  debugSystem,
  installDebugToggle,
  statsBeginSystem,
  statsEndSystem,
} from "./systems/debug";
import { physicsSystem } from "./systems/physics";
import { renderSystem } from "./systems/render";
import { syncTransformsSystem } from "./systems/sync-transforms";
import { terrainSystem } from "./systems/terrain";
import { createTerrainSlice, loadHeightmap } from "./terrain";
import terrainUrl from "../assets/terrain_render_1.png";
import { cameraSystem } from "./systems/camera";

// Execution order is explicit: this list is the frame.
const systems: System[] = [
  statsBeginSystem,
  physicsSystem,
  cameraSystem,
  syncTransformsSystem,
  terrainSystem,
  debugSystem,
  renderSystem,
  statsEndSystem,
];

export async function startGame(canvas: HTMLCanvasElement) {
  const state = createGameState(canvas);
  const heightmap = await loadHeightmap(terrainUrl);
  const slice = createTerrainSlice();
  state.scene.add(slice.mesh);
  state.terrain = { heightmap, slice };
  installDebugToggle(state);
  initControls(state);

  state.renderer.setAnimationLoop((time) => {
    for (let i = 0; i < systems.length; i++) systems[i]!(state, time);
  });

  return state;
}
