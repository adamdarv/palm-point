import * as THREE from "three";
import type { GameState, System } from "../state";

const SPEED = 0.5;
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const up = new THREE.Vector3();
const move = new THREE.Vector3();

export const cameraSystem: System = (state, time) => {
  if (!state.camera) return;

  const camera = state.camera;
  camera.getWorldDirection(forward);
  right.crossVectors(forward, camera.up).normalize();
  up.crossVectors(right, forward).normalize();

  move.set(0, 0, 0);
  if (state.controls["movement.forwards"]) move.add(forward);
  if (state.controls["movement.backwards"]) move.sub(forward);
  if (state.controls["movement.right"]) move.add(right);
  if (state.controls["movement.left"]) move.sub(right);
  if (state.controls["movement.up"]) move.add(up);
  if (state.controls["movement.down"]) move.sub(up);

  if (move.lengthSq() === 0) return;
  camera.position.addScaledVector(move.normalize(), SPEED * (time / 1000));
};

export function updateDirection(state: GameState, x: number, y: number) {
  if (!state.camera) return;

  const camera = state.camera;

  if (camera.rotation.order !== "YXZ") {
    camera.rotation.order = "YXZ";
    camera.rotation.setFromQuaternion(camera.quaternion, "YXZ");
  }

  camera.rotation.y -= x * 0.002;
  camera.rotation.x -= y * 0.002;
  camera.rotation.x = Math.max(
    -Math.PI / 2,
    Math.min(Math.PI / 2, camera.rotation.x),
  );
}
