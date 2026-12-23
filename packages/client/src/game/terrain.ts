import { decode } from "fast-png";
import * as THREE from "three";

export const TERRAIN_SLICE_SIZE = 128;
// World height in metres of a fully white (max value) heightmap sample.
export const TERRAIN_MAX_HEIGHT = 100;

export interface Heightmap {
  width: number;
  height: number;
  // Heights in metres, row-major, bottom of the terrain at y = 0.
  data: Float32Array;
}

export interface TerrainSlice {
  mesh: THREE.Mesh;
  // Heightmap indices of the slice's first sample, or null before first update.
  originX: number | null;
  originZ: number | null;
}

export async function loadHeightmap(url: string): Promise<Heightmap> {
  const buffer = await (await fetch(url)).arrayBuffer();
  const png = decode(new Uint8Array(buffer));
  if (png.channels !== 1) {
    throw new Error("Terrain heightmap must be a grayscale PNG");
  }

  const max = (1 << png.depth) - 1;
  const data = new Float32Array(png.width * png.height);

  for (let i = 0; i < data.length; i++) {
    data[i] = (png.data[i]! / max) * TERRAIN_MAX_HEIGHT;
  }

  return { width: png.width, height: png.height, data };
}

export function createTerrainSlice(): TerrainSlice {
  const n = TERRAIN_SLICE_SIZE;

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(n * n * 3), 3),
  );

  const indices: number[] = [];
  for (let z = 0; z < n - 1; z++) {
    for (let x = 0; x < n - 1; x++) {
      const a = z * n + x;
      const b = a + 1;
      const c = a + n;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  geometry.setIndex(indices);

  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: 0x4f8a3c, flatShading: false }),
  );
  mesh.frustumCulled = false;
  return { mesh, originX: null, originZ: null };
}

// Re-centres the slice on the camera's x/z, clamped to the heightmap bounds.
// The heightmap's centre sample sits at world x: 0, z: 0, with 1 m spacing.
export function updateTerrainSlice(
  slice: TerrainSlice,
  heightmap: Heightmap,
  cameraX: number,
  cameraZ: number,
) {
  const n = TERRAIN_SLICE_SIZE;
  const centreX = Math.floor(heightmap.width / 2);
  const centreZ = Math.floor(heightmap.height / 2);

  const originX = THREE.MathUtils.clamp(
    Math.round(cameraX) + centreX - n / 2,
    0,
    heightmap.width - n,
  );
  const originZ = THREE.MathUtils.clamp(
    Math.round(cameraZ) + centreZ - n / 2,
    0,
    heightmap.height - n,
  );

  if (originX === slice.originX && originZ === slice.originZ) return;
  slice.originX = originX;
  slice.originZ = originZ;

  const geometry = slice.mesh.geometry;
  const positions = geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let z = 0; z < n; z++) {
    for (let x = 0; x < n; x++) {
      const hx = originX + x;
      const hz = originZ + z;
      positions.setXYZ(
        z * n + x,
        hx - centreX,
        heightmap.data[hz * heightmap.width + hx]!,
        hz - centreZ,
      );
    }
  }
  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}
