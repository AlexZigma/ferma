let menu: HTMLElement | null = null;

export interface MenuItem {
  label: string;
  confirm?: string; // если задано, нужен второй клик
  action: () => void;
}

export function closeContextMenu(): void {
  menu?.remove();
  menu = null;
}

export function openContextMenu(
  x: number,
  y: number,
  title: string,
  items: MenuItem[],
): void {
  closeContextMenu();
  menu = document.createElement("div");
  menu.className = "context-menu";
  menu.textContent = title;
  for (const item of items) {
    const button = document.createElement("button");
    button.textContent = item.label;
    let armed = !item.confirm;
    button.onclick = () => {
      if (!armed) {
        armed = true;
        button.textContent = item.confirm!;
        return;
      }
      item.action();
      closeContextMenu();
    };
    menu.append(button);
  }
  document.body.append(menu);
  // не даём меню выйти за край окна
  menu.style.left = `${Math.min(x, window.innerWidth - menu.offsetWidth - 8)}px`;
  menu.style.top = `${Math.min(y, window.innerHeight - menu.offsetHeight - 8)}px`;
}

window.addEventListener(
  "mousedown",
  (e) => {
    if (menu && !menu.contains(e.target as Node)) closeContextMenu();
  },
  true,
);
window.addEventListener("wheel", closeContextMenu);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeContextMenu();
});
