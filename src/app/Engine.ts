import { handleBuildingClick } from "./clicks";
import { computeHint } from "./hint";
import { createPanels, Panels } from "./panels";
import { getBuildingConfig } from "../data/buildings";
import { GameStore } from "../state/GameStore";
import { updateQueue } from "../systems/actionQueue";
import { updateFarmer } from "../systems/farmer/farmer";
import { getRefund } from "../systems/field/placement";
import { openContextMenu } from "../ui/ContextMenu";
import { Camera } from "../engine/Camera";
import { HoverHint } from "../render/HoverHint";
import { attachInputHandlers } from "../engine/InputHandler";
import { PlacementPreview, Renderer } from "../render/Renderer";
import { findBuildingAtGrid } from "../render/buildingHitTest";
import { findSpriteAt } from "../render/buildingSprite";
import { worldToGrid } from "../engine/iso";

export class Engine {
  private canvas: HTMLCanvasElement;
  private camera: Camera;
  private renderer: Renderer;
  private store: GameStore;

  private ui: Panels;

  private running = false;
  private mouseScreen = { x: -1, y: -1 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.camera = new Camera();
    this.renderer = new Renderer(canvas, this.camera);
    this.store = new GameStore();

    this.attachInput();
    this.ui = createPanels(this.store);
    window.addEventListener("resize", () => this.renderer.resize());
  }

  start(): void {
    this.running = true;
    this.renderer.resize();
    requestAnimationFrame(() => this.loop());
  }

  private loop(): void {
    if (!this.running) return;
    this.render();
    requestAnimationFrame(() => this.loop());
  }

  private render(): void {
    this.renderer.surfaces = this.store.surfaces;

    updateQueue();
    updateFarmer(this.store.buildings);
    this.renderer.hovered = null;

    const cw = this.canvas.clientWidth || window.innerWidth;
    const ch = this.canvas.clientHeight || window.innerHeight;

    let ghost: PlacementPreview | null = null;
    let hint: HoverHint | null = null;

    if (this.mouseScreen.x >= 0 && this.mouseScreen.y >= 0) {
      const world = this.camera.screenToWorld(
        this.mouseScreen.x,
        this.mouseScreen.y,
        cw,
        ch,
      );
      const grid = worldToGrid(world.x, world.y);
      const gx = Math.floor(grid.x);
      const gy = Math.floor(grid.y);

      if (
        gx >= 0 &&
        gx < this.store.mapSize &&
        gy >= 0 &&
        gy < this.store.mapSize
      ) {
        if (this.store.placement) {
          const cfg = getBuildingConfig(this.store.placement.configId);
          if (cfg) {
            const offX = Math.floor((cfg.width - 1) / 2);
            const offY = Math.floor((cfg.height - 1) / 2);
            const px = gx - offX;
            const py = gy - offY;
            const valid = this.store.canPlaceAt(
              cfg.id,
              px,
              py,
              this.store.mapSize,
            );
            ghost = { gx: px, gy: py, config: cfg, valid };
          }
        } else if (!this.store.brush) {
          const b =
            findSpriteAt(
              this.camera,
              cw,
              ch,
              this.store.buildings,
              this.mouseScreen.x,
              this.mouseScreen.y,
            ) ?? findBuildingAtGrid(this.store.buildings, gx, gy);
          this.renderer.hovered = b;
          if (b) hint = computeHint(this.store, b);
        }
      }
    }

    this.renderer.render(
      this.store.mapSize,
      this.store.buildings,
      ghost,
      hint,
    );
  }

  private attachInput(): void {
    attachInputHandlers(this.canvas, {
      onMouseMove: (sx, sy) => {
        this.mouseScreen = { x: sx, y: sy };
      },
      onPan: (dx, dy) => this.camera.panBy(dx, dy),
      onZoom: (sx, sy, factor) => {
        this.camera.zoomAt(
          sx,
          sy,
          factor,
          this.canvas.clientWidth,
          this.canvas.clientHeight,
        );
      },
      onClick: (sx, sy) => this.handleClick(sx, sy),
      onCancel: () => {
        this.store.cancelPlacement();
        this.store.selectSeed(null);
        this.ui.recipePanel.close();
        this.ui.animalPanel.close();
      },
      onContext: (x, y) => this.showMenu(x, y),
    });
  }

  private handleClick(sx: number, sy: number): void {
    const cw = this.canvas.clientWidth || window.innerWidth;
    const ch = this.canvas.clientHeight || window.innerHeight;

    const world = this.camera.screenToWorld(sx, sy, cw, ch);
    const grid = worldToGrid(world.x, world.y);
    const gx = Math.floor(grid.x);
    const gy = Math.floor(grid.y);

    if (
      gx < 0 ||
      gx >= this.store.mapSize ||
      gy < 0 ||
      gy >= this.store.mapSize
    )
      return;

    if (this.store.brush) {
      this.store.paint(gx, gy);
      return;
    }

    if (this.store.placement) {
      const cfg = getBuildingConfig(this.store.placement.configId);
      if (!cfg) return;
      const offX = Math.floor((cfg.width - 1) / 2);
      const offY = Math.floor((cfg.height - 1) / 2);
      this.store.tryPlaceAt(gx - offX, gy - offY, this.store.mapSize);
      return;
    }

    const b =
      this.renderer.hovered ?? findBuildingAtGrid(this.store.buildings, gx, gy);
    if (!b) return;
    handleBuildingClick(b, this.store, this.ui);
  }

  private showMenu(x: number, y: number): void {
    if (this.store.selectedSeed) {
      this.store.selectedSeed = null;
      this.store.emit();
      return;
    }
    if (this.store.placement || this.store.brush) {
      this.store.cancelPlacement();
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    const world = this.camera.screenToWorld(
      x - rect.left,
      y - rect.top,
      rect.width,
      rect.height,
    );
    const grid = worldToGrid(world.x, world.y);
    const b =
      this.renderer.hovered ??
      findBuildingAtGrid(
        this.store.buildings,
        Math.floor(grid.x),
        Math.floor(grid.y),
      );
    if (!b) return;
    const name = getBuildingConfig(b.configId)?.name ?? b.configId;
    openContextMenu(x, y, name, [
      {
        label: `Продать за 🪙 ${getRefund(b.configId)}`,
        confirm: "Точно продать?",
        action: () => this.store.sellBuilding(b.id),
      },
    ]);
  }
}
