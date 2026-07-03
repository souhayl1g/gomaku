import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Board, SIZE, EMPTY, BLACK, WHITE } from '../src/engine/board.js';

test('new board is empty 15x15', () => {
  const b = new Board();
  assert.equal(SIZE, 15);
  assert.equal(b.get(0, 0), EMPTY);
  assert.equal(b.get(14, 14), EMPTY);
});
test('place sets a cell and get reads it', () => {
  const b = new Board();
  b.place(3, 4, BLACK);
  assert.equal(b.get(3, 4), BLACK);
});
test('inBounds guards edges', () => {
  const b = new Board();
  assert.equal(b.inBounds(0, 0), true);
  assert.equal(b.inBounds(14, 14), true);
  assert.equal(b.inBounds(-1, 0), false);
  assert.equal(b.inBounds(15, 0), false);
});
test('clone is independent', () => {
  const b = new Board();
  b.place(1, 1, WHITE);
  const c = b.clone();
  c.place(2, 2, BLACK);
  assert.equal(b.get(2, 2), EMPTY);
  assert.equal(c.get(1, 1), WHITE);
});
test('isFull reports full board', () => {
  const b = new Board();
  assert.equal(b.isFull(), false);
  for (let x = 0; x < SIZE; x++)
    for (let y = 0; y < SIZE; y++) b.place(x, y, BLACK);
  assert.equal(b.isFull(), true);
});
test('board accepts a custom size', () => {
  const b = new Board(19);
  assert.equal(b.size, 19);
  assert.equal(b.inBounds(18, 18), true);
  assert.equal(b.inBounds(19, 0), false);
  b.place(18, 18, BLACK);
  assert.equal(b.get(18, 18), BLACK);
});
test('custom-size clone preserves size and is independent', () => {
  const b = new Board(19);
  b.place(10, 10, WHITE);
  const c = b.clone();
  assert.equal(c.size, 19);
  c.place(0, 0, BLACK);
  assert.equal(b.get(0, 0), EMPTY);
});
