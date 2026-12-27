import "../style-modal.css";

export interface ModalTab {
  label: string;
  sub?: ModalTab[];
  render?: () => HTMLElement[];
}

let current: { id: string; root: HTMLElement; draw: () => void } | null = null;

export function el(tag: string, className = "", text = ""): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

export function closeModal(): void {
  current?.root.remove();
  current = null;
}
export const isModalOpen = (id: string): boolean => current?.id === id;
export const refreshModal = (): void => current?.draw();

export function openModal(
  id: string,
  title: string,
  tabs: ModalTab[],
  headerExtra?: HTMLElement,
): void {
  closeModal();
  const root = el("div", "modal-backdrop");
  const win = el("div", "modal");
  const head = el("div", "modal-header");
  const titleNode = el("span", "modal-title", title);
  const close = el("button", "modal-close", "×");

  const tabBar = el("div", "modal-tabs");
  const subBar = el("div", "modal-subtabs");
  const body = el("div", "modal-body");
  let active = 0;
  let activeSub = 0;

  const buttons = (
    list: ModalTab[],
    selected: number,
    pick: (i: number) => void,
  ) =>
    list.map((t, i) => {
      const b = el("button", i === selected ? "active" : "", t.label);
      b.onclick = () => {
        pick(i);
        draw();
      };
      return b;
    });

  const draw = (): void => {
    const tab = tabs[active];
    const scroll = body.scrollTop;
    tabBar.replaceChildren(
      ...(tabs.length > 1
        ? buttons(tabs, active, (i) => {
            active = i;
            activeSub = 0;
          })
        : []),
    );
    subBar.replaceChildren(
      ...buttons(tab.sub ?? [], activeSub, (i) => {
        activeSub = i;
      }),
    );
    body.replaceChildren(...((tab.sub?.[activeSub] ?? tab).render?.() ?? []));
    body.scrollTop = scroll;
  };

  close.onclick = closeModal;
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
  head.append(titleNode);
  if (headerExtra) head.append(headerExtra);
  head.append(close);

  win.append(head, tabBar, subBar, body);
  root.append(win);
  document.body.append(root);
  current = { id, root, draw };
  draw();
}

export function notify(title: string, text: string): void {
  openModal("notice", title, [
    { label: "", render: () => [el("p", "modal-text", text)] },
  ]);
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});
