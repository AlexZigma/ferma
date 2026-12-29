import { FARMER_SHEET } from "../data/farmer";
import type { Camera } from "../engine/Camera";
import { gridToWorld } from "../engine/iso";
import type { getFarmer } from "../systems/farmer/farmer";

const image = new Image();
image.src = FARMER_SHEET.src;

export function drawFarmer(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  cw: number,
  ch: number,
  farmer: ReturnType<typeof getFarmer>,
): void {
  const world = gridToWorld(farmer.gx, farmer.gy);
  const { sx, sy } = camera.worldToScreen(world.x, world.y, cw, ch);
  const { frameW, frameH, drawHeight, anims } = FARMER_SHEET;
  const a = anims[farmer.anim];
  const frame = Math.floor(((Date.now() - farmer.startedAt) / 1000) * a.fps) % a.frames;
  const h = drawHeight * camera.zoom;
  const w = (h * frameW) / frameH;

  if (image.complete && image.naturalWidth > 0) {
    ctx.drawImage(image, frame * frameW, a.row * frameH, frameW, frameH, sx - w / 2, sy - h, w, h);
    return;
  }
  const bob = farmer.anim === "idle" ? 0 : (frame % 2) * 6 * camera.zoom;
  ctx.fillStyle = "#2f6fd6";
  ctx.fillRect(sx - w / 8, sy - h / 2 + bob, w / 4, h / 2 - bob);
  ctx.fillStyle = "#f2c79a";
  ctx.beginPath();
  ctx.arc(sx, sy - h * 0.62 + bob, h * 0.14, 0, Math.PI * 2);
  ctx.fill();
}