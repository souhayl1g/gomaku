# Gomaku — Five-in-a-Row Design Spec

**Date:** 2026-07-02
**Status:** Approved

## Overview

Gomaku is a browser-based Gomoku (five-in-a-row) game with a pure, unit-tested
game engine, a canvas UI, and a heuristic + minimax AI opponent. Supports both
Player-vs-Player (local) and Player-vs-AI modes on a 15×15 board with freestyle
rules.

## Goals

- Correct, fully-tested game engine with zero browser dependencies.
- Polished, distinctive canvas UI (theme, animations, hover ghost, win-line).
- Instant, competent AI (blocks threats, takes wins).
- Clean module boundaries so units can be built and tested independently.

## Non-Goals (YAGNI)

- Renju / forbidden-move rules (freestyle only).
- Networked multiplayer.
- Adjustable AI difficulty UI (single strong AI).
- Persistence / accounts / leaderboards.

## Rules

- Board: 15×15 intersections.
- Black moves first, players alternate.
- Win: a maximal run of **≥ 5** same-color stones along any of the 4 axes
  (horizontal, vertical, both diagonals) passing through the last move.
- Draw: board full with no winner.
- Illegal moves (occupied cell, off-board, or when game over) are rejected;
  engine never throws for game logic.

## Architecture

```
gomaku/
  src/
    engine/
      board.js     15×15 grid state, place/get, clone, isFull
      rules.js     checkWin(board, x, y, player), run-length ≥5 on 4 axes
      game.js      turn state machine: current player, status, history, undo
    ai/
      ai.js        threat scoring + minimax(depth 2) + alpha-beta, move ordering
    ui/
      render.js    canvas draw: grid, stones, hover ghost, last-move dot, win-line
      controls.js  mode menu, input handling, undo, timer, end screens
      main.js      wires engine + ai + ui
  tests/
    engine.test.js   win in all 4 directions, overline (≥5), draw, illegal, undo
    ai.test.js       AI blocks open-four, takes immediate win
  index.html
  styles.css
```

### Modules

**engine/board.js** — Holds a 15×15 array of cell states (`0` empty, `1` black,
`2` white). Methods: `get(x,y)`, `place(x,y,player)`, `inBounds(x,y)`,
`isFull()`, `clone()`. No knowledge of rules or turns.

**engine/rules.js** — Pure functions. `checkWin(board, x, y, player)` returns
true if placing `player` at `(x,y)` creates a run ≥5 through that point. Counts
in both directions along each of the 4 axes and sums.

**engine/game.js** — Owns a `Board` + turn/status. `play(x,y)` validates via
rules, updates state, records history, flips turn, sets status
(`ongoing|black_win|white_win|draw`). Returns `{ok, reason?, status}`. Supports
`undo()`. Single source of truth.

**ai/ai.js** — `bestMove(game)` for the AI's color. Static evaluation scores
threat patterns (open/closed 2/3/4) for self minus weighted opponent threats.
Minimax depth 2 with alpha-beta pruning; candidate moves restricted to cells
near existing stones and ordered by a threat-symmetric heuristic (a cell's value
to either side) so defensive squares are searched, not pruned — keeps play both
competent and instant (<150ms/move).

**ui/render.js** — Canvas rendering: wood-grain board, gridlines + star points,
stones with drop animation, translucent ghost stone on hover, last-move marker,
glowing line through the winning five.

**ui/controls.js** — Start menu (PvP / PvAI + color choice), maps click to board
coords, undo button, per-turn timer, win/lose/draw end screen with restart.

**ui/main.js** — Instantiates `Game`, wires UI events to `game.play`, and in
PvAI drives `ai.bestMove` after the human move when status is ongoing.

## Data Flow

1. User clicks canvas → `controls` converts to `(x,y)`.
2. `game.play(x,y)` → engine validates + mutates + returns status.
3. `render` redraws board from `game` state.
4. If PvAI and status ongoing → `ai.bestMove(game)` → `game.play` → redraw.
5. On win/draw, `controls` shows end screen.

Engine is the sole owner of state; UI and AI never mutate the board directly.

## Error Handling

- Engine returns `{ok:false, reason}` for illegal moves; no throws for game logic.
- UI ignores input when it is not the active human's turn or the game is over.
- AI always returns a legal move while the game is ongoing.

## Testing

- Headless Node tests via `node --test` (no browser needed).
- Engine: wins on each axis, overline ≥5, full-board draw, occupied/off-board
  rejection, undo restores prior state and turn.
- AI: blocks an opponent open-four, plays the winning move when available.

## Development / Agent Plan

1. Spec (this doc) → writing-plans produces phased implementation plan.
2. Parallel build agents: engine, ai, ui — built against the plan in this folder.
3. Test agent writes/runs engine + ai tests.
4. Code-review agent checks each module against plan and standards.
5. User approves each phase.
