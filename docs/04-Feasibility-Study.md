# 4. Feasibility Study

**Project:** Royal Gambit – Chess Game Application · **Team:** Zain Khan (66157), Sameer Abdullah (64860)

The study checks whether the project can be built with the team's skills, time and budget, and whether it will be useful. Each area is rated **Feasible**, **Feasible with conditions**, or **Not feasible**.

## 4.1 Technical feasibility – Feasible

| Question | Finding |
|---|---|
| Can the full rules of chess be implemented reliably? | Yes. chess.js is a mature open-source library that generates legal moves and detects check, checkmate, stalemate, insufficient material, threefold repetition and the fifty-move rule. We wrap it in our own module and test every rule. |
| Can a computer opponent run without a server? | Yes. Stockfish is published as WebAssembly (npm package `stockfish`). The "lite single-threaded" build (~7 MB) runs in any modern browser without special server headers. It runs in a Web Worker so the page stays responsive. |
| What if WebAssembly is unavailable? | A small built-in engine (negamax search with alpha-beta pruning and a material/position evaluation) acts as a fallback. |
| Can we build a smooth, animated interface? | Yes. React renders the board; Framer Motion animates piece movement, captures, check and screen transitions. |
| Drag-and-drop on desktop and phone? | Yes, with the Pointer Events API, which covers mouse, touch and pen with one code path. |
| Skills | The team knows JavaScript/TypeScript and React from coursework; Tailwind and Framer Motion are quick to learn; Figma is used in the UI/UX course. |
| Hardware | Any laptop that can run Node.js 18+ and a browser. |

## 4.2 Economic feasibility – Feasible

| Item | Cost |
|---|---|
| Software libraries | 0 (all open source) |
| Chess engine | 0 (Stockfish, GPL-3.0) |
| Design tool | 0 (Figma free/education plan) |
| Hosting (optional) | 0 (any free static host, e.g. GitHub Pages) |
| Paid APIs | None used |
| Hardware | Existing student laptops |
| **Total** | **0** |

Benefit: a reusable portfolio project and a free learning tool.

## 4.3 Operational feasibility – Feasible

- Users only need a web browser; there is nothing to install for players once the app is hosted, and running it locally needs only Node.js.
- The interface follows familiar chess conventions (White at the bottom, algebraic notation, standard piece shapes).
- Instructions, legal-move hints and undo support beginners.
- No accounts or personal data, so no privacy or data-protection burden.

## 4.4 Schedule feasibility – Feasible with conditions

The planned schedule is 8 weeks (see [Project Planning §3.8](03-Project-Planning.md#38-project-timeline-planned)). This is realistic because the hardest parts (move generation and engine) come from proven libraries. Condition: the extra features (clock, themes, statistics, save/resume) are scheduled after the core game passes its tests, so they can be cut if time runs short without affecting the core.

## 4.5 Legal feasibility – Feasible with conditions

| Component | Licence | Condition |
|---|---|---|
| Stockfish | GPL-3.0 | If the built app is distributed, its source must be available under GPL-compatible terms. This is satisfied by publishing the project source. |
| chess.js | BSD-2-Clause | Keep the copyright notice. |
| Cburnett pieces | CC BY-SA 3.0 / GPL / BSD (triple licence) | Credit the author (Colin M.L. Burnett). |
| React, Vite, Tailwind, Framer Motion | MIT | Keep notices (included in packages). |
| Inter, Playfair Display | SIL Open Font License | Free to bundle. |

Credits are listed in the README.

## 4.6 Conclusion
The project is feasible. All required technology is free and proven, the team has the needed skills, and the schedule includes buffer for testing. The main conditions are respecting open-source licences and keeping extra features behind the core requirements.
