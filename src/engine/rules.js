const DIRS = [ [1, 0], [0, 1], [1, 1], [1, -1] ];

export function checkWin(board, x, y, player) {
  for (const [dx, dy] of DIRS) {
    const cells = [[x, y]];
    let cx = x + dx, cy = y + dy;
    while (board.inBounds(cx, cy) && board.get(cx, cy) === player) {
      cells.push([cx, cy]); cx += dx; cy += dy;
    }
    cx = x - dx; cy = y - dy;
    while (board.inBounds(cx, cy) && board.get(cx, cy) === player) {
      cells.unshift([cx, cy]); cx -= dx; cy -= dy;
    }
    if (cells.length >= 5) return cells;
  }
  return null;
}
