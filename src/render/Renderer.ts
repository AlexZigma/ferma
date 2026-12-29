import { getAnimalConfig } from "../data/animals";
import { BuildingConfig, getBuildingConfig } from "../data/buildings";
import { getItemConfig } from "../data/items";
import { getPlantConfig } from "../data/plants";
import { WorldBuilding } from "../state/types";
import { getAnimalStage, getAnimalVisualConfig } from "../systems/animals/AnimalSystem";
import {
  getFactoryStage,
  getFactoryVisualConfig,
} from "../systems/factories/FactorySystem";
import { getPlantStage } from "../systems/plants/PlantSystem";
import { getPlotStage, getPlotVisualConfig } from "../systems/plots/PlotSystem";
import { drawAction } from "./actionOverlay";
import { drawFarmer } from "./farmerSprite";
import { getFarmer } from "../systems/farmer/farmer";
import { compareByDepth } from "./buildingHitTest";
import {
  drawBuildingSprite,
  drawCropSprite,
  drawFruitSprite,
  drawGhostSprite,
} from "./buildingSprite";
import { drawBuilding } from "./BuildingVisuals";
import { Camera } from "../engine/Camera";
import { drawSurfaces } from "./drawSurfaces";
import { drawHoverHint, HoverHint } from "./HoverHint";
import { gridToWorld } from "../engine/iso";
import { drawProgressBar } from "./ProgressBars";
import { drawTile } from "./tiles";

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
  hovered: WorldBuilding | null = null;
  surfaces: Record<string, string> = {};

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
    ghost: PlacementPreview | null,
    hint: HoverHint | null,
  ): void {
    const ctx = this.ctx;
    const cw = this.canvas.clientWidth || window.innerWidth;
    const ch = this.canvas.clientHeight || window.innerHeight;

    ctx.fillStyle = "#2B811E";
    ctx.fillRect(0, 0, cw, ch);

    for (let gy = 0; gy < mapSize; gy++) {
      for (let gx = 0; gx < mapSize; gx++) {
        drawTile(ctx, this.camera, gx, gy, cw, ch);
      }
    }

    drawSurfaces(ctx, this.camera, this.surfaces, mapSize, cw, ch);

    const sorted = [...buildings].sort(compareByDepth);
    const farmer = getFarmer(mapSize);
    let farmerDrawn = false;
    const drawFarmerOnce = () => {
      if (farmerDrawn) return;
      farmerDrawn = true;
      drawFarmer(ctx, this.camera, cw, ch, farmer);
    };
    for (const b of sorted) {
      const baseCfg = getBuildingConfig(b.configId);
      if (!baseCfg) continue;
      if (b.gx + b.gy + (baseCfg.width + baseCfg.height) / 2 > farmer.gx + farmer.gy)
        drawFarmerOnce();
      const cfg = this.getVisualConfigFor(b, baseCfg);
      if (
        !drawBuildingSprite(
          ctx,
          this.camera,
          cw,
          ch,
          b,
          baseCfg,
          b.id === this.hovered?.id,
        )
      ) {
        drawBuilding(ctx, this.camera, cw, ch, {
          gx: b.gx,
          gy: b.gy,
          config: cfg,
        });
      }
      const plant = getPlantConfig(b.configId);
      if (
        plant &&
        getPlantStage(b) === "ripe" &&
        !drawFruitSprite(ctx, this.camera, cw, ch, b, baseCfg)
      ) {
        this.drawEmoji(ctx, b, cfg, plant.icon, cw, ch); // заглушка
      }
      if (baseCfg.kind === "pen" && b.animalId) {
        const icon = getAnimalConfig(b.animalId)?.icon;
        if (icon) this.drawEmoji(ctx, b, cfg, icon, cw, ch);
      }
      if (b.cropId && !drawCropSprite(ctx, this.camera, cw, ch, b, baseCfg)) {
        const icon = getItemConfig(b.cropId)?.icon;
        if (icon) this.drawEmoji(ctx, b, cfg, icon, cw, ch);
      }
    }

    drawFarmerOnce();

    // Отдельным проходом, чтобы соседние здания не перекрывали бары.
    for (const b of sorted) {
      const base = getBuildingConfig(b.configId);
      if (!base) continue;
      const cfg = this.getVisualConfigFor(b, base);
      drawProgressBar(ctx, this.camera, cw, ch, b, cfg);
      drawAction(ctx, this.camera, cw, ch, b, cfg);
    }

    if (
      ghost &&
      !drawGhostSprite(
        ctx,
        this.camera,
        cw,
        ch,
        ghost.gx,
        ghost.gy,
        ghost.config,
        ghost.valid,
      )
    ) {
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

  private drawEmoji(
    ctx: CanvasRenderingContext2D,
    b: WorldBuilding,
    cfg: BuildingConfig,
    icon: string,
    cw: number,
    ch: number,
  ): void {
    const center = gridToWorld(b.gx + cfg.width / 2, b.gy + cfg.height / 2);
    const s = this.camera.worldToScreen(center.x, center.y, cw, ch);
    const y = s.sy - cfg.visualHeight * this.camera.zoom - 2;
    const size = Math.max(14, Math.round(22 * this.camera.zoom));
    ctx.save();
    ctx.font = `${size}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(icon, s.sx, y);
    ctx.restore();
  }
}
