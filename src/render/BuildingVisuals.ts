import { BuildingConfig } from "../data/buildings";
import { Camera } from "../engine/Camera";
import { gridToWorld } from "../engine/iso";

export interface BuildingDrawSpec {
  gx: number;
  gy: number;
  config: BuildingConfig;
  alpha?: number;
}

export function drawBuilding(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  cw: number,
  ch: number,
  spec: BuildingDrawSpec,
): void {
  const { gx, gy, config } = spec;
  const alpha = spec.alpha ?? 1;
  const h = config.visualHeight * camera.zoom; // высота масштабируется вместе с зумом
  const w = config.width;
  const d = config.height;

  const top = toScreen(camera, gridToWorld(gx, gy), cw, ch);
  const right = toScreen(camera, gridToWorld(gx + w, gy), cw, ch);
  const bottom = toScreen(camera, gridToWorld(gx + w, gy + d), cw, ch);
  const left = toScreen(camera, gridToWorld(gx, gy + d), cw, ch);

  const topUp = { x: top.x, y: top.y - h };
  const rightUp = { x: right.x, y: right.y - h };
  const bottomUp = { x: bottom.x, y: bottom.y - h };
  const leftUp = { x: left.x, y: left.y - h };

  ctx.save();
  ctx.globalAlpha = alpha;

  poly(ctx, [left, bottom, bottomUp, leftUp], config.sideColor);
  poly(ctx, [bottom, right, rightUp, bottomUp], config.sideColorDark);
  poly(ctx, [topUp, rightUp, bottomUp, leftUp], config.topColor);

  ctx.restore();
}

function toScreen(
  camera: Camera,
  world: { x: number; y: number },
  cw: number,
  ch: number,
): { x: number; y: number } {
  const s = camera.worldToScreen(world.x, world.y, cw, ch);
  return { x: s.sx, y: s.sy };
}

function poly(
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  fill: string,
): void {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 1;
  ctx.stroke();
}
