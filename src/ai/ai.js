import { SIZE, EMPTY, BLACK, WHITE } from '../engine/board.js';
import { checkWin } from '../engine/rules.js';

// The AI reverts trial moves with board.place(x, y, EMPTY); Board.place
// self-maintains its stone count, so no manual count bookkeeping is needed here.

const DIRS = [ [1, 0], [0, 1], [1, 1], [1, -1] ];

function opponent(p) { return p === BLACK ? WHITE : BLACK; }

// Value of a single same-color run of `len` stones with `open` free ends.
function runValue(len, open) {
  if (len >= 5) return 1000000;
  if (open === 0) return 0;
  if (len === 4) return open === 2 ? 100000 : 10000;
  if (len === 3) return open === 2 ? 5000 : 500;
  if (len === 2) return open === 2 ? 200 : 50;
  return open === 2 ? 10 : 2;
}

// Sum threat value of every maximal run for `player`, counted once at its start.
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

function evaluate(board, me) {
  return scoreFor(board, me) - scoreFor(board, opponent(me)) * 1.1;
}

// Empty cells within `radius` of any stone (center on an empty board).
function candidates(board, radius) {
  const seen = new Set();
  const out = [];
  let any = false;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (board.get(x, y) === EMPTY) continue;
      any = true;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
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

// Rank a cell by BOTH the mover's gain AND the opponent's threat there, so
// critical defensive squares surface into the search instead of being pruned.
function moveScore(board, x, y, me) {
  const opp = opponent(me);
  board.place(x, y, me);
  const gain = scoreFor(board, me);
  board.place(x, y, EMPTY);
  board.place(x, y, opp);
  const deny = scoreFor(board, opp);
  board.place(x, y, EMPTY);
  return gain + deny;
}

function ordered(board, cand, mover, limit) {
  cand.sort((a, b) => moveScore(board, b[0], b[1], mover) - moveScore(board, a[0], a[1], mover));
  return cand.slice(0, Math.min(cand.length, limit));
}

function minimax(board, depth, alpha, beta, maxing, me) {
  const cand = candidates(board, 1);
  if (depth === 0 || cand.length === 0) return evaluate(board, me);
  const mover = maxing ? me : opponent(me);
  const moves = ordered(board, cand, mover, 8);
  if (maxing) {
    let best = -Infinity;
    for (const [x, y] of moves) {
      board.place(x, y, mover);
      const won = checkWin(board, x, y, mover);
      const val = won ? 1000000 - (4 - depth) : minimax(board, depth - 1, alpha, beta, false, me);
      board.place(x, y, EMPTY);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const [x, y] of moves) {
      board.place(x, y, mover);
      const won = checkWin(board, x, y, mover);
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
  const cand = candidates(board, 2);
  if (cand.length === 0) return null;
  // immediate win: scan every candidate
  for (const [x, y] of cand) {
    board.place(x, y, me);
    const won = checkWin(board, x, y, me);
    board.place(x, y, EMPTY);
    if (won) return [x, y];
  }
  // immediate block: scan every candidate
  const opp = opponent(me);
  for (const [x, y] of cand) {
    board.place(x, y, opp);
    const won = checkWin(board, x, y, opp);
    board.place(x, y, EMPTY);
    if (won) return [x, y];
  }
  let best = -Infinity, move = cand[0];
  const moves = ordered(board, cand, me, 12);
  for (const [x, y] of moves) {
    board.place(x, y, me);
    const won = checkWin(board, x, y, me);
    const val = won ? 1000000 : minimax(board, 2, -Infinity, Infinity, false, me);
    board.place(x, y, EMPTY);
    if (val > best) { best = val; move = [x, y]; }
  }
  return move;
}
