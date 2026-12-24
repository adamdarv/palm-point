import type { Collider, World } from "@dimforge/rapier3d";
import type { RapierHelper } from "three/addons/helpers/RapierHelper.js";
import * as THREE from "three";
import type { Heightmap, TerrainSlice } from "./terrain";
import Stats from "three/examples/jsm/libs/stats.module.js";

export const RAPIER = await import("@dimforge/rapier3d");

export const PHYSICS_TIMESTEP = 1 / 60;

export interface GameState {
  canvas: HTMLCanvasElement;

  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  meshes: (THREE.Mesh | null)[];
  terrain: { heightmap: Heightmap; slices: TerrainSlice[] } | null;

  world: World;
  terrainCollider: Collider | null;
  bodies: (RigidBody | null)[];
  sun: THREE.DirectionalLight;
  physicsAccumulator: number;
  lastFrameTime: number | null;

  debug: {
    enabled: boolean;
    container: HTMLElement;
    overlay: HTMLElement;
    stats: Stats;
    physicsHelper: RapierHelper | null;
    sunHelper: {
      update: () => void;
      group: THREE.Group;
    } | null;
  };

  controls: {
    "movement.left": number;
    "movement.right": number;
    "movement.forwards": number;
    "movement.backwards": number;
    "movement.up": number;
    "movement.down": number;
    "movement.sprint": boolean;
    "action.primary": boolean;
    "action.secondary": boolean;
    "action.focus": boolean;
    interact: boolean;
  };
}

export type RigidBody = ReturnType<World["createRigidBody"]>;

export type System = (state: GameState, time: number, delta: number) => void;

export function createGameState(canvas: HTMLCanvasElement): GameState {
  const container = document.getElementById("debug-stats-container");
  const overlay = document.getElementById("debug-overlay");

  if (!container || !overlay) {
    throw new Error("Debug elements not found");
  }

  const renderer = new THREE.WebGLRenderer({ canvas });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    10000,
  );
  camera.position.set(0, 150, 50);
  camera.lookAt(0, 20, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.6));

  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(50, 50, 30);
  scene.add(sun);

  const world = new RAPIER.World({ x: 0.0, y: -9.81, z: 0.0 });

  const state: GameState = {
    canvas,
    renderer,
    scene,
    camera,
    meshes: [],
    terrain: null,
    world,
    terrainCollider: null,
    bodies: [],
    sun,
    physicsAccumulator: 0,
    lastFrameTime: null,
    debug: {
      enabled: false,
      container,
      overlay,
      stats: new Stats(),
      physicsHelper: null,
      sunHelper: null,
    },
    controls: {
      "movement.left": 0,
      "movement.right": 0,
      "movement.forwards": 0,
      "movement.backwards": 0,
      "movement.up": 0,
      "movement.down": 0,
      "movement.sprint": false,
      "action.primary": false,
      "action.secondary": false,
      "action.focus": false,
      interact: false,
    },
  };

  return state;
}

export function createObject(
  state: GameState,
  position: { x: number; y: number; z: number },
  mesh: THREE.Mesh | null,
  rigidBody: RigidBody | null,
): number {
  if (!mesh && !rigidBody) {
    throw new Error(
      "Attempted to create object with no mesh and no rigid body",
    );
  }

  mesh?.position.set(position.x, position.y, position.z);
  rigidBody?.setTranslation(position, false);

  if (mesh) state.scene.add(mesh);

  state.meshes.push(mesh);
  return state.bodies.push(rigidBody) - 1;
}
