export const MIN_ZOOM = 0.4;
export const MAX_ZOOM = 2.2;

export interface WorldPoint {
  x: number;
  y: number;
}

export interface ScreenPoint {
  sx: number;
  sy: number;
}

export class Camera {
  /** Мировая точка, которая отображается в центре экрана. */
  x = 0;
  y = 512;
  zoom = 1;

  worldToScreen(wx: number, wy: number, cw: number, ch: number): ScreenPoint {
    return {
      sx: (wx - this.x) * this.zoom + cw / 2,
      sy: (wy - this.y) * this.zoom + ch / 2,
    };
  }

  screenToWorld(sx: number, sy: number, cw: number, ch: number): WorldPoint {
    return {
      x: (sx - cw / 2) / this.zoom + this.x,
      y: (sy - ch / 2) / this.zoom + this.y,
    };
  }

  panBy(dxScreen: number, dyScreen: number): void {
    this.x -= dxScreen / this.zoom;
    this.y -= dyScreen / this.zoom;
  }

  zoomAt(sx: number, sy: number, factor: number, cw: number, ch: number): void {
    const before = this.screenToWorld(sx, sy, cw, ch);
    this.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, this.zoom * factor));
    const after = this.screenToWorld(sx, sy, cw, ch);
    this.x += before.x - after.x;
    this.y += before.y - after.y;
  }
}
