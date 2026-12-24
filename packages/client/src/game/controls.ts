import type { GameState } from "./state";
import { updateDirection } from "./systems/camera";

const KEY_BINDINGS: Record<keyof GameState["controls"], string> = {
  "movement.left": "a",
  "movement.right": "d",
  "movement.forwards": "w",
  "movement.backwards": "s",
  "movement.up": "e",
  "movement.down": "q",
  "movement.sprint": "shift",
  "action.primary": "mouse0",
  "action.secondary": "mouse1",
  "action.focus": "shift",
  interact: "e",
};

export function initControls(state: GameState) {
  window.addEventListener("keydown", (event) => {
    const controls = state.controls as Record<
      keyof GameState["controls"],
      unknown
    >;

    for (const action of Object.keys(KEY_BINDINGS) as Array<
      keyof GameState["controls"]
    >) {
      if (KEY_BINDINGS[action] === event.key.toLowerCase()) {
        if (typeof controls[action] === "number") {
          controls[action] = 1;
        } else if (typeof controls[action] === "boolean") {
          controls[action] = true;
        }
      }
    }
  });

  window.addEventListener("keyup", (event) => {
    const controls = state.controls as Record<
      keyof GameState["controls"],
      unknown
    >;

    for (const action of Object.keys(KEY_BINDINGS) as Array<
      keyof GameState["controls"]
    >) {
      if (KEY_BINDINGS[action] === event.key.toLowerCase()) {
        if (typeof controls[action] === "number") {
          controls[action] = 0;
        } else if (typeof controls[action] === "boolean") {
          controls[action] = false;
        }
      }
    }
  });

  state.canvas.addEventListener("click", async () => {
    await state.canvas.requestPointerLock?.();
  });

  state.canvas.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement !== state.canvas) return;

    const x = event.movementX;
    const y = event.movementY;

    updateDirection(state, x, y);
  });
}
