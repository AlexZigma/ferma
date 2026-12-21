export type StoredPlotStage = "unplowed" | "plowed" | "planted";

export interface WorldBuilding {
  id: string;
  configId: string;
  gx: number;
  gy: number;
  stage?: StoredPlotStage;
  cropId?: string;
  plantedAt?: number;
  recipeId?: string;
  craftStartedAt?: number;
  animalId?: string;
  fedAt?: number;
}

export interface PlacementState {
  configId: string;
}
