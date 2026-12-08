# 1. Project Proposal – Chess Game Application ("Royal Gambit")

| | |
|---|---|
| **Project title** | Chess Game Application (product name: Royal Gambit) |
| **Team** | Zain Khan (66157) · Sameer Abdullah (64860) |
| **Project type** | Web-based desktop/mobile game, built with the Software Development Life Cycle (SDLC) |
| **Platform** | Modern web browsers (Chrome, Edge, Firefox, Safari), desktop and phone |
| **Cost** | No paid APIs or services. All libraries are free and open source. |

## 1.1 Project overview

Royal Gambit is a complete chess game that runs in the browser. Two people can play each other on one device, or one person can play against a computer opponent with three difficulty levels. The game enforces every rule of chess (castling, en passant, promotion, check, checkmate, stalemate and all draw rules), shows legal moves, animates pieces, keeps a move history in standard algebraic notation, and saves an unfinished game so it can be resumed later.

## 1.2 Problem statement

Students who want to learn or practise chess usually rely on large commercial platforms that need an account, show ads, or need a network connection for the computer opponent. Many small open-source chess games are the opposite: they work offline but skip difficult rules (en passant, under-promotion, threefold repetition), have no computer opponent, or have a dated interface that is hard to use on a phone.

There is a need for a lightweight, free, modern chess application that:

- enforces the full official rules correctly,
- offers a computer opponent that runs entirely on the user's device,
- is attractive and easy to use on both desktop and mobile, and
- is built and documented with a proper software engineering process.

## 1.3 Objectives

1. Implement a chess engine layer that validates every legal move and detects all game-ending conditions.
2. Provide two game modes: Player vs Player (local) and Player vs Computer with Easy, Medium and Hard levels.
3. Design a modern, premium user interface in Figma before implementation, and build it faithfully.
4. Support both drag-and-drop and click-to-move, with legal-move hints, last-move and check highlights.
5. Provide undo, restart, resign, board flip, optional chess clock, sound effects, themes, statistics, and save/resume.
6. Verify the system with automated unit, integration, UI and system tests and record the results.
7. Deliver complete SDLC documentation, user manual, installation guide and demonstration guide.

## 1.4 Scope

**In scope**

- Eight screens: Welcome, Main Menu, Game Mode Selection, AI Difficulty, Game, Game Over, Instructions, Settings.
- Full rules of chess per the FIDE Laws of Chess (automatic declaration of threefold repetition, fifty-move rule and insufficient material).
- Local two-player mode and a computer opponent (Stockfish compiled to WebAssembly, with a built-in fallback engine).
- Settings and progress stored locally in the browser (localStorage).
- Responsive layout for desktop, tablet and phone; keyboard access to the board.

**Out of scope**

- Online multiplayer, accounts, servers or databases.
- Draw offers between players and claim-based draws (draws are declared automatically instead).
- Opening books, game analysis, puzzles, ratings.
- Native mobile app store packages.

## 1.5 Proposed solution

A single-page web application written in TypeScript with React. The rules are delegated to **chess.js**, a well-tested open-source rules library, wrapped by our own rules module. The computer opponent uses **Stockfish**, the strongest open-source chess engine, compiled to WebAssembly and run in a Web Worker so the interface never freezes. The interface is styled with **Tailwind CSS** and animated with **Framer Motion**. The design is produced in **Figma** first, with a design system of tokens and components.

## 1.6 Methodology

An iterative Waterfall–Agile hybrid: SDLC phases are followed in order (planning → requirements → design → implementation → testing → deployment), and the implementation phase is done in short iterations, each ending with tests. Details are in the [Project Planning Document](03-Project-Planning.md).

## 1.7 Expected outcomes

- A working, tested chess game that can be run with `npm install` and `npm run dev`, or built into static files.
- A Figma file with a design system and eight screen designs.
- 13 SDLC documents, UML diagrams, a testing report with real results, screenshots, and a demonstration guide.

## 1.8 Team

| Member | Main responsibilities |
|---|---|
| **Zain Khan (66157)** – Project lead, game logic and AI | Planning, SRS, rules engine wrapper, game state, move history, computer opponent integration, persistence, unit and integration tests |
| **Sameer Abdullah (64860)** – UI/UX and front end | Figma design system and screens, UI components, chessboard interaction and animation, settings and themes, UI/system tests, user manual |

A full breakdown is in [Project Planning §3.7](03-Project-Planning.md#37-team-responsibilities).
