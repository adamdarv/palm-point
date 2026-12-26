/**
 * Downloads all given assets in parallel and reports combined byte progress (0..1).
 * Resolves to a map of url -> Blob.
 *
 * Progress is only reported once every response header has arrived, so the
 * total is known and the fraction never moves backwards. Assets without a
 * Content-Length header are excluded from the fraction.
 */

let assetsCache = new Map<string, Blob>();

export async function getAsset(url: string) {
  if (assetsCache.has(url)) {
    return assetsCache.get(url);
  }

  console.warn(`Asset not found in cache: ${url}`);
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Failed to download ${url}: ${response.status}`);
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value as Uint8Array<ArrayBuffer>);
  }

  const type = response.headers.get("Content-Type") ?? undefined;
  const blob = new Blob(chunks, { type });
  assetsCache.set(url, blob);
  return blob;
}

export const gameAssets = [
  "/game/assets/img/icon/sun-high.webp",
  "/game/assets/img/texture/terrain.ktx2",
];

export async function prefetchAssets(
  urls: string[],
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  const responses = await Promise.all(
    urls.map(async (url) => {
      const res = await fetch(url, { signal });
      if (!res.ok || !res.body) {
        throw new Error(`Failed to download ${url}: ${res.status}`);
      }
      return { url, res };
    }),
  );

  const totals = responses.map(
    ({ res }) => Number(res.headers.get("Content-Length")) || 0,
  );
  const total = totals.reduce((a, b) => a + b, 0);
  const received = new Array<number>(urls.length).fill(0);
  let lastReported = -1;

  const report = () => {
    if (total <= 0) return;
    const fraction = Math.min(received.reduce((a, b) => a + b, 0) / total, 1);
    if (fraction === lastReported) return;
    lastReported = fraction;
    onProgress(fraction);
  };

  onProgress(0);

  const entries = await Promise.all(
    responses.map(async ({ url, res }, i) => {
      const reader = res.body!.getReader();
      const chunks: Uint8Array<ArrayBuffer>[] = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value as Uint8Array<ArrayBuffer>);
        received[i]! += value.length;
        report();
      }
      const type = res.headers.get("Content-Type") ?? undefined;
      return [url, new Blob(chunks, { type })] as const;
    }),
  );

  onProgress(1);
  assetsCache = new Map(entries);
}
