import Renderer from "./render/renderer";

export default class Client {
  private renderer: Renderer;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new Renderer(canvas);
  }

  getRenderer(): Renderer {
    return this.renderer;
  }
}
