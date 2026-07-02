import { Board, BLACK, WHITE, EMPTY } from './board.js';
import { checkWin } from './rules.js';

export class Game {
  constructor() {
    this.board = new Board();
    this.current = BLACK;
    this.status = 'ongoing';
    this.history = [];
    this.winningLine = null;
  }
  play(x, y) {
    if (this.status !== 'ongoing') return { ok: false, reason: 'game_over', status: this.status };
    if (!this.board.inBounds(x, y)) return { ok: false, reason: 'off_board', status: this.status };
    if (this.board.get(x, y) !== EMPTY) return { ok: false, reason: 'occupied', status: this.status };

    const player = this.current;
    this.board.place(x, y, player);
    this.history.push([x, y]);

    const win = checkWin(this.board, x, y, player);
    if (win) {
      this.winningLine = win;
      this.status = player === BLACK ? 'black_win' : 'white_win';
    } else if (this.board.isFull()) {
      this.status = 'draw';
    } else {
      this.current = player === BLACK ? WHITE : BLACK;
    }
    return { ok: true, status: this.status };
  }
  undo() {
    const last = this.history.pop();
    if (!last) return false;
    const [x, y] = last;
    this.board.place(x, y, EMPTY);
    this.board.count--;
    this.status = 'ongoing';
    this.winningLine = null;
    this.current = (this.history.length % 2 === 0) ? BLACK : WHITE;
    return true;
  }
}
