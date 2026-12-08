# 8. UI/UX Design Documentation

**Figma file:** <https://www.figma.com/design/ejFqNkEdtjbYU6qj0lznAF> (created in Sameer Abdullah's Figma team)
**Designer:** Sameer Abdullah (64860) · **Review:** Zain Khan (66157)

The design was made in Figma before implementation. The file is real and editable: it uses Figma variables, text styles, effect styles and components with variants, and every screen is built from those components (not from flattened images). PNG exports of each Figma frame are in [`design/figma-exports/`](design/figma-exports/).

## 8.1 Design direction

- **Concept:** "a premium chess club at night" – dark charcoal surfaces, warm gold accent, walnut board, an elegant serif for headings.
- **Brand name:** Royal Gambit. Logo: a gold rounded square with a knight.
- **Principles:** board first (the board is the largest element on the game screen); one primary action per screen (gold button); status always visible (turn badge, check state, clocks); calm motion that explains what happened (pieces glide, captures fade, check pulses).

## 8.2 Figma file structure

| Page | Contents |
|---|---|
| **Design System** | Colour, spacing and radius variables; text styles; effect styles; components; 12 chess piece components |
| **Screens** | 8 desktop screens at 1440 × 900: 01 Welcome, 02 Main Menu, 03 Game Mode Selection, 04 AI Difficulty, 05 Game, 06 Game Over, 07 Instructions, 08 Settings |
| User Flow | Reserved page (empty); the user flow is documented by the [state diagram](diagrams/state.png) instead |

## 8.3 Design tokens (Figma variables, collection "Chess Tokens")

| Group | Variables | Values (dark theme) | CSS equivalent in `src/index.css` |
|---|---|---|---|
| Background | `color/bg/base`, `color/bg/surface`, `color/bg/elevated` | #0B0E13, #141922, #1C2330 | `--c-bg-base`, `--c-bg-surface`, `--c-bg-elevated` |
| Border | `color/border/subtle` | #2A3342 | `--c-border` |
| Text | `color/text/primary`, `color/text/secondary`, `color/text/inverse` | #EEF1F5, #9AA6B8, #14110B | `--c-text-*` |
| Accent | `color/accent/gold`, `color/accent/gold-strong` | #D9A857, #F0C374 | `--color-gold`, `--color-gold-strong` |
| State | `color/state/success`, `danger`, `info` | #3FB27F, #E5484D, #5B8DEF | `--color-success`, `--color-danger`, `--color-info` |
| Board | `color/board/light`, `color/board/dark`, `color/board/last-move`, `color/board/selected` | #EEDDB8, #B07D56, gold tint, green tint | `--c-board-light`, `--c-board-dark` |
| Spacing | `space/1 … space/12` | 4 – 48 px (4 px grid) | Tailwind spacing scale |
| Radius | `radius/sm`, `md`, `lg`, `pill` | 8, 12, 20, 999 | Tailwind `rounded-*`, `--radius-xl2` |

The implementation adds a **light theme** (same token names, different values) and three extra board themes (Emerald, Slate, Rose), all selectable in Settings.

## 8.4 Typography (Figma text styles)

| Style | Font | Use |
|---|---|---|
| Display/XL | Playfair Display Bold 72 | Welcome title |
| Display/L | Playfair Display Bold 44 | Screen titles, Game Over headline |
| Display/M | Playfair Display SemiBold 28 | Logo word-mark, section titles |
| Heading/S | Inter Semi Bold 18 | Card titles, player names |
| Body/L | Inter Regular 18 | Lead paragraphs |
| Body/M | Inter Regular 15 | Body text |
| Body/S | Inter Regular 13 | Secondary text |
| Label/Caps | Inter Semi Bold 12, uppercase, tracking | Labels, badges |
| Button/M | Inter Semi Bold 15 | Buttons |
| Mono/Move | Inter Medium 14 | Move list |

## 8.5 Components

| Figma component | Variants / properties | React implementation |
|---|---|---|
| Button | Variant = Primary, Secondary, Ghost, Danger; text property `Label` | `components/ui/Button.tsx` (`variant` prop, same four values) |
| ModeCard | Title, Description text properties; `Icon` instance-swap property | `components/ui/ModeCard.tsx` |
| StatusBadge | Turn/thinking/check states | `components/ui/Badge.tsx` (`tone` prop, optional pulse) |
| Toggle | On / Off | `components/ui/Toggle.tsx` (`role="switch"`) |
| TextInput | Label + field | Name inputs in `ModeSelectScreen.tsx` |
| Pieces (12) | wK…bP | `components/ui/PieceIcon.tsx` + `src/assets/pieces/*.svg` (Cburnett set) |
| Effect styles | `Elevation/Card`, `Glow/Gold` | `--shadow-card`, `--shadow-glow` |

## 8.6 Screens

| # | Screen | Figma export | Implemented (real screenshot) |
|---|---|---|---|
| 1 | Welcome | ![](design/figma-exports/01-welcome.png) | ![](screenshots/01-welcome.png) |
| 2 | Main Menu | ![](design/figma-exports/02-main-menu.png) | ![](screenshots/02-main-menu.png) |
| 3 | Game Mode Selection | ![](design/figma-exports/03-game-mode.png) | ![](screenshots/03-game-mode.png) |
| 4 | AI Difficulty | ![](design/figma-exports/04-ai-difficulty.png) | ![](screenshots/04-ai-difficulty.png) |
| 5 | Game | ![](design/figma-exports/05-game-screen.png) | ![](screenshots/05-game-screen.png) |
| 6 | Game Over | ![](design/figma-exports/06-game-over.png) | ![](screenshots/06-game-over.png) |
| 7 | Instructions | ![](design/figma-exports/07-instructions.png) | ![](screenshots/07-instructions.png) |
| 8 | Settings | ![](design/figma-exports/08-settings.png) | ![](screenshots/08-settings.png) |

Extra implementation screenshots: [check](screenshots/05b-check.png), [promotion dialog](screenshots/05c-promotion.png), [light theme vs Stockfish](screenshots/09-light-theme-vs-stockfish.png), [mobile layout](screenshots/10-mobile.png).

### Screen notes
1. **Welcome** – large display title, tagline, gold "Play Now", secondary "How to Play", team credit in the footer, decorative board preview.
2. **Main Menu** – New Game (primary), Continue Saved Game (only when a save exists), How to Play, Settings; a statistics card (wins/losses/draws, last game).
3. **Game Mode Selection** – two large ModeCards (Player vs Player, Player vs Computer) with selected state; name fields for PvP.
4. **AI Difficulty** – three level cards with descriptions (Easy / Medium / Hard) and a "Play as" segmented control (White, Random, Black).
5. **Game** – board on the left (largest element), player cards above and below with captured pieces, material difference and clock; right panel with status badge, move history, Undo / Flip / Restart and Resign.
6. **Game Over** – modal over the blurred board: result icon, reason caption, headline ("Player 1 wins!"), moves/captures/duration, Main Menu / Review Board / Play Again.
7. **Instructions** – tabbed guide: Objective, The pieces, Special moves, Check & draws, Controls.
8. **Settings** – grouped toggles (gameplay, sound and motion), time control, app theme, board theme swatches, reset statistics.

## 8.7 Interaction and motion design

| Interaction | Design |
|---|---|
| Select piece | Square tinted; legal targets show dots, capture targets show a ring |
| Drag | Piece lifts (scale 1.12, deeper shadow) and follows the pointer; cursor `grab` / `grabbing` |
| Illegal drop | Piece springs back to its square; soft error sound |
| Move | Piece glides with a spring animation (~200 ms); last-move squares tinted gold |
| Capture | Captured piece fades and shrinks |
| Castling | King and rook animate together |
| Check | King square pulses red; status badge turns red |
| Checkmate | Mated king shakes; Game Over modal scales in |
| Screen change | Fade + short slide |
| Reduced motion | All of the above become instant when Animations is off or the OS asks for reduced motion |

## 8.8 Accessibility

- Text contrast: primary text on base 17.1:1; secondary text 7.8:1; gold on base 8.9:1 (computed with the WCAG formula) (WCAG AA met).
- Board squares are real buttons with labels like "e4, white pawn"; arrow keys move focus, Enter/Space selects and moves.
- Status changes are announced via `role="status"` / `aria-live`.
- Toggles use `role="switch"`; dialogs use `role="dialog"` with labelled titles.
- Click-to-move is always available as an alternative to dragging.

## 8.9 Differences between the Figma design and the build

The build follows the Figma design closely (compare the table in §8.6). Known differences, all intentional:

| Area | Figma | Implementation | Reason |
|---|---|---|---|
| Sample data | Screens show example content (names such as "Zain", clock values, sample statistics) | Real data from the current game and saved statistics | Figma frames are static mock-ups |
| Move history header | "5 moves" | "10 plies · 5 moves" | Shows both counts to avoid confusion |
| Clocks | Shown on the game screen | Shown only when a time control is selected in Settings (default: no clock) | Untimed play is the friendlier default |
| Light theme, extra board themes | Not designed | Implemented with the same tokens | Added as extras during implementation |
| Mobile layout | Desktop frames only | Responsive single-column layout ([screenshot](screenshots/10-mobile.png)) | Designed in code using the same components |
| User Flow page | Empty | Flow documented as the state diagram | Time priority |
| Play Online (mode card + lobby screen) | Not in Figma (added after delivery) | Built from the same components: ModeCard, Card, Segmented, Button, text input ([screenshot](screenshots/11-online-lobby.png)) | Enhancement requested after the design phase |
