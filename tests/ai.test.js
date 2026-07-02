import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLACK, WHITE } from '../src/engine/board.js';
import { Game } from '../src/engine/game.js';
import { bestMove } from '../src/ai/ai.js';

test('first move plays center-ish', () => {
  const g = new Game();
  const [x, y] = bestMove(g);
  assert.ok(x >= 6 && x <= 8 && y >= 6 && y <= 8);
});

test('AI takes immediate winning move', () => {
  const g = new Game();
  g.play(3, 7); g.play(0, 0);
  g.play(4, 7); g.play(1, 0);
  g.play(5, 7); g.play(2, 0);
  g.play(6, 7); g.play(3, 0);
  // black to move, can win at (2,7) or (7,7)
  const [x, y] = bestMove(g);
  const r = g.play(x, y);
  assert.equal(r.status, 'black_win');
});

test('AI blocks opponent open four', () => {
  const g = new Game();
  g.play(0, 0); g.play(3, 5);
  g.play(0, 1); g.play(4, 5);
  g.play(0, 2); g.play(5, 5);
  g.play(10, 10); g.play(6, 5);
  // black to move, must block at (2,5) or (7,5)
  const [x, y] = bestMove(g);
  assert.ok((x === 2 && y === 5) || (x === 7 && y === 5), `expected block, got ${x},${y}`);
});
