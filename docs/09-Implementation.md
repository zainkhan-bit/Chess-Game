# 9. Implementation Documentation

**Project:** Royal Gambit · **Team:** Zain Khan (66157), Sameer Abdullah (64860)

## 9.1 Technology stack

| Layer | Technology | Version | Why |
|---|---|---|---|
| Language | TypeScript (strict) | 7.0 | Type safety for game state and engine messages |
| UI | React | 19 | Component model, large ecosystem |
| Build / dev server | Vite | 8 | Instant dev server, simple static build |
| Styling | Tailwind CSS (`@tailwindcss/vite`) | 4 | Utility classes mapped to design tokens via `@theme` |
| Animation | Framer Motion | 15 | Layout and spring animations, `AnimatePresence` for captures |
| Rules | chess.js | 1.4 | Proven legal-move generation and game-end detection |
| Engine | stockfish (npm), `stockfish-19-lite-single` WASM | 19 | Strong open-source engine, runs offline in a worker |
| Fonts | @fontsource/inter, @fontsource/playfair-display | 5 | Self-hosted fonts, no external requests |
| Tests | Vitest + Testing Library + jsdom; Playwright | 5 / 1.65 | Unit/integration and real-browser UI/system tests |
| Online play | PeerJS (+ `peer` PeerServer for tests), Trystero (Nostr) | 1.5 / 1.0, 0.27 | WebRTC data channels with two independent free matchmaking routes, no server of our own |
| Lint | oxlint | 1.9 | Fast linting with React rules |

## 9.2 Project structure

```
chess-game/
├── index.html                 # entry HTML
├── public/favicon.svg         # gold knight icon
├── scripts/copy-engine.mjs    # copies Stockfish JS+WASM to public/engine before dev/build
├── src/
│   ├── main.tsx, App.tsx      # bootstrap and screen state machine
│   ├── index.css              # design tokens, themes, board themes
│   ├── core/                  # DOMAIN: rules wrapper, piece tracking, notation, types
│   ├── ai/                    # AI: Stockfish worker, fallback engine, UCI, difficulty
│   ├── state/                 # reducer, controller hook, settings, persistence, stats
│   ├── net/                   # ONLINE: join codes, protocol, PeerJS + Nostr routes, matchmaking
│   ├── audio/sound.ts         # Web Audio sound effects
│   ├── components/ui/         # design-system components
│   ├── components/board/      # chessboard + promotion dialog
│   ├── components/game/       # player cards, captured pieces, move history, game over
│   ├── screens/               # the 8 screens (Game Over is a modal in GameScreen)
│   └── assets/pieces/         # Cburnett SVG pieces
├── tests/
│   ├── unit/                  # UT-01 … UT-66
│   ├── integration/           # IT-01 … IT-17
│   └── e2e/                   # UI-01 … UI-11, ST-01 … ST-04, ON-01 … ON-02, PERF-01 … 03, screenshots
└── docs/                      # this documentation
```

Size: about 2,650 lines of application TypeScript/TSX and 1,000 lines of tests.

## 9.3 Implementation of each module

### Chess Rules Engine and Move Validation (`src/core/chessRules.ts`)
- `replay(moves)` creates a `Chess` instance from the start position and applies every move – the position is always derived from the history.
- `tryMove(chess, {from, to, promotion})` calls chess.js inside `try/catch` (chess.js throws on illegal moves) and returns a `MoveRecord` or `null`.
- `legalTargets(chess, square)` returns destination squares only for the side to move; chess.js already excludes moves that leave the king in check (pins, moving into check, castling through check).
- `isPromotionMove` detects a pawn reaching the last rank so the UI can open the promotion dialog before the move is sent.
- `detectOutcome` checks, in order: checkmate, stalemate, insufficient material, threefold repetition, fifty-move rule.
- `hasMatingMaterial(chess, color)` implements the FIDE rule that a player who runs out of time only loses if the opponent could still checkmate.
- `capturedPieces(history)` and `materialBalance` derive captured pieces (including en passant captures) and the point difference (P1 N3 B3 R5 Q9).

### Animation identity (`src/core/pieceTracking.ts`)
React needs a stable `key` per piece to animate it from one square to another. `trackPieces(history)` assigns ids to the 32 starting pieces and replays the moves, moving ids along, removing captured ones (including the pawn removed by en passant), moving the rook when castling, and changing the type on promotion. The board renders each tracked piece as a `motion.div` positioned by `x/y` so Framer Motion springs it to its new square.

### Game State Management (`src/state/gameReducer.ts`, `useChessGame.ts`)
- Pure reducer handling `NEW_GAME`, `MOVE`, `UNDO`, `RESTART`, `RESIGN`, `TICK`, `FLIP`, `LOAD`. Moves after the game ended are ignored.
- **Undo:** PvP removes one ply. PvC removes plies until it is the human's turn again (the computer reply and the human move). Undo also clears a finished result so a player can take back a blunder that lost.
- **Clock:** starts after White's first move; `TICK` subtracts elapsed time from the side to move; at zero the result is a loss on time, or a draw if the opponent lacks mating material.
- `useChessGame` is the controller: it derives the position, captured pieces, tracked pieces and check square with `useMemo`; runs the AI when it is the computer's turn; plays sounds by comparing the previous and new history; records statistics exactly once per finished game; autosaves after each move; and ticks the clock every 200 ms.

### AI Opponent (`src/ai/*`)
- `stockfishEngine.ts` starts a Web Worker from `engine/stockfish-19-lite-single.js` (relative to the app base URL), performs the UCI handshake (`uci` → `uciok`, `isready` → `readyok`), sets `Skill Level`, sends `position fen …` and `go depth N movetime T`, and resolves when `bestmove` arrives. A start-up timeout rejects a worker that never becomes ready, which triggers the fallback engine.
- `uci.ts` converts between UCI strings (`e7e8q`) and `{from, to, promotion}`.
- `difficulty.ts`:

| Level | Stockfish Skill Level | Search limit | Random move chance | Fallback depth |
|---|---|---|---|---|
| Easy | 0 | depth 1 | 30 % | 1 |
| Medium | 8 | depth 8, 500 ms | 0 % | 2 |
| Hard | 20 | 1,500 ms | 0 % | 3 |

- `fallbackEngine.ts`: negamax with alpha-beta pruning, move ordering that searches captures of valuable pieces and promotions first, evaluation from material plus centre-control and pawn-advance tables. Used if Stockfish fails to start.
- `aiPlayer.ts`: the facade. Tries Stockfish, falls back on error, applies Easy randomness, and exposes `engineKind()` so the UI can show which engine is in use. A factory can be injected, which the integration tests use to supply a fast fake engine.
- The controller waits at least 450 ms before playing the computer's move so it doesn't appear instantly, and rejects a result if the game changed meanwhile (undo/restart) or the move is not legal.

### Chessboard (`src/components/board/Chessboard.tsx`)
- 8×8 CSS grid of `<button role="gridcell">` squares with accessible labels; a separate absolutely positioned layer holds the pieces so they can animate freely.
- **Click-to-move:** first click selects an own piece and shows hints; second click on a target moves; clicking another own piece switches selection.
- **Drag-and-drop:** Pointer Events on the board root (works for mouse, touch, pen). A drag starts on `pointerdown` over an own piece, the piece follows the pointer, and on `pointerup` the square under the pointer is computed from board geometry. Illegal drops spring back.
- **Keyboard:** roving tab index; arrow keys move focus; Enter/Space acts like a click.
- Highlights: selected square, legal-move dots, capture rings, last move, check glow (pulsing), checkmated king shake.
- Promotion: `PromotionDialog` shows the four pieces in the mover's colour (skipped when Auto-queen is on).
- `boardGeometry.ts` converts between squares and row/column for both orientations (flip).

### User Interface and screens
- `App.tsx` is a small screen state machine (`welcome | menu | mode | difficulty | game | instructions | settings`) with animated transitions.
- Screens use only design-system components (`Button`, `Card`, `Badge`, `Toggle`, `Segmented`, `ModeCard`, `TopBar`).
- The Game screen is responsive: a two-column layout on desktop (board height limited by the viewport) and a single column on phones.

### Online play (`src/net/*`, `OnlineLobbyScreen.tsx`)
- **Join code:** 6 characters from an alphabet without look-alikes (no 0/O, 1/I/L). The host registers the PeerJS id `royal-gambit-v1-<CODE>` with the signalling server; if the id is taken a new code is drawn.
- **Two matchmaking routes at once** (`src/net/matchmaking.ts`): the two browsers must first find each other before they can open a direct WebRTC data channel. To avoid depending on one free server, both routes run in parallel:
  - **PeerJS** (`peerLink.ts`): the host registers the code with the public PeerJS server; the guest connects to it.
  - **Trystero over Nostr** (`nostrLink.ts`): both join a room named after the code; the WebRTC offer/answer is exchanged through 5 independent public Nostr relays.
  The guest uses whichever route connects first and sends its `hello` on it; the host keeps the route on which the `hello` arrives and closes the other. If one route is down (as happened with the PeerJS server on 9 Dec, BUG-08), the others still connect. A third route (`src/net/relayLink.ts`, BUG-11) needs no direct link at all: it relays messages through several public MQTT brokers over `wss://`, encrypted with AES-GCM using a key derived from the join code, so games connect even on networks that block WebRTC. `VITE_PEER_*`, `VITE_NOSTR_RELAYS` and `VITE_RELAY_BROKERS` switch to self-hosted servers (the end-to-end tests use local ones), and `localStorage['royal-gambit:signalling']` (e.g. `'relay'` or `'peerjs,nostr'`) limits the routes for troubleshooting.
- **Handshake:** guest → `hello {name, version}`; host → `start {hostName, guestColor, version}`. Different versions are refused with a message.
- **Sync:** a local move is applied, then sent as `move {game, ply, move}`. The receiver checks the game number, that `ply` equals its history length and that it is the remote side's turn, then dispatches it through the same reducer, which re-validates it. Resign and rematch (colours swap) are messages too.
- **Liveness:** `bye` on page close, and a `ping` every 3 s; 12 s of silence marks the opponent as gone.
- **Rules for online games:** no clock, no undo, not saved (an earlier saved offline game is kept), statistics recorded under player-vs-player results.
- **Testability:** the lobby and controller depend only on the `Link` interface, so integration tests connect two complete app instances with `createMemoryLinkPair()`.

### Settings, persistence, sound
- `settings.tsx` stores preferences in localStorage and sets `data-theme`, `data-board`, `data-motion` on the `<html>` element; CSS variables change accordingly.
- `persistence.ts` saves `{version, config, moves, clocks, orientation}` and restores by replaying the moves through chess.js, so an edited save cannot create an illegal position. Finished or corrupt saves are discarded.
- `sound.ts` synthesises short tones with the Web Audio API for move, capture, check, castle, promotion, game end and illegal move.

## 9.4 Coding standards
- TypeScript strict mode; `npm run typecheck` passes with no errors.
- Domain code (`core/`, `ai/`, `state/gameReducer.ts`) has no React imports and is fully unit-tested.
- Domain, state and AI files start with a comment describing their module and responsibility.
- `npm run lint` (oxlint) reports 0 errors and 17 warnings (React Compiler-style advice such as "setState in effect" and "fast-refresh exports"). They do not affect behaviour and are listed as technical debt in the testing report.

## 9.5 Build output
`npm run build` type-checks and creates `dist/` (~3.6 MB including the 1.8 MB Stockfish WASM and fonts). The main JS bundle is 477 kB (152 kB gzipped). Because `base` is `./`, `dist/` can be served from any static host or sub-folder.

## 9.6 Third-party code and credits
| Asset | Author / project | Licence |
|---|---|---|
| chess.js | Jeff Hlywa and contributors | BSD-2-Clause |
| Stockfish 19 (WASM build from the `stockfish` npm package by Nathan Rugg / Chess.com) | The Stockfish developers | GPL-3.0 |
| Chess piece SVGs ("Cburnett" set) | Colin M.L. Burnett | CC BY-SA 3.0 / GPL / BSD |
| Inter, Playfair Display | Rasmus Andersson; Claus Eggers Sørensen | SIL OFL 1.1 |
| React, Vite, Tailwind CSS, Framer Motion | respective authors | MIT |
| PeerJS, PeerServer | PeerJS contributors | MIT |
| Trystero | Dan Motzenbecker | MIT |
