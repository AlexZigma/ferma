import type { ActionType } from "../systems/actionQueue";

export type FarmerAnim = "idle" | "dig" | "gather";

export const FARMER_ACTIONS: Partial<Record<ActionType, FarmerAnim>> = {
  plow: "dig",
  harvest: "gather",
};

const anims: Record<FarmerAnim, { row: number; frames: number; fps: number }> = {
  idle: { row: 0, frames: 4, fps: 4 },
  dig: { row: 1, frames: 4, fps: 8 },
  gather: { row: 2, frames: 4, fps: 6 },
};

export const FARMER_SHEET = {
  src: "/farmer/farmer.png",
  frameW: 128,
  frameH: 128,
  drawHeight: 96,
  anims,
};