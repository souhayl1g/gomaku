import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLACK, WHITE } from '../src/engine/board.js';
import { Game } from '../src/engine/game.js';

test('black moves first, turn alternates', () => {
  const g = new Game();
  assert.equal(g.current, BLACK);
  g.play(7, 7);
  assert.equal(g.current, WHITE);
});
test('illegal move on occupied cell is rejected', () => {
  const g = new Game();
  g.play(7, 7);
  const r = g.play(7, 7);
  assert.equal(r.ok, false);
  assert.equal(g.current, WHITE);
});
test('off-board move rejected', () => {
  const g = new Game();
  const r = g.play(-1, 0);
  assert.equal(r.ok, false);
});
test('black wins with five horizontally', () => {
  const g = new Game();
  for (let x = 0; x < 4; x++) { g.play(x, 0); g.play(x, 1); }
  const r = g.play(4, 0);
  assert.equal(r.status, 'black_win');
  assert.ok(g.winningLine);
  assert.equal(g.status, 'black_win');
});
test('no moves accepted after game over', () => {
  const g = new Game();
  for (let x = 0; x < 4; x++) { g.play(x, 0); g.play(x, 1); }
  g.play(4, 0);
  const r = g.play(7, 7);
  assert.equal(r.ok, false);
});
test('undo restores previous state and turn', () => {
  const g = new Game();
  g.play(7, 7);
  g.play(8, 8);
  g.undo();
  assert.equal(g.current, WHITE);
  assert.equal(g.board.get(8, 8), 0);
  assert.equal(g.history.length, 1);
});
test('19x19 game wins with five in a row', () => {
  const g = new Game(19);
  assert.equal(g.board.size, 19);
  for (let x = 10; x < 14; x++) { g.play(x, 18); g.play(x, 0); }
  const r = g.play(14, 18);
  assert.equal(r.status, 'black_win');
});
