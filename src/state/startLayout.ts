import { BUILDINGS } from "../data/buildings";
import { CROPS } from "../data/crops";
import { WorldBuilding } from "./types";

/** true: культуры сразу созрели; false: только что посажены. */
const START_RIPE = true;

/** Грядки 3×3 с каждой культурой, по пять в ряд. */
function createCropPlots(): WorldBuilding[] {
  return CROPS.slice(0, 10).map((crop, i) => ({
    id: `b_${i + 1}`,
    configId: "plot",
    gx: (i % 5) * 3,
    gy: Math.floor(i / 5) * 3,
    stage: "planted",
    cropId: crop.id,
    plantedAt: Date.now() - (START_RIPE ? crop.growTimeSec * 1000 : 0),
  }));
}

/** Все здания по одному, рядами с зазором в клетку. */
export function createStartBuildings(mapSize: number): WorldBuilding[] {
  let gx = 1;
  const plots = createCropPlots();
  let gy = 7;
  let rowHeight = 0;
  const others = BUILDINGS.filter((cfg) => cfg.kind !== "plot").map(
    (cfg, i) => {
      if (gx + cfg.width > mapSize) {
        gx = 1;
        gy += rowHeight + 1;
        rowHeight = 0;
      }
      const b: WorldBuilding = {
        id: `b_${plots.length + i + 1}`,
        configId: cfg.id,
        gx,
        gy,
      };
      gx += cfg.width + 1;
      rowHeight = Math.max(rowHeight, cfg.height);
      return b;
    },
  );
  return [...plots, ...others];
}
