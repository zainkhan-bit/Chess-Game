# 6. System Design Document

**Project:** Royal Gambit · **Team:** Zain Khan (66157), Sameer Abdullah (64860)

## 6.1 Design goals
1. **Correctness first** – the rules are never re-implemented in UI code; one domain module answers every rules question.
2. **Single source of truth** – the game is stored as the *list of moves*. The board, captured pieces, check state and outcome are always derived from it. This makes undo, restart, save/resume and testing simple and removes a whole class of "board out of sync" bugs.
3. **Responsive UI** – the engine runs in a Web Worker; the main thread only renders.
4. **Replaceable parts** – the AI is behind an interface (`AiPlayer`), so Stockfish or the fallback engine (or a test fake) can be plugged in.
5. **Design-system driven UI** – colours, radii, fonts and components match the Figma tokens by name.

## 6.2 Architecture

A layered client-side architecture. Higher layers depend on lower layers only.

![Architecture diagram](diagrams/architecture.png)

| Layer | Responsibility | Folder |
|---|---|---|
| Presentation | Screens, reusable components, chessboard rendering and input, animation | `src/screens`, `src/components` |
| Application | Coordinates a game: dispatches actions, triggers the AI, sounds, clock and autosave; settings | `src/state/useChessGame.ts`, `src/state/settings.tsx`, `src/audio` |
| Domain | Pure chess logic: validation, outcome detection, notation, piece identity tracking | `src/core` |
| AI | Computer opponent: Stockfish worker, fallback engine, difficulty presets | `src/ai` |
| Storage | Browser localStorage for settings, statistics and the saved game | `src/state/storage.ts`, `persistence.ts`, `stats.ts` |

## 6.3 Module design

The brief's required modules map to code as follows.

| Module | Files | Responsibilities | Key interfaces |
|---|---|---|---|
| **User Interface** | `src/App.tsx`, `src/screens/*`, `src/components/ui/*` | Screen state machine (Welcome → Menu → Mode → Difficulty → Game; Instructions; Settings), design-system components, screen transitions | `App`, `Button`, `Card`, `Badge`, `Toggle`, `Segmented`, `ModeCard`, `TopBar` |
| **Chessboard** | `src/components/board/Chessboard.tsx`, `boardGeometry.ts`, `PromotionDialog.tsx` | Draw squares and pieces for either orientation; selection, legal-move dots, capture rings, last-move and check highlights; drag-and-drop with pointer events; click-to-move; keyboard navigation; promotion picker | `Chessboard` props: `pieces`, `orientation`, `targetsFor(sq)`, `onMove(move)`, `lastMove`, `checkSquare`, `interactive` |
| **Chess Rules Engine** | `src/core/chessRules.ts` (wraps chess.js) | Build a position from moves, apply a move, detect check, checkmate, stalemate, insufficient material, threefold repetition, fifty-move rule; captured pieces and material | `replay`, `tryMove`, `detectOutcome`, `hasMatingMaterial`, `capturedPieces`, `materialBalance`, `describeOutcome` |
| **Move Validation** | `src/core/chessRules.ts` | Legal targets for a square (only for the side to move, never leaving own king in check), promotion detection, rejecting illegal input | `legalTargets(chess, sq)`, `isPromotionMove(chess, from, to)`, `tryMove` returns `null` when illegal |
| **AI Opponent** | `src/ai/aiPlayer.ts`, `stockfishEngine.ts`, `fallbackEngine.ts`, `uci.ts`, `difficulty.ts` | Choose a move for a FEN at a difficulty. Stockfish via UCI in a Web Worker; fallback negamax/alpha-beta if Stockfish fails; Easy adds random legal moves | `AiPlayer.getMove(fen, difficulty)`, `cancel()`, `dispose()`, `engineKind()` |
| **Game State Management** | `src/state/gameReducer.ts`, `src/state/useChessGame.ts` | Pure reducer for NEW_GAME, MOVE, UNDO, RESTART, RESIGN, TICK, FLIP, LOAD; controller hook derives position and drives AI, sounds, clock, stats and autosave | `gameReducer(state, action)`, `useChessGame()` |
| **Move History** | `src/core/notation.ts`, `src/components/game/MoveHistory.tsx` | Pair plies into numbered rows, SAN display with the latest move highlighted and auto-scrolled; PGN export function | `toMoveRows(history)`, `toPgn(history, tags)` |
| **Animation** | `src/core/pieceTracking.ts`, Framer Motion in `Chessboard.tsx`, `ScreenTransition.tsx`, `GameOverModal.tsx` | Stable identity for each piece so it can glide between squares (including castling rook, en passant, promotion); capture fade-out, check pulse, checkmate king shake, screen and modal transitions; disabled when the user turns animations off or prefers reduced motion | `trackPieces(history) → TrackedPiece[]` |
| **Settings** | `src/state/settings.tsx`, `src/screens/SettingsScreen.tsx`, `src/index.css` | Preferences in context + localStorage; applied via `data-theme`, `data-board`, `data-motion` attributes on `<html>` | `useSettings()` → `{settings, update, reset}` |
| **Online play** (added) | `src/net/protocol.ts`, `link.ts`, `peerLink.ts`, `nostrLink.ts`, `relayLink.ts`, `matchmaking.ts`, `src/screens/OnlineLobbyScreen.tsx`, online parts of `useChessGame.ts` | Join codes; message schema and validation; `Link` abstraction with two WebRTC matchmaking routes (PeerJS server, Trystero over Nostr relays) tried in parallel, and an in-memory link for tests; lobby handshake (hello → start); move/resign/rematch sync; heartbeat and goodbye to detect a departed opponent | `hostGame()`, `joinGame(code)`, `Link.send/onMessage/onClose`, `startOnline(link, color, players)` |
| Persistence & statistics (supporting) | `src/state/persistence.ts`, `stats.ts`, `storage.ts` | Save unfinished game, resume by replaying moves, discard corrupt or finished saves; win/loss/draw counters | `saveGame`, `loadSavedGame`, `recordResult` |
| Sound (supporting) | `src/audio/sound.ts` | Short synthesised sounds with the Web Audio API (no audio files) | `playSound(kind)` |

## 6.4 Key design decisions

| Decision | Alternatives considered | Reason |
|---|---|---|
| Use chess.js for move generation | Write our own generator | chess.js is battle-tested; correctness is the top requirement. Our module wraps it so the rest of the app does not depend on its API. |
| Moves list as the source of truth | Store a mutable board | Undo/restart/resume become "replay N moves"; no duplicated state. Replay of a full game takes well under a millisecond per move. |
| Stockfish lite single-threaded WASM | Multi-threaded build; remote engine API | Multi-threaded builds need cross-origin isolation headers that many static hosts do not set; remote APIs cost money and need a network. |
| Fallback engine | No fallback | Keeps PvC usable if WebAssembly or the worker fails. |
| Difficulty by Skill Level + depth/time + randomness | Depth only | Stockfish at low depth still plays well; Skill Level and some random moves make Easy genuinely beatable. |
| Minimum "thinking" time of 450 ms | Instant replies | Instant replies feel abrupt and hide the player's own last move animation. |
| Pointer Events for drag | HTML5 drag-and-drop | HTML5 DnD does not work on touch screens and gives poor visual control. |
| Board drawn with CSS grid + absolutely positioned pieces | Canvas | Real DOM buttons give keyboard and screen-reader access for free. |
| Sounds synthesised with Web Audio | Audio files | No asset licensing, tiny bundle. |
| Online play peer-to-peer (WebRTC), each side validates moves | Own WebSocket server; hosted realtime database | Vercel serves static sites and cannot hold WebSocket connections; peer-to-peer needs no server of ours and no paid service. Public services only introduce the browsers; moves go directly between them |
| Three routes in parallel (PeerJS server + Nostr relays, both WebRTC; MQTT-broker relay without WebRTC) | One route only | The single free PeerJS server proved unreachable for a user (BUG-08), and a friend on another network could not get a direct WebRTC link (BUG-11); the broker relay works wherever secure WebSockets work |
| Only moves are sent, tagged with game number and ply index | Send full positions (FEN) | Receiver replays them through its own rules engine, so a modified client cannot force an illegal position; out-of-order or duplicate messages are ignored |

## 6.5 Data design

**MoveRecord** (one entry per ply): `san`, `from`, `to`, `piece`, `color`, `captured?`, `promotion?`, `fenAfter`, flags `isCheck`, `isCastle`, `isEnPassant`.

**GameState:** `gameId`, `config` (`mode`, `difficulty`, `humanColor`, `players`, `timeControlMinutes`), `history: MoveRecord[]`, `outcome` (`kind`, `winner`), `clocks` (ms per side or null), `orientation`.

**localStorage keys**

| Key | Content |
|---|---|
| `royal-gambit:settings` | Settings object (toggles, themes, time control) |
| `royal-gambit:stats` | `{ gamesPlayed, vsComputer: {wins, losses, draws}, vsPlayer: {whiteWins, blackWins, draws}, lastGame }` |
| `royal-gambit:saved-game` | `{ version, config, moves: [{from,to,promotion}], clocks, orientation, savedAt }` – the position is rebuilt by replaying moves, so a tampered save cannot create an illegal position |

## 6.6 Data flow

![Data flow diagram](diagrams/dfd.png)

1. The player's input (drag, click or key) reaches the Chessboard, which asks the controller for legal targets and emits a `MoveInput`.
2. The controller dispatches `MOVE`; the reducer validates it with the Rules Engine and appends a `MoveRecord`, then calls `detectOutcome`.
3. Derived data (position, captured pieces, tracked pieces, check square) is recomputed from the history and rendered.
4. In PvC, when it is the computer's turn the controller sends the FEN to the AI facade, which talks UCI to Stockfish in a worker and returns a move; the controller checks it is still legal for the same game and dispatches it.
5. After each change the game is autosaved; when the game ends, statistics are recorded once.

## 6.7 Behaviour

- Move activity: [activity diagram](diagrams/activity-move.png)
- PvC turn: [sequence diagram](diagrams/sequence-pvc.png)
- Game life cycle: [state diagram](diagrams/state.png)

All diagrams are collected and explained in [UML Diagrams](07-UML-Diagrams.md).

## 6.8 Error handling

| Situation | Handling |
|---|---|
| Illegal move input | `tryMove` returns `null`; state unchanged; piece animates back; "illegal" sound |
| Stockfish fails to load or crashes | AI facade switches to the fallback engine; the game screen shows a note |
| AI returns a move for an old position (after undo/restart) | Ignored, because the result is checked against `gameId` and current legality |
| Corrupt localStorage data | Parsing errors are caught; defaults are used; corrupt saved games are discarded |
| Online: malformed message, move for the wrong ply, wrong game or wrong side | Ignored (schema check in `parseMessage`, then reducer validation) |
| Online: opponent closes the page or the connection drops | Goodbye message on `pagehide`; otherwise 12 s without a heartbeat. Status shows "Opponent left"; moves and rematch disabled |
| Clock runs out | `TICK` flags the side; if the opponent has no mating material the result is a draw (FIDE rule), otherwise a win on time |
