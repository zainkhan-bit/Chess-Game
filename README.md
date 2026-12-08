# Royal Gambit – Chess Game Application

A complete, browser-based chess game built as a university Software Development Life Cycle (SDLC) project. Play a friend on the same device or challenge the Stockfish engine at three difficulty levels, with every rule of chess enforced, smooth animations, and a premium interface designed in Figma.

![Game screen](docs/screenshots/05-game-screen.png)

## Team

| Name | Registration No. | Role |
|---|---|---|
| Zain Khan | 66157 | Project lead, rules engine, game state, AI integration, unit/integration testing |
| Sameer Abdullah | 64860 | UI/UX (Figma), front-end components, chessboard interaction and animation, UI/system testing |

## Features

**Gameplay**
- Player vs Player (same device) with custom names
- Player vs Computer: Easy, Medium, Hard (Stockfish 19 in WebAssembly, with a built-in fallback engine); play as White, Black or Random
- All rules: legal moves for every piece, check, checkmate, stalemate, castling (both sides, all conditions), en passant, promotion to any piece, insufficient material, threefold repetition, fifty-move rule
- Drag-and-drop **and** click-to-move, plus full keyboard control
- Legal-move dots, capture rings, last-move highlight, pulsing check indicator
- Move history in standard algebraic notation, captured pieces and material difference
- Undo (takes back both plies against the computer), restart, resign, flip board
- Game Over screen with reason, moves, captures and duration

**Extras**
- Optional chess clock (5 or 10 minutes)
- Sound effects (synthesised, can be turned off)
- Dark and light app themes; four board themes
- Auto-save and *Continue Saved Game*
- Win/loss/draw statistics
- Instructions screen; responsive layout for phones; reduced-motion support

## Technology

React 19 · TypeScript 7 · Vite 8 · Tailwind CSS 4 · Framer Motion · chess.js · Stockfish 19 (WASM) · Vitest · Testing Library · Playwright. No paid services or APIs.

## Prerequisites

- Node.js **20.19+** (22 LTS recommended) and npm
- A current browser (Chrome, Edge, Firefox or Safari)

## Installation

```bash
cd chess-game
npm install
```

## Running the project

```bash
npm run dev        # development server → http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the build → http://localhost:4173
```

## Testing

```bash
npm test                        # 73 unit + integration tests
npm run test:coverage           # with coverage
npx playwright install chromium # once
npm run test:e2e                # 19 browser tests: UI, system, performance, screenshots
```

Latest results (8 Dec 2026): **92 of 92 automated tests passed.** See the [Testing Report](docs/10-Testing-Report.md).

## How to play

1. Click **Play Now** → **New Game**.
2. Choose **Player vs Player** or **Player vs Computer** (then pick a difficulty and colour).
3. Move by dragging a piece, or click a piece and then a highlighted square. Keyboard: arrow keys + Enter.
4. Use **Undo**, **Flip**, **Restart** or **Resign** in the side panel.
5. The game ends on checkmate, a draw, resignation or time-out; choose **Play Again**, **Review Board** or **Main Menu**.

Full instructions: [User Manual](docs/11-User-Manual.md).

## Project structure

```
src/core        chess rules wrapper, move validation, piece tracking, notation
src/ai          Stockfish worker, fallback engine, difficulty levels
src/state       game reducer, controller hook, settings, save/resume, statistics
src/components  design-system UI, chessboard, game panels
src/screens     the eight screens
tests/          unit, integration and Playwright end-to-end tests
docs/           SDLC documentation, diagrams, Figma exports, screenshots
```

## Documentation

| | |
|---|---|
| [Documentation index](docs/00-README.md) | All 13 SDLC documents |
| [Figma design file](https://www.figma.com/design/ejFqNkEdtjbYU6qj0lznAF) | Design system and 8 screens |
| [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md) | Phase-by-phase progress |
| [DEMO_GUIDE.md](DEMO_GUIDE.md) | Step-by-step demonstration for the instructor |

## Credits and licences

- [chess.js](https://github.com/jhlywa/chess.js) – BSD-2-Clause
- [Stockfish](https://stockfishchess.org) via the [`stockfish`](https://www.npmjs.com/package/stockfish) npm package – GPL-3.0
- Chess pieces: "Cburnett" set by Colin M.L. Burnett – CC BY-SA 3.0 / GPL / BSD
- Fonts: Inter and Playfair Display – SIL Open Font License
- React, Vite, Tailwind CSS, Framer Motion – MIT

Because the distributed app includes Stockfish (GPL-3.0), the project source is provided with it.
