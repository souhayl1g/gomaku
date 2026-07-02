import { SIZE, EMPTY, BLACK, WHITE } from '../engine/board.js';
import { checkWin } from '../engine/rules.js';

const DIRS = [ [1, 0], [0, 1], [1, 1], [1, -1] ];

function opponent(p) { return p === BLACK ? WHITE : BLACK; }

function runValue(len, open) {
  if (len >= 5) return 1000000;
  if (open === 0) return 0;
  if (len === 4) return open === 2 ? 100000 : 10000;
  if (len === 3) return open === 2 ? 5000 : 500;
  if (len === 2) return open === 2 ? 200 : 50;
  return open === 2 ? 10 : 2;
}

function scoreFor(board, player) {
  let score = 0;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (board.get(x, y) !== player) continue;
      for (const [dx, dy] of DIRS) {
        const px = x - dx, py = y - dy;
        if (board.inBounds(px, py) && board.get(px, py) === player) continue;
        let len = 0, cx = x, cy = y;
        while (board.inBounds(cx, cy) && board.get(cx, cy) === player) { len++; cx += dx; cy += dy; }
        const beforeOpen = board.inBounds(px, py) && board.get(px, py) === EMPTY;
        const afterOpen = board.inBounds(cx, cy) && board.get(cx, cy) === EMPTY;
        const openCount = (beforeOpen ? 1 : 0) + (afterOpen ? 1 : 0);
        score += runValue(len, openCount);
      }
    }
  }
  return score;
}

function evaluate(board, player) {
  return scoreFor(board, player) - scoreFor(board, opponent(player)) * 1.1;
}

function candidates(board) {
  const seen = new Set();
  const out = [];
  let any = false;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (board.get(x, y) === EMPTY) continue;
      any = true;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx, ny = y + dy;
          if (!board.inBounds(nx, ny) || board.get(nx, ny) !== EMPTY) continue;
          const key = ny * SIZE + nx;
          if (seen.has(key)) continue;
          seen.add(key); out.push([nx, ny]);
        }
      }
    }
  }
  if (!any) return [[7, 7]];
  return out;
}

function shallow(board, [x, y], player) {
  board.place(x, y, player);
  const s = scoreFor(board, player);
  board.place(x, y, EMPTY);
  return s;
}

function minimax(board, depth, alpha, beta, maxing, me) {
  const cand = candidates(board);
  if (depth === 0 || cand.length === 0) return evaluate(board, me);
  const player = maxing ? me : opponent(me);
  cand.sort((a, b) => shallow(board, b, player) - shallow(board, a, player));
  const limit = Math.min(cand.length, 12);
  if (maxing) {
    let best = -Infinity;
    for (let i = 0; i < limit; i++) {
      const [x, y] = cand[i];
      board.place(x, y, player);
      const won = checkWin(board, x, y, player);
      const val = won ? 1000000 - (4 - depth) : minimax(board, depth - 1, alpha, beta, false, me);
      board.place(x, y, EMPTY);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < limit; i++) {
      const [x, y] = cand[i];
      board.place(x, y, player);
      const won = checkWin(board, x, y, player);
      const val = won ? -1000000 + (4 - depth) : minimax(board, depth - 1, alpha, beta, true, me);
      board.place(x, y, EMPTY);
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (alpha >= beta) break;
    }
    return best;
  }
}

export function bestMove(game) {
  const me = game.current;
  const board = game.board;
  const cand = candidates(board);
  for (const [x, y] of cand) {
    board.place(x, y, me);
    const won = checkWin(board, x, y, me);
    board.place(x, y, EMPTY);
    if (won) return [x, y];
  }
  const opp = opponent(me);
  for (const [x, y] of cand) {
    board.place(x, y, opp);
    const won = checkWin(board, x, y, opp);
    board.place(x, y, EMPTY);
    if (won) return [x, y];
  }
  let best = -Infinity, move = cand[0];
  cand.sort((a, b) => shallow(board, b, me) - shallow(board, a, me));
  const limit = Math.min(cand.length, 14);
  for (let i = 0; i < limit; i++) {
    const [x, y] = cand[i];
    board.place(x, y, me);
    const won = checkWin(board, x, y, me);
    const val = won ? 1000000 : minimax(board, 2, -Infinity, Infinity, false, me);
    board.place(x, y, EMPTY);
    if (val > best) { best = val; move = [x, y]; }
  }
  return move;
}
