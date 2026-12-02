// Crop catalogue for Suncrest Hollow: every plant the player can sow, with
// its own schedule, thirst and payoff so the choice of what to plant matters.
export const CROPS = [
  { id: 'sunberry', name: 'Sunberry', seedCost: 4, sellPrice: 14, days: 2, thirst: 0.30,
    leaf: '#3f9e4d', fruit: '#e8442e', fruitShape: 'round', blurb: 'Fast and cheerful' },
  { id: 'velvetpea', name: 'Velvet Pea', seedCost: 6, sellPrice: 24, days: 3, thirst: 0.22,
    leaf: '#57b25e', fruit: '#8e5fc0', fruitShape: 'pod', blurb: 'Pods that love cool soil' },
  { id: 'goldenroot', name: 'Goldenroot', seedCost: 9, sellPrice: 40, days: 4, thirst: 0.18,
    leaf: '#2e8b57', fruit: '#f2a81d', fruitShape: 'root', blurb: 'Slow roots, rich reward' },
  { id: 'frostmint', name: 'Frostmint', seedCost: 12, sellPrice: 58, days: 5, thirst: 0.40,
    leaf: '#7fd4c1', fruit: '#eafcff', fruitShape: 'leaf', blurb: 'Thirsty but precious' },
  { id: 'starmelon', name: 'Star Melon', seedCost: 18, sellPrice: 110, days: 7, thirst: 0.35,
    leaf: '#2f7d46', fruit: '#ffd94d', fruitShape: 'star', blurb: 'The season finale' },
];
export function cropById(id) { return CROPS.find((c) => c.id === id); }
export const SEASONS = [
  { name: 'Spring', demand: 'sunberry', sky: '#aee3f5', ground: '#79b657' },
  { name: 'Summer', demand: 'starmelon', sky: '#8fd0f7', ground: '#6fae4e' },
  { name: 'Autumn', demand: 'goldenroot', sky: '#f7cf9b', ground: '#8fa653' },
  { name: 'Winter', demand: 'frostmint', sky: '#cfdbe8', ground: '#7d9b6d' },
];
export const DAYS_PER_SEASON = 7;
export const CAMPAIGN_DAYS = DAYS_PER_SEASON * SEASONS.length;
export const COIN_GOAL = 600;
