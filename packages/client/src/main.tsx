import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import Client from "./game/client.ts";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

const canvas = document.getElementById("game-canvas") as HTMLCanvasElement;
const client = new Client(canvas);

console.log(client);
