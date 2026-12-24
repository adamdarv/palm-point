import { createGameState, RAPIER, type System } from "./state";
import { createTerrainCollider } from "./terrain";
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
import {
  createTerrainSlice,
  loadHeightmap,
  TERRAIN_LOD_COUNT,
  type TerrainSlice,
} from "./terrain";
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
  const slices: TerrainSlice[] = [];
  for (let i = 0; i < TERRAIN_LOD_COUNT; i++) {
    const slice = createTerrainSlice(i);
    state.scene.add(slice.mesh);
    slices.push(slice);
  }
  state.terrain = { heightmap, slices };

  const world = state.world;
  const terrainCollider = createTerrainCollider(world, heightmap, 8);
  state.terrainCollider = terrainCollider;

  const groundDesc = new RAPIER.ColliderDesc(
    new RAPIER.HalfSpace({ x: 0.0, y: 1.0, z: 0.0 }),
  );
  world.createCollider(groundDesc);

  installDebugToggle(state);
  initControls(state);

  let lastFrameTime = 0;

  state.renderer.setAnimationLoop((time) => {
    const delta = time - lastFrameTime;
    for (let i = 0; i < systems.length; i++) systems[i]!(state, time, delta);
    lastFrameTime = time;
  });

  return state;
}
