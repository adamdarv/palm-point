import type { System } from "../state";

export const syncTransformsSystem: System = (state) => {
  const { bodies, meshes } = state;

  for (let i = 0; i < bodies.length; i++) {
    const t = bodies[i]!.translation();
    const r = bodies[i]!.rotation();
    const mesh = meshes[i]!;
    mesh.position.set(t.x, t.y, t.z);
    mesh.quaternion.set(r.x, r.y, r.z, r.w);
  }
};
