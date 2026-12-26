import { gameAssets, prefetchAssets } from "./game/assets";
import { getLoadingState, setLoadingState } from "./game/ui-bridge";

// Start downloading assets before importing the game module: it awaits the
// Rapier WASM at the top level, so the two downloads run in parallel.
const assetsReady = prefetchAssets(gameAssets, (fraction) => {
  setLoadingState({ ...getLoadingState(), assetDownloadFraction: fraction });
});
// Avoid an unhandled rejection if the module import below fails first
assetsReady.catch(() => {});

const { startGame } = await import("./game/game.ts");

const canvas = document.getElementById("game-canvas") as HTMLCanvasElement;
const state = await startGame(canvas, assetsReady);

console.log(state);
