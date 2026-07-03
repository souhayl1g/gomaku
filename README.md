# Gomaku — Five in a Row

A browser Gomoku (five-in-a-row) game: a pure, unit-tested game engine, a
heuristic + minimax AI with selectable difficulty, and a polished HTML5 Canvas
board. Play a friend locally or take on the computer, on a 15×15 or 19×19 board.
No build step, no dependencies.

## Play

```bash
python3 -m http.server 8000    # from the repo root
# open http://localhost:8000
```

Any static file server works — the app is plain ES modules, HTML, and CSS.

From the menu, choose a **board size** (15×15 or 19×19) and, for Vs-AI games, a
**difficulty**, then pick a mode:

- **Two Players** — local hot-seat, alternating turns.
- **Vs AI — Black / White** — you play the chosen color (Black moves first; pick
  White to let the AI open).

Freestyle rules: first to **five or more** in a row (horizontal, vertical, or
diagonal) wins; a full board with no line is a draw.

### Features

- **Two board sizes:** 15×15 (standard) and 19×19.
- **Three AI levels:** Easy / Medium / Hard (search depth 1 / 2 / 3).
- **Sound cues** (WebAudio, no assets): stone placement, win fanfare, and an
  illegal-move blip — with a **mute** toggle.
- **Move-history panel:** every move listed in coordinate notation; **click any
  move to rewind** the board to that point (and branch from there).
- Hover ghost stone, last-move marker, glowing win line, per-turn timer, and
  **Undo** (rewinds back to your turn in Vs-AI mode).

## Project layout

```
src/
  engine/        pure game logic — zero browser dependencies, Node-testable
    board.js       N×N grid state (get/place/clone/isFull/inBounds), size-parameterized
    rules.js       checkWin — run of ≥5 on any of 4 axes (overline counts)
    game.js        turn state machine: play/undo, status, history, winningLine
  ai/
    ai.js          bestMove(game, depth) — threat scoring + minimax + alpha-beta
  ui/
    render.js      canvas drawing (board theme, stones, ghost, win line), size-aware
    sound.js       WebAudio cue synth + mute
    main.js        wiring: menus, input, timer, undo, move history, end states
tests/             node --test suites for engine + AI (27 tests)
index.html         page shell
styles.css         dark theme
docs/superpowers/  design spec + implementation plan
```

The engine is the single source of truth for game state; the UI and AI import it
and never mutate the board directly.

## Tests

```bash
node --test        # 27 tests: board, rules, game, ai
```

Engine and AI are covered headlessly (no browser needed): wins on every axis,
overline, draw, illegal-move rejection, undo, custom board sizes, and AI
behaviour across difficulties (takes an immediate win, blocks a forced four,
blocks a developing open three, stays legal on 19×19).

## How the AI works

`bestMove(game, depth)` first takes any immediate winning move and blocks any
immediate loss (both scan every candidate). Otherwise it searches with minimax
and alpha-beta pruning over cells near existing stones, to `depth` plies
(difficulty). Move ordering is **threat-symmetric** — a square is ranked by what
*either* side gains there — so defensive squares are searched rather than pruned.
Static evaluation scores open/closed runs of 2–4 for the mover minus the
opponent's threats. Typical move time stays well under a few hundred ms.

## Requirements

- A modern browser (ES modules + Canvas + WebAudio).
- Node 18+ only to run the test suite.

## License

MIT — see [LICENSE](LICENSE).
