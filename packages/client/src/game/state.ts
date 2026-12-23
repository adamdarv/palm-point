import type { World } from "@dimforge/rapier3d";
import type { RapierHelper } from "three/addons/helpers/RapierHelper.js";
import * as THREE from "three";
import Stats from "three/examples/jsm/libs/stats.module.js";

export const RAPIER = await import("@dimforge/rapier3d");

export const PHYSICS_TIMESTEP = 1 / 60;

export interface GameState {
  canvas: HTMLCanvasElement;

  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  meshes: THREE.Mesh[];

  world: World;
  bodies: RigidBody[];
  physicsAccumulator: number;
  lastFrameTime: number | null;

  debug: {
    enabled: boolean;
    container: HTMLElement;
    lastFrameTime: number;
    overlay: HTMLElement;
    stats: Stats;
    helper: RapierHelper | null;
  };
}

export type RigidBody = ReturnType<World["createRigidBody"]>;

export type System = (state: GameState, time: number) => void;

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
    1000,
  );
  camera.position.set(0, 4, 12);
  camera.lookAt(0, 0, 0);

  const world = new RAPIER.World({ x: 0.0, y: -9.81, z: 0.0 });
  world.createCollider(RAPIER.ColliderDesc.cuboid(10.0, 0.1, 10.0));

  const state: GameState = {
    canvas,
    renderer,
    scene,
    camera,
    meshes: [],
    world,
    bodies: [],
    physicsAccumulator: 0,
    lastFrameTime: null,
    debug: {
      enabled: false,
      container,
      overlay,
      lastFrameTime: 0,
      stats: new Stats(),
      helper: null,
    },
  };

  spawnBox(state, { x: 0, y: 3, z: 0 }, { x: 0.5, y: 0.5, z: 0.5 });

  return state;
}

// Bodies and meshes are index-aligned so systems can iterate them in lockstep
export function spawnBox(
  state: GameState,
  position: { x: number; y: number; z: number },
  halfExtents: { x: number; y: number; z: number },
) {
  const body = state.world.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic().setTranslation(
      position.x,
      position.y,
      position.z,
    ),
  );
  state.world.createCollider(
    RAPIER.ColliderDesc.cuboid(halfExtents.x, halfExtents.y, halfExtents.z),
    body,
  );

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(
      halfExtents.x * 2,
      halfExtents.y * 2,
      halfExtents.z * 2,
    ),
    new THREE.MeshBasicMaterial({ color: 0x00ff00 }),
  );
  state.scene.add(mesh);

  state.bodies.push(body);
  state.meshes.push(mesh);
}
