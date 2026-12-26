import {
  read,
  KHR_SUPERCOMPRESSION_NONE,
  KHR_SUPERCOMPRESSION_ZSTD,
  VK_FORMAT_R16_UNORM,
} from "ktx-parse";
import { decompress } from "fzstd";
import * as THREE from "three";
import { RAPIER } from "./state";
import type { World } from "@dimforge/rapier3d";

export const TERRAIN_SLICE_SIZE = 128;
export const TERRAIN_MAX_HEIGHT = 512;
export const TERRAIN_LOD_COUNT = 6;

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
  // Heightmap samples between adjacent vertices (2^lod).
  step: number;
  // 1 for vertices that aren't rendered (covered by a finer LOD). Fixed for
  // the slice's lifetime: depends only on local grid position and step.
  skipped: Uint8Array;
  // Amount subtracted from height in the transition ring around skipped
  // vertices, indexed the same way as `skipped`. Also fixed for the slice's
  // lifetime.
  heightAdjust: Float32Array;
}

// Command for generating heightmap from PNG: ktx create --format R16_UNORM --assign-tf linear --zstd 19 terrain.png terrain.ktx2
// The command above is important since it ensures that compression is lossless, preserving the exact height values.
export async function loadHeightmap(blob: Blob): Promise<Heightmap> {
  const ktx = read(new Uint8Array(await blob.arrayBuffer()));
  if (ktx.vkFormat !== VK_FORMAT_R16_UNORM) {
    throw new Error(
      "Terrain heightmap must be a single-channel R16_UNORM KTX2",
    );
  }

  let level: Uint8Array = ktx.levels[0]!.levelData;
  if (ktx.supercompressionScheme === KHR_SUPERCOMPRESSION_ZSTD) {
    level = decompress(level);
  } else if (ktx.supercompressionScheme !== KHR_SUPERCOMPRESSION_NONE) {
    throw new Error("Unsupported KTX2 supercompression scheme");
  }

  const { pixelWidth: width, pixelHeight: height } = ktx;
  if (level.byteLength !== width * height * 2) {
    throw new Error("Terrain heightmap data has an unexpected size");
  }

  // Copy so the Uint16Array is aligned regardless of the source offset
  const samples = new Uint16Array(
    level.buffer.slice(level.byteOffset, level.byteOffset + level.byteLength),
  );
  const data = new Float32Array(width * height);
  for (let i = 0; i < data.length; i++) {
    data[i] = (samples[i]! / 65535) * TERRAIN_MAX_HEIGHT;
  }

  return { width, height, data };
}

export function createTerrainCollider(
  world: World,
  heightmap: Heightmap,
  step = 1,
) {
  const cols = Math.floor((heightmap.width - 1) / step);
  const rows = Math.floor((heightmap.height - 1) / step);

  const heights = new Float32Array(cols * rows);
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      // Rapier's heightfield expects the heights matrix in column-major order.
      heights[c * rows + r] =
        heightmap.data[r * step * heightmap.width + c * step];
    }
  }

  const scale = {
    x: (cols - 1) * step,
    y: 1,
    z: (rows - 1) * step,
  };
  const desc = RAPIER.ColliderDesc.heightfield(
    rows - 1,
    cols - 1,
    heights,
    scale,
  );

  // The heightfield is centred on its own sample grid (sampled from heightmap
  // index 0), but the rendered terrain centres heightmap index
  // floor(width/2)/floor(height/2) at world (0, 0) (see updateTerrainSlice).
  // Translate so both line up; otherwise the collider is offset horizontally
  // from the mesh, which shows up as a vertical mismatch on sloped ground.
  const centreX = Math.floor(heightmap.width / 2);
  const centreZ = Math.floor(heightmap.height / 2);
  desc.setTranslation(
    ((cols - 1) * step) / 2 - centreX,
    0,
    ((rows - 1) * step) / 2 - centreZ,
  );

  return world.createCollider(desc);
}

// Check which vertices can be skipped, and which need to be sunk for blending between LODs
function computeSkipAndHeightAdjust(step: number): {
  skipped: Uint8Array;
  heightAdjust: Float32Array;
} {
  const n = TERRAIN_SLICE_SIZE;
  const skipped = new Uint8Array(n * n);
  const heightAdjust = new Float32Array(n * n);
  if (step <= 1) return { skipped, heightAdjust };

  const middle = n / 2;
  const maxDist = middle / 2;
  const ringWidth = 4;
  for (let z = 0; z < n; z++) {
    for (let x = 0; x < n; x++) {
      const distance = Math.sqrt((x - middle) ** 2 + (z - middle) ** 2);
      if (distance < maxDist - ringWidth) {
        skipped[z * n + x] = 1;
      } else if (distance < maxDist) {
        // Taper linearly from full sink at the hole's edge to no sink at the
        // ring's outer edge, so height is continuous with the unadjusted
        // terrain just outside. (Previously this jumped straight back to 0
        // just outside the ring, showing as a trench with a vertical wall.)
        heightAdjust[z * n + x] = (maxDist - distance) / ringWidth;
      }
    }
  }
  return { skipped, heightAdjust };
}

export function createTerrainSlice(lod: number): TerrainSlice {
  const step = 1 << lod;
  const n = TERRAIN_SLICE_SIZE;

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(n * n * 3), 3),
  );
  geometry.setAttribute(
    "color",
    new THREE.BufferAttribute(new Float32Array(n * n * 3), 3),
  );

  const { skipped, heightAdjust } = computeSkipAndHeightAdjust(step);

  // Drop quads whose corners are all skipped; partially skipped quads stay so
  // there's no gap along the edge. Fixed for the slice's lifetime, since it
  // only depends on `skipped` above.
  const indices = new Uint32Array((n - 1) * (n - 1) * 6);
  let count = 0;
  for (let z = 0; z < n - 1; z++) {
    for (let x = 0; x < n - 1; x++) {
      const a = z * n + x;
      const b = a + 1;
      const c = a + n;
      const d = c + 1;
      if (skipped[a] && skipped[b] && skipped[c] && skipped[d]) continue;
      indices[count++] = a;
      indices[count++] = c;
      indices[count++] = b;
      indices[count++] = b;
      indices[count++] = c;
      indices[count++] = d;
    }
  }
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.setDrawRange(0, count);

  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: false,
    }),
  );
  mesh.frustumCulled = false;
  return {
    mesh,
    originX: null,
    originZ: null,
    step,
    skipped,
    heightAdjust,
  };
}

// Re-centres the slice on the camera's x/z.
// The heightmap's centre sample sits at world x: 0, z: 0, with 1 m spacing.
export function updateTerrainSlice(
  slice: TerrainSlice,
  heightmap: Heightmap,
  cameraX: number,
  cameraZ: number,
) {
  const { step } = slice;
  const span = TERRAIN_SLICE_SIZE * step;
  const centreX = Math.floor(heightmap.width / 2);
  const centreZ = Math.floor(heightmap.height / 2);

  // Snap to the LOD grid so vertices stay on fixed samples as the camera moves (avoid "swimming" artifacts)
  const originX = Math.round((cameraX + centreX - span / 2) / step) * step;
  const originZ = Math.round((cameraZ + centreZ - span / 2) / step) * step;

  if (originX === slice.originX && originZ === slice.originZ) return;
  slice.originX = originX;
  slice.originZ = originZ;

  const { heightAdjust } = slice;
  const n = TERRAIN_SLICE_SIZE;
  const geometry = slice.mesh.geometry;

  const positionAttr = geometry.getAttribute(
    "position",
  ) as THREE.BufferAttribute;
  const colourAttr = geometry.getAttribute("color") as THREE.BufferAttribute;
  const positions = positionAttr.array as Float32Array;
  const colours = colourAttr.array as Float32Array;

  for (let z = 0; z < n; z++) {
    const hz = originZ + z * step;
    const rowInBounds = hz >= 0 && hz < heightmap.height;
    for (let x = 0; x < n; x++) {
      const hx = originX + x * step;

      let height = 0;
      if (rowInBounds && hx >= 0 && hx < heightmap.width) {
        height = heightmap.data[hz * heightmap.width + hx]!;
      }
      const actualHeight = height;
      height -= heightAdjust[z * n + x]!;

      const i = (z * n + x) * 3;
      positions[i] = hx - centreX;
      positions[i + 1] = height;
      positions[i + 2] = hz - centreZ;

      const colour = [0.31, 0.78, 0.29];

      if (actualHeight <= 0) {
        colour[0] = 0.11;
        colour[1] = 0.64;
        colour[2] = 0.78;
      } else if (actualHeight < 5) {
        colour[0] = 0.86;
        colour[1] = 0.74;
        colour[2] = 0.41;
      }

      const ci = (z * n + x) * 3;
      colours[ci] = colour[0]; // R
      colours[ci + 1] = colour[1]; // G
      colours[ci + 2] = colour[2]; // B
    }
  }
  positionAttr.needsUpdate = true;
  colourAttr.needsUpdate = true;

  geometry.computeVertexNormals();
  // Bounding sphere/box are unused: the mesh has frustumCulled = false and
  // nothing raycasts against terrain, so skip the recompute entirely.
  // If this is needed, add geometry.computeBoundingSphere() and geometry.computeBoundingBox() here.
}
