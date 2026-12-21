export const TILE_WIDTH = 128;
export const TILE_HEIGHT = 64;
export const MAP_SIZE = 16;

export interface Point {
  x: number;
  y: number;
}

/**
 * (gx, gy) — координата ВЕРХНЕГО угла тайла в изометрии.
 * Центр тайла находится в gridToWorld(gx + 0.5, gy + 0.5).
 */
export function gridToWorld(gx: number, gy: number): Point {
  return {
    x: (gx - gy) * (TILE_WIDTH / 2),
    y: (gx + gy) * (TILE_HEIGHT / 2),
  };
}

/**
 * Обратное преобразование. Возвращает ДРОБНЫЕ координаты сетки;
 * тайл под точкой = (Math.floor(tx), Math.floor(ty)).
 */
export function worldToGrid(wx: number, wy: number): Point {
  return {
    x: wx / TILE_WIDTH + wy / TILE_HEIGHT,
    y: wy / TILE_HEIGHT - wx / TILE_WIDTH,
  };
}
