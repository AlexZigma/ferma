import { SURFACES } from "../data/surfaces";
import type { Camera } from "../engine/Camera";
import { gridToWorld } from "../engine/iso";
import { getSprite } from "./sprites";

const R = 0.4; // радиус скругления в долях клетки

export function drawSurfaces(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  map: Record<string, string>,
  size: number,
  cw: number,
  ch: number,
): void {
  const at = (x: number, y: number) => map[`${x},${y}`];
  const screen = (x: number, y: number) => {
    const w = gridToWorld(x, y);
    return camera.worldToScreen(w.x, w.y, cw, ch);
  };
  // контур строится в координатах клетки 0..1 и ложится на ромб
  const shape = (gx: number, gy: number, id: string, build: () => void) => {
    const o = screen(gx, gy),
      a = screen(gx + 1, gy),
      b = screen(gx, gy + 1);
    ctx.save();
    ctx.transform(
      a.sx - o.sx,
      a.sy - o.sy,
      b.sx - o.sx,
      b.sy - o.sy,
      o.sx,
      o.sy,
    );
    ctx.beginPath();
    build();
    ctx.restore();
    const img = getSprite(`surface.${id}`);
    if (img) {
      const left = screen(gx, gy + 1),
        bottom = screen(gx + 1, gy + 1);
      ctx.save();
      ctx.clip();
      ctx.drawImage(img, left.sx, o.sy, a.sx - left.sx, bottom.sy - o.sy);
      ctx.restore();
    } else {
      ctx.fillStyle = ctx.strokeStyle =
        SURFACES.find((s) => s.id === id)?.color ?? "#888";
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke(); // закрывает щели
    }
  };

  for (let gy = 0; gy < size; gy++) {
    for (let gx = 0; gx < size; gx++) {
      const id = at(gx, gy);
      if (id) {
        // угол круглый, только если с обеих его сторон нет такого же покрытия
        const r = (dx: number, dy: number) =>
          at(gx + dx, gy) === id || at(gx, gy + dy) === id ? 0 : R;
        shape(gx, gy, id, () =>
          ctx.roundRect(0, 0, 1, 1, [r(-1, -1), r(1, -1), r(1, 1), r(-1, 1)]),
        );
        continue;
      }
      // внутренние углы поворотов на клетке травы
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const side = at(gx + (u ? 1 : -1), gy);
        if (!side || side !== at(gx, gy + (v ? 1 : -1))) continue;
        shape(gx, gy, side, () => {
          ctx.moveTo(u, v);
          ctx.lineTo(u + (u ? -R : R), v);
          ctx.quadraticCurveTo(u, v, u, v + (v ? -R : R));
          ctx.closePath();
        });
      }
    }
  }
}
