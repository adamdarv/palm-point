const Client = (await import("./game/client.ts")).default;

const canvas = document.getElementById("game-canvas") as HTMLCanvasElement;
const client = new Client(canvas);

console.log(client);
