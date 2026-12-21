import { getItemConfig } from '../data/items';
import { GameStore } from '../state/GameStore';

export interface InventoryPanelHandle {
  root: HTMLElement;
  toggle: () => void;
  close: () => void;
}

export function createInventoryPanel(store: GameStore): InventoryPanelHandle {
  const root = document.createElement('div');
  root.className = 'inventory-panel hidden';

  const header = document.createElement('div');
  header.className = 'panel-header';
  const title = document.createElement('span');
  title.textContent = 'Склад';
  const closeBtn = document.createElement('button');
  closeBtn.textContent = '×';
  header.append(title, closeBtn);

  const list = document.createElement('div');
  list.className = 'panel-list';

  root.append(header, list);

  const render = (): void => {
    list.innerHTML = '';
    const entries = Object.entries(store.inventory).filter(([, qty]) => qty > 0);
    if (entries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'panel-empty';
      empty.textContent = 'Склад пуст';
      list.append(empty);
      return;
    }
    for (const [itemId, qty] of entries) {
      const cfg = getItemConfig(itemId);
      const row = document.createElement('div');
      row.className = 'inventory-row';
      row.innerHTML =
        `<span class="inventory-icon">${cfg?.icon ?? '?'}</span>` +
        `<span class="inventory-name">${cfg?.name ?? itemId}</span>` +
        `<span class="inventory-qty">×${qty}</span>`;
      list.append(row);
    }
  };

  const toggle = (): void => {
    if (root.classList.contains('hidden')) {
      render();
      root.classList.remove('hidden');
    } else {
      root.classList.add('hidden');
    }
  };

  const close = (): void => root.classList.add('hidden');

  closeBtn.addEventListener('click', close);

  store.subscribe(() => {
    if (!root.classList.contains('hidden')) render();
  });

  return { root, toggle, close };
}