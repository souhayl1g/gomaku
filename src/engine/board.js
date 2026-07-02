export const SIZE = 15;
export const EMPTY = 0;
export const BLACK = 1;
export const WHITE = 2;

export class Board {
  constructor(cells) {
    this.cells = cells ? cells.slice() : new Array(SIZE * SIZE).fill(EMPTY);
    this.count = cells ? this.cells.filter((c) => c !== EMPTY).length : 0;
  }
  idx(x, y) { return y * SIZE + x; }
  inBounds(x, y) { return x >= 0 && x < SIZE && y >= 0 && y < SIZE; }
  get(x, y) { return this.cells[this.idx(x, y)]; }
  place(x, y, player) {
    const i = this.idx(x, y);
    const old = this.cells[i];
    if (old === EMPTY && player !== EMPTY) this.count++;
    else if (old !== EMPTY && player === EMPTY) this.count--;
    this.cells[i] = player;
  }
  isFull() { return this.count >= SIZE * SIZE; }
  clone() { return new Board(this.cells); }
}
