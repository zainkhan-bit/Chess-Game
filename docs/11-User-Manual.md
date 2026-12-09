# 11. User Manual

**Royal Gambit – Chess Game Application** · Version 1.0
Team: Zain Khan (66157), Sameer Abdullah (64860)

This manual explains how to use the game. To install and start it, see the [Installation Guide](12-Installation-Guide.md).

## 11.1 Getting started

1. Open the app in your browser. The **Welcome** screen appears.
2. Click **Play Now** to open the **Main Menu**, or **How to Play** to read the rules first.

![Welcome](screenshots/01-welcome.png)

## 11.2 Main Menu

![Main menu](screenshots/02-main-menu.png)

| Button | What it does |
|---|---|
| **New Game** | Choose a mode and start a game |
| **Continue Saved Game** | Appears only when an unfinished game was saved. Resumes it exactly where you left off |
| **How to Play** | Opens the Instructions |
| **Settings** | Opens Settings |

The statistics card shows your record against the computer, results between two players, and your last game.

## 11.3 Choosing a game mode

![Game mode](screenshots/03-game-mode.png)

- **Player vs Player** – two people take turns on the same device. Optionally type names for White and Black, then click **Start Game**.
- **Play Online** – play a friend on another device. Click **Next**; see §11.4a.
- **Player vs Computer** – click **Next**, then choose:
  - **Difficulty:** Easy (makes mistakes, good for beginners), Medium (solid club-level play), Hard (strong engine).
  - **Play as:** White, Random or Black. If you play Black, the computer moves first and the board is shown from your side.
  - Click **Start Game**.

![AI difficulty](screenshots/04-ai-difficulty.png)

## 11.4a Playing online with a code

![Online lobby](screenshots/11-online-lobby.png)

**To host a game**
1. Choose **Play Online** → **Next**, type your name.
2. Pick your colour (White, Random or Black) and click **Create Game**.
3. A 6-character code appears (for example `K7Q2MX`). Send it to your friend, or click **Copy invite link** and send the link.
4. Keep the page open. The game starts as soon as your friend joins.

**To join a game**
1. Open the invite link (the code is filled in for you), **or** choose **Play Online** → **Next** and type the code under **Join a game**.
2. Type your name and click **Join Game**.

**During an online game**
- The top bar shows which colour you play; the board is turned so your pieces are at the bottom.
- You can only move on your turn; the status shows "Opponent's turn" while you wait.
- Resigning ends the game for both players. When the game is over, either player can click **Rematch**; colours swap.
- Online games have no clock, no undo, and are not saved. If either player closes the page or loses the connection, the other player sees **Opponent left**.
- Both players need an internet connection. Some school or office networks block the peer-to-peer connection used for online play; if joining keeps failing, try a different network (e.g. mobile data).

## 11.4 The Game screen

![Game screen](screenshots/05-game-screen.png)

| Area | Description |
|---|---|
| Board | The 8×8 chessboard. Coordinates are on the edge squares |
| Player cards | Above and below the board: name, colour, pieces captured by that player, material advantage (e.g. "+3"), and the clock if a time control is on. The card of the player to move is outlined in gold |
| Status badge | Whose turn it is, "AI thinking…", "Check", or the result |
| Move history | All moves in algebraic notation; the latest move is highlighted |
| Undo | Takes back the last move. Against the computer it takes back the computer's reply and your move |
| Flip | Turns the board around |
| Restart | Starts the same match again from the beginning |
| Resign | Gives up the game (asks for confirmation) |
| Menu (top right) | Returns to the Main Menu; the game is saved automatically |

### Making a move
You can move in three ways:

1. **Drag and drop:** press on one of your pieces, drag it to a square and release.
2. **Click to move:** click your piece, then click the destination square. Click another of your pieces to change your selection, or click the piece again to cancel.
3. **Keyboard:** press Tab to reach the board, move between squares with the **arrow keys**, and press **Enter** or **Space** to select a piece and again to move it.

When a piece is selected, **dots** show the squares it can move to and **rings** show pieces it can capture. If you try an illegal move, the piece returns to its square and nothing changes.

The last move is highlighted on the board. When a king is in check, its square glows red.

![Check](screenshots/05b-check.png)

### Special moves
- **Castling:** move the king two squares towards a rook; the rook jumps over automatically. Only allowed if neither piece has moved, the squares between them are empty, and the king is not in check and does not pass through or land on an attacked square.
- **En passant:** when an opponent's pawn moves two squares and lands beside your pawn, you may capture it as if it had moved one square – only on the very next move.
- **Promotion:** when a pawn reaches the last rank, a dialog asks you to pick a queen, rook, bishop or knight. (Turn on *Auto-queen* in Settings to skip the dialog.)

![Promotion dialog](screenshots/05c-promotion.png)

## 11.5 End of the game

![Game over](screenshots/06-game-over.png)

The game ends automatically on:
- **Checkmate** – the king is in check and cannot escape. The side giving mate wins.
- **Stalemate** – the player to move has no legal move and is not in check. Draw.
- **Insufficient material** – neither side can possibly checkmate (e.g. king against king). Draw.
- **Threefold repetition** – the same position occurs three times. Draw.
- **Fifty-move rule** – 50 moves by each side without a capture or a pawn move. Draw.
- **Resignation** – the other player wins.
- **Time out** (if using a clock) – the player whose time runs out loses, unless the opponent cannot possibly checkmate, in which case it is a draw.

The Game Over window shows the result, the reason, the number of moves and captures, and the duration. Choose **Play Again**, **Review Board** (look at the final position) or **Main Menu**.

## 11.6 Settings

![Settings](screenshots/08-settings.png)

| Setting | Effect |
|---|---|
| Show legal moves | Show or hide the move dots |
| Highlight last move | Tint the from/to squares of the last move |
| Show coordinates | Show or hide a–h / 1–8 labels |
| Auto-queen | Always promote to a queen without asking |
| Time control | No clock, 5 minutes or 10 minutes per player (applies to new games) |
| Sound effects | Turn sounds on or off |
| Animations | Turn piece and screen animations on or off |
| App theme | Dark or Light |
| Board theme | Walnut, Emerald, Slate or Rose |
| Reset statistics | Clears your win/loss/draw record |

Settings are saved in your browser and kept after you close it.

![Light theme](screenshots/09-light-theme-vs-stockfish.png)

## 11.7 Instructions screen
**How to Play** has five tabs: *Objective*, *The pieces*, *Special moves*, *Check & draws* and *Controls*.

![Instructions](screenshots/07-instructions.png)

## 11.8 Playing on a phone
The layout switches to one column: opponent card, board, your card, then the status panel and buttons. Drag with your finger or tap to move.

![Mobile](screenshots/10-mobile.png)

## 11.9 Troubleshooting

| Problem | Solution |
|---|---|
| A note says "built-in engine is playing" | Stockfish could not load in your browser. You can still play; the built-in engine is weaker. Try a current version of Chrome, Edge or Firefox |
| No sound | Check that Sound effects is on in Settings and your device is not muted. Browsers only allow sound after you have clicked on the page |
| "Continue Saved Game" is missing | Only unfinished games are saved. Finished games are not saved, and clearing browser data removes the save |
| I can't move a piece | Make sure it is your turn (see the status badge) and, against the computer, wait until "AI thinking…" disappears |
| "Could not reach any matchmaking server" | The game tries two independent services at once; both were unreachable from your network. Check the internet connection or try another network (e.g. mobile data) |
| "No game found with that code" | Check the code with your friend. The host must keep the lobby page open; if they closed it, they need to create a new game |
| Online game says "Opponent left" | The other player closed the page or lost their connection. Go back to the menu and create a new game |
