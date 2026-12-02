// Screen layout for Suncrest Hollow: where beds, panels and buttons sit.
// Rendering and input both read these rectangles so they always agree.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PLOT_W = 196;
export const PLOT_H = 146;
export const PLOT_X = 34;
export const PLOT_Y = 118;
export const PLOT_GAP = 14;

export function plotRect(index) {
  const col = index % 4, row = Math.floor(index / 4);
  return { x: PLOT_X + col * (PLOT_W + PLOT_GAP), y: PLOT_Y + row * (PLOT_H + PLOT_GAP), w: PLOT_W, h: PLOT_H };
}
export function plotAt(px, py) {
  for (let i = 0; i < 12; i++) {
    const r = plotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}
export const TOOLS = [
  { id: 'seed', label: 'Plant', key: '1' },
  { id: 'water', label: 'Water', key: '2' },
  { id: 'harvest', label: 'Harvest', key: '3' },
  { id: 'tend', label: 'Tend', key: '4' },
];
export function toolRect(i) { return { x: 34 + i * 150, y: 668, w: 138, h: 52 }; }
export const END_DAY_RECT = { x: 640, y: 668, w: 136, h: 52 };
export const SELL_RECT = { x: 786, y: 668, w: 122, h: 52 };
export const PANEL_X = 916;
export const PANEL_W = 330;
export function seedRowRect(i) { return { x: PANEL_X + 14, y: 332 + i * 40, w: PANEL_W - 28, h: 34 }; }
export function upgradeRect(i) { return { x: PANEL_X + 14, y: 548 + i * 42, w: PANEL_W - 28, h: 38 }; }
export function inRect(px, py, r) { return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h; }
