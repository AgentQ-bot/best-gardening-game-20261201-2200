// Input for Suncrest Hollow: mouse clicks on beds, tools and panels, plus
// full keyboard play (arrows move, Space acts, number keys pick tools).
import { CROPS } from './crops.js';
import { END_DAY_RECT, SELL_RECT, TOOLS, inRect, plotAt, plotRect, seedRowRect, toolRect, upgradeRect } from './layout.js';
import { UPGRADES, applyTool, buySeed, buyUpgrade, endDay, popup, sellBasket } from './sim.js';
import { sfx } from './audio.js';

export function moveGardenerTo(state, index) {
  const r = plotRect(index);
  state.gardener.tx = r.x + r.w / 2;
  state.gardener.ty = r.y + r.h + 26;
}

export function actOnPlot(state, index) {
  const before = { coins: state.coins, harvested: state.harvested };
  const ok = applyTool(state, index);
  moveGardenerTo(state, index);
  const r = plotRect(index);
  if (state.tool === 'water' && ok) sfx('water');
  else if (state.harvested > before.harvested) { sfx('harvest'); popup(state, r.x + r.w / 2, r.y + 20, 'Harvested!'); }
  else if (ok) sfx('plant');
  else sfx('error');
  return ok;
}

export function handleClick(state, px, py) {
  if (state.screen === 'title') {
    if (px >= 520 && px <= 760 && py >= 524 && py <= 576) { state.screen = 'play'; sfx('day'); }
    return;
  }
  if (state.screen === 'results') {
    if (px >= 520 && px <= 760 && py >= 528 && py <= 580) state.restart = true;
    return;
  }
  const plot = plotAt(px, py);
  if (plot >= 0) { actOnPlot(state, plot); return; }
  for (let i = 0; i < TOOLS.length; i++) {
    if (inRect(px, py, toolRect(i))) { state.tool = TOOLS[i].id; sfx('plant'); return; }
  }
  if (inRect(px, py, END_DAY_RECT)) { endDay(state); sfx('day'); return; }
  if (inRect(px, py, SELL_RECT)) { if (sellBasket(state) > 0) sfx('coin'); else sfx('error'); return; }
  for (let i = 0; i < CROPS.length; i++) {
    if (inRect(px, py, seedRowRect(i))) { buySeed(state, CROPS[i].id) ? sfx('coin') : sfx('error'); return; }
  }
  for (let i = 0; i < UPGRADES.length; i++) {
    if (inRect(px, py, upgradeRect(i))) { buyUpgrade(state, UPGRADES[i].id) ? sfx('coin') : sfx('error'); return; }
  }
}

export function handleKey(state, key) {
  if (state.screen === 'title') {
    if (key === 'Enter' || key === ' ') state.screen = 'play';
    return;
  }
  if (state.screen === 'results') {
    if (key === 'Enter' || key === ' ') state.restart = true;
    return;
  }
  const col = state.selected % 4, row = Math.floor(state.selected / 4);
  if (key === 'ArrowLeft' && col > 0) state.selected -= 1;
  else if (key === 'ArrowRight' && col < 3) state.selected += 1;
  else if (key === 'ArrowUp' && row > 0) state.selected -= 4;
  else if (key === 'ArrowDown' && row < 2) state.selected += 4;
  else if (key === ' ' || key === 'Enter') { actOnPlot(state, state.selected); return; }
  else if (key >= '1' && key <= '4') state.tool = TOOLS[Number(key) - 1].id;
  else if (key === 'q' || key === 'Q') {
    const i = CROPS.findIndex((c) => c.id === state.seedChoice);
    state.seedChoice = CROPS[(i + 1) % CROPS.length].id; state.tool = 'seed';
  } else if (key === 'n' || key === 'N') { endDay(state); sfx('day'); }
  else if (key === 's' || key === 'S') { if (sellBasket(state) > 0) sfx('coin'); }
  else return;
  moveGardenerTo(state, state.selected);
}
