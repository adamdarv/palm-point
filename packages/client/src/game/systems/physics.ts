import { PHYSICS_TIMESTEP, type System } from "../state";

const MAX_STEPS_PER_FRAME = 5;

export const physicsSystem: System = (state, time) => {
  const dt =
    state.lastFrameTime === null ? 0 : (time - state.lastFrameTime) / 1000;
  state.lastFrameTime = time;

  state.world.timestep = PHYSICS_TIMESTEP;
  state.physicsAccumulator = Math.min(
    state.physicsAccumulator + dt,
    PHYSICS_TIMESTEP * MAX_STEPS_PER_FRAME,
  );

  while (state.physicsAccumulator >= PHYSICS_TIMESTEP) {
    state.world.step();
    state.physicsAccumulator -= PHYSICS_TIMESTEP;
  }
};
