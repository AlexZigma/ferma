import { getBuildingConfig } from "../../data/buildings";
import { SURFACES } from "../../data/surfaces";
import type { GameStore } from "../../state/GameStore";

export function startBrush(this: GameStore, id: string): void {
  this.brush = id;
  this.placement = null;
  this.selectedSeed = null;
  this.emit();
}

export function paint(this: GameStore, gx: number, gy: number): void {
  const surface = SURFACES.find((x) => x.id === this.brush);
  const key = `${gx},${gy}`;
  if (!surface || (this.surfaces[key] ?? "grass") === surface.id) return;
  const occupied = this.buildings.some((b) => {
    const c = getBuildingConfig(b.configId);
    return (
      c &&
      gx >= b.gx &&
      gx < b.gx + c.width &&
      gy >= b.gy &&
      gy < b.gy + c.height
    );
  });
  if (occupied || this[surface.currency] < surface.cost) return;
  this[surface.currency] -= surface.cost;
  if (surface.id === "grass") delete this.surfaces[key];
  else this.surfaces[key] = surface.id;
  this.commit();
}
