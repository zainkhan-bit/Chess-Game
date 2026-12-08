# Demonstration Guide – Royal Gambit

For presenting the project to the instructor (about 10–12 minutes).
Presenters: Zain Khan (66157) and Sameer Abdullah (64860).

## Before the demo (5 minutes earlier)
1. `npm install` (already done) and `npm run build && npm run preview` → open <http://localhost:4173>. (Or `npm run dev` → <http://localhost:5173>.)
2. In Settings, make sure **Sound effects** is on and the laptop is not muted; set **Time control: No clock**.
3. Open the [Figma file](https://www.figma.com/design/ejFqNkEdtjbYU6qj0lznAF) in a second tab.
4. Open a terminal in the project folder for the test run.
5. Clear old progress if you want a clean menu: Settings → **Reset statistics**.

## Script

| Time | Presenter | What to show | What to say |
|---|---|---|---|
| 0:00 | Zain | README / docs index | Problem, objectives, SDLC phases, team split |
| 1:00 | Sameer | Figma: Design System page, then Screens page | Tokens, text styles, components with variants, 8 screens built from components |
| 2:30 | Sameer | App: Welcome → Main Menu → How to Play (click through tabs) | Design matches Figma; instructions for beginners |
| 3:30 | Sameer | New Game → Player vs Player → Start | Mode selection; names |
| 4:00 | Sameer | Click e2 (dots appear) → e4; drag e7 → e5; try an illegal drop (piece springs back) | Click-to-move, drag-and-drop, legal-move hints, illegal move rejection, last-move highlight, history |
| 4:45 | Zain | Play **Scholar's mate**: Bc4, Nc6, Qh5, Nf6, Qxf7# (moves after 1.e4 e5) | Check indicator, captured pieces, material, checkmate detection, Game Over screen with stats |
| 5:45 | Zain | Play Again → play 1.e4 d5 2.e5 f5 3.exf6 | **En passant** |
| 6:30 | Zain | Undo, Flip, Restart | Undo restores position and captures; flip; restart |
| 7:00 | Zain | Menu → New Game → Player vs Computer → Hard → Play as White → play a few moves | Stockfish in a Web Worker, "AI thinking…" badge, replies in about 2 s; Undo takes back both moves |
| 8:00 | Sameer | Menu (game auto-saves) → **Continue Saved Game** | Save/resume |
| 8:20 | Both | On the Vercel link: Sameer's laptop → Play Online → Create Game; Zain's phone → open the invite link → Join. Play two moves each | Online play with a join code; moves appear on both devices; peer-to-peer, no server of our own |
| 8:30 | Sameer | Settings: Light theme, Emerald board, Show legal moves off, clock 5 min | Settings apply instantly and persist |
| 9:00 | Sameer | Resize the window narrow (or open DevTools device mode) | Responsive phone layout |
| 9:30 | Zain | Terminal: `npm test` | 73 unit + integration tests pass in a few seconds |
| 10:00 | Zain | Testing report | Test levels, coverage, bugs found and fixed, limitations |
| 11:00 | Both | Questions | |

## Quick move sequences

| Feature | Moves (from the start, PvP) |
|---|---|
| Fool's mate (fastest checkmate) | 1. f3 e5 2. g4 Qh4# |
| Scholar's mate | 1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# |
| Castling (kingside) | 1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O (drag king e1 → g1) |
| En passant | 1. e4 d5 2. e5 f5 3. exf6 |
| Promotion | 1. h4 g5 2. hxg5 Bg7 3. g6 Nf6 4. gxh7 Rg8 5. hxg8 → the dialog appears; choose any piece (e.g. Knight) |
| Stalemate (Sam Loyd, 10 moves) | 1. e3 a5 2. Qh5 Ra6 3. Qxa5 h5 4. h4 Rah6 5. Qxc7 f6 6. Qxd7+ Kf7 7. Qxb7 Qd3 8. Qxb8 Qh7 9. Qxc8 Kg6 10. Qe6 |

## If something goes wrong
- **Online join fails on campus Wi-Fi:** some networks block WebRTC. Put the phone on mobile data, or show the two-browser test (`npx playwright test -g ON-01`).
- **"Built-in engine is playing" note:** the Stockfish files are missing – run `npm run copy-engine` and reload. The game still works with the fallback engine.
- **No sound:** click anywhere on the page first (browsers block audio until a user gesture) and check Settings.
- **Need to show a result instantly:** use the Fool's mate sequence.
- **Backup:** the real screenshots in `docs/screenshots/` show every screen.
