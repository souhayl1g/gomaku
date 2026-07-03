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

test('AI blocks a developing open three', () => {
  const g = new Game();
  // white builds an open three at y=7 (x=5,6,7); black plays 3 isolated
  // corners that form no threat of their own, so blocking is clearly best.
  g.play(0, 0);  g.play(5, 7);
  g.play(0, 14); g.play(6, 7);
  g.play(14, 0); g.play(7, 7);
  // black to move; white open three, block ends are (4,7) or (8,7)
  const [x, y] = bestMove(g);
  assert.ok((x === 4 && y === 7) || (x === 8 && y === 7), `expected open-three block, got ${x},${y}`);
});

test('easy (depth 1) still takes an immediate win', () => {
  const g = new Game();
  g.play(3, 7); g.play(0, 0);
  g.play(4, 7); g.play(1, 0);
  g.play(5, 7); g.play(2, 0);
  g.play(6, 7); g.play(3, 0);
  const [x, y] = bestMove(g, 1);
  const r = g.play(x, y);
  assert.equal(r.status, 'black_win');
});
test('hard (depth 3) blocks an open four', () => {
  const g = new Game();
  g.play(0, 0); g.play(3, 5);
  g.play(0, 1); g.play(4, 5);
  g.play(0, 2); g.play(5, 5);
  g.play(10, 10); g.play(6, 5);
  const [x, y] = bestMove(g, 3);
  assert.ok((x === 2 && y === 5) || (x === 7 && y === 5), `expected block, got ${x},${y}`);
});
test('AI returns an in-bounds legal move on a 19x19 board', () => {
  const g = new Game(19);
  g.play(9, 9);          // black
  const [x, y] = bestMove(g, 2); // white
  assert.ok(g.board.inBounds(x, y));
  assert.equal(g.board.get(x, y), 0);
});
