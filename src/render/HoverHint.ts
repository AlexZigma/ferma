import { Camera } from "../engine/Camera";

export interface HoverHint {
  worldX: number;
  worldY: number;
  icon: string;
  label: string;
}

export function drawHoverHint(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  cw: number,
  ch: number,
  hint: HoverHint,
): void {
  const s = camera.worldToScreen(hint.worldX, hint.worldY, cw, ch);

  ctx.save();

  ctx.beginPath();
  ctx.arc(s.sx, s.sy, 22, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(20, 24, 34, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = "22px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(hint.icon, s.sx, s.sy + 1);

  ctx.font = "11px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  ctx.fillText(hint.label, s.sx, s.sy + 32);

  ctx.restore();
}
