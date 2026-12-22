import type Client from "../client";
import * as THREE from "three";
// import { WebGPURenderer } from "three/webgpu"; // Not fully supported on Linux, keep as WebGL for now

export default class RenderService {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene | null;
  private camera: THREE.PerspectiveCamera | null;

  constructor(client: Client, canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    client.onLoaded(() => {
      this.renderer.setAnimationLoop(this.animate.bind(this));
    });

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    this.renderer = new THREE.WebGLRenderer({ canvas });
    this.renderer.setSize(width, height);

    const scene = new THREE.Scene();
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    this.camera = camera;

    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);

    camera.position.set(0, 4, 12);
    camera.lookAt(0, 0, 0);
  }

  private resizeRendererToDisplaySize() {
    const canvas = this.renderer.domElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const needResize = canvas.width !== width || canvas.height !== height;
    if (needResize) {
      this.renderer.setSize(width, height, false);
    }
    return needResize;
  }

  private animate(time: number) {
    if (!this.scene || !this.camera) {
      return;
    }

    const cube = this.scene.children.find(
      (child): child is THREE.Mesh => child instanceof THREE.Mesh,
    );

    if (cube) {
      cube.rotation.x = time / 2000;
      cube.rotation.y = time / 1000;
    }

    if (this.resizeRendererToDisplaySize()) {
      const canvas = this.renderer.domElement;
      this.camera.aspect = canvas.clientWidth / canvas.clientHeight;
      this.camera.updateProjectionMatrix();
    }

    this.renderer.render(this.scene, this.camera);
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  getScene(): THREE.Scene | null {
    return this.scene;
  }

  setScene(scene: THREE.Scene | null): void {
    this.scene = scene;
  }

  getCamera(): THREE.PerspectiveCamera | null {
    return this.camera;
  }

  setCamera(camera: THREE.PerspectiveCamera | null): void {
    this.camera = camera;
  }
}
