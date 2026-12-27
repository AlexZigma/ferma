export function createPill(icon: string, className = "") {
  const root = document.createElement("span");
  root.className = `money ${className}`;
  const value = document.createElement("span");
  const coin = document.createElement("span");
  coin.className = `coin ${className}`;
  coin.textContent = icon;
  root.append(value, coin);
  return {
    root,
    set(text: string, fill?: number): void {
      value.textContent = text;
      if (fill !== undefined)
        root.style.setProperty("--fill", `${fill * 100}%`);
    },
  };
}
