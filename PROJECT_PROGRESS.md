# Project Progress – Royal Gambit Chess Game

Team: Zain Khan (66157), Sameer Abdullah (64860)
Last updated: 8 December 2026

A phase is marked **Complete** only when its deliverables exist in the repository (or, for Figma, in the linked Figma file).

| # | Phase | Status | Deliverables (links) |
|---|---|---|---|
| 0 | Research | ✅ Complete | [05-Research-Background.md](docs/05-Research-Background.md) |
| 1 | Planning | ✅ Complete | [01-Project-Proposal.md](docs/01-Project-Proposal.md), [03-Project-Planning.md](docs/03-Project-Planning.md), [04-Feasibility-Study.md](docs/04-Feasibility-Study.md), [Gantt chart](docs/diagrams/gantt.png) |
| 2 | Requirement analysis | ✅ Complete | [02-SRS.md](docs/02-SRS.md) (35 FRs, 16 NFRs, use case diagram, 10 use case descriptions, 14 user stories) |
| 3 | UI/UX design (Figma) | ✅ Complete | [Figma file](https://www.figma.com/design/ejFqNkEdtjbYU6qj0lznAF) (design system + 8 screens), [exports](docs/design/figma-exports/), [08-UI-UX-Design.md](docs/08-UI-UX-Design.md) |
| 4 | System design | ✅ Complete | [06-System-Design.md](docs/06-System-Design.md), [07-UML-Diagrams.md](docs/07-UML-Diagrams.md), [diagrams/](docs/diagrams/) (9 diagrams, source + PNG + SVG) |
| 5 | Implementation | ✅ Complete | `src/` – all required features and extras; [09-Implementation.md](docs/09-Implementation.md) |
| 6 | Testing | ✅ Complete (4 manual checks pending) | `tests/`; [10-Testing-Report.md](docs/10-Testing-Report.md) – 110/110 automated tests pass. Manual checks MT-01…04 (sound by ear, real touch device, other browsers, online play across two networks) to be done during the demo |
| 7 | Deployment documentation | ✅ Complete | [11-User-Manual.md](docs/11-User-Manual.md), [12-Installation-Guide.md](docs/12-Installation-Guide.md), [README.md](README.md), [DEMO_GUIDE.md](DEMO_GUIDE.md) |
| 8 | Closure | ✅ Complete | [13-Final-Report.md](docs/13-Final-Report.md) |
| 9 | Enhancement: online play with join codes | ✅ Complete (internet test on the deployed site pending, MT-04) | `src/net/`, `src/screens/OnlineLobbyScreen.tsx`; SRS FR-36…38; tests UT-62…66, IT-13…17, ON-01…05 |
| – | Version control / hosting | ✅ Complete | Source on GitHub: <https://github.com/zainkhan-bit/Chess-Game>. Live on Vercel: <https://chess-game-kappa-five.vercel.app> |

## Log

### Research and planning
- Researched chess history, board, pieces, all special rules, draw rules, notation and chess UI/UX conventions.
- Chose an iterative Waterfall methodology and the React + TypeScript + Vite + Tailwind + chess.js + Stockfish + Framer Motion stack.
- Wrote proposal, planning document (with team responsibilities and 8-week plan) and feasibility study.

### Requirements
- SRS with functional/non-functional requirement tables, traceability to test IDs, use cases and user stories.

### Design
- Figma file created with a "Chess Tokens" variable collection (27 variables), 10 text styles, 2 effect styles, components (Button with 4 variants, ModeCard, StatusBadge, Toggle, TextInput, 12 pieces) and 8 screens built from them.
- Architecture, component, class, activity, sequence, state, DFD and use case diagrams in Mermaid.

### Implementation
- Increment 1: rules wrapper, move validation, game reducer, notation, piece tracking (with unit tests).
- Increment 2: chessboard – click-to-move, drag-and-drop, keyboard, highlights, promotion dialog, animations.
- Increment 3: AI – Stockfish 19 lite WASM in a worker, UCI, three difficulty levels, fallback engine.
- Increment 4: all eight screens, settings and themes, clock, sound, statistics, save/resume, responsive layout.

### Testing
- 61 unit + 12 integration tests (Vitest), 11 UI + 4 system + 3 performance tests and screenshot capture (Playwright, real Chrome).
- Defects found and fixed: BUG-01 (drag after illegal drop), BUG-02…05 (layout and wording), BUG-06 (flaky stalemate test timing).
- Real screenshots captured from the running app into `docs/screenshots/`.

### Enhancement: online play (8 Dec 2026)
- Requested after the main delivery: deploy so anyone can play using a code.
- Added a Play Online mode: host gets a 6-character code and invite link; guest joins by code. Peer-to-peer over WebRTC (PeerJS), so the app stays a static site that Vercel can host.
- Tested with 5 unit, 5 integration and 2 two-browser end-to-end tests; found and fixed BUG-07 (closed tab not noticed).

### Fix: online matchmaking (9 Dec 2026)
- User reported "Could not reach the matchmaking server" on the deployed site: the single free PeerJS server was unreachable.
- Added a second, independent route (Trystero over Nostr relays); both run at once (BUG-08). Fixed a message-replay crash found while testing (BUG-09) and a lost-click bug on the board when moving quickly (BUG-10).
- 9 Dec: a friend on another network could not join. Added a third route that relays encrypted moves through public MQTT brokers, so no direct device-to-device link is needed, and made hosting survive switching apps to share the code (BUG-11, ON-06/07).
- New tests ON-03…ON-05, including one that blocks the PeerJS server entirely.

### Next steps (optional)
- Perform manual checks MT-01…MT-04.
