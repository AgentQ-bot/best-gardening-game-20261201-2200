// Suncrest Hollow entry point: wires canvas, input and the game loop.
import { newGame } from './state.js';
import { tick } from './sim.js';
import { drawGame } from './render.js';
import { handleClick, handleKey, moveGardenerTo } from './input.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const { shot, seed } = shotFromUrl();

let state = newGame(seed);
if (shot) applyShot(state, shot);
moveGardenerTo(state, state.selected);
state.gardener.x = state.gardener.tx;
state.gardener.y = state.gardener.ty;
if (shot === 'garden' || shot === 'harvest') {
  state.gardener.x = shot === 'garden' ? 430 : 132;
  state.gardener.y = shot === 'garden' ? 470 : 310;
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}
canvas.addEventListener('pointerdown', (event) => {
  const p = toGameCoords(event);
  handleClick(state, p.x, p.y);
  status.textContent = state.message;
});
window.addEventListener('keydown', (event) => {
  if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
  handleKey(state, event.key);
  status.textContent = state.message;
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.restart) { state = newGame(seed + 1); state.screen = 'play'; moveGardenerTo(state, 0); }
  tick(state, dt);
  drawGame(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for the maker's scripted play-tests and screenshot checks.
window.__suncrest = { get state() { return state; }, handleClick, handleKey };
