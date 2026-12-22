import DebugService from "./debug/debug-service";
import PhysicsService from "./physics/physics-service";
import RenderService from "./render/render-service";
import { EventHandler } from "@palm-point/core";

export default class Client {
  private loadedEventHandler: EventHandler<void>;

  private loaded = false;

  private renderService: RenderService;
  private physicsService: PhysicsService;
  private debugService: DebugService;

  constructor(canvas: HTMLCanvasElement) {
    this.loadedEventHandler = new EventHandler<void>();

    this.renderService = new RenderService(this, canvas);
    this.physicsService = new PhysicsService(this);
    this.debugService = new DebugService(this);

    this.loaded = true;
    this.loadedEventHandler.fire();
  }

  isLoaded(): boolean {
    return this.loaded;
  }

  onLoaded(listener: () => void) {
    this.loadedEventHandler.addListener(listener);

    return {
      disconnect: () => this.loadedEventHandler.removeListener(listener),
    };
  }

  getRenderService(): RenderService {
    return this.renderService;
  }

  getPhysicsService(): PhysicsService {
    return this.physicsService;
  }

  getDebugService(): DebugService {
    return this.debugService;
  }

  getLoadedEventHandler(): EventHandler<void> {
    return this.loadedEventHandler;
  }
}
