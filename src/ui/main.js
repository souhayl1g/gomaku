import { BLACK, WHITE } from '../engine/board.js';
import { Game } from '../engine/game.js';
import { bestMove } from '../ai/ai.js';
import { Renderer } from './render.js';

const canvas = document.getElementById('board');
const statusEl = document.getElementById('status');
const menuEl = document.getElementById('menu');
const undoBtn = document.getElementById('undo');
const restartBtn = document.getElementById('restart');
const timerEl = document.getElementById('timer');

let game, renderer, mode, humanColor, timer, seconds, aiThinking = false;

function start(selectedMode, color) {
  mode = selectedMode;
  humanColor = color;
  game = new Game();
  renderer = new Renderer(canvas);
  aiThinking = false;
  menuEl.classList.add('hidden');
  resetTimer();
  redraw();
  if (mode === 'pvai' && humanColor === WHITE) aiMove();
}

function redraw() {
  renderer.draw(game, game.current);
  statusEl.textContent = statusText();
}

function statusText() {
  if (game.status === 'black_win') return 'Black wins!';
  if (game.status === 'white_win') return 'White wins!';
  if (game.status === 'draw') return 'Draw.';
  return (game.current === BLACK ? 'Black' : 'White') + ' to move';
}

function resetTimer() {
  clearInterval(timer); seconds = 0; timerEl.textContent = '0s';
  timer = setInterval(() => {
    if (game.status !== 'ongoing') return;
    seconds++; timerEl.textContent = seconds + 's';
  }, 1000);
}

function humanTurn() {
  if (mode === 'pvp') return true;
  return game.current === humanColor;
}

canvas.addEventListener('mousemove', (e) => {
  if (!renderer) return;
  const rect = canvas.getBoundingClientRect();
  renderer.hover = renderer.toBoard(e.clientX - rect.left, e.clientY - rect.top);
  redraw();
});
canvas.addEventListener('mouseleave', () => { if (renderer) { renderer.hover = null; redraw(); } });

canvas.addEventListener('click', (e) => {
  if (!renderer || game.status !== 'ongoing' || aiThinking || !humanTurn()) return;
  const rect = canvas.getBoundingClientRect();
  const [x, y] = renderer.toBoard(e.clientX - rect.left, e.clientY - rect.top);
  const r = game.play(x, y);
  if (!r.ok) return;
  redraw();
  if (game.status === 'ongoing' && mode === 'pvai') aiMove();
});

function aiMove() {
  aiThinking = true;
  statusEl.textContent = 'AI thinking…';
  setTimeout(() => {
    const move = bestMove(game);
    if (move) game.play(move[0], move[1]);
    aiThinking = false;
    redraw();
  }, 30);
}

undoBtn.addEventListener('click', () => {
  if (!game || aiThinking) return;
  game.undo();
  if (mode === 'pvai') game.undo();
  redraw();
});

restartBtn.addEventListener('click', () => menuEl.classList.remove('hidden'));

document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const m = btn.dataset.mode;
    const color = btn.dataset.color === 'white' ? WHITE : BLACK;
    start(m, color);
  });
});
