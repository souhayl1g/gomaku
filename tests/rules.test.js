import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Board, BLACK } from '../src/engine/board.js';
import { checkWin } from '../src/engine/rules.js';

test('horizontal five wins', () => {
  const b = new Board();
  for (let x = 0; x < 5; x++) b.place(x, 7, BLACK);
  const w = checkWin(b, 4, 7, BLACK);
  assert.equal(w.length, 5);
});
test('vertical five wins', () => {
  const b = new Board();
  for (let y = 3; y < 8; y++) b.place(6, y, BLACK);
  assert.ok(checkWin(b, 6, 7, BLACK));
});
test('diagonal down-right five wins', () => {
  const b = new Board();
  for (let i = 0; i < 5; i++) b.place(2 + i, 2 + i, BLACK);
  assert.ok(checkWin(b, 6, 6, BLACK));
});
test('diagonal up-right five wins', () => {
  const b = new Board();
  for (let i = 0; i < 5; i++) b.place(2 + i, 10 - i, BLACK);
  assert.ok(checkWin(b, 6, 6, BLACK));
});
test('overline (six) still wins', () => {
  const b = new Board();
  for (let x = 0; x < 6; x++) b.place(x, 5, BLACK);
  assert.ok(checkWin(b, 5, 5, BLACK));
});
test('four in a row does not win', () => {
  const b = new Board();
  for (let x = 0; x < 4; x++) b.place(x, 5, BLACK);
  assert.equal(checkWin(b, 3, 5, BLACK), null);
});
