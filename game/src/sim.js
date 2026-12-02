// Simulation for Suncrest Hollow: planting, watering, growth, weather,
// pests, the day rollover and selling. Pure state transitions, no drawing.
import { CROPS, cropById, CAMPAIGN_DAYS, COIN_GOAL } from './crops.js';
import { DAY_SECONDS, isFinalDay, seasonOf, stageOf } from './state.js';

export const UPGRADES = [
  { id: 'bigCan', name: 'Big Can', cost: 45, blurb: 'Water splashes neighbours' },
  { id: 'richSoil', name: 'Rich Soil', cost: 70, blurb: '+25% growth every day' },
  { id: 'sprinkler', name: 'Sprinkler', cost: 110, blurb: 'Beds stay damp overnight' },
  { id: 'scarecrow', name: 'Scarecrow', cost: 80, blurb: 'Pests rarely visit' },
];

export function say(state, text) { state.message = text; }
export function popup(state, x, y, text, colour) {
  state.popups.push({ x, y, text, colour: colour || '#fff7ae', life: 1.6 });
}

export function plantSeed(state, index) {
  const plot = state.plots[index];
  const crop = cropById(state.seedChoice);
  if (plot.cropId) { say(state, 'That bed is already planted.'); return false; }
  if (state.seeds[crop.id] <= 0) {
    if (state.coins >= crop.seedCost) {
      state.coins -= crop.seedCost; state.seeds[crop.id] += 1;
      say(state, `Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
    } else { say(state, `No ${crop.name} seeds and not enough coins.`); return false; }
  }
  state.seeds[crop.id] -= 1;
  plot.cropId = crop.id; plot.growth = 0.02; plot.pests = false;
  state.stats.planted += 1;
  say(state, `${crop.name} planted. It needs about ${crop.days} watered days.`);
  return true;
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  plot.moisture = Math.min(1, plot.moisture + 0.55);
  state.stats.watered += 1;
  state.gardener.watering = 0.7;
  if (state.upgrades.bigCan) {
    for (const n of neighbours(index)) {
      state.plots[n].moisture = Math.min(1, state.plots[n].moisture + 0.25);
    }
  }
  say(state, plot.cropId ? 'Watered. Watch it grow by morning.' : 'Soil soaked and ready for seed.');
  return true;
}

export function neighbours(index) {
  const col = index % 4, row = Math.floor(index / 4), out = [];
  if (col > 0) out.push(index - 1);
  if (col < 3) out.push(index + 1);
  if (row > 0) out.push(index - 4);
  if (row < 2) out.push(index + 4);
  return out;
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.cropId) { say(state, 'Nothing to harvest there yet.'); return false; }
  if (stageOf(plot) !== 'mature') { say(state, 'Not ripe yet — give it more watered days.'); return false; }
  const crop = cropById(plot.cropId);
  state.basket[crop.id] += 1;
  state.harvested += 1;
  plot.cropId = null; plot.growth = 0; plot.pests = false; plot.fertilised = false;
  plot.moisture = Math.max(0.15, plot.moisture - 0.1);
  say(state, `${crop.name} harvested into your basket. Sell it with S or the Sell button.`);
  return true;
}

export function tendPlot(state, index) {
  const plot = state.plots[index];
  if (plot.pests) {
    plot.pests = false; state.stats.pestsCleared += 1;
    say(state, 'Pests brushed off. The crop can grow again.');
    return true;
  }
  if (plot.cropId && !plot.fertilised) {
    plot.fertilised = true; plot.growth = Math.min(1, plot.growth + 0.08);
    say(state, 'Compost worked in — a little boost.');
    return true;
  }
  say(state, 'Nothing to tend here. Pests show a red tag.');
  return false;
}

export function applyTool(state, index) {
  state.selected = index;
  if (state.tool === 'seed') return plantSeed(state, index);
  if (state.tool === 'water') return waterPlot(state, index);
  if (state.tool === 'harvest') return harvestPlot(state, index);
  return tendPlot(state, index);
}

export function sellBasket(state) {
  const season = seasonOf(state.day);
  let total = 0, count = 0;
  for (const crop of CROPS) {
    const n = state.basket[crop.id];
    if (!n) continue;
    const bonus = season.demand === crop.id ? 1.5 : 1;
    total += Math.round(n * crop.sellPrice * bonus);
    count += n; state.basket[crop.id] = 0;
  }
  if (!count) { say(state, 'Your basket is empty — harvest something ripe first.'); return 0; }
  state.coins += total; state.earned += total;
  say(state, `Sold ${count} crop${count > 1 ? 's' : ''} for ${total} coins. ${season.name} pays +50% for ${cropById(season.demand).name}.`);
  return total;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) { say(state, `A ${crop.name} seed costs ${crop.seedCost} coins.`); return false; }
  state.coins -= crop.seedCost; state.seeds[cropId] += 1;
  state.seedChoice = cropId; state.tool = 'seed';
  say(state, `Bought a ${crop.name} seed. Click a bed to plant it.`);
  return true;
}

export function buyUpgrade(state, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (state.upgrades[id]) { say(state, `${up.name} is already yours.`); return false; }
  if (state.coins < up.cost) { say(state, `${up.name} costs ${up.cost} coins.`); return false; }
  state.coins -= up.cost; state.upgrades[id] = true;
  say(state, `${up.name} installed. ${up.blurb}.`);
  return true;
}

export function endDay(state) {
  const season = seasonOf(state.day);
  let grew = 0;
  for (const plot of state.plots) {
    if (plot.cropId && !plot.pests) {
      const crop = cropById(plot.cropId);
      const watered = plot.moisture >= crop.thirst;
      if (watered) {
        let gain = 1 / crop.days;
        if (state.upgrades.richSoil) gain *= 1.25;
        if (plot.fertilised) gain *= 1.15;
        if (season.demand === crop.id) gain *= 1.1;
        const before = plot.growth;
        plot.growth = Math.min(1, plot.growth + gain);
        if (plot.growth > before) grew += 1;
      }
      plot.moisture = Math.max(0, plot.moisture - crop.thirst * 0.7);
    } else if (plot.cropId && plot.pests) {
      plot.moisture = Math.max(0, plot.moisture - 0.08);
    } else {
      plot.moisture = Math.max(0, plot.moisture - 0.06);
    }
    if (state.upgrades.sprinkler) plot.moisture = Math.max(plot.moisture, 0.4);
  }
  const pestChance = state.upgrades.scarecrow ? 0.05 : 0.18;
  for (const plot of state.plots) {
    if (plot.cropId && stageOf(plot) !== 'mature' && state.rng() < pestChance) plot.pests = true;
  }
  const roll = state.rng();
  state.weather = roll < 0.28 ? 'rain' : roll < 0.42 ? 'drought' : 'sunny';
  if (state.weather === 'rain') {
    for (const plot of state.plots) plot.moisture = Math.min(1, plot.moisture + 0.45);
  } else if (state.weather === 'drought') {
    for (const plot of state.plots) plot.moisture = Math.max(0, plot.moisture - 0.25);
  }
  state.stats.daysEnded += 1;
  state.dayTime = 0;
  if (isFinalDay(state)) {
    state.screen = 'results';
    state.won = state.earned >= COIN_GOAL;
    return;
  }
  state.day += 1;
  const weatherText = state.weather === 'rain' ? 'Rain soaked every bed.'
    : state.weather === 'drought' ? 'A dry wind parched the soil.' : 'A calm sunny morning.';
  say(state, `Day ${state.day} of ${CAMPAIGN_DAYS}. ${weatherText} ${grew} crop${grew === 1 ? '' : 's'} grew overnight.`);
}

export function tick(state, dt) {
  if (state.screen !== 'play') return;
  state.dayTime += dt;
  const g = state.gardener;
  const dx = g.tx - g.x, dy = g.ty - g.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 2) { const step = Math.min(dist, 260 * dt); g.x += (dx / dist) * step; g.y += (dy / dist) * step; }
  if (g.watering > 0) g.watering = Math.max(0, g.watering - dt);
  for (const p of state.popups) { p.life -= dt; p.y -= 22 * dt; }
  state.popups = state.popups.filter((p) => p.life > 0);
  if (state.dayTime >= DAY_SECONDS) endDay(state);
}
