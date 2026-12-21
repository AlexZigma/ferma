import { Engine } from "./core/Engine";
import "./style-panels.css";
import "./style.css";

const canvas = document.getElementById("game") as HTMLCanvasElement | null;
if (!canvas) {
  throw new Error("Canvas #game not found");
}

const engine = new Engine(canvas);
engine.start();
