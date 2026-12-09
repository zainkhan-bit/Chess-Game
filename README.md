# Royal Gambit – Chess Game Application

A complete, browser-based chess game built as a university Software Development Life Cycle (SDLC) project. Play a friend on the same device, play a friend **online with a join code**, or challenge the Stockfish engine at three difficulty levels, with every rule of chess enforced, smooth animations, and a premium interface designed in Figma.

**▶ Play now: [chess-game-kappa-five.vercel.app](https://chess-game-kappa-five.vercel.app)** (no install; works on desktop and phone)

![Game screen](docs/screenshots/05-game-screen.png)

## Team

| Name | Registration No. | Role |
|---|---|---|
| Zain Khan | 66157 | Project lead, rules engine, game state, AI integration, unit/integration testing |
| Sameer Abdullah | 64860 | UI/UX (Figma), front-end components, chessboard interaction and animation, UI/system testing |

## Features

**Gameplay**
- Player vs Player (same device) with custom names
- **Play Online:** create a game, share the 6-character code or invite link, and a friend on another device joins (three independent free routes run at once: PeerJS and Nostr relays with a direct WebRTC link, plus an encrypted relay through public MQTT brokers for networks that block direct links; no server or account needed)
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

React 19 · TypeScript 7 · Vite 8 · Tailwind CSS 4 · Framer Motion · chess.js · Stockfish 19 (WASM) · PeerJS + Trystero (WebRTC) · Vitest · Testing Library · Playwright. No paid services or APIs.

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

## Deploying to Vercel

The live version is deployed at **<https://chess-game-kappa-five.vercel.app>** and updates automatically on every push to `main`.

To deploy your own copy:

1. Sign in at [vercel.com](https://vercel.com) with GitHub and choose **Add New… → Project**.
2. Import this repository and click **Deploy** (settings come from `vercel.json`).
3. Share the `*.vercel.app` address. Anyone can open it, click **Play Online → Create Game**, and send the code to a friend.

Details and optional self-hosted signalling: [Installation Guide §12.4a](docs/12-Installation-Guide.md#124a-deploy-to-vercel-public-link-for-online-play).

## Testing

```bash
npm test                        # 83 unit + integration tests
npm run test:coverage           # with coverage
npx playwright install chromium # once
npm run test:e2e                # 27 browser tests: UI, system, online, performance, screenshots
```

Latest results (9 Dec 2026): **110 of 110 automated tests passed.** See the [Testing Report](docs/10-Testing-Report.md).

## How to play

1. Click **Play Now** → **New Game**.
2. Choose **Player vs Player**, **Play Online** (create a game and share the code, or join with a code) or **Player vs Computer** (then pick a difficulty and colour).
3. Move by dragging a piece, or click a piece and then a highlighted square. Keyboard: arrow keys + Enter.
4. Use **Undo**, **Flip**, **Restart** or **Resign** in the side panel.
5. The game ends on checkmate, a draw, resignation or time-out; choose **Play Again**, **Review Board** or **Main Menu**.

Full instructions: [User Manual](docs/11-User-Manual.md).

## Project structure

```
src/core        chess rules wrapper, move validation, piece tracking, notation
src/ai          Stockfish worker, fallback engine, difficulty levels
src/net         online play: join codes, message protocol, PeerJS + Nostr + MQTT-relay matchmaking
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
- React, Vite, Tailwind CSS, Framer Motion, PeerJS, Trystero – MIT

Because the distributed app includes Stockfish (GPL-3.0), the project source is provided with it.
