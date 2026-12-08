# 3. Project Planning Document

**Project:** Royal Gambit – Chess Game Application · **Team:** Zain Khan (66157), Sameer Abdullah (64860)

## 3.1 Project overview
Royal Gambit is a browser-based chess game with local two-player and computer-opponent modes, a Figma-designed premium interface, complete chess rules and automated tests. See the [Project Proposal](01-Project-Proposal.md) for background.

## 3.2 Problem statement
Free chess games are either full commercial platforms (accounts, ads, online-only engine) or minimal hobby projects that skip rules and have weak interfaces. We need a free, offline-capable, rules-complete, modern chess game built with a documented engineering process.

## 3.3 Objectives
| # | Objective | Measure of success |
|---|---|---|
| O1 | Correct rules | All rules unit tests pass (castling, en passant, promotion, check, mate, all draws) |
| O2 | Two modes | PvP and PvC with three levels playable end to end (system tests ST-01, ST-03) |
| O3 | Designed UI | Figma design system + 8 screens; implementation matches |
| O4 | Good interaction | Drag-and-drop, click-to-move, hints, highlights, animation |
| O5 | Quality | Automated unit, integration, UI and system tests with a results report |
| O6 | Documentation | 13 SDLC documents, user manual, installation and demo guides |

## 3.4 Scope
In scope and out of scope items are listed in [Proposal §1.4](01-Project-Proposal.md#14-scope).

## 3.5 Feasibility summary
Technically, economically, operationally and schedule-wise feasible. Full analysis in the [Feasibility Study](04-Feasibility-Study.md).

## 3.6 Development methodology

**Iterative Waterfall (Waterfall phases with Agile-style iterations in implementation).**

Why this model:
- The course requires clear SDLC phase deliverables (proposal, SRS, design, testing report), which fits Waterfall's phase gates.
- Chess rules are fixed and well known, so requirements are stable and can be specified up front.
- The user interface and AI benefit from short build–test–review iterations, so implementation is split into small increments, each closed by automated tests.

Process:
1. **Planning** – proposal, feasibility, schedule, roles.
2. **Requirement analysis** – SRS with FR/NFR tables, use cases and user stories.
3. **Design** – Figma design system and screens; architecture, UML, data flow.
4. **Implementation** in increments: (a) rules and state, (b) board and interaction, (c) AI, (d) screens, animation and extras.
5. **Testing** – unit and integration tests during each increment; UI and system tests at the end; defects fixed and re-tested.
6. **Deployment and closure** – build, user manual, installation guide, final report, demonstration.

Tools that support the process: Git for version control, Figma for design, Mermaid for diagrams, Vitest and Playwright for tests.

## 3.7 Team responsibilities

The work is split by expertise so each member owns complete modules, while both members review each other's work and co-write documents.

| Area | Zain Khan (66157) – lead, logic and AI | Sameer Abdullah (64860) – UI/UX and front end |
|---|---|---|
| Planning | Project proposal, schedule, risk list | Feasibility study (technical/operational) |
| Requirements | SRS: functional requirements, use cases | SRS: non-functional requirements, user stories |
| Research | Chess rules, notation, draw rules | Chess UX and animation research, competitor review |
| Design | Architecture, class, sequence, activity, DFD and state diagrams | Figma design system (tokens, text styles, components), 8 screen designs, user flow |
| Implementation | `core/` rules wrapper, move validation, piece tracking, notation; `state/` game reducer, persistence, statistics; `ai/` Stockfish worker, fallback engine, difficulty levels; game controller hook | `components/ui` design-system components; `components/board` chessboard, drag-and-drop, click-to-move, highlights, animations, promotion dialog; screens; settings and themes; sound effects; responsive layout |
| Testing | Unit tests (UT-01…UT-61) and integration tests (IT-01…IT-12) | UI tests (UI-01…UI-11) and system tests (ST-01…ST-04), screenshots |
| Documentation | Implementation doc, system design, testing report, final report | UI/UX doc, user manual, installation guide, demo guide |
| Review | Reviews UI code for correct use of game state | Reviews logic for UX issues (e.g. undo behaviour in PvC) |

## 3.8 Project timeline (planned)

| Week | Dates (2026) | Phase / activities | Deliverable | Owner |
|---|---|---|---|---|
| 1 | 12 – 18 Oct | Planning and research | Proposal, research document | Both |
| 2 | 19 – 25 Oct | Requirement analysis | SRS, feasibility study | Zain (SRS), Sameer (feasibility) |
| 3 | 26 Oct – 1 Nov | Design | Figma file; architecture & UML | Sameer (Figma), Zain (UML) |
| 4 | 2 – 8 Nov | Implementation increment 1 | Rules engine, game state; board UI start | Zain / Sameer |
| 5 | 9 – 15 Nov | Implementation increment 2 | AI opponent; drag-and-drop; unit tests | Zain / Sameer |
| 6 | 16 – 22 Nov | Implementation increment 3 | Screens, animation, settings, extras; integration tests | Both |
| 7 | 23 – 29 Nov | Testing | UI and system tests, bug fixing, testing report | Both |
| 8 | 30 Nov – 6 Dec | Delivery | User manual, installation guide, final report, demo | Both |

![Gantt chart](diagrams/gantt.png)

> The plan above is the schedule for the course timeline. Actual progress and the order in which deliverables were completed are recorded in [PROJECT_PROGRESS.md](../PROJECT_PROGRESS.md).

## 3.9 Tools and technologies

| Purpose | Tool | Cost |
|---|---|---|
| Language | TypeScript 7 | Free |
| UI framework | React 19 | Free (MIT) |
| Build tool / dev server | Vite 8 | Free (MIT) |
| Styling | Tailwind CSS 4 | Free (MIT) |
| Animation | Framer Motion | Free (MIT) |
| Chess rules | chess.js 1.4 | Free (BSD-2-Clause) |
| Chess engine | Stockfish 19 (WebAssembly, "lite single-threaded" build) | Free (GPL-3.0) |
| Piece artwork | Cburnett chess set | Free (CC BY-SA 3.0 / GPL / BSD) |
| Fonts | Inter, Playfair Display (via Fontsource) | Free (OFL) |
| UI design | Figma (education plan) | Free for students |
| Diagrams | Mermaid / mermaid-cli | Free |
| Unit & integration tests | Vitest, Testing Library, jsdom | Free |
| UI & system tests | Playwright | Free |
| Linting | oxlint | Free |
| Version control | Git | Free |

## 3.10 Risks and mitigation

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Rules bugs (en passant, castling edge cases) | Medium | High | Use the proven chess.js library; write a unit test per rule |
| Engine freezes the UI | Medium | High | Run Stockfish in a Web Worker |
| Engine fails to load on some browser | Low | Medium | Built-in fallback engine (negamax with alpha-beta) |
| Drag-and-drop issues on touch screens | Medium | Medium | Pointer Events API (mouse, pen and touch) plus click-to-move |
| Scope creep from extra features | Medium | Medium | Extras only after core features pass tests |
| Design and code drift apart | Medium | Low | Shared design tokens in Figma and CSS with the same names |
| Schedule slip | Medium | Medium | Weekly progress log; testing time reserved in weeks 5–7 |

## 3.11 Expected outcomes
A tested, documented and demonstrable chess game, a Figma design file, and the full set of SDLC documents listed in the [documentation index](00-README.md).
