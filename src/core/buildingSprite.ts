import { getBuildingConfig, type BuildingConfig } from "../data/buildings";
import type { WorldBuilding } from "../state/types";
import { getAnimalStage } from "../systems/AnimalSystem";
import { getFactoryStage } from "../systems/FactorySystem";
import { getPlotStage } from "../systems/PlotSystem";
import { compareByDepth } from "./buildingHitTest";
import type { Camera } from "./Camera";
import { gridToWorld } from "./iso";
import { getSprite } from "./sprites";

export function spriteKeys(b: WorldBuilding, cfg: BuildingConfig): string[] {
  const id = b.configId;
  let stage = "";
  if (cfg.kind === "plot") stage = b.cropId ? "plowed" : getPlotStage(b);
  else if (cfg.kind === "factory") stage = getFactoryStage(b);
  else if (cfg.kind === "pen") stage = getAnimalStage(b);
  if (!stage) return [id];
  const keys = [`${id}.${stage}`, id];

  return keys;
}

function spriteRect(
  camera: Camera,
  cw: number,
  ch: number,
  b: WorldBuilding,
  cfg: BuildingConfig,
  keys = spriteKeys(b, cfg),
) {
  const img = getSprite(...keys);
  if (!img) return null;
  const screen = (gx: number, gy: number) => {
    const p = gridToWorld(gx, gy);
    return camera.worldToScreen(p.x, p.y, cw, ch);
  };
  const x = screen(b.gx, b.gy + cfg.height).sx;
  const w = screen(b.gx + cfg.width, b.gy).sx - x;
  const h = (w * img.naturalHeight) / img.naturalWidth;
  const y = screen(b.gx + cfg.width, b.gy + cfg.height).sy - h;
  return { img, x, y, w, h };
}

const silhouettes = new Map<HTMLImageElement, HTMLCanvasElement>();

function silhouette(img: HTMLImageElement): HTMLCanvasElement {
  let c = silhouettes.get(img);
  if (!c) {
    c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#3ddc6a";
    g.fillRect(0, 0, c.width, c.height);
    silhouettes.set(img, c);
  }
  return c;
}

export function drawBuildingSprite(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  cw: number,
  ch: number,
  b: WorldBuilding,
  cfg: BuildingConfig,
  hovered = false,
): boolean {
  const r = spriteRect(camera, cw, ch, b, cfg);
  if (!r) return false;
  const { img, x, y, w, h } = r;
  if (hovered) {
    for (const [dx, dy] of [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
    ]) {
      ctx.drawImage(silhouette(img), x + dx, y + dy, w, h);
    }
  }
  ctx.drawImage(img, x, y, w, h);
  if (hovered) {
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.drawImage(silhouette(img), x, y, w, h);
    ctx.restore();
  }
  return true;
}

const probe = document
  .createElement("canvas")
  .getContext("2d", { willReadFrequently: true })!;

export function findSpriteAt(
  camera: Camera,
  cw: number,
  ch: number,
  buildings: WorldBuilding[],
  sx: number,
  sy: number,
): WorldBuilding | null {
  for (const b of [...buildings].sort((a, z) => compareByDepth(z, a))) {
    const cfg = getBuildingConfig(b.configId);
    const r = cfg && spriteRect(camera, cw, ch, b, cfg);
    if (!r || sx < r.x || sy < r.y || sx >= r.x + r.w || sy >= r.y + r.h)
      continue;
    probe.clearRect(0, 0, 1, 1);
    probe.drawImage(
      r.img,
      -Math.floor(((sx - r.x) / r.w) * r.img.naturalWidth),
      -Math.floor(((sy - r.y) / r.h) * r.img.naturalHeight),
    );
    if (probe.getImageData(0, 0, 1, 1).data[3] > 20) return b;
  }
  return null;
}

export function drawCropSprite(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  cw: number,
  ch: number,
  b: WorldBuilding,
  cfg: BuildingConfig,
): boolean {
  if (!b.cropId) return false;
  const stage = getPlotStage(b);
  const keys = [`plot.${stage}.${b.cropId}`];
  if (stage === "planted") keys.push("seeds");
  const r = spriteRect(camera, cw, ch, b, cfg, keys);
  if (!r) return false;
  ctx.drawImage(r.img, r.x, r.y, r.w, r.h);
  return true;
}

export function drawFruitSprite(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  cw: number,
  ch: number,
  b: WorldBuilding,
  cfg: BuildingConfig,
): boolean {
  const r = spriteRect(camera, cw, ch, b, cfg, [`${b.configId}.fruit`]);
  if (!r) return false;
  ctx.drawImage(r.img, r.x, r.y, r.w, r.h);
  return true;
}

export function drawGhostSprite(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  cw: number,
  ch: number,
  gx: number,
  gy: number,
  cfg: BuildingConfig,
  valid: boolean,
): boolean {
  const b: WorldBuilding = { id: "ghost", configId: cfg.id, gx, gy };
  if (cfg.kind === "plot") b.stage = "unplowed";
  const r = spriteRect(camera, cw, ch, b, cfg);
  if (!r) return false;

  // площадка под зданием: можно или нельзя
  ctx.beginPath();
  for (const [x, y] of [
    [gx, gy],
    [gx + cfg.width, gy],
    [gx + cfg.width, gy + cfg.height],
    [gx, gy + cfg.height],
  ]) {
    const world = gridToWorld(x, y);
    const p = camera.worldToScreen(world.x, world.y, cw, ch);
    ctx.lineTo(p.sx, p.sy);
  }
  ctx.closePath();
  ctx.fillStyle = valid ? "rgba(80,220,120,0.45)" : "rgba(230,80,80,0.45)";
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.7;
  ctx.drawImage(r.img, r.x, r.y, r.w, r.h);
  ctx.restore();
  return true;
}
