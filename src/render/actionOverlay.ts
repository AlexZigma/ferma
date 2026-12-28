import type { BuildingConfig } from "../data/buildings";
import type { WorldBuilding } from "../state/types";
import { ACTIONS, currentAction, queuePosition } from "../systems/actionQueue";
import type { Camera } from "../engine/Camera";
import { gridToWorld } from "../engine/iso";

export function drawAction(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  cw: number,
  ch: number,
  b: WorldBuilding,
  cfg: BuildingConfig,
): void {
  const index = queuePosition(b.id);
  if (index < 0) return;
  const world = gridToWorld(b.gx + cfg.width / 2, b.gy + cfg.height / 2);
  const { sx, sy } = camera.worldToScreen(world.x, world.y, cw, ch);
  const action = index === 0 ? currentAction() : null;
  ctx.font = "bold 13px system-ui";
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  ctx.fillText(
    action ? ACTIONS[action.type].label : `В очереди: ${index}`,
    sx,
    sy - 10,
  );
  if (!action) return;
  ctx.fillStyle = "#111";
  ctx.fillRect(sx - 30, sy - 4, 60, 8);
  ctx.fillStyle = "#ff9a1f";
  ctx.fillRect(sx - 30, sy - 4, 60 * action.progress, 8);
}
