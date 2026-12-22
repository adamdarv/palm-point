import type { RapierHelper } from "three/examples/jsm/helpers/RapierHelper.js";
import type Client from "../client";
import Stats from "three/examples/jsm/libs/stats.module.js";

export default class DebugService {
  private client: Client;

  private enabled = false;

  private containerElement: HTMLElement;

  private helper: RapierHelper | null = null;
  private stats: Stats = new Stats();

  constructor(client: Client) {
    this.client = client;

    const container = document.getElementById("debug-stats-container");

    if (!container) {
      throw new Error("Debug stats container element not found");
    }

    this.containerElement = container;

    client.onLoaded(() => {
      window.addEventListener("keydown", (event) => {
        if (event.key === "F3") {
          event.preventDefault();
          if (this.enabled) {
            this.disable();
          } else {
            this.enable();
          }
        }
      });
    });

    client.getPhysicsService().onAnimate(() => {
      if (this.helper) {
        this.helper.update();
      }
    });

    client.getRenderService().onAnimateStart(() => {
      if (this.stats) {
        this.stats.begin();
      }
    });

    client.getRenderService().onAnimateEnd(() => {
      if (this.stats) {
        this.stats.end();
      }
    });
  }

  isEnabled() {
    return this.enabled;
  }

  enable() {
    if (this.enabled) return;

    document.getElementById("debug-overlay")!.style.display = "flex";

    this.helper = this.client.getPhysicsService().getRapierHelper();
    this.client.getRenderService().getScene()?.add(this.helper);

    this.stats.dom.style = "";
    this.containerElement.appendChild(this.stats.dom);

    this.enabled = true;
  }

  disable() {
    if (this.helper) {
      this.client.getRenderService().getScene()?.remove(this.helper);
      this.helper = null;
    }

    this.containerElement.removeChild(this.stats.dom);

    document.getElementById("debug-overlay")!.style.display = "none";
    this.enabled = false;
  }
}
