import { getAnimalConfig } from "../data/animals";
import { BuildingConfig, getBuildingConfig } from "../data/buildings";
import { WorldBuilding } from "../state/types";
import { getAnimalStage, getAnimalVisualConfig } from "../systems/AnimalSystem";
import {
  getFactoryStage,
  getFactoryVisualConfig,
} from "../systems/FactorySystem";
import { getPlotStage, getPlotVisualConfig } from "../systems/PlotSystem";
import { drawBuilding } from "./BuildingVisuals";
import { Camera } from "./Camera";
import { drawHoverHint, HoverHint } from "./HoverHint";
import { drawProgressBar } from "./ProgressBars";
import { compareByDepth } from "./buildingHitTest";
import { gridToWorld, TILE_HEIGHT, TILE_WIDTH } from "./iso";

export interface HoverTile {
  gx: number;
  gy: number;
}

export interface PlacementPreview {
  gx: number;
  gy: number;
  config: BuildingConfig;
  valid: boolean;
}

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private camera: Camera;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, camera: Camera) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    this.ctx = ctx;
    this.camera = camera;
  }

  resize(): void {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render(
    mapSize: number,
    buildings: WorldBuilding[],
    hover: HoverTile | null,
    ghost: PlacementPreview | null,
    hint: HoverHint | null,
  ): void {
    const ctx = this.ctx;
    const cw = this.canvas.clientWidth || window.innerWidth;
    const ch = this.canvas.clientHeight || window.innerHeight;

    ctx.fillStyle = "#1a1f2e";
    ctx.fillRect(0, 0, cw, ch);

    for (let gy = 0; gy < mapSize; gy++) {
      for (let gx = 0; gx < mapSize; gx++) {
        this.drawTile(gx, gy, cw, ch);
      }
    }

    if (hover && !ghost) {
      this.drawTileHighlight(
        hover.gx,
        hover.gy,
        cw,
        ch,
        "rgba(120,220,160,0.30)",
      );
    }

    const sorted = [...buildings].sort(compareByDepth);
    for (const b of sorted) {
      const baseCfg = getBuildingConfig(b.configId);
      if (!baseCfg) continue;
      const cfg = this.getVisualConfigFor(b, baseCfg);
      drawBuilding(ctx, this.camera, cw, ch, {
        gx: b.gx,
        gy: b.gy,
        config: cfg,
      });
      if (baseCfg.kind === "pen" && b.animalId) {
        this.drawAnimalEmoji(ctx, b, cfg, cw, ch);
      }
    }

    // Отдельным проходом, чтобы соседние здания не перекрывали бары.
    for (const b of sorted) {
      const base = getBuildingConfig(b.configId);
      if (!base) continue;
      const cfg = this.getVisualConfigFor(b, base);
      drawProgressBar(ctx, this.camera, cw, ch, b, cfg);
    }

    if (ghost) {
      const tinted: BuildingConfig = {
        ...ghost.config,
        topColor: ghost.valid
          ? "rgba(120,220,140,0.65)"
          : "rgba(220,120,120,0.65)",
        sideColor: ghost.valid
          ? "rgba(90,170,110,0.55)"
          : "rgba(170,90,90,0.55)",
        sideColorDark: ghost.valid
          ? "rgba(60,120,80,0.55)"
          : "rgba(120,60,60,0.55)",
      };
      drawBuilding(ctx, this.camera, cw, ch, {
        gx: ghost.gx,
        gy: ghost.gy,
        config: tinted,
        alpha: 1,
      });
    }

    if (hint && !ghost) {
      drawHoverHint(ctx, this.camera, cw, ch, hint);
    }
  }

  private getVisualConfigFor(
    b: WorldBuilding,
    base: BuildingConfig,
  ): BuildingConfig {
    if (b.configId === "plot")
      return getPlotVisualConfig(getPlotStage(b), base);
    if (base.kind === "factory")
      return getFactoryVisualConfig(getFactoryStage(b), base);
    if (base.kind === "pen")
      return getAnimalVisualConfig(getAnimalStage(b), base);
    return base;
  }

  private drawAnimalEmoji(
    ctx: CanvasRenderingContext2D,
    b: WorldBuilding,
    cfg: BuildingConfig,
    cw: number,
    ch: number,
  ): void {
    if (!b.animalId) return;
    const animal = getAnimalConfig(b.animalId);
    if (!animal) return;
    const center = gridToWorld(b.gx + cfg.width / 2, b.gy + cfg.height / 2);
    const s = this.camera.worldToScreen(center.x, center.y, cw, ch);
    const y = s.sy - cfg.visualHeight * this.camera.zoom - 2;
    const size = Math.max(14, Math.round(22 * this.camera.zoom));
    ctx.save();
    ctx.font = `${size}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(animal.icon, s.sx, y);
    ctx.restore();
  }

  private drawTile(gx: number, gy: number, cw: number, ch: number): void {
    const corners = this.tileCorners(gx, gy, cw, ch);
    const ctx = this.ctx;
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

  private drawTileHighlight(
    gx: number,
    gy: number,
    cw: number,
    ch: number,
    fill: string,
  ): void {
    const corners = this.tileCorners(gx, gy, cw, ch);
    const ctx = this.ctx;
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

  private tileCorners(
    gx: number,
    gy: number,
    cw: number,
    ch: number,
  ): { sx: number; sy: number }[] {
    const top = gridToWorld(gx, gy);
    const cam = this.camera;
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
}
