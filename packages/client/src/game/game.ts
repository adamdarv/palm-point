import { createGameState, RAPIER, type GameState, type System } from "./state";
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
import { getAsset, prefetchAssets } from "./assets";
import { syncTransformsSystem } from "./systems/sync-transforms";
import { terrainSystem } from "./systems/terrain";
import {
  createTerrainSlice,
  loadHeightmap,
  TERRAIN_LOD_COUNT,
  type TerrainSlice,
} from "./terrain";
import { cameraSystem } from "./systems/camera";
import { setLoadingState, setMenuState } from "./ui-bridge";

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

interface LoadingStep {
  description: string;
  run: (state: GameState) => Promise<void>;
}

const loadTerrain: LoadingStep = {
  run: async (state) => {
    const blob = await getAsset("/game/assets/img/texture/terrain.png");

    if (!blob) throw new Error("Can't load terrain heightmap");

    const heightmap = await loadHeightmap(blob);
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
  },
  description: "Loading terrain...",
};

const loadControls: LoadingStep = {
  run: async (state) => {
    installDebugToggle(state);
    initControls(state);
  },
  description: "Loading controls...",
};

const loadAnimationLoop: LoadingStep = {
  run: async (state) => {
    let lastFrameTime = 0;

    state.renderer.setAnimationLoop((time) => {
      const delta = time - lastFrameTime;
      for (let i = 0; i < systems.length; i++) systems[i]!(state, time, delta);
      lastFrameTime = time;
    });
  },
  description: "Starting game...",
};

const loadingSteps: LoadingStep[] = [
  loadTerrain,
  loadControls,
  loadAnimationLoop,
];

const assets = [
  "/game/assets/img/icon/sun-high.png",
  "/game/assets/img/texture/terrain.png",
];

export async function startGame(canvas: HTMLCanvasElement) {
  const state = createGameState(canvas);

  setLoadingState({
    loaded: 0,
    total: loadingSteps.length,
    text: "Loading game...",
    assetDownloadFraction: 0,
  });

  await prefetchAssets(assets, (fraction) => {
    setLoadingState({
      loaded: 0,
      total: loadingSteps.length,
      text: "Loading game...",
      assetDownloadFraction: fraction,
    });
  });

  for (let i = 0; i < loadingSteps.length; i++) {
    setLoadingState({
      loaded: i,
      total: loadingSteps.length,
      text: loadingSteps[i]!.description,
      assetDownloadFraction: 1,
    });
    await loadingSteps[i]!.run(state);
  }

  setLoadingState({
    loaded: loadingSteps.length,
    total: loadingSteps.length,
    assetDownloadFraction: 1,
    text: "Loaded!",
  });

  setMenuState("main-menu");

  return state;
}
