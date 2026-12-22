import type { RapierHelper } from "three/examples/jsm/helpers/RapierHelper.js";
import type Client from "../client";

export default class DebugService {
  private client: Client;

  private enabled = false;

  private helper: RapierHelper | null = null;

  constructor(client: Client) {
    this.client = client;

    client.onLoaded(() => {
      this.enable();
    });

    client.getPhysicsService().onAnimate(() => {
      if (this.helper) {
        this.helper.update();
      }
    });
  }

  isEnabled() {
    return this.enabled;
  }

  enable() {
    if (this.enabled) return;

    this.helper = this.client.getPhysicsService().getRapierHelper();
    this.client.getRenderService().getScene()?.add(this.helper);

    this.enabled = true;
  }

  disable() {
    this.enabled = false;
  }
}
