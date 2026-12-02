// Rendering for Suncrest Hollow: the garden, plants at every growth stage,
// the gardener with watering can in hand, and all panels and screens.
import { CROPS, CAMPAIGN_DAYS, COIN_GOAL, cropById } from './crops.js';
import { DAY_SECONDS, dayOfSeason, seasonOf, stageOf } from './state.js';
import { UPGRADES } from './sim.js';
import { END_DAY_RECT, PANEL_W, PANEL_X, SELL_RECT, TOOLS, VIEW_H, VIEW_W, plotRect, seedRowRect, toolRect, upgradeRect } from './layout.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(46,74,40,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, str, x, y, size, colour, align, weight) {
  ctx.fillStyle = colour; ctx.font = `${weight || 600} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawPlant(ctx, cx, cy, plot, time) {
  const crop = cropById(plot.cropId);
  const stage = stageOf(plot);
  const sway = Math.sin(time * 2 + cx * 0.05) * 2;
  if (stage === 'seed') {
    ctx.fillStyle = '#e8d9a0';
    for (const [dx, dy] of [[-26, 8], [0, 16], [26, 8], [-12, 24], [14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const h = stage === 'sprout' ? 26 : stage === 'growing' ? 52 : 66;
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy + 26); ctx.quadraticCurveTo(cx + sway, cy + 26 - h / 2, cx + sway, cy + 26 - h); ctx.stroke();
  ctx.fillStyle = crop.leaf;
  const leaves = stage === 'sprout' ? 2 : 5;
  for (let i = 0; i < leaves; i++) {
    const t = 0.35 + (i / leaves) * 0.6;
    const lx = cx + sway * t + (i % 2 ? 16 : -16), ly = cy + 26 - h * t;
    ctx.beginPath(); ctx.ellipse(lx, ly, 15, 7, i % 2 ? -0.5 : 0.5, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 'mature') drawFruit(ctx, cx + sway, cy + 26 - h, crop, time);
}

function drawFruit(ctx, x, y, crop, time) {
  ctx.fillStyle = crop.fruit;
  if (crop.fruitShape === 'round') {
    for (const [dx, dy] of [[-18, 10], [14, 6], [0, -6]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, 10, 0, Math.PI * 2); ctx.fill(); }
  } else if (crop.fruitShape === 'pod') {
    for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.ellipse(x + dx, y + 8, 6, 16, 0.2, 0, Math.PI * 2); ctx.fill(); }
  } else if (crop.fruitShape === 'root') {
    for (const dx of [-14, 10]) { ctx.beginPath(); ctx.moveTo(x + dx - 8, y + 2); ctx.lineTo(x + dx + 8, y + 2); ctx.lineTo(x + dx, y + 22); ctx.closePath(); ctx.fill(); }
  } else if (crop.fruitShape === 'leaf') {
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x + Math.cos(i * 1.26) * 14, y + Math.sin(i * 1.26) * 10, 10, 5, i, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rad = i % 2 ? 10 : 20;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  const pulse = 0.6 + 0.4 * Math.sin(time * 4);
  ctx.fillStyle = `rgba(255,244,150,${pulse})`;
  ctx.beginPath(); ctx.arc(x + 24, y - 14, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawGardener(ctx, g, time) {
  const { x, y } = g;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 44, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#31556e'; ctx.fillRect(x - 12, y + 16, 10, 26); ctx.fillRect(x + 3, y + 16, 10, 26);
  ctx.fillStyle = '#e07840'; rr(ctx, x - 17, y - 16, 34, 36, 9); ctx.fill();
  ctx.fillStyle = '#f2c094'; ctx.beginPath(); ctx.arc(x, y - 28, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f5d76e'; ctx.beginPath(); ctx.ellipse(x, y - 36, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 11, y - 46, 22, 10);
  ctx.strokeStyle = '#f2c094'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 14, y - 6); ctx.lineTo(x + 34, y + 8); ctx.stroke();
  drawWateringCan(ctx, x + 40, y + 10, g.watering > 0);
  if (g.watering > 0) {
    ctx.strokeStyle = 'rgba(90,180,255,0.85)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const off = (time * 60 + i * 9) % 34;
      ctx.beginPath(); ctx.moveTo(x + 66, y + 16); ctx.lineTo(x + 78 + i * 3, y + 30 + off); ctx.stroke();
    }
  }
}

export function drawWateringCan(ctx, x, y, pouring) {
  ctx.save(); ctx.translate(x, y); if (pouring) ctx.rotate(0.5);
  ctx.fillStyle = '#3a8fd9'; rr(ctx, -14, -10, 28, 24, 5); ctx.fill();
  ctx.fillStyle = '#2b6ea8'; ctx.fillRect(-14, -14, 28, 6);
  ctx.strokeStyle = '#2b6ea8'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(30, 8); ctx.stroke();
  ctx.fillStyle = '#2b6ea8'; ctx.beginPath(); ctx.ellipse(32, 9, 6, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-4, -12, 10, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function drawPlot(ctx, state, index, time) {
  const r = plotRect(index);
  const plot = state.plots[index];
  ctx.fillStyle = '#8a5a33'; rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10); ctx.fill();
  const wet = plot.moisture;
  ctx.fillStyle = wet > 0.55 ? '#4e3319' : wet > 0.3 ? '#6b4423' : '#8f6238';
  rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + i * 34); ctx.lineTo(r.x + r.w - 8, r.y + i * 34); ctx.stroke(); }
  if (plot.cropId) {
    const crop = cropById(plot.cropId);
    for (const dx of [-52, 0, 52]) drawPlant(ctx, r.x + r.w / 2 + dx, r.y + 52, plot, time);
    text(ctx, crop.name, r.x + 10, r.y + 16, 15, '#fff8e6');
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, r.x + 10, r.y + r.h - 20, r.w - 20, 8, 4); ctx.fill();
    ctx.fillStyle = stageOf(plot) === 'mature' ? '#ffd94d' : '#7ee787';
    rr(ctx, r.x + 10, r.y + r.h - 20, (r.w - 20) * Math.min(1, plot.growth), 8, 4); ctx.fill();
    if (stageOf(plot) === 'mature') text(ctx, 'READY!', r.x + r.w - 12, r.y + 16, 15, '#ffd94d', 'right', 800);
    if (plot.pests) {
      ctx.fillStyle = '#c0392b'; rr(ctx, r.x + r.w - 74, r.y + 26, 64, 20, 6); ctx.fill();
      text(ctx, 'PESTS!', r.x + r.w - 42, r.y + 36, 13, '#ffffff', 'center', 800);
      ctx.fillStyle = '#222';
      for (const [dx, dy] of [[-30, 60], [20, 48], [44, 70]]) { ctx.beginPath(); ctx.arc(r.x + r.w / 2 + dx, r.y + dy, 5, 0, Math.PI * 2); ctx.fill(); }
    }
  } else {
    text(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h / 2, 15, 'rgba(255,248,230,0.55)', 'center');
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, r.x + 10, r.y + r.h - 34, 70, 7, 3); ctx.fill();
  ctx.fillStyle = '#4db2ff'; rr(ctx, r.x + 10, r.y + r.h - 34, 70 * wet, 7, 3); ctx.fill();
  text(ctx, 'water', r.x + 86, r.y + r.h - 30, 11, 'rgba(255,255,255,0.8)');
  if (state.selected === index && state.screen === 'play') {
    ctx.strokeStyle = '#fff3a6'; ctx.lineWidth = 4; rr(ctx, r.x - 7, r.y - 7, r.w + 14, r.h + 14, 12); ctx.stroke();
  }
}

function drawCalendar(ctx, state) {
  const x = PANEL_X + 14, y = 96;
  text(ctx, "SEASON CALENDAR", x, y, 15, '#274d2a', 'left', 800);
  const season = seasonOf(state.day);
  text(ctx, `${season.name} · Day ${dayOfSeason(state.day)} of 7 · Day ${state.day}/${CAMPAIGN_DAYS}`, x, y + 22, 14, '#3c6b3e');
  for (let i = 0; i < CAMPAIGN_DAYS; i++) {
    const cx = x + (i % 7) * 42, cy = y + 44 + Math.floor(i / 7) * 30;
    const dayNum = i + 1;
    ctx.fillStyle = dayNum < state.day ? '#9ec97f' : dayNum === state.day ? '#ffd94d' : '#eef3e4';
    rr(ctx, cx, cy, 36, 24, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(46,74,40,0.4)'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, String(dayNum), cx + 18, cy + 12, 12, '#274d2a', 'center');
  }
  const demand = cropById(season.demand);
  text(ctx, `${season.name} pays +50% for ${demand.name}`, x, y + 176, 14, '#a35b12', 'left', 700);
}

function drawInventory(ctx, state) {
  const x = PANEL_X + 14, y = 302;
  text(ctx, 'SEEDS & HARVEST  (click a row to buy a seed)', x, y, 14, '#274d2a', 'left', 800);
  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    ctx.fillStyle = state.seedChoice === crop.id && state.tool === 'seed' ? '#fff3a6' : '#f4f8ec';
    rr(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(46,74,40,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.arc(r.x + 18, r.y + 17, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, r.x + 34, r.y + 17, 15, '#274d2a');
    text(ctx, `seed ${state.seeds[crop.id]} · basket ${state.basket[crop.id]} · ${crop.days}d · sell ${crop.sellPrice}c`, r.x + r.w - 8, r.y + 17, 12, '#5a7355', 'right');
  });
}

function drawShop(ctx, state) {
  const x = PANEL_X + 14, y = 532;
  text(ctx, 'GARDEN SHOP', x, y, 15, '#274d2a', 'left', 800);
  UPGRADES.forEach((up, i) => {
    const r = upgradeRect(i);
    const owned = state.upgrades[up.id];
    ctx.fillStyle = owned ? '#cfe8bf' : '#fdf6e3';
    rr(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(46,74,40,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, owned ? `${up.name} ✓` : `${up.name} — ${up.cost}c`, r.x + 10, r.y + 13, 14, '#274d2a');
    text(ctx, up.blurb, r.x + 10, r.y + 29, 12, '#5a7355');
  });
}

function drawHud(ctx, state, time) {
  const season = seasonOf(state.day);
  ctx.fillStyle = '#274d2a'; ctx.fillRect(0, 0, VIEW_W, 62);
  text(ctx, 'Suncrest Hollow', 24, 31, 26, '#fdf6e3', 'left', 800);
  text(ctx, `Coins ${state.coins}`, 300, 31, 20, '#ffd94d', 'left', 800);
  text(ctx, `Earned ${state.earned}/${COIN_GOAL}`, 470, 31, 17, '#d9ecc8');
  text(ctx, `${season.name} · Day ${state.day}`, 680, 31, 17, '#d9ecc8');
  const weatherLabel = state.weather === 'rain' ? 'Rain today' : state.weather === 'drought' ? 'Drought!' : 'Sunny';
  text(ctx, weatherLabel, 850, 31, 17, state.weather === 'drought' ? '#ffb27a' : '#aee3f5');
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; rr(ctx, 980, 22, 270, 16, 8); ctx.fill();
  ctx.fillStyle = '#ffd94d'; rr(ctx, 980, 22, 270 * Math.min(1, state.dayTime / DAY_SECONDS), 16, 8); ctx.fill();
  text(ctx, 'daylight', 1115, 52, 11, '#d9ecc8', 'center');
  for (let i = 0; i < 12; i++) drawPlot(ctx, state, i, time);
  drawGardener(ctx, state.gardener, time);
  panel(ctx, PANEL_X, 78, PANEL_W, 660, '#fbfdf4');
  drawCalendar(ctx, state);
  drawInventory(ctx, state);
  drawShop(ctx, state);
  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    ctx.fillStyle = state.tool === tool.id ? '#ffd94d' : '#eef3e4';
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = '#274d2a'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `${tool.label} [${tool.key}]`, r.x + r.w / 2, r.y + 20, 17, '#274d2a', 'center', 800);
    const sub = tool.id === 'seed' ? cropById(state.seedChoice).name : tool.id === 'water' ? 'soak a bed' : tool.id === 'harvest' ? 'pick ripe crops' : 'clear pests';
    text(ctx, sub, r.x + r.w / 2, r.y + 39, 12, '#5a7355', 'center');
  });
  ctx.fillStyle = '#7ec8e3'; rr(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h, 10); ctx.fill();
  ctx.strokeStyle = '#274d2a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'End Day [N]', END_DAY_RECT.x + 68, END_DAY_RECT.y + 26, 16, '#123a4d', 'center', 800);
  ctx.fillStyle = '#f2a81d'; rr(ctx, SELL_RECT.x, SELL_RECT.y, SELL_RECT.w, SELL_RECT.h, 10); ctx.fill(); ctx.stroke();
  text(ctx, 'Sell [S]', SELL_RECT.x + 61, SELL_RECT.y + 26, 17, '#4d2f00', 'center', 800);
  panel(ctx, 34, 730, 874, 52, '#fdf6e3');
  text(ctx, state.message, 50, 756, 16, '#274d2a');
  for (const p of state.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    text(ctx, p.text, p.x, p.y, 20, p.colour, 'center', 800);
    ctx.globalAlpha = 1;
  }
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(120,190,255,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 60; i++) {
      const rx = ((i * 173 + time * 320) % VIEW_W), ry = ((i * 97 + time * 520) % 640) + 60;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
    }
  }
}

function drawTitle(ctx, state, time) {
  drawHud(ctx, state, time);
  ctx.fillStyle = 'rgba(20,38,22,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 290, 170, 700, 420, '#fdf6e3');
  text(ctx, 'Suncrest Hollow', 640, 240, 52, '#274d2a', 'center', 800);
  text(ctx, 'Plant · Water · Harvest · Beat the season', 640, 292, 20, '#a35b12', 'center', 700);
  const lines = [
    '28 days, four seasons, twelve beds.',
    'Fast Sunberries pay little; Star Melons pay most but take a week.',
    'Water carries between days — dry beds do not grow.',
    'Rain helps, drought hurts, pests stall a crop until you Tend it.',
    `Earn ${COIN_GOAL} coins before winter ends to win.`,
    '',
    'Click a bed or use arrows + Space. Keys 1-4 pick a tool,',
    'Q cycles seed, N ends the day, S sells your basket.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 332 + i * 25, 17, '#3c5a3e', 'center'));
  ctx.fillStyle = '#57b25e'; rr(ctx, 520, 524, 240, 52, 12); ctx.fill();
  text(ctx, 'Start Gardening', 640, 550, 22, '#ffffff', 'center', 800);
}

function drawResults(ctx, state, time) {
  drawHud(ctx, state, time);
  ctx.fillStyle = 'rgba(20,38,22,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 340, 180, 600, 400, '#fdf6e3');
  text(ctx, state.won ? 'Master Gardener!' : 'Season Over', 640, 250, 44, state.won ? '#2e8b57' : '#a35b12', 'center', 800);
  const rows = [
    `Coins earned: ${state.earned} / ${COIN_GOAL}`,
    `Crops harvested: ${state.harvested}`,
    `Seeds planted: ${state.stats.planted}`,
    `Beds watered: ${state.stats.watered}`,
    `Pest outbreaks cleared: ${state.stats.pestsCleared}`,
    `Coins left: ${state.coins}`,
  ];
  rows.forEach((row, i) => text(ctx, row, 640, 310 + i * 32, 19, '#3c5a3e', 'center'));
  text(ctx, state.won ? 'Suncrest Hollow blooms because of you.' : 'Plant earlier, water daily, chase the season bonus.', 640, 512, 16, '#5a7355', 'center');
  ctx.fillStyle = '#57b25e'; rr(ctx, 520, 528, 240, 52, 12); ctx.fill();
  text(ctx, 'Play Again', 640, 554, 21, '#ffffff', 'center', 800);
}

export function drawGame(ctx, state, time) {
  const season = seasonOf(state.day);
  ctx.fillStyle = season.sky; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = season.ground; ctx.fillRect(0, 62, VIEW_W, VIEW_H - 62);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy] of [[180, 92], [560, 84], [1010, 92]]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, 54, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(1210, 96, 26, 0, Math.PI * 2); ctx.fill();
  if (state.screen === 'title') drawTitle(ctx, state, time);
  else if (state.screen === 'results') drawResults(ctx, state, time);
  else drawHud(ctx, state, time);
}
