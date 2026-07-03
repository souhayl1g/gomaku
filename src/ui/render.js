import { SIZE, BLACK, WHITE, EMPTY } from '../engine/board.js';

const MARGIN = 30;

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cell = (canvas.width - MARGIN * 2) / (SIZE - 1);
    this.hover = null; // [x,y] or null
  }
  toBoard(px, py) {
    const x = Math.round((px - MARGIN) / this.cell);
    const y = Math.round((py - MARGIN) / this.cell);
    return [x, y];
  }
  toPixel(x, y) {
    return [MARGIN + x * this.cell, MARGIN + y * this.cell];
  }
  draw(game, currentColor) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const grad = ctx.createLinearGradient(0, 0, W, W);
    grad.addColorStop(0, '#e8b96a');
    grad.addColorStop(1, '#d49a4a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, W);
    ctx.strokeStyle = 'rgba(60,40,10,0.8)';
    ctx.lineWidth = 1;
    for (let i = 0; i < SIZE; i++) {
      const [x0, y0] = this.toPixel(i, 0);
      const [, y1] = this.toPixel(i, SIZE - 1);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.stroke();
      const [ax, ay] = this.toPixel(0, i);
      const [bx] = this.toPixel(SIZE - 1, i);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, ay); ctx.stroke();
    }
    for (const [sx, sy] of [[3,3],[11,3],[3,11],[11,11],[7,7]]) {
      const [px, py] = this.toPixel(sx, sy);
      ctx.fillStyle = 'rgba(60,40,10,0.9)';
      ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
    }
    const b = game.board;
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const v = b.get(x, y);
        if (v !== EMPTY) this.stone(x, y, v, 1);
      }
    const last = game.history[game.history.length - 1];
    if (last) {
      const [px, py] = this.toPixel(last[0], last[1]);
      ctx.strokeStyle = '#e33'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, this.cell * 0.18, 0, Math.PI * 2); ctx.stroke();
    }
    if (this.hover && game.status === 'ongoing') {
      const [hx, hy] = this.hover;
      if (b.inBounds(hx, hy) && b.get(hx, hy) === EMPTY)
        this.stone(hx, hy, currentColor, 0.35);
    }
    if (game.winningLine) this.winLine(game.winningLine);
  }
  stone(x, y, color, alpha) {
    const ctx = this.ctx;
    const [px, py] = this.toPixel(x, y);
    const r = this.cell * 0.42;
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(px - r/3, py - r/3, r/4, px, py, r);
    if (color === BLACK) { g.addColorStop(0, '#555'); g.addColorStop(1, '#000'); }
    else { g.addColorStop(0, '#fff'); g.addColorStop(1, '#cfcfcf'); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  winLine(cells) {
    const ctx = this.ctx;
    const [ax, ay] = this.toPixel(cells[0][0], cells[0][1]);
    const [bx, by] = this.toPixel(cells[cells.length - 1][0], cells[cells.length - 1][1]);
    ctx.strokeStyle = 'rgba(255,60,60,0.9)';
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255,0,0,0.7)'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.shadowBlur = 0;
  }
}
