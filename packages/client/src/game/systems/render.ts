import type { System } from "../state";

export const renderSystem: System = (state) => {
  const { renderer, camera, canvas } = state;

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (canvas.width !== width || canvas.height !== height) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  renderer.render(state.scene, camera);
};
