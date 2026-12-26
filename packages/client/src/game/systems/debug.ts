import { RapierHelper } from "three/addons/helpers/RapierHelper.js";
import type { GameState, System } from "../state";
import * as THREE from "three";

function createSunHelper(state: GameState) {
  const light = state.sun;
  const group = new THREE.Group();

  const arrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, -1, 0),
    light.position,
    2,
    light.color,
  );

  const textureLoader = new THREE.TextureLoader();
  const iconTexture = textureLoader.load(
    "/game/assets/img/icon/sun-high.webp",
    (texture) => {
      // Optional: Automatically match the sprite's aspect ratio to your image dimensions
      const aspect = texture.image.width / texture.image.height;
      icon.scale.set(0.5 * aspect, 0.5, 1);
    },
  );

  iconTexture.colorSpace = THREE.SRGBColorSpace;

  const spriteMaterial = new THREE.SpriteMaterial({
    map: iconTexture,
    transparent: true,
    alphaTest: 0.1,
    depthTest: true,
  });

  const icon = new THREE.Sprite(spriteMaterial);
  icon.position.copy(light.position);

  group.add(arrow, icon);

  function update() {
    // SunLight shines from position toward origin; adjust if using target
    const dir = light.position.clone().normalize();
    group.position.copy(dir).multiplyScalar(2);
    arrow.setDirection(dir.clone().negate());
  }

  update();
  return { group, update };
}

export function enableDebug(state: GameState) {
  const { debug } = state;
  if (debug.enabled) return;

  debug.overlay.style.display = "flex";

  const terrainCollider = state.terrainCollider;
  const filteredWorld = {
    debugRender: () =>
      state.world.debugRender(undefined, (c) =>
        terrainCollider ? c.handle !== terrainCollider.handle : true,
      ),
  };

  // `RapierHelper`'s types come from `@dimforge/rapier3d-compat` (a dependency of
  // `@types/three`), which is structurally incompatible with the non-compat
  // `@dimforge/rapier3d` `World` we use. The cast is type-only; at runtime
  // `RapierHelper` just calls `world.debugRender()`, which both packages support.
  const physicsHelper = new RapierHelper(
    filteredWorld as unknown as ConstructorParameters<typeof RapierHelper>[0],
  );
  debug.physicsHelper = physicsHelper;
  state.scene.add(physicsHelper);

  const sunHelper = createSunHelper(state);
  debug.sunHelper = sunHelper;
  state.scene.add(sunHelper.group);

  debug.stats.dom.style = "";
  debug.container.appendChild(debug.stats.dom);

  debug.enabled = true;
}

export function disableDebug(state: GameState) {
  const { debug } = state;
  if (!debug.enabled) return;

  const physicsHelper = debug.physicsHelper;
  if (physicsHelper) {
    state.scene.remove(physicsHelper);
    debug.physicsHelper = null;
  }

  const sunHelper = debug.sunHelper;
  if (sunHelper) {
    state.scene.remove(sunHelper.group);
    debug.sunHelper = null;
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

export const debugSystem: System = (state, _, delta) => {
  const debug = state.debug;
  if (!debug.enabled) return;

  debug.physicsHelper?.update();
  debug.sunHelper?.update();

  const fpsElem = document.getElementById("debug-fps");
  const cameraElem = document.getElementById("debug-camera");
  const objectsRenderedElem = document.getElementById("debug-objects-rendered");
  const collisionObjectsElem = document.getElementById(
    "debug-collision-objects",
  );

  if (!fpsElem || !cameraElem || !objectsRenderedElem || !collisionObjectsElem)
    return;

  fpsElem.textContent = `${(1 / (delta / 1000)).toFixed(2)} FPS`;
  cameraElem.textContent = `Camera: ${state.camera.position.x.toFixed(2)}, ${state.camera.position.y.toFixed(2)}, ${state.camera.position.z.toFixed(2)}`;
  objectsRenderedElem.textContent = `Objects Rendered: ${state.scene.children.length}`;
  collisionObjectsElem.textContent = `Collision Objects: ${state.world.colliders.len()}`;
};

export const statsBeginSystem: System = (state) => {
  state.debug.stats.begin();
};

export const statsEndSystem: System = (state) => {
  state.debug.stats.end();
};
