export const SIZE = 15; // default board size
export const EMPTY = 0;
export const BLACK = 1;
export const WHITE = 2;

export class Board {
  constructor(size = SIZE, cells = null) {
    this.size = size;
    this.cells = cells ? cells.slice() : new Array(size * size).fill(EMPTY);
    this.count = cells ? this.cells.filter((c) => c !== EMPTY).length : 0;
  }
  idx(x, y) { return y * this.size + x; }
  inBounds(x, y) { return x >= 0 && x < this.size && y >= 0 && y < this.size; }
  get(x, y) { return this.cells[this.idx(x, y)]; }
  place(x, y, player) {
    const i = this.idx(x, y);
    const old = this.cells[i];
    if (old === EMPTY && player !== EMPTY) this.count++;
    else if (old !== EMPTY && player === EMPTY) this.count--;
    this.cells[i] = player;
  }
  isFull() { return this.count >= this.size * this.size; }
  clone() { return new Board(this.size, this.cells); }
}
