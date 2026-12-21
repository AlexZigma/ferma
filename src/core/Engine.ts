import { getBuildingConfig } from "../data/buildings";
import { GameStore } from "../state/GameStore";
import { WorldBuilding } from "../state/types";
import {
  getAnimalHint,
  getAnimalStage,
  getAnimalVisualConfig,
} from "../systems/AnimalSystem";
import {
  getFactoryHint,
  getFactoryStage,
  getFactoryVisualConfig,
} from "../systems/FactorySystem";
import {
  getPlotHint,
  getPlotStage,
  getPlotVisualConfig,
} from "../systems/PlotSystem";
import { AnimalPanelHandle, createAnimalPanel } from "../ui/AnimalPanel";
import { createBottomBar } from "../ui/BottomBar";
import {
  createInventoryPanel,
  InventoryPanelHandle,
} from "../ui/InventoryPanel";
import { createRecipePanel, RecipePanelHandle } from "../ui/RecipePanel";
import { createShopPanel, ShopPanelHandle } from "../ui/ShopPanel";
import { createTopBar } from "../ui/TopBar";
import { Camera } from "./Camera";
import { HoverHint } from "./HoverHint";
import { attachInputHandlers } from "./InputHandler";
import { HoverTile, PlacementPreview, Renderer } from "./Renderer";
import { findBuildingAtGrid } from "./buildingHitTest";
import { gridToWorld, worldToGrid } from "./iso";

export class Engine {
  private canvas: HTMLCanvasElement;
  private camera: Camera;
  private renderer: Renderer;
  private store: GameStore;

  private shop!: ShopPanelHandle;
  private recipePanel!: RecipePanelHandle;
  private inventoryPanel!: InventoryPanelHandle;
  private animalPanel!: AnimalPanelHandle;

  private running = false;
  private mouseScreen = { x: -1, y: -1 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.camera = new Camera();
    this.renderer = new Renderer(canvas, this.camera);
    this.store = new GameStore();

    this.attachInput();
    this.attachUI();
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
    const cw = this.canvas.clientWidth || window.innerWidth;
    const ch = this.canvas.clientHeight || window.innerHeight;

    let hover: HoverTile | null = null;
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

      if (gx >= 0 && gx < this.store.mapSize && gy >= 0 && gy < this.store.mapSize) {
        hover = { gx, gy };

        if (this.store.placement) {
          const cfg = getBuildingConfig(this.store.placement.configId);
          if (cfg) {
            const offX = Math.floor((cfg.width - 1) / 2);
            const offY = Math.floor((cfg.height - 1) / 2);
            const px = gx - offX;
            const py = gy - offY;
            const valid = this.store.canPlaceAt(cfg.id, px, py, this.store.mapSize);
            ghost = { gx: px, gy: py, config: cfg, valid };
          }
        } else {
          const b = findBuildingAtGrid(this.store.buildings, gx, gy);
          if (b) hint = this.computeHint(b);
        }
      }
    }

    this.renderer.render(
      this.store.mapSize,
      this.store.buildings,
      hover,
      ghost,
      hint,
    );
  }

  private computeHint(b: WorldBuilding): HoverHint | null {
    const baseCfg = getBuildingConfig(b.configId);
    if (!baseCfg) return null;

    let h: { icon: string; label: string } | null = null;
    let visualHeight = baseCfg.visualHeight;

    if (baseCfg.kind === "plot") {
      const s = getPlotStage(b);
      h = getPlotHint(s, this.store.selectedSeed !== null);
      visualHeight = getPlotVisualConfig(s, baseCfg).visualHeight;
    } else if (baseCfg.kind === "factory") {
      const s = getFactoryStage(b);
      h = getFactoryHint(s);
      visualHeight = getFactoryVisualConfig(s, baseCfg).visualHeight;
    } else if (baseCfg.kind === "pen") {
      const s = getAnimalStage(b);
      h = getAnimalHint(s);
      visualHeight = getAnimalVisualConfig(s, baseCfg).visualHeight;
    } else {
      return null;
    }

    if (!h) return null;

    const center = gridToWorld(
      b.gx + baseCfg.width / 2,
      b.gy + baseCfg.height / 2,
    );
    return {
      worldX: center.x,
      worldY: center.y - visualHeight - 30,
      icon: h.icon,
      label: h.label,
    };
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
        this.recipePanel?.close();
        this.animalPanel?.close();
      },
    });
  }

  private handleClick(sx: number, sy: number): void {
    const cw = this.canvas.clientWidth || window.innerWidth;
    const ch = this.canvas.clientHeight || window.innerHeight;

    const world = this.camera.screenToWorld(sx, sy, cw, ch);
    const grid = worldToGrid(world.x, world.y);
    const gx = Math.floor(grid.x);
    const gy = Math.floor(grid.y);

    if (gx < 0 || gx >= this.store.mapSize || gy < 0 || gy >= this.store.mapSize) return;

    if (this.store.placement) {
      const cfg = getBuildingConfig(this.store.placement.configId);
      if (!cfg) return;
      const offX = Math.floor((cfg.width - 1) / 2);
      const offY = Math.floor((cfg.height - 1) / 2);
      this.store.tryPlaceAt(gx - offX, gy - offY, this.store.mapSize);
      return;
    }

    const b = findBuildingAtGrid(this.store.buildings, gx, gy);
    if (!b) return;
    const baseCfg = getBuildingConfig(b.configId);
    if (!baseCfg) return;
    if (baseCfg.kind === "plot") this.handlePlotClick(b);
    else if (baseCfg.kind === "factory") this.handleFactoryClick(b);
    else if (baseCfg.kind === "pen") this.handlePenClick(b);
  }

  private handlePlotClick(b: WorldBuilding): void {
    const stage = getPlotStage(b);
    if (stage === "unplowed") {
      this.store.plowPlot(b.id);
    } else if (stage === "plowed") {
      if (this.store.selectedSeed)
        this.store.plantSeed(b.id, this.store.selectedSeed);
      else this.shop.open();
    } else if (stage === "ready") {
      this.store.harvestPlot(b.id);
    }
  }

  private handleFactoryClick(b: WorldBuilding): void {
    const stage = getFactoryStage(b);
    if (stage === "idle") {
      this.shop.close();
      this.animalPanel.close();
      this.recipePanel.openFor(b.id, b.configId);
    } else if (stage === "ready") {
      this.store.collectCraft(b.id);
    }
  }

  private handlePenClick(b: WorldBuilding): void {
    const stage = getAnimalStage(b);
    if (stage === "empty") {
      this.shop.close();
      this.recipePanel.close();
      this.animalPanel.openFor(b.id, b.configId);
    } else if (stage === "hungry") {
      this.store.feedAnimal(b.id);
    } else if (stage === "ready") {
      this.store.collectAnimal(b.id);
    }
  }

  private attachUI(): void {
    document.body.appendChild(createTopBar(this.store));
    this.shop = createShopPanel(this.store);
    this.recipePanel = createRecipePanel(this.store);
    this.inventoryPanel = createInventoryPanel(this.store);
    this.animalPanel = createAnimalPanel(this.store);
    document.body.appendChild(this.shop.root);
    document.body.appendChild(this.recipePanel.root);
    document.body.appendChild(this.inventoryPanel.root);
    document.body.appendChild(this.animalPanel.root);
    document.body.appendChild(
      createBottomBar(
        this.store,
        () => {
          if (this.store.placement) this.store.cancelPlacement();
          this.recipePanel.close();
          this.animalPanel.close();
          this.shop.toggle();
        },
        () => this.inventoryPanel.toggle(),
      ),
    );
  }
}
