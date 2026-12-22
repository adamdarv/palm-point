import type { World } from "@dimforge/rapier3d";
import { RapierHelper } from "three/addons/helpers/RapierHelper.js";
import type Client from "../client";
import { EventHandler, type Listener } from "@palm-point/core";

const RAPIER = await import("@dimforge/rapier3d");

export default class PhysicsService {
  private animateEventHandler: EventHandler<void>;

  private world: World;

  constructor(client: Client) {
    this.animateEventHandler = new EventHandler<void>();

    client.onLoaded(() => {
      this.animate();
    });

    const gravity = { x: 0.0, y: -9.81, z: 0.0 };
    this.world = new RAPIER.World(gravity);

    // Create the ground
    const groundColliderDesc = RAPIER.ColliderDesc.cuboid(10.0, 0.1, 10.0);
    this.world.createCollider(groundColliderDesc);

    // Create a dynamic rigid-body.
    const rigidBodyDesc = RAPIER.RigidBodyDesc.dynamic().setTranslation(
      0.0,
      3.0,
      0.0,
    );
    const rigidBody = this.world.createRigidBody(rigidBodyDesc);

    // Create a cuboid collider attached to the dynamic rigidBody.
    const colliderDesc = RAPIER.ColliderDesc.cuboid(0.5, 0.5, 0.5);
    this.world.createCollider(colliderDesc, rigidBody);
  }

  private animate() {
    this.world.step();
    this.animateEventHandler.fire();

    setTimeout(this.animate.bind(this), 16);
  }

  onAnimate(listener: Listener<void>) {
    this.animateEventHandler.addListener(listener);
    return {
      disconnect: () => this.animateEventHandler.removeListener(listener),
    };
  }

  getRapierHelper() {
    // `RapierHelper`'s types come from `@dimforge/rapier3d-compat` (a dependency of
    // `@types/three`), which is structurally incompatible with the non-compat
    // `@dimforge/rapier3d` `World` we use. The cast is type-only; at runtime
    // `RapierHelper` just calls `world.debugRender()`, which both packages support.
    return new RapierHelper(
      this.world as unknown as ConstructorParameters<typeof RapierHelper>[0],
    );
  }

  getWorld(): World {
    return this.world;
  }
}
