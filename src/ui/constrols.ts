import "../style-ui.css";

export type UiColor = "" | "ui-orange" | "ui-red" | "ui-blue";

export function createButton(
  text: string,
  onClick: () => void,
  color: UiColor = "",
): HTMLButtonElement {
  const b = document.createElement("button");
  b.className = `ui ui-btn ${color}`;
  b.textContent = text;
  b.onclick = onClick;
  return b;
}

export function createSlider(
  min: number,
  max: number,
  value: number,
  onChange: (value: number) => void,
  color: UiColor = "",
): HTMLInputElement {
  const s = document.createElement("input");
  s.type = "range";
  s.className = `ui ui-slider ${color}`;
  s.min = String(min);
  s.max = String(max);
  s.value = String(value);
  s.oninput = () => onChange(Number(s.value));
  return s;
}

export function createToggle(
  checked: boolean,
  onChange: (on: boolean) => void,
  color: UiColor = "",
): HTMLInputElement {
  const t = document.createElement("input");
  t.type = "checkbox";
  t.className = `ui ui-toggle ${color}`;
  t.checked = checked;
  t.onchange = () => onChange(t.checked);
  return t;
}

export function createProgress(color: UiColor = "ui-orange") {
  const root = document.createElement("div");
  root.className = `ui ui-progress ${color}`;
  return {
    root,
    set(ratio: number, label = ""): void {
      root.style.setProperty(
        "--fill",
        `${Math.min(1, Math.max(0, ratio)) * 100}%`,
      );
      root.textContent = label;
    },
  };
}
