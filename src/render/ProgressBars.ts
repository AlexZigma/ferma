import { BuildingConfig } from "../data/buildings";
import { WorldBuilding } from "../state/types";
import { formatLeft, getProgress } from "../systems/Progress";
import { Camera } from "../engine/Camera";
import { gridToWorld } from "../engine/iso";

export function drawProgressBar(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  cw: number,
  ch: number,
  b: WorldBuilding,
  cfg: BuildingConfig,
): void {
  const progress = getProgress(b);
  if (progress === null || progress >= 1) return;
  const center = gridToWorld(b.gx + cfg.width / 2, b.gy + cfg.height / 2);
  const s = camera.worldToScreen(center.x, center.y, cw, ch);
  const w = 48 * camera.zoom;
  const h = Math.max(4, 6 * camera.zoom);
  const x = s.sx - w / 2;
  const y = s.sy - (cfg.visualHeight + 24) * camera.zoom;

  ctx.fillStyle = "rgba(20,24,34,0.9)";
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = "#7ddc8a";
  ctx.fillRect(x, y, w * Math.max(0, progress), h);

  ctx.font = `${Math.max(10, 11 * camera.zoom)}px system-ui`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(20,24,34,0.9)";
  const label = formatLeft(b, progress);
  ctx.strokeText(label, s.sx, y - 3);
  ctx.fillStyle = "#fff";
  ctx.fillText(label, s.sx, y - 3);
}
