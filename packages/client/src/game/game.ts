import { createGameState, type System } from "./state";
import {
  debugSystem,
  installDebugToggle,
  statsBeginSystem,
  statsEndSystem,
} from "./systems/debug";
import { physicsSystem } from "./systems/physics";
import { renderSystem } from "./systems/render";
import { syncTransformsSystem } from "./systems/sync-transforms";

// Execution order is explicit: this list is the frame.
const systems: System[] = [
  statsBeginSystem,
  physicsSystem,
  syncTransformsSystem,
  debugSystem,
  renderSystem,
  statsEndSystem,
];

export function startGame(canvas: HTMLCanvasElement) {
  const state = createGameState(canvas);
  installDebugToggle(state);

  state.renderer.setAnimationLoop((time) => {
    for (let i = 0; i < systems.length; i++) systems[i]!(state, time);
  });

  return state;
}
