// Screenshot scenes for Suncrest Hollow: deterministic garden states the
// maker photographs, built through the same planting and growth rules.
import { endDay, plantSeed, waterPlot } from './sim.js';

function sow(state, index, cropId, growth, moisture) {
  state.seedChoice = cropId;
  state.seeds[cropId] += 1;
  plantSeed(state, index);
  state.plots[index].growth = growth;
  state.plots[index].moisture = moisture;
}

export function applyShot(state, shot) {
  if (shot === 'start') { state.screen = 'title'; return; }
  state.screen = 'play';
  if (shot === 'garden') {
    state.day = 9; state.coins = 148; state.earned = 210; state.harvested = 11;
    state.weather = 'rain';
    state.basket.sunberry = 3; state.basket.velvetpea = 2; state.basket.goldenroot = 1;
    sow(state, 0, 'sunberry', 1, 0.8); sow(state, 1, 'velvetpea', 0.62, 0.7);
    sow(state, 2, 'goldenroot', 0.3, 0.65); sow(state, 3, 'frostmint', 0.1, 0.9);
    sow(state, 4, 'starmelon', 0.45, 0.75); sow(state, 5, 'sunberry', 0.75, 0.6);
    sow(state, 6, 'velvetpea', 1, 0.85); sow(state, 7, 'goldenroot', 0.8, 0.5);
    sow(state, 8, 'frostmint', 0.55, 0.95); sow(state, 9, 'starmelon', 0.2, 0.7);
    sow(state, 10, 'sunberry', 0.35, 0.55);
    state.plots[7].pests = true;
    state.selected = 5; state.tool = 'water';
    state.gardener.x = 430; state.gardener.y = 470; state.gardener.tx = 430; state.gardener.ty = 470;
    state.gardener.watering = 0.7;
    state.message = 'Summer rain! Beds at every stage — two crops are READY to harvest.';
  } else if (shot === 'harvest') {
    state.day = 16; state.coins = 322; state.earned = 465; state.harvested = 24;
    state.weather = 'sunny';
    state.basket.starmelon = 1; state.basket.goldenroot = 3; state.basket.sunberry = 4;
    sow(state, 0, 'starmelon', 1, 0.7); sow(state, 1, 'goldenroot', 1, 0.6);
    sow(state, 2, 'sunberry', 1, 0.8); sow(state, 3, 'frostmint', 0.85, 0.9);
    sow(state, 4, 'velvetpea', 1, 0.65); sow(state, 5, 'starmelon', 0.6, 0.75);
    sow(state, 6, 'sunberry', 0.5, 0.5); sow(state, 7, 'goldenroot', 0.95, 0.55);
    sow(state, 9, 'frostmint', 0.35, 0.85); sow(state, 10, 'velvetpea', 0.7, 0.6);
    state.selected = 0; state.tool = 'harvest';
    state.gardener.x = 132; state.gardener.y = 310; state.gardener.tx = 132; state.gardener.ty = 310;
    state.message = 'Harvest rush: five beds are READY. Pick them, then Sell Basket before winter.';
  } else if (shot === 'results') {
    state.day = 28; state.coins = 214; state.earned = 688; state.harvested = 41;
    state.stats = { planted: 52, watered: 96, pestsCleared: 7, daysEnded: 28 };
    sow(state, 0, 'starmelon', 1, 0.7); sow(state, 1, 'frostmint', 1, 0.9);
    sow(state, 2, 'goldenroot', 0.8, 0.6); sow(state, 5, 'sunberry', 1, 0.8);
    sow(state, 6, 'velvetpea', 0.6, 0.7); sow(state, 9, 'starmelon', 0.4, 0.65);
    state.screen = 'results'; state.won = true;
  }
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return { shot: params.get('shot') || '', seed: Number(params.get('seed') || 7) };
}
export { endDay, waterPlot };
