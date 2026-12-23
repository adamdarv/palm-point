const { startGame } = await import("./game/game.ts");

const canvas = document.getElementById("game-canvas") as HTMLCanvasElement;
const state = await startGame(canvas);

console.log(state);
