import { RapierHelper } from "three/addons/helpers/RapierHelper.js";
import type { GameState, System } from "../state";

export function enableDebug(state: GameState) {
  const { debug } = state;
  if (debug.enabled) return;

  debug.overlay.style.display = "flex";

  // `RapierHelper`'s types come from `@dimforge/rapier3d-compat` (a dependency of
  // `@types/three`), which is structurally incompatible with the non-compat
  // `@dimforge/rapier3d` `World` we use. The cast is type-only; at runtime
  // `RapierHelper` just calls `world.debugRender()`, which both packages support.
  debug.helper = new RapierHelper(
    state.world as unknown as ConstructorParameters<typeof RapierHelper>[0],
  );
  state.scene.add(debug.helper);

  debug.stats.dom.style = "";
  debug.container.appendChild(debug.stats.dom);

  debug.enabled = true;
}

export function disableDebug(state: GameState) {
  const { debug } = state;
  if (!debug.enabled) return;

  if (debug.helper) {
    state.scene.remove(debug.helper);
    debug.helper = null;
  }

  debug.container.removeChild(debug.stats.dom);
  debug.overlay.style.display = "none";
  debug.enabled = false;
}

export function installDebugToggle(state: GameState) {
  window.addEventListener("keydown", (event) => {
    if (event.key !== "F3") return;
    event.preventDefault();
    if (state.debug.enabled) disableDebug(state);
    else enableDebug(state);
  });
}

export const debugSystem: System = (state) => {
  state.debug.helper?.update();
};

export const statsBeginSystem: System = (state) => {
  state.debug.stats.begin();
};

export const statsEndSystem: System = (state) => {
  state.debug.stats.end();
};
