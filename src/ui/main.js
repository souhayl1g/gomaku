import { BLACK, WHITE } from '../engine/board.js';
import { Game } from '../engine/game.js';
import { bestMove } from '../ai/ai.js';
import { Renderer } from './render.js';
import * as sound from './sound.js';

const DEPTHS = { easy: 1, medium: 2, hard: 3 };
const COLS = 'ABCDEFGHIJKLMNOPQRS';

const canvas = document.getElementById('board');
const statusEl = document.getElementById('status');
const menuEl = document.getElementById('menu');
const undoBtn = document.getElementById('undo');
const restartBtn = document.getElementById('restart');
const timerEl = document.getElementById('timer');
const muteBtn = document.getElementById('mute');
const historyEl = document.getElementById('history');

let game, renderer, mode, humanColor, boardSize, depth;
let timer, seconds, aiThinking = false;
let selSize = 15, selDiff = 'medium';

function selectGroup(container, btn) {
  container.querySelectorAll('button').forEach((b) => b.classList.remove('sel'));
  btn.classList.add('sel');
}

document.querySelectorAll('#size-opts button').forEach((btn) => {
  btn.addEventListener('click', () => { selSize = Number(btn.dataset.size); selectGroup(document.getElementById('size-opts'), btn); });
});
document.querySelectorAll('#diff-opts button').forEach((btn) => {
  btn.addEventListener('click', () => { selDiff = btn.dataset.diff; selectGroup(document.getElementById('diff-opts'), btn); });
});

function start(selectedMode, color) {
  sound.resume();
  mode = selectedMode;
  humanColor = color;
  boardSize = selSize;
  depth = DEPTHS[selDiff];
  game = new Game(boardSize);
  renderer = new Renderer(canvas, boardSize);
  aiThinking = false;
  menuEl.classList.add('hidden');
  resetTimer();
  redraw();
  updateHistory();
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
function humanTurn() { return mode === 'pvp' || game.current === humanColor; }

function coordLabel(x, y) { return COLS[x] + (y + 1); }

function updateHistory() {
  if (!historyEl) return;
  historyEl.innerHTML = '';
  game.history.forEach(([x, y], i) => {
    const li = document.createElement('li');
    li.textContent = (i + 1) + '. ' + (i % 2 === 0 ? 'B' : 'W') + ' ' + coordLabel(x, y);
    li.addEventListener('click', () => jumpTo(i + 1));
    historyEl.appendChild(li);
  });
  historyEl.scrollTop = historyEl.scrollHeight;
}

function jumpTo(k) {
  if (aiThinking) return;
  const moves = game.history.slice(0, k);
  const ng = new Game(boardSize);
  for (const [x, y] of moves) ng.play(x, y);
  game = ng;
  redraw(); updateHistory();
  if (mode === 'pvai' && game.status === 'ongoing' && game.current !== humanColor) aiMove();
}

canvas.addEventListener('mousemove', (e) => {
  if (!renderer) return;
  const r = canvas.getBoundingClientRect();
  renderer.hover = renderer.toBoard(e.clientX - r.left, e.clientY - r.top);
  redraw();
});
canvas.addEventListener('mouseleave', () => { if (renderer) { renderer.hover = null; redraw(); } });

canvas.addEventListener('click', (e) => {
  if (!renderer || game.status !== 'ongoing' || aiThinking || !humanTurn()) return;
  const r = canvas.getBoundingClientRect();
  const [x, y] = renderer.toBoard(e.clientX - r.left, e.clientY - r.top);
  const res = game.play(x, y);
  if (!res.ok) { sound.blip(); return; }
  sound.place();
  if (game.status !== 'ongoing') sound.win();
  redraw(); updateHistory();
  if (game.status === 'ongoing' && mode === 'pvai') aiMove();
});

function aiMove() {
  aiThinking = true;
  statusEl.textContent = 'AI thinking…';
  setTimeout(() => {
    const move = bestMove(game, depth);
    if (move) {
      game.play(move[0], move[1]);
      sound.place();
      if (game.status !== 'ongoing') sound.win();
    }
    aiThinking = false;
    redraw(); updateHistory();
  }, 30);
}

undoBtn.addEventListener('click', () => {
  if (!game || aiThinking) return;
  // In PvAI, undo back to the human's turn: remove the AI reply and, when the
  // last move was the human's own (e.g. after a history jump), just that one —
  // instead of a fixed double-pop that could desync whose turn it is.
  let moved = game.undo();
  if (mode === 'pvai') while (moved && game.current !== humanColor) moved = game.undo();
  redraw(); updateHistory();
});
restartBtn.addEventListener('click', () => menuEl.classList.remove('hidden'));
muteBtn.addEventListener('click', () => { muteBtn.textContent = sound.toggleMuted() ? '🔇' : '🔊'; });

document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    start(btn.dataset.mode, btn.dataset.color === 'white' ? WHITE : BLACK);
  });
});
