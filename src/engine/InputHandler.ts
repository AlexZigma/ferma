const DRAG_THRESHOLD = 5;

export interface InputCallbacks {
  onMouseMove: (sx: number, sy: number) => void;
  onPan: (dx: number, dy: number) => void;
  onZoom: (sx: number, sy: number, factor: number) => void;
  onClick: (sx: number, sy: number) => void;
  onCancel: () => void;
  onContext: (clientX: number, clientY: number) => void;
}

export function attachInputHandlers(
  canvas: HTMLCanvasElement,
  cb: InputCallbacks,
): void {
  let isDragging = false;
  let dragMoved = false;
  let dragStart = { x: 0, y: 0 };

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  canvas.addEventListener("mousedown", (e) => {
    if (e.button === 2) {
      cb.onContext(e.clientX, e.clientY);
      return;
    }
    if (e.button !== 0) return;
    e.preventDefault();
    isDragging = true;
    dragMoved = false;
    dragStart = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    cb.onMouseMove(e.clientX - rect.left, e.clientY - rect.top);

    if (!isDragging) return;

    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (!dragMoved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      dragMoved = true;
    }
    if (dragMoved) {
      cb.onPan(e.movementX, e.movementY);
    }
  });

  window.addEventListener("mouseup", (e) => {
    if (!isDragging) return;
    const wasClick = !dragMoved && e.button === 0;
    isDragging = false;
    if (wasClick) {
      const rect = canvas.getBoundingClientRect();
      cb.onClick(e.clientX - rect.left, e.clientY - rect.top);
    }
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
      cb.onZoom(sx, sy, factor);
    },
    { passive: false },
  );

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cb.onCancel();
  });
}
