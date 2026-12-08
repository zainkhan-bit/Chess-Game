# 7. UML and Design Diagrams

All diagrams are written as text in [Mermaid](https://mermaid.js.org/) (`docs/diagrams/*.mmd`) so they live in version control next to the code, and are rendered to SVG and PNG with mermaid-cli:

```bash
npx -p @mermaid-js/mermaid-cli mmdc -i docs/diagrams/class.mmd -o docs/diagrams/class.png
```

| # | Diagram | Source | Purpose |
|---|---|---|---|
| 7.1 | Use case diagram | [use-case.mmd](diagrams/use-case.mmd) | What actors can do |
| 7.2 | System architecture | [architecture.mmd](diagrams/architecture.mmd) | Layers and dependencies |
| 7.3 | Component diagram | [component.mmd](diagrams/component.mmd) | React component tree and modules |
| 7.4 | Class diagram | [class.mmd](diagrams/class.mmd) | Data types and module interfaces |
| 7.5 | Activity diagram | [activity-move.mmd](diagrams/activity-move.mmd) | Making a move |
| 7.6 | Sequence diagram | [sequence-pvc.mmd](diagrams/sequence-pvc.mmd) | One Player-vs-Computer turn |
| 7.7 | State diagram | [state.mmd](diagrams/state.mmd) | Screens and game life cycle |
| 7.8 | Data flow diagram (level 1) | [dfd.mmd](diagrams/dfd.mmd) | How data moves between processes and stores |
| 7.9 | Gantt chart | [gantt.mmd](diagrams/gantt.mmd) | Planned schedule |

> Mermaid has no dedicated UML use-case notation, so the use case diagram uses a flowchart with rounded "ellipse" nodes for use cases, stick-figure-style actor nodes outside a system boundary, and `include`/`extend` labels on edges. It carries the same information as a classic UML use case diagram.

## 7.1 Use case diagram
Actors: Player, Second player (PvP) and Stockfish AI (secondary actor). Use case descriptions are in [SRS §2.4](02-SRS.md#24-use-case-model).

![Use case diagram](diagrams/use-case.png)

## 7.2 System architecture diagram
Presentation → Application → Domain/AI → Storage. The domain layer has no UI code, so it can be unit-tested alone.

![Architecture](diagrams/architecture.png)

## 7.3 Component diagram
`App` owns navigation and the `useChessGame` controller. `GameScreen` composes the `Chessboard`, `PlayerCard` (with `CapturedPieces` and clock), `MoveHistory`, `PromotionDialog` and `GameOverModal`.

![Component diagram](diagrams/component.png)

## 7.4 Class diagram
TypeScript is mostly functional, so "classes" here are data types (`GameState`, `MoveRecord`, `GameOutcome`, `GameConfig`), module facades (`ChessRules`, `gameReducer`) and the `AiPlayer` interface with its two implementations (`StockfishEngine`, `FallbackEngine`).

![Class diagram](diagrams/class.png)

## 7.5 Activity diagram – making a move
Covers selection, legal-move hints, illegal drops, promotion, validation, history update, outcome detection and the hand-over to the computer.

![Activity diagram](diagrams/activity-move.png)

## 7.6 Sequence diagram – Player vs Computer turn
The human's move goes through the reducer and chess.js; the controller then asks the AI facade, which sends `position fen …` and `go …` to the Stockfish worker and receives `bestmove`. The move is re-validated before it is applied.

![Sequence diagram](diagrams/sequence-pvc.png)

## 7.7 State diagram – application and game life cycle

![State diagram](diagrams/state.png)

## 7.8 Data flow diagram (level 1)
Processes: 1 Capture input, 2 Validate move, 3 Update game state, 4 Compute AI move, 5 Render UI and animate, 6 Manage settings. Data stores: D1 Move history (in memory), D2 Saved game, D3 Statistics and D4 Settings (localStorage).

![DFD](diagrams/dfd.png)

## 7.9 Gantt chart (planned schedule)

![Gantt chart](diagrams/gantt.png)
