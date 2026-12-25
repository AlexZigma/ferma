import type { Camera } from "./Camera";
import { getSprite } from "./sprites";
import { gridToWorld, TILE_HEIGHT, TILE_WIDTH } from "./iso";

export function drawTile(
  ctx: CanvasRenderingContext2D,
  camera: Camera,gx: number, gy: number, cw: number, ch: number): void {
  const corners = tileCorners(camera, gx, gy, cw, ch);
  const ground = getSprite("ground");
  if (ground) {
    const [top, right, bottom, left] = corners;
    // +1px закрывает щели между тайлами
    ctx.drawImage(ground, left.sx, top.sy, right.sx - left.sx + 1, bottom.sy - top.sy + 1);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(corners[0].sx, corners[0].sy);
  for (let i = 1; i < 4; i++) ctx.lineTo(corners[i].sx, corners[i].sy);
  ctx.closePath();
  const checker = (gx + gy) % 2 === 0;
  ctx.fillStyle = checker ? "#3a5a40" : "#4a6a50";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.07)";
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawTileHighlight(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  gx: number,
  gy: number,
  cw: number,
  ch: number,
  fill: string,
): void {
  const corners = tileCorners(camera, gx, gy, cw, ch);
    ctx.beginPath();
  ctx.moveTo(corners[0].sx, corners[0].sy);
  for (let i = 1; i < 4; i++) ctx.lineTo(corners[i].sx, corners[i].sy);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "rgba(180,255,210,0.9)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function tileCorners(
  camera: Camera,
  gx: number,
  gy: number,
  cw: number,
  ch: number,
): { sx: number; sy: number }[] {
  const top = gridToWorld(gx, gy);
  const cam = camera;
  return [
    cam.worldToScreen(top.x, top.y, cw, ch),
    cam.worldToScreen(
      top.x + TILE_WIDTH / 2,
      top.y + TILE_HEIGHT / 2,
      cw,
      ch,
    ),
    cam.worldToScreen(top.x, top.y + TILE_HEIGHT, cw, ch),
    cam.worldToScreen(
      top.x - TILE_WIDTH / 2,
      top.y + TILE_HEIGHT / 2,
      cw,
      ch,
    ),
  ];
}
