# 2. Software Requirements Specification (SRS)

**Product:** Royal Gambit – Chess Game Application · **Version:** 1.0 · **Team:** Zain Khan (66157), Sameer Abdullah (64860)

## 2.1 Introduction

### Purpose
This SRS defines the functional and non-functional requirements of Royal Gambit. It is the reference for design, implementation and testing; every requirement below is traced to tests in the [Testing Report](10-Testing-Report.md).

### Intended audience
Course instructor, project team, testers.

### Definitions
| Term | Meaning |
|---|---|
| PvP | Player vs Player on the same device |
| PvC | Player vs Computer |
| SAN | Standard Algebraic Notation (e.g. `Nf3`, `exd5`, `O-O`, `e8=Q#`) |
| FEN | Forsyth–Edwards Notation, a one-line description of a position |
| Ply | One move by one side (a "move" in notation is a White ply plus a Black ply) |
| UCI | Universal Chess Interface, the text protocol used to talk to Stockfish |

### Product perspective
A stand-alone single-page web application. No server, no account. Data is kept in the browser's localStorage.

### User classes
- **Casual player** – wants to play a quick game against a friend or the computer.
- **Learner** – wants legal-move hints, instructions and undo.
- **Instructor/evaluator** – wants to see each feature working and the process documentation.

### Operating environment
Current versions of Chrome, Edge, Firefox or Safari with JavaScript and WebAssembly enabled; screen width 360 px or larger.

### Constraints
- Must use free, open-source tools only; no paid APIs.
- Must be designed in Figma before implementation.
- Technology: React + TypeScript + Vite + Tailwind CSS + chess.js + Stockfish + Framer Motion.

## 2.2 Functional requirements

### List of functional requirements
1. FR-01 The system shall show a Welcome screen with the product name and a "Play Now" entry point.
2. FR-02 The system shall provide a Main Menu with New Game, Continue Saved Game, Instructions and Settings, and show the player's statistics.
3. FR-03 The user shall be able to choose a game mode: Player vs Player or Player vs Computer.
4. FR-04 In PvP mode, the users shall be able to enter names for White and Black.
5. FR-05 In PvC mode, the user shall be able to choose a difficulty (Easy, Medium, Hard) and a colour (White, Black or Random).
6. FR-06 The system shall display an 8×8 board in the standard starting position with White at the bottom (by default).
7. FR-07 The user shall be able to move a piece by drag-and-drop.
8. FR-08 The user shall be able to move a piece by clicking the piece and then the target square.
9. FR-09 The system shall show the legal destination squares of the selected piece.
10. FR-10 The system shall reject illegal moves and keep the position unchanged.
11. FR-11 The system shall enforce the movement rules of all six piece types.
12. FR-12 The system shall support castling on both sides, with all legality conditions.
13. FR-13 The system shall support en passant capture.
14. FR-14 The system shall support pawn promotion to queen, rook, bishop or knight, chosen by the user.
15. FR-15 The system shall prevent any move that leaves the mover's own king in check.
16. FR-16 The system shall detect and highlight check.
17. FR-17 The system shall detect checkmate and declare the winner.
18. FR-18 The system shall detect stalemate, insufficient material, threefold repetition and the fifty-move rule as draws.
19. FR-19 The system shall indicate whose turn it is.
20. FR-20 The system shall show the move history in SAN.
21. FR-21 The system shall show the pieces captured by each side and the material difference.
22. FR-22 The system shall highlight the last move.
23. FR-23 The user shall be able to undo moves (in PvC, undo takes back the computer's reply and the user's move).
24. FR-24 The user shall be able to restart the game.
25. FR-25 The user shall be able to resign, after confirmation.
26. FR-26 The computer opponent shall reply with a legal move within a few seconds at each difficulty level.
27. FR-27 The system shall show a Game Over screen with the result, reason and game statistics, and options to play again, review the board or return to the menu.
28. FR-28 The system shall automatically save an unfinished game and allow it to be resumed.
29. FR-29 The user shall be able to flip the board.
30. FR-30 The system shall provide an optional chess clock (5 or 10 minutes) and end the game on timeout.
31. FR-31 The system shall play sound effects for move, capture, check, castling, promotion and game end, and allow them to be turned off.
32. FR-32 The user shall be able to change app theme (dark/light) and board theme (4 options), toggle hints, coordinates, last-move highlight, animations and auto-queen; settings shall persist.
33. FR-33 The system shall keep win/loss/draw statistics and allow them to be reset.
34. FR-34 The system shall provide an Instructions screen explaining the rules and controls.
35. FR-35 The board shall be operable with the keyboard (arrow keys and Enter/Space).
36. FR-36 A player shall be able to create an online game and receive a short join code and invite link; another player on a different device shall be able to join by entering the code or opening the link.
37. FR-37 In an online game, each move shall appear on both players' boards; a player may only move their own colour on their turn, and every received move shall be validated by the receiver.
38. FR-38 In an online game, resignation and rematch (with colours swapped) shall be shared with the opponent, and a player shall be told when the opponent leaves.

### Functional requirements table

| ID | Requirement | Priority | Module | Verified by |
|---|---|---|---|---|
| FR-01 | Welcome screen | High | UI | UI-01 |
| FR-02 | Main menu and statistics | High | UI, Stats | UI-01, IT-12 |
| FR-03 | Choose game mode | High | UI | UI-01, ST-01, ST-03 |
| FR-04 | Player names (PvP) | Low | UI | UI-01 |
| FR-05 | Difficulty and colour (PvC) | High | UI, AI | UI-06, UI-07, UT-49 |
| FR-06 | Board in starting position | High | Chessboard | UT-30, UI-02 |
| FR-07 | Drag-and-drop moves | High | Chessboard | UI-03, ST-01 |
| FR-08 | Click-to-move | High | Chessboard | IT-01, UI-02 |
| FR-09 | Legal-move hints | High | Chessboard, Validation | IT-03, UI-02 |
| FR-10 | Reject illegal moves | High | Validation | UT-09, UT-38, IT-02, UI-02, UI-03 |
| FR-11 | Piece movement rules | High | Rules engine | UT-01…UT-07 |
| FR-12 | Castling | High | Rules engine | UT-16…UT-18, UT-32, IT-07 |
| FR-13 | En passant | High | Rules engine | UT-19, UT-20, UT-33, IT-08 |
| FR-14 | Promotion with choice | High | Rules engine, UI | UT-21, UT-22, IT-09 |
| FR-15 | No self-check | High | Validation | UT-07, UT-10, UT-18 |
| FR-16 | Check detection/highlight | High | Rules engine, Chessboard | UT-12, IT-04 |
| FR-17 | Checkmate | High | Rules engine | UT-13, UT-14, UT-39, IT-04, ST-01 |
| FR-18 | Draw rules | High | Rules engine | UT-15, UT-23…UT-25, ST-02 |
| FR-19 | Turn indicator | High | Game state, UI | UT-37, IT-01 |
| FR-20 | Move history (SAN) | High | Move history | UT-34, IT-01 |
| FR-21 | Captured pieces, material | Medium | Game state, UI | UT-28, IT-04 |
| FR-22 | Last-move highlight | Medium | Chessboard | IT-01, UI-08 |
| FR-23 | Undo | High | Game state | UT-40…UT-42, IT-05, IT-11 |
| FR-24 | Restart | High | Game state | UT-43, IT-06 |
| FR-25 | Resign | Medium | Game state | UT-44, IT-10 |
| FR-26 | Computer opponent | High | AI | UT-47…UT-56, IT-11, UI-06, ST-03 |
| FR-27 | Game Over screen | High | UI | IT-04, ST-01, ST-02 |
| FR-28 | Save and resume | Medium | Persistence | UT-57, UT-58, IT-12, ST-04 |
| FR-29 | Flip board | Low | Chessboard | UT-46, UI-05 |
| FR-30 | Chess clock | Low | Game state | UT-45, UT-26, UI-10 |
| FR-31 | Sound effects | Low | Audio | Manual check (see Testing Report §10.7) |
| FR-32 | Settings and themes | Medium | Settings | UI-08 |
| FR-33 | Statistics | Low | Stats | UT-59…UT-61, ST-01 |
| FR-34 | Instructions | Medium | UI | UI-01 |
| FR-35 | Keyboard play | Medium | Chessboard | UI-04 |
| FR-36 | Online game with join code / invite link | High | Online (net) | UT-62, IT-13, IT-17, ON-01…ON-05 |
| FR-37 | Online move sync and validation | High | Online, Game state | UT-63, UT-64, IT-14, ON-01 |
| FR-38 | Online resign, rematch, opponent left | Medium | Online, Game state | IT-15, IT-16, ON-01 |

## 2.3 Non-functional requirements

| ID | Category | Requirement | Measure / acceptance | Verified by |
|---|---|---|---|---|
| NFR-01 | Performance | The interface responds to a move instantly | Move rendered and animated in ≤ 300 ms | UI-02, UI-03 (observed) |
| NFR-02 | Performance | The computer replies quickly | Easy < 1.5 s, Medium < 2 s, Hard < 3 s on a typical laptop | PERF-01…PERF-03 |
| NFR-03 | Responsiveness | UI never freezes while the computer thinks | Engine runs in a Web Worker | Design (§6), UI-06 |
| NFR-04 | Usability | A new player can start a game in ≤ 3 clicks from the welcome screen | Play Now → New Game → mode → start | UI-01 |
| NFR-05 | Usability | Consistent premium look from a design system | All screens use shared tokens and components | Figma vs screenshots (doc 08) |
| NFR-06 | Accessibility | Board usable by keyboard and screen readers | Squares are buttons with labels such as "e2, white pawn"; status uses `role=status` | UI-04 |
| NFR-07 | Accessibility | Respects reduced motion | Animations can be turned off; `prefers-reduced-motion` honoured | UI-08, CSS |
| NFR-08 | Compatibility | Works in current Chrome/Edge/Firefox/Safari | Standard web APIs only | UI tests run in Chrome |
| NFR-09 | Portability | Responsive from 360 px phones to desktop | No horizontal scrolling on a 390×844 screen | UI-09 |
| NFR-10 | Reliability | Rules are always correct | 100 % of rules tests pass; rules core ≥ 90 % statement coverage | Testing report §10.3 |
| NFR-11 | Reliability | No runtime errors during play | No console errors in a full game | UI-11 |
| NFR-12 | Availability | Works offline once loaded; no server needed | Static build, engine bundled | Installation guide |
| NFR-13 | Maintainability | Modular code, typed | TypeScript strict mode; modules per responsibility | `npm run typecheck` |
| NFR-14 | Security/Privacy | No personal data is stored on a server | Offline modes make no network calls; online play sends only the chosen display name and moves, directly to the opponent's browser | Design review, UT-63 |
| NFR-15 | Cost | No paid services | Only open-source dependencies | package.json |
| NFR-16 | Robustness | Corrupt saved data does not crash the app | Corrupt saves are discarded | UT-58 |
| NFR-17 | Robustness | Malformed or malicious network data cannot corrupt a game | Messages are schema-checked; moves validated by the rules engine; wrong ply/turn ignored | UT-63, IT-14 |
| NFR-18 | Availability | Online play needs no server of our own and survives one matchmaking service being down | Three free routes in parallel (PeerJS server and Nostr relays with WebRTC, plus an encrypted MQTT-broker relay that needs no direct link); deployable as a static site on Vercel | ON-01, ON-03…ON-07 |

## 2.4 Use case model

![Use case diagram](diagrams/use-case.png)

Actors: **Player** (one or two humans), **Computer Opponent** (the AI module, a secondary actor) and, for online play, a **Remote Player** on another device.

### Use case descriptions

**UC-01 Start a new game**
| Field | Description |
|---|---|
| Actor | Player |
| Precondition | App is open on the Welcome or Main Menu screen |
| Main flow | 1. Player clicks Play Now. 2. Player clicks New Game. 3. Player chooses Player vs Player or Player vs Computer. 4a. PvP: player enters names and clicks Start. 4b. PvC: player picks difficulty and colour and clicks Start Game. 5. System shows the Game screen with the starting position and White to move. |
| Alternative flow | 3a. Player clicks Back and returns to the menu. |
| Postcondition | A new game is in progress and auto-saved. |

**UC-02 Make a move**
| Field | Description |
|---|---|
| Actor | Player |
| Precondition | A game is in progress and it is the player's turn |
| Main flow | 1. Player selects a piece (click, or press on it to drag). 2. System highlights the piece and its legal targets. 3. Player clicks or drops on a target. 4. System validates, animates, plays a sound, updates history, captured pieces and turn, and checks for check/mate/draw. |
| Alternative flows | 3a. Target is illegal → piece returns to its square, an "illegal" sound plays, position unchanged. 3b. Pawn reaches the last rank → promotion dialog (UC-03). 4a. Move ends the game → UC-07. |
| Postcondition | Position updated, other side to move. |

**UC-03 Promote a pawn**
| Field | Description |
|---|---|
| Actor | Player |
| Precondition | Player moved a pawn to the last rank |
| Main flow | 1. System shows queen, rook, bishop and knight. 2. Player picks one. 3. System replaces the pawn with the chosen piece and records e.g. `e8=N`. |
| Alternative flows | 1a. Auto-queen is on → queen chosen automatically. 2a. Player cancels → move not made. |

**UC-04 Play against the computer**
| Field | Description |
|---|---|
| Actors | Player, Computer Opponent |
| Precondition | PvC game in progress |
| Main flow | 1. Player makes a move (UC-02). 2. System shows "AI thinking…". 3. Computer Opponent computes a move at the chosen level. 4. System checks it is legal, plays and animates it. 5. Turn returns to the player. |
| Alternative flow | 3a. Stockfish cannot load → built-in engine is used and a note is shown. |

**UC-05 Undo a move**
| Field | Description |
|---|---|
| Actor | Player |
| Precondition | At least one move by the human has been played |
| Main flow | 1. Player clicks Undo. 2. PvP: last ply is removed. PvC: computer's reply and player's last move are removed. 3. Board, history, captures and turn are restored. |

**UC-06 Restart / Resign**
| Field | Description |
|---|---|
| Actor | Player |
| Main flow (restart) | Player clicks Restart → board and history reset with the same mode and settings. |
| Main flow (resign) | Player clicks Resign → confirmation → opponent declared winner → Game Over screen. |

**UC-07 View game result**
| Field | Description |
|---|---|
| Actor | Player |
| Precondition | Checkmate, draw, resignation or timeout |
| Main flow | 1. System shows Game Over with result, reason, number of moves, captures and duration. 2. Player chooses Play Again, Review Board or Main Menu. 3. Statistics are updated once. |

**UC-08 Resume a saved game**
| Field | Description |
|---|---|
| Actor | Player |
| Precondition | An unfinished game was saved |
| Main flow | 1. Main Menu shows "Continue Saved Game". 2. Player clicks it. 3. System replays the saved moves and shows the game exactly as it was. |

**UC-09 Change settings**
| Field | Description |
|---|---|
| Actor | Player |
| Main flow | 1. Player opens Settings. 2. Changes hints, coordinates, last-move highlight, auto-queen, clock, sound, animations, app theme or board theme. 3. Changes apply immediately and are saved. |

**UC-11 Play online with a code**
| Field | Description |
|---|---|
| Actors | Host player, Guest player (on another device) |
| Precondition | Both devices are online and have the app open |
| Main flow | 1. Host chooses Play Online, picks a colour and clicks Create Game. 2. System shows a 6-character code and an invite link. 3. Host shares the code. 4. Guest chooses Play Online, enters the code and clicks Join Game (or opens the invite link). 5. Both games start with names and colours exchanged. 6. Players move in turn; each move appears on both boards. |
| Alternative flows | 4a. Code is wrong → "No game found" message. 6a. A player resigns → both see the result. 6b. Game over → either player clicks Rematch; colours swap. 6c. A player closes the page → the other sees "Opponent left". |

**UC-10 Read instructions**
| Field | Description |
|---|---|
| Actor | Player |
| Main flow | Player opens Instructions and switches between the tabs Objective, The pieces, Special moves, Check & draws and Controls. |

## 2.5 User stories

| ID | As a… | I want to… | So that… | Acceptance criteria | FR |
|---|---|---|---|---|---|
| US-01 | player | start a game in a few clicks | I can play quickly | From Welcome to a board in ≤ 3 choices | FR-01–03 |
| US-02 | pair of friends | play on one device | we can play together offline | PvP mode with names, turn indicator | FR-03, FR-04, FR-19 |
| US-03 | solo player | play against the computer at my level | the game is challenging but fair | Easy/Medium/Hard; computer replies with legal moves | FR-05, FR-26 |
| US-04 | beginner | see where a piece can move | I learn the rules | Dots on legal squares, capture rings | FR-09 |
| US-05 | player | drag pieces or click them | I can use mouse, touch or trackpad | Both methods work; illegal drop snaps back | FR-07, FR-08, FR-10 |
| US-06 | player | have special moves handled | the game is real chess | Castling, en passant and promotion work | FR-12–FR-14 |
| US-07 | player | see clearly when I am in check | I don't miss threats | King square glows red, status says "Check" | FR-16 |
| US-08 | player | take back a mistake | I can learn | Undo restores the previous position | FR-23 |
| US-09 | player | stop a game and continue later | I don't lose progress | Continue Saved Game restores the game | FR-28 |
| US-10 | player | see a clear end-of-game summary | I know why the game ended | Result, reason and stats shown | FR-27 |
| US-11 | player | customise look and sound | the app suits me | Themes, toggles persist after reload | FR-31, FR-32 |
| US-12 | keyboard user | play without a mouse | the game is accessible | Arrow keys move focus, Enter selects/moves | FR-35 |
| US-13 | player | play with a clock | I can practise timed games | 5 / 10 minute clocks, loss on timeout | FR-30 |
| US-14 | player | track my results | I can see my progress | Wins/losses/draws on the main menu | FR-33 |
| US-15 | player | play a friend on another device by sharing a code | we can play when we are not together | Create shows a 6-character code; friend enters it and the game starts on both devices | FR-36–FR-38 |
