# 10. Testing Report

**Project:** Royal Gambit · **Team:** Zain Khan (66157), Sameer Abdullah (64860)
**Test run date:** 8 December 2026 (online play added the same day; second and third matchmaking routes added and re-tested on 9 December 2026) · **Build:** v1.0.0 · **Environment:** Linux, Node.js 22, Google Chrome (headless, via Playwright 1.65), jsdom (Vitest 5)

## 10.1 Summary

| Level | Tool | Test cases | Passed | Failed | Command |
|---|---|---|---|---|---|
| Unit | Vitest | 66 (UT-01 … UT-66) | 66 | 0 | `npm test` |
| Integration | Vitest + Testing Library (jsdom) | 17 (IT-01 … IT-17) | 17 | 0 | `npm test` |
| UI (end-to-end, real browser) | Playwright + Chrome | 11 (UI-01 … UI-11) | 11 | 0 | `npm run test:e2e` |
| System (end-to-end scenarios) | Playwright + Chrome | 4 (ST-01 … ST-04) | 4 | 0 | `npm run test:e2e` |
| Online play (two real browsers) | Playwright + Chrome + local PeerJS server, Nostr relay and MQTT broker | 7 (ON-01 … ON-07) | 7 | 0 | `npm run test:e2e` |
| Performance | Playwright + Chrome | 3 (PERF-01 … PERF-03) | 3 | 0 | `npm run test:e2e` |
| Screenshot capture | Playwright | 2 | 2 | 0 | `npm run screenshots` |
| **Total automated** | | **110** | **110** | **0** | |

Also run: `npm run typecheck` (0 errors), `npm run build` (succeeds), `npm run lint` (0 errors, 17 warnings – see §10.10, L-05).

"Actual Result: As expected" in the tables below means the automated assertions for that case passed in the final run on the date above. Every case is an automated test whose ID appears in its name, so any row can be re-run, e.g. `npx vitest run -t "UT-19"` or `npx playwright test -g "ST-02"`.

## 10.2 Test strategy

| Level | What is tested | Approach |
|---|---|---|
| Unit | Rules engine wrapper, move validation, piece tracking, notation, game reducer, AI modules, persistence and statistics | Pure functions tested directly with known positions (FEN) and move sequences. AI tests use a fake engine and a seeded random generator so results are deterministic. |
| Integration | Screens + controller + reducer + rules + board working together | The real `App` is rendered in jsdom and driven through clicks as a user would; the computer opponent is replaced by a fast fake engine. |
| UI | Real browser behaviour: drag-and-drop, keyboard, layout, settings persistence, real Stockfish WASM | Playwright drives Chrome against the production build (`vite build` + `vite preview`), using real mouse events at square coordinates. |
| System | Complete user journeys from the welcome screen to the end of a game | Full games: checkmate, stalemate, a whole game against the Easy engine, and save/resume across a page reload. |

Test data: well-known positions and games (Fool's mate, Scholar's mate, Sam Loyd's 10-move stalemate), FENs for special cases (castling rights, en passant, promotion, insufficient material, fifty-move rule).

## 10.3 Code coverage (unit + integration)

Measured with `npm run test:coverage` (V8 coverage).

| Folder | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| `src/core` (rules, validation, tracking, notation) | 97.1 % | 88.0 % | 100 % | 98.7 % |
| `src/state` (reducer, persistence, stats, settings, controller) | 89.1 % | 83.5 % | 86.4 % | 93.4 % |
| `src/components/ui` | 90.5 % | 80.6 % | 85.7 % | 90.5 % |
| `src/components/game` | 80.0 % | 79.2 % | 88.9 % | 80.0 % |
| `src/screens` | 77.5 % | 77.7 % | 58.3 % | 78.7 % |
| `src/components/board` | 59.0 % | 59.7 % | 63.3 % | 61.7 % |
| `src/ai` | 60.4 % | 61.4 % | 42.9 % | 58.5 % |
| `src/net` (online play) | 44.1 % | 50.4 % | 38.5 % | 44.0 % |
| `src/audio` | 15.0 % | 26.7 % | 40.0 % | 11.4 % |
| **All files** | **70.6 %** | **72.2 %** | **63.0 %** | **72.1 %** |

Notes: the rules core exceeds the 90 % target in NFR-10. `src/ai/stockfishEngine.ts` and `src/audio/sound.ts` need a real Web Worker / Web Audio, which jsdom does not provide, so they are covered by the browser tests (UI-06, UI-07, ST-03) instead; likewise `src/net/peerLink.ts` needs real WebRTC and is covered by ON-01 and ON-02, while the protocol and in-memory link are unit-tested; that browser coverage is not included in these numbers. Board drag-and-drop and keyboard code depends on real pointer events and layout, so it is exercised in Chrome (UI-02, UI-03, UI-04, UI-09, ST-01) rather than in jsdom; the Settings and Instructions screens are likewise exercised mainly by UI-01 and UI-08.

## 10.4 Unit tests

| Test Case ID | Test Scenario | Steps | Expected Result | Actual Result | Pass/Fail |
|---|---|---|---|---|---|
| UT-01 | Pawn moves one or two squares from start | Start position; list targets of e2 | e3 and e4 only | As expected | Pass |
| UT-02 | Pawn single step after leaving start; diagonal capture | Play e4 d5; targets of e4 | e5 and capture d5; no two-square move | As expected | Pass |
| UT-03 | Knight L-shape, jumps over pieces | Targets of g1 at start | f3 and h3 | As expected | Pass |
| UT-04 | Bishop moves diagonally until blocked | Lone bishop on d4 (FEN); list targets | 13 diagonal squares; never d5 | As expected | Pass |
| UT-05 | Rook moves along ranks and files | Lone rook on d4 (FEN); list targets | 14 rank/file squares | As expected | Pass |
| UT-06 | Queen combines rook and bishop movement | Queen on open board | Union of rook and bishop targets | As expected | Pass |
| UT-07 | King moves one square, never into check | King next to attacked squares | Only safe adjacent squares | As expected | Pass |
| UT-08 | Legal move accepted | tryMove e2–e4 | Record SAN 'e4'; Black to move | As expected | Pass |
| UT-09 | Illegal move rejected | tryMove e2–e5 | Returns null; FEN unchanged | As expected | Pass |
| UT-10 | Pinned piece cannot expose king | Pinned bishop; try to move it | Move rejected; no targets off the pin line | As expected | Pass |
| UT-11 | Only side to move has targets | Ask targets of a Black piece at start | Empty list | As expected | Pass |
| UT-12 | Check detected and king square found | Play into a check position | isCheck true; findKing returns king square | As expected | Pass |
| UT-13 | Fool's mate checkmate, correct winner | f3 e5 g4 Qh4# | Outcome checkmate, winner Black | As expected | Pass |
| UT-14 | Scholar's mate checkmate | e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7# | Outcome checkmate, winner White | As expected | Pass |
| UT-15 | Stalemate is a draw | Known stalemate FEN | Outcome stalemate, no winner | As expected | Pass |
| UT-16 | Kingside and queenside castling | Clear squares, play O-O and O-O-O | King and rook on g1/f1 and c1/d1 | As expected | Pass |
| UT-17 | No castling after king moved | Move king out and back; try O-O | Rejected | As expected | Pass |
| UT-18 | No castling through attacked square or out of check | Positions with attacked f1 / king in check | O-O rejected | As expected | Pass |
| UT-19 | En passant removes passed pawn | e4 … e5 d5 exd6 | Pawn on d5 removed; flag isEnPassant | As expected | Pass |
| UT-20 | En passant only immediately | Delay one move then try exd6 | Rejected | As expected | Pass |
| UT-21 | Promotion to Q, R, B, N | Pawn on 7th rank; promote to each | Chosen piece on 8th rank; SAN '=X' | As expected | Pass |
| UT-22 | Promotion detection | isPromotionMove for capture-promotion and normal moves | True only for last-rank pawn moves | As expected | Pass |
| UT-23 | Insufficient material | K v K, K+B v K, K+N v K FENs | Draw by insufficient material | As expected | Pass |
| UT-24 | Threefold repetition | Shuffle knights 3 times | Draw by threefold repetition | As expected | Pass |
| UT-25 | Fifty-move rule | FEN with half-move clock 99, then quiet move Ra2 | Draw by fifty-move rule | As expected | Pass |
| UT-26 | Mating material for flag-fall | hasMatingMaterial on sample positions | False for lone king / single minor, true otherwise | As expected | Pass |
| UT-27 | Replay equals playing moves | Replay a move list | Same FEN as playing directly | As expected | Pass |
| UT-28 | Captured pieces and material balance | Game with captures incl. en passant | Correct lists and point difference | As expected | Pass |
| UT-29 | Every outcome has a description | describeOutcome for all kinds | Non-empty title and detail | As expected | Pass |
| UT-30 | Starting pieces have unique ids | trackPieces([]) | 32 pieces, 32 unique ids | As expected | Pass |
| UT-31 | Ids follow moves; captured pieces removed | Track a capture | Mover keeps id; victim removed | As expected | Pass |
| UT-32 | Castling moves the rook id | Track O-O | Rook id on f1 | As expected | Pass |
| UT-33 | En passant and promotion tracking | Track ep and promotion | Captured pawn removed; promoted piece type changes, id kept | As expected | Pass |
| UT-34 | Move rows pairing | toMoveRows on 3 plies | Rows 1 (white+black) and 2 (white only) | As expected | Pass |
| UT-35 | PGN export | toPgn with tags | Tag pairs + numbered moves + result | As expected | Pass |
| UT-36 | New game state | createGame | Empty history, White to move | As expected | Pass |
| UT-37 | Apply legal moves, turns alternate | Dispatch MOVE twice | History 2; White to move | As expected | Pass |
| UT-38 | Illegal MOVE ignored | Dispatch illegal MOVE | Same state object | As expected | Pass |
| UT-39 | Checkmate recorded, further moves blocked | Play Fool's mate, then another MOVE | Outcome set; extra move ignored | As expected | Pass |
| UT-40 | Undo in PvP | Two moves then UNDO | One ply removed | As expected | Pass |
| UT-41 | Undo in PvC | Human + AI move then UNDO | Both plies removed; human to move | As expected | Pass |
| UT-42 | Undo unavailable before human move | PvC as Black after AI's first move | canUndo false | As expected | Pass |
| UT-43 | Restart keeps configuration | Moves then RESTART | Empty history, same config | As expected | Pass |
| UT-44 | Resignation | RESIGN by White | Outcome resignation, winner Black | As expected | Pass |
| UT-45 | Clock ticks and flags | Timed game; TICK past remaining time | Side to move loses on time | As expected | Pass |
| UT-46 | Flip | FLIP | Orientation toggles | As expected | Pass |
| UT-47 | UCI parsing | parseUciMove('e7e8q') | {from:e7,to:e8,promotion:q} | As expected | Pass |
| UT-48 | UCI go command per difficulty | goCommand for each level | Correct depth/movetime | As expected | Pass |
| UT-49 | Three increasing difficulty levels | Inspect DIFFICULTIES | Skill and search limits increase | As expected | Pass |
| UT-50 | Fallback finds mate in one | Mate-in-one FEN | Mating move returned | As expected | Pass |
| UT-51 | Fallback wins hanging queen | FEN with undefended queen | Captures the queen | As expected | Pass |
| UT-52 | Symmetric evaluation | evaluate(start) | 0 | As expected | Pass |
| UT-53 | Random move is legal | randomLegalMove many times | Always in legal moves | As expected | Pass |
| UT-54 | Uses Stockfish when available | AI player with fake working engine | engineKind 'stockfish'; engine move used | As expected | Pass |
| UT-55 | Falls back when Stockfish fails | Engine factory that throws | engineKind 'fallback'; legal move returned | As expected | Pass |
| UT-56 | Easy sometimes plays random | Seeded RNG below randomness | Random legal move returned | As expected | Pass |
| UT-57 | Save and resume | saveGame then loadSavedGame | Same history, clocks, orientation | As expected | Pass |
| UT-58 | Finished/corrupt saves discarded | Store a save containing an illegal move; store malformed JSON | loadSavedGame returns null; hasSavedGame false; no crash | As expected | Pass |
| UT-59 | PvC statistics | Record win, loss, draw | Counters 1/1/1 | As expected | Pass |
| UT-60 | PvP statistics by colour | Record White and Black wins | whiteWins/blackWins updated | As expected | Pass |
| UT-61 | Statistics persist | Save, reload from storage | Same counters | As expected | Pass |
| UT-62 | Join codes and input normalisation | Generate 200 codes; normalise ' k7q-2mx '; reject short code and code with 0 | Codes are 6 unambiguous characters; input becomes 'K7Q2MX'; invalid codes rejected | As expected | Pass |
| UT-63 | Incoming network messages validated | parseMessage with valid move, off-board square, negative ply, promotion to king, long name, unknown type, raw string | Valid move accepted; all malformed messages rejected; names cut to 20 characters | As expected | Pass |
| UT-64 | Online turn rules | Online game as Black; remote move e4; try UNDO | Local player waits on White's turn; board shown from Black's side; undo unavailable | As expected | Pass |
| UT-65 | Online games are not saved | Save a PvP game, then play and save an online game | Saved PvP game still there; online game not saved | As expected | Pass |
| UT-66 | Message link ordering, buffering, closing | Send two messages before a listener exists; first listener unsubscribes inside its handler; add a second listener; close one end | Buffered messages are replayed after subscribing; the unread one is kept for the next listener; the other end is told about the close | As expected | Pass |

## 10.5 Integration tests

| Test Case ID | Test Scenario | Steps | Expected Result | Actual Result | Pass/Fail |
|---|---|---|---|---|---|
| IT-01 | Click-to-move updates history and turn | Render App; start PvP; click e2 then e4 | Pawn on e4; history '1. e4'; Black to move; last-move highlight | As expected | Pass |
| IT-02 | Illegal moves rejected | Click e2 then e5 | Nothing changes; history empty | As expected | Pass |
| IT-03 | Legal-move hints | Click g1 | Hints on f3 and h3 only | As expected | Pass |
| IT-04 | Scholar's mate end to end | Play the 7 plies by clicks | Check indicator, captured pawn, history, Game Over 'Checkmate' | As expected | Pass |
| IT-05 | Undo restores state | Play a capture, Undo | Piece back, history and captures restored | As expected | Pass |
| IT-06 | Restart | Moves then Restart | Start position, empty history | As expected | Pass |
| IT-07 | Castling on the board | Clear f1/g1, castle by clicking e1–g1 | King g1, rook f1, SAN 'O-O' | As expected | Pass |
| IT-08 | En passant on the board | Set up and play exd6 | d5 pawn removed from the board | As expected | Pass |
| IT-09 | Promotion dialog | Promote pawn choosing knight | Knight on the 8th rank; SAN '=N' | As expected | Pass |
| IT-10 | Resign with confirmation | Resign → Confirm | Game Over, opponent wins | As expected | Pass |
| IT-11 | Computer replies; undo takes back both plies | PvC with fake engine; move; Undo | AI reply appears; Undo returns to start | As expected | Pass |
| IT-12 | Resume saved game from menu | Play moves, go to menu, Continue | Same position and history | As expected | Pass |
| IT-13 | Create a code and join with it | Two app instances on an in-memory network; host creates game as White; guest enters the code in lower case | Both games start; host plays White, guest Black; each sees the other's name | As expected | Pass |
| IT-14 | Moves sync and turn enforcement | Guest tries to move first; host plays e4; host tries a second move; guest plays e5 | Out-of-turn moves ignored; each move appears on both boards; Undo disabled | As expected | Pass |
| IT-15 | Online checkmate and rematch | Play Fool's mate across both apps; guest clicks Rematch | Both see 'Sameer wins!'; rematch starts on both with colours swapped | As expected | Pass |
| IT-16 | Online resignation and opponent leaving | Guest resigns, then leaves to the menu | Host sees the win; Rematch button reads 'Opponent left' and is disabled; status says the opponent has left | As expected | Pass |
| IT-17 | Invalid and unknown codes | Enter 'ABC'; then 'ZZZZZZ' | '6 letters' hint; then 'No game found' error | As expected | Pass |

## 10.6 UI tests

| Test Case ID | Test Scenario | Steps | Expected Result | Actual Result | Pass/Fail |
|---|---|---|---|---|---|
| UI-01 | Navigation between all eight screens | Click through Welcome, Menu, Mode, Difficulty, Game, Instructions (tabs), Settings, back | Each screen heading visible; back/home work | As expected | Pass |
| UI-02 | Click-to-move, hints, illegal rejection | Real Chrome; click pieces and squares | Hints shown; illegal click does nothing; legal move plays | As expected | Pass |
| UI-03 | Drag-and-drop and snap-back | Mouse drag e2→e4; drag a piece to an illegal square | Legal drop moves; illegal drop returns; next drag works | As expected | Pass |
| UI-04 | Keyboard play | Focus board; arrows + Enter | Move played without mouse | As expected | Pass |
| UI-05 | Flip board | Click Flip | Rank 8 at bottom; pieces mirrored | As expected | Pass |
| UI-06 | Real Stockfish replies | PvC Medium; wait for Stockfish WASM to load; play e4; Undo | WASM loads; engine reply appears; no fallback note; Undo returns to an empty history | As expected | Pass |
| UI-07 | Computer opens when human plays Black | PvC Easy, Play as Black | Computer plays White's first move; board shown from Black's side | As expected | Pass |
| UI-08 | Settings persist and apply | Settings: Light theme, Emerald board, Show legal moves off; reload; start game; select e2 | Theme and board kept after reload; no hint dots | As expected | Pass |
| UI-09 | Responsive phone layout | 390×844 viewport; start PvP; drag d2–d4 | Board 330–390 px wide; no horizontal scroll; drag works | As expected | Pass |
| UI-10 | Clock counts down | Settings: 5 min; start PvP; play e4; wait 2 s | Clocks start at 05:00; Black's clock runs, White's stays at 05:00 | As expected | Pass |
| UI-11 | No console errors | PvC Easy; play d4; wait for reply | Zero console errors and page errors | As expected | Pass |

## 10.7 System tests

| Test Case ID | Test Scenario | Steps | Expected Result | Actual Result | Pass/Fail |
|---|---|---|---|---|---|
| ST-01 | PvP full game to checkmate by drag-and-drop | Fool's mate by dragging; Play Again; open menu | Game Over 'Checkmate'; reset to empty history; games played = 1 | As expected | Pass |
| ST-02 | PvP stalemate detection | Play Sam Loyd's 10-move stalemate by clicks | Game Over 'Stalemate' / 'Draw' | As expected | Pass |
| ST-03 | PvC full game vs Easy | Human plays random legal moves (with promotion) until the game ends | Game reaches a finished result; Game Over shown | As expected | Pass |
| ST-04 | Save and resume across reload | Play 2 moves; reload page; Continue Saved Game; continue playing | Same position restored and play continues | As expected | Pass |

## 10.7b Online play tests

These run two separate browser contexts (two independent players) against the production build. Online play has three matchmaking routes that run at the same time: the PeerJS server and Trystero over Nostr relays (both followed by a direct WebRTC link), and a relay through MQTT brokers that needs no direct link. The test runner starts a local PeerJS server, a small local Nostr relay (`scripts/test-nostr-relay.mjs`) and a local MQTT broker (`scripts/test-mqtt-broker.mjs`), because the build machine cannot reach the public ones; the connections between the two browsers are real. ON-03, ON-04 and ON-06 force one route each; ON-05 blocks the PeerJS server completely, and ON-07 removes WebRTC from both browsers, to reproduce the two failures a user reported on the deployed site.

| Test Case ID | Test Scenario | Steps | Expected Result | Actual Result | Pass/Fail |
|---|---|---|---|---|---|
| ON-01 | Two real browsers play online with a code (both matchmaking routes on) | Two separate browser contexts; host creates a game (White), guest joins with the code; Fool's mate by click and drag; host clicks Rematch; guest closes the tab | Real WebRTC connection via PeerJS; names and colours exchanged; moves sync; both see the result; rematch swaps colours; host sees 'Opponent left' | As expected | Pass |
| ON-02 | Invite link and unknown code | Open ./?join=k7q2mx; click Join | Lobby opens with code 'K7Q2MX' filled in; 'No game found' error | As expected | Pass |
| ON-03 | Relay route alone | Force the Nostr relay route in both browsers; create, join, play e4 e5 | Game connects and moves sync without the PeerJS server | As expected | Pass |
| ON-04 | PeerJS route alone | Force the PeerJS route in both browsers; create, join, play e4 e5 | Game connects and moves sync without the relays | As expected | Pass |
| ON-05 | PeerJS server down (reported failure) | Block all traffic to the PeerJS server in both browsers, both routes on; create, join, play e4 e5 | Code is still shown; game connects through the relays automatically; moves sync | As expected | Pass |
| ON-06 | Broker relay route alone | Force the relay route in both browsers; create, join, play e4 e5 | Game connects with no direct (WebRTC) link; moves sync through the broker | As expected | Pass |
| ON-07 | Strict network: direct connections impossible (reported failure) | Remove WebRTC from both browsers, all routes on; create, join, play e4 e5 | PeerJS and Nostr routes cannot connect; the game still connects through the relay; moves sync | As expected | Pass |

## 10.7a Performance tests (NFR-02)

Time from the human move to the computer's reply appearing in the move history, measured in headless Chrome on the build machine over three consecutive moves. The time includes the deliberate 450 ms minimum "thinking" delay and the move animation.

| Test Case ID | Test Scenario | Steps | Expected Result | Actual Result | Pass/Fail |
|---|---|---|---|---|---|
| PERF-01 | Easy reply time | PvC Easy; play e4, Nf3, Bc4 | Each reply < 1,500 ms | 851, 805, 806 ms | Pass |
| PERF-02 | Medium reply time | PvC Medium; same moves | Each reply < 2,000 ms | 841, 824, 835 ms | Pass |
| PERF-03 | Hard reply time | PvC Hard; same moves | Each reply < 3,000 ms | 1,885, 1,842, 1,823 ms | Pass |

Times will differ on slower computers; the Hard level searches for a fixed 1.5 s.

## 10.8 Manual checks

These were not automated. They should be checked by a person during the demonstration.

| Test Case ID | Test Scenario | Steps | Expected Result | Actual Result | Pass/Fail |
|---|---|---|---|---|---|
| MT-01 | Sound effects | Play a move, a capture, castle, give check, finish a game; then turn Sound off in Settings | Distinct short sounds for each event; silence when off | Not verified by ear in the build environment (headless browser has no audio output). Sound code runs without errors in UI-11. | Not executed |
| MT-02 | Touch drag on a real phone or tablet | Open the app on a touch device and drag a piece | Piece follows finger and drops | Drag uses Pointer Events (covers touch); verified only with mouse events and a phone-sized viewport (UI-09) | Not executed |
| MT-03 | Other browsers (Firefox, Safari, Edge) | Open and play a short game | Same behaviour as Chrome | Automated tests ran in Chrome only | Not executed |
| MT-04 | Online play over the internet on the deployed site | Open the Vercel URL on two devices on different networks (e.g. laptop on Wi-Fi, phone on mobile data); create and join a game | Connection within a few seconds; moves sync | Automated online tests used a local signalling server on one machine; the public PeerJS server and cross-network connections were not reachable from the build environment | Not executed |

## 10.9 Defects found and fixed

| Bug ID | Found by | Description | Cause | Fix | Re-test |
|---|---|---|---|---|---|
| BUG-01 | UI-03 | After an illegal drop, an immediate second drag of the same piece did nothing | The piece was still animating back, so the pointer-down landed on the square button underneath, which did not start drags | Moved drag handling to the board root (`pointermove`/`pointerup`) and made square buttons start a drag on `pointerdown` over an own piece | UI-03 passes |
| BUG-02 | Visual review of screenshots | On a 1440 × 900 screen the board pushed the bottom player card below the fold | Board size was limited only by column width | Board size limited to `min(680px, 100dvh − 270px)` | Screenshot 05 re-captured |
| BUG-03 | Visual review | Game Over buttons wrapped to two lines | Modal too narrow for three buttons | Modal widened (`max-w-xl`) | Screenshot 06 re-captured |
| BUG-04 | Visual review (mobile) | Logo text wrapped on 390 px screens | Fixed 28 px word-mark | Responsive size and `whitespace-nowrap` | Screenshot 10 re-captured |
| BUG-05 | Code review | Move counter said "1 plies" | Missing singular form | Pluralisation for ply/plies and move/moves | Visual check |
| BUG-06 | ST-02 (intermittent) | The stalemate system test occasionally failed with 17 of 19 plies played | Test clicked the next move while the previous move was still animating; a click on a moving piece was lost. A person waits for the piece to land, so this was a test timing issue, not an app defect | The test now waits for the ply counter to update after each move (`data-testid="ply-count"`) | ST-02 passed 3 times in a row, then in the full run |
| BUG-07 | ON-01 | When the opponent closed their browser tab, the other player was never told | WebRTC does not reliably report a closed peer | The app now sends a goodbye message when the page closes, and a heartbeat every 3 s marks the opponent as gone after 12 s of silence | ON-01 passes |
| BUG-08 | User on the deployed site (9 Dec) | "Could not reach the matchmaking server" when creating an online game | The free public PeerJS server was unreachable from the user's network; online play depended on that single server | Added a second, independent matchmaking route (Trystero over several public Nostr relays). Both routes run at once and the first to connect is used | ON-03, ON-04, ON-05 pass |
| BUG-09 | ON-04 | A host could crash with "Cannot access 'r' before initialization" when the guest's first message arrived very quickly | Buffered messages were replayed inside `onMessage()` before the caller had stored its unsubscribe function | Buffered messages are now replayed after `onMessage()` returns | UT-66, ON-01…05 pass |
| BUG-10 | ST-02 | A quick click on a target square could be ignored while a piece from an earlier move was still sliding over that square | The press landed on the animating piece, and the board acted on that piece's own square instead of the square under the pointer | A plain click now acts on the square under the pointer; pointer handlers read the drag from a ref so a fast press is never lost | ST-02 passes 6/6 repeated runs and in the full run |
| BUG-11 | ON-07 | A friend on another network could not join with the invite code | Both earlier routes need a direct WebRTC link between the two devices; strict networks (mobile data, campus Wi-Fi) often block it, and the free TURN fallback is unreliable. A host whose phone switched apps to share the code could also lose its registration with the PeerJS server | Added a third route that relays encrypted messages through public MQTT brokers over wss:// (no direct link needed); the PeerJS host re-registers after losing the server; the opponent-left timeout is 30 s so switching apps briefly does not end a game | ON-06, ON-07 pass; real cross-network check is MT-04 |

## 10.10 Known limitations and technical debt

| ID | Limitation | Impact | Possible improvement |
|---|---|---|---|
| L-01 | Draws by threefold repetition and the fifty-move rule are declared automatically, not claimed by a player | Slightly different from over-the-board FIDE practice (where they are claims), same as most online platforms | Add a "Claim draw" button |
| L-02 | No draw offers between players | Players must resign or play on | Add "Offer draw" |
| L-03 | Stockfish "lite" network is weaker than full Stockfish | Hard level is still far stronger than a beginner; it is not full-strength Stockfish | Offer the full build for hosts with cross-origin isolation |
| L-04 | Difficulty strength not calibrated to Elo | Labels are relative (Easy < Medium < Hard) | Calibrate with engine-vs-engine matches |
| L-05 | 17 lint warnings (React Compiler advice: setState in effects, refs read during render, fast-refresh exports) | None observed in behaviour or tests | Refactor the controller hook to derive more state during render |
| L-06 | PGN export exists in code (`toPgn`) but has no button in the UI | Not user-visible | Add "Copy PGN" to the Game Over screen |
| L-07 | Automated browser tests only in Chrome | Other browsers rely on standard APIs but are untested (MT-03) | Add Firefox/WebKit projects to Playwright |
| L-08 | Online play depends on free public services: the PeerJS server, Nostr relays and MQTT brokers | If all of them are unreachable, online games cannot start (other modes still work). Moves sent through the brokers are encrypted with a key derived from the 6-character code, which protects them from casual reading but not from a determined attacker | Run your own servers (supported via `VITE_PEER_HOST`, `VITE_NOSTR_RELAYS`, `VITE_RELAY_BROKERS`) |
| L-09 | Online games are untimed, have no take-backs, and cannot be resumed after a disconnect | Keeps both boards consistent without a server | Add a server-side game record |

## 10.11 Requirements coverage

Every functional requirement except FR-31 (sound, manual check MT-01) is covered by at least one passing automated test; the mapping is in the [SRS functional requirements table](02-SRS.md#functional-requirements-table).

## 10.12 How to reproduce

```bash
npm install
npm test                     # unit + integration (83 tests)
npm run test:coverage        # with coverage report in coverage/
npx playwright install chromium   # once, or set CHROME_PATH to an installed Chrome
npm run test:e2e             # UI, system, online and performance tests (builds the app first, starts a local PeerJS server)
```
