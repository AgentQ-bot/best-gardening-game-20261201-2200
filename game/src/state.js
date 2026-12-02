// Game state for Suncrest Hollow: beds, inventories, coins and the calendar.
import { CROPS, CAMPAIGN_DAYS, DAYS_PER_SEASON, SEASONS } from './crops.js';

export const COLS = 4;
export const ROWS = 3;
export const DAY_SECONDS = 50;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function emptyPlot() {
  return { cropId: null, growth: 0, moisture: 0.35, pests: false, fertilised: false };
}

export function newGame(seed) {
  const seeds = {};
  const basket = {};
  for (const c of CROPS) { seeds[c.id] = 0; basket[c.id] = 0; }
  seeds.sunberry = 6; seeds.velvetpea = 3; seeds.goldenroot = 2;
  return {
    screen: 'title', // title | play | results
    rng: makeRng(seed),
    day: 1,
    dayTime: 0,
    coins: 60,
    earned: 0,
    harvested: 0,
    plots: Array.from({ length: COLS * ROWS }, emptyPlot),
    seeds,
    basket,
    tool: 'seed',
    seedChoice: 'sunberry',
    selected: 0,
    weather: 'sunny', // sunny | rain | drought
    upgrades: { bigCan: false, richSoil: false, sprinkler: false, scarecrow: false },
    gardener: { x: 120, y: 600, tx: 120, ty: 600, watering: 0 },
    popups: [],
    message: 'Pick a seed, click a bed to plant. Water it, then End Day.',
    stats: { planted: 0, watered: 0, pestsCleared: 0, daysEnded: 0 },
    won: false,
  };
}

export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}
export function dayOfSeason(day) { return ((day - 1) % DAYS_PER_SEASON) + 1; }
export function isFinalDay(state) { return state.day >= CAMPAIGN_DAYS; }

export function stageOf(plot) {
  if (!plot.cropId) return 'empty';
  if (plot.growth >= 1) return 'mature';
  if (plot.growth >= 0.55) return 'growing';
  if (plot.growth >= 0.18) return 'sprout';
  return 'seed';
}
