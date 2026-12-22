const { startGame } = await import("./game/game.ts");

const canvas = document.getElementById("game-canvas") as HTMLCanvasElement;
const state = startGame(canvas);

console.log(state);
