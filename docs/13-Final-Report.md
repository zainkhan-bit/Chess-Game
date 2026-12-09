# 13. Final Project Report

**Project:** Chess Game Application – *Royal Gambit*
**Team:** Zain Khan (66157) · Sameer Abdullah (64860)
**Date:** 8 December 2026

## 13.1 Abstract
Royal Gambit is a web-based chess game that enforces the complete rules of chess, supports local two-player games and games against the Stockfish engine at three difficulty levels, and presents them in a premium, animated, responsive interface designed in Figma. The project followed the SDLC from proposal and requirements through design, implementation, testing and deployment documentation. After delivery, online play with join codes was added. The final system passes 110 automated tests (66 unit, 17 integration, 11 UI, 4 system, 7 two-browser online, 3 performance, 2 screenshot captures), and the rules core has 97 % statement coverage.

## 13.2 Introduction
Free chess games tend to be either heavy commercial platforms or minimal projects with missing rules and dated interfaces. Our goal was a free, offline-capable game with correct rules, a real computer opponent and a modern design, built with proper engineering practice. See the [Proposal](01-Project-Proposal.md).

## 13.3 Objectives and achievement

| Objective | Result | Evidence |
|---|---|---|
| Correct and complete rules | Achieved | UT-01…UT-29, IT-04, IT-07…IT-09, ST-01, ST-02 |
| PvP and PvC with three levels | Achieved | UI-06, UI-07, ST-03, PERF-01…03 |
| Figma design before implementation | Achieved | [Figma file](https://www.figma.com/design/ejFqNkEdtjbYU6qj0lznAF), [UI/UX doc](08-UI-UX-Design.md) |
| Drag-and-drop, click-to-move, hints, highlights, animations | Achieved | UI-02…UI-04, IT-01…IT-03 |
| Undo, restart, resign, flip, clock, sound, themes, stats, save/resume | Achieved (sound checked by code and error-free run; listening test pending, MT-01) | UT-40…46, UT-57…61, IT-05, IT-06, IT-10, IT-12, UI-05, UI-08, UI-10, ST-04 |
| Online play with a join code (enhancement) | Achieved; internet test on the deployed site pending (MT-04) | UT-62…66, IT-13…17, ON-01…ON-05 |
| Automated testing with a report | Achieved | [Testing Report](10-Testing-Report.md) |
| Full documentation | Achieved | [Documentation index](00-README.md) |

## 13.4 Methodology
Iterative Waterfall: sequential SDLC phases, with the implementation split into four increments (rules/state → board → AI → screens/extras), each closed by automated tests. See [Planning §3.6](03-Project-Planning.md#36-development-methodology).

## 13.5 Requirements
38 functional and 18 non-functional requirements, 11 use cases and 15 user stories, all in the [SRS](02-SRS.md). Each functional requirement is traced to test cases.

## 13.6 Design
- Layered architecture (presentation, application, domain, AI, storage) with the move list as the single source of truth – see [System Design](06-System-Design.md).
- Nine diagrams (use case, architecture, component, class, activity, sequence, state, DFD, Gantt) – see [UML Diagrams](07-UML-Diagrams.md).
- Figma design system: 27 variables, 10 text styles, 2 effect styles, Button/ModeCard/StatusBadge/Toggle/TextInput components, 12 piece components, and 8 screens – see [UI/UX Design](08-UI-UX-Design.md).

## 13.7 Implementation
React 19 + TypeScript + Tailwind + Framer Motion on Vite. chess.js provides move generation, wrapped in our rules module; Stockfish 19 (lite, single-threaded WASM) runs in a Web Worker behind an `AiPlayer` interface with a built-in alpha-beta fallback. Stable piece identities let pieces glide between squares, including castling and en passant. Details: [Implementation](09-Implementation.md).

## 13.8 Testing
| Level | Cases | Passed |
|---|---|---|
| Unit | 66 | 66 |
| Integration | 17 | 17 |
| UI | 11 | 11 |
| System | 4 | 4 |
| Online (two browsers) | 5 | 5 |
| Performance | 3 | 3 |
| Screenshot capture | 1 | 1 |

Nine defects were found and fixed (including one reported by a user on the deployed site) (for example, a drag that failed immediately after an illegal drop, and layout issues found by reviewing screenshots). Four manual checks (sound, real touch device, non-Chrome browsers, online play across two networks) are listed for the demonstration. Full results: [Testing Report](10-Testing-Report.md).

## 13.9 Team contribution

| Member | Contributions |
|---|---|
| **Zain Khan (66157)** | Project proposal and planning; SRS functional requirements and use cases; architecture, class, sequence, activity, state and data-flow diagrams; rules engine wrapper and move validation (`src/core`); game reducer, controller hook, save/resume and statistics (`src/state`); Stockfish integration, fallback engine and difficulty tuning (`src/ai`); unit and integration tests; implementation, system design, testing and final reports |
| **Sameer Abdullah (64860)** | Feasibility study; SRS non-functional requirements and user stories; UX and animation research; Figma design system and eight screens; design-system components (`src/components/ui`); chessboard with drag-and-drop, click-to-move, keyboard, highlights and animations; screens, settings and themes; sound effects; responsive layout; UI, system and performance tests and screenshots; UI/UX documentation, user manual, installation guide and demo guide |
| **Both** | Research document, code reviews of each other's modules, bug fixing, demonstration |

## 13.10 Challenges and solutions

| Challenge | Solution |
|---|---|
| Keeping board, history, captures and undo in sync | Store only the move list; derive everything else by replay |
| Animating pieces correctly through castling, en passant and promotion | Piece-identity tracking module (`trackPieces`) with its own tests |
| Running Stockfish without freezing the UI or needing special server headers | Lite single-threaded WASM build in a Web Worker |
| Making Easy genuinely beatable | Stockfish Skill Level 0 + depth 1 + 30 % random legal moves |
| Drag-and-drop on both mouse and touch | Pointer Events at the board level, with click-to-move as an alternative |
| Flaky end-to-end test caused by clicking during animations | Tests wait for each move to register, like a real user |

## 13.11 Limitations and future work
- Add draw offers and "claim draw" (threefold/fifty-move are currently declared automatically).
- Add a "Copy PGN" button (the export function exists) and a game-review mode with move stepping.
- Online games with clocks, reconnection and spectators (would need a small server).
- Elo-calibrated difficulty levels and more levels.
- Run browser tests on Firefox and WebKit.
- Resolve the remaining lint warnings in the controller hook.

## 13.12 Conclusion
The project delivered a working, tested and documented chess application that meets its functional and non-functional requirements. Using proven open-source components for the hardest problems (move generation and engine search) let the team focus on architecture, user experience and quality, and the SDLC documents provide a complete trail from requirements to verified features.

## 13.13 References
1. FIDE Laws of Chess (Handbook E.01), International Chess Federation.
2. chess.js documentation – <https://github.com/jhlywa/chess.js>
3. Stockfish – <https://stockfishchess.org>; UCI protocol description.
4. React documentation – <https://react.dev>
5. Framer Motion documentation – <https://motion.dev>
6. Tailwind CSS documentation – <https://tailwindcss.com>
7. Playwright and Vitest documentation.
8. Sommerville, I. *Software Engineering*, 10th ed. Pearson.
