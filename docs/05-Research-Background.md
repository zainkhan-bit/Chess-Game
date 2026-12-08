# 5. Research and Background of Chess

**Project:** Royal Gambit – Chess Game Application
**Team:** Zain Khan (66157), Sameer Abdullah (64860)

This document summarises the domain research carried out before requirements were written. Its purpose is to make sure the team understood the complete rules of chess, so that the application implements them correctly rather than a simplified version.

## 5.1 History and background

Chess descends from *chaturanga*, a game played in northern India around the 6th century CE. It spread to Persia (*shatranj*) and, through the Islamic world, to Europe by about the 10th century. The modern rules, in particular the long-range queen and bishop, were settled in southern Europe in the late 15th century, which made the game much faster. Castling and the en passant rule were standardised over the following centuries. Today the laws of chess are maintained by FIDE (Fédération Internationale des Échecs), and the *FIDE Laws of Chess* were the reference for this project.

Computer chess has a long history as well: Alan Turing wrote a chess algorithm on paper in 1951, IBM's Deep Blue defeated world champion Garry Kasparov in 1997, and open-source engines such as **Stockfish** are now far stronger than any human. Stockfish is free software (GPL-3.0) and has been compiled to WebAssembly so that it can run inside a web browser, which is how this project uses it.

## 5.2 The board

- The board has 8 × 8 = 64 squares, alternating light and dark.
- It is placed so that each player has a **light square in the right-hand corner** (h1 for White, a8 for Black).
- Columns are **files** a–h, rows are **ranks** 1–8. A square is named by file then rank (e.g. e4).
- White's pieces start on ranks 1–2, Black's on ranks 7–8. The queen starts on her own colour (white queen on d1, black queen on d8).

## 5.3 The six pieces and how they move

| Piece | Count per side | Movement | Value (approx.) |
|---|---|---|---|
| King | 1 | One square in any direction. May never move into, or remain in, check. | – |
| Queen | 1 | Any number of squares along a rank, file or diagonal. | 9 |
| Rook | 2 | Any number of squares along a rank or file. | 5 |
| Bishop | 2 | Any number of squares diagonally; always stays on its starting colour. | 3 |
| Knight | 2 | An "L": two squares in one direction and one at right angles. The only piece that jumps over others. | 3 |
| Pawn | 8 | One square forward (two from its starting square if both are empty). Captures one square diagonally forward. Never moves backwards. | 1 |

Except for the knight, no piece may jump over another. A piece captures by moving onto a square occupied by an opposing piece, which is removed.

## 5.4 Objective, turns and legal moves

- White moves first; players then alternate, moving exactly one piece per turn (castling counts as one king move).
- A move is **legal** only if it follows the piece's movement rule **and** does not leave the moving side's own king in check. This second condition is the most common source of bugs in hand-written chess programs: a pinned piece (one shielding its king from attack) may not move off the line of the pin.
- Illegal moves must be rejected, and the position must stay unchanged.

## 5.5 Check, checkmate and stalemate

- **Check:** the king is attacked. The player must remove the attack by moving the king, capturing the attacker, or blocking the line of attack (not possible against a knight or pawn check).
- **Checkmate:** the king is in check and there is no legal move. The game ends; the checkmating side wins.
- **Stalemate:** the side to move has no legal move **and is not in check**. The game ends in a draw.

## 5.6 Special moves

**Castling.** The king moves two squares towards a rook, and that rook moves to the square the king crossed (O-O kingside, O-O-O queenside). It is legal only if:
1. neither the king nor that rook has moved before in the game;
2. all squares between them are empty;
3. the king is not currently in check;
4. the king does not pass through, or land on, a square attacked by the opponent.

**En passant.** If a pawn advances two squares from its start square and lands beside an opposing pawn, that opposing pawn may capture it as if it had moved only one square. The capture is only allowed on the immediately following move. The captured pawn is removed from a square *different* from the capturing pawn's destination.

**Pawn promotion.** A pawn reaching the last rank must immediately be exchanged for a queen, rook, bishop or knight of the same colour, chosen by the player (not limited to captured pieces). Under-promotion (to a knight, for example) is occasionally the only winning or drawing move, so the player must be offered all four choices.

## 5.7 Draw conditions

| Condition | Rule |
|---|---|
| Stalemate | Side to move has no legal move and is not in check. |
| Insufficient material | Neither side can possibly checkmate, e.g. king v king, king + bishop v king, king + knight v king, king + bishop v king + bishop with bishops on the same colour. |
| Threefold repetition | The same position (same side to move, same castling and en passant rights) occurs three times. Under FIDE rules a player may claim it; this application declares it automatically. |
| Fifty-move rule | Fifty consecutive moves by each player without a pawn move or capture. Under FIDE rules it is claimable (and automatic at 75 moves); this application declares it automatically at 50, as most online platforms do. |
| Agreement | Players agree to a draw (not implemented; players may resign or restart instead). |

## 5.8 Other game-ending conditions

- **Resignation** – a player concedes; the opponent wins.
- **Time forfeit** – when a clock is used and a player's time runs out, the opponent wins, *unless the opponent has no possible way to checkmate*, in which case the game is drawn (FIDE Article 6.9). The application implements this rule.

## 5.9 Chess notation

The application records moves in **Standard Algebraic Notation (SAN)**, the notation used in books and by FIDE:

- Piece letters: K, Q, R, B, N (pawns have no letter): `Nf3`, `e4`.
- Captures use `x`: `Bxe5`, `exd5` (a pawn capture names the departure file).
- Check `+`, checkmate `#`: `Qxf7#`.
- Castling: `O-O` and `O-O-O`. Promotion: `e8=Q`.
- Disambiguation when two identical pieces can reach the same square: `Nbd2`, `R1e1`.

Moves are grouped in numbered pairs (1. e4 e5 2. Nf3 Nc6). Internally the AI engine uses **UCI long algebraic notation** (`e2e4`, `e7e8q`), and positions are exchanged using **FEN** (Forsyth–Edwards Notation), e.g. the start position `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1`.

## 5.10 User interaction and gameplay experience

A study of popular chess platforms (lichess.org, chess.com) and chess apps identified the interaction patterns players expect:

- Both **drag-and-drop** and **click-to-select, click-to-move** input.
- **Legal-move hints**: dots for quiet moves, rings for captures.
- **Last-move highlight** so the opponent's move is never missed.
- A **red glow on the king** in check.
- A **promotion picker** that appears on the promotion square.
- **Board flipping**, a **move list**, **captured-piece trays** with a material count, and optional **clocks**.
- Clear, non-intrusive **sounds** for move, capture, check and game end.

## 5.11 Animation possibilities

| Event | Animation chosen | Reason |
|---|---|---|
| Piece moves (including AI moves, castling rook) | Spring slide from old square to new | Lets the player follow what happened. Stable piece identities make this possible (see Implementation). |
| Piece selected / dragged | Slight scale-up and drop shadow | Immediate feedback of "holding" a piece. |
| Legal-move hints | Pop-in scale | Draws the eye without delay. |
| Capture | Captured piece shrinks and fades | Makes captures readable. |
| Check | Pulsing red radial glow under the king | Universally understood warning. |
| Checkmate | Mated king shakes, then the Game Over dialog springs in | Clear end-of-game moment. |
| Screen changes, buttons | Fade/slide transitions, hover lift, press scale | Premium feel. |

All animations are short (under 400 ms for moves) and can be disabled in Settings; the operating system "reduce motion" preference is also respected.

## 5.12 Decision: use an established rules engine

Implementing move generation by hand is error-prone (pins, discovered checks, castling through check, en passant legality, repetition detection). The team therefore evaluated existing libraries and chose **chess.js** (BSD-2-Clause), a widely used, well-tested TypeScript library that implements complete legal move generation, SAN, FEN/PGN, and all game-end detection. The project wraps it in a small **Chess Rules Engine** module so the rest of the application never depends on the library directly. For the computer opponent, **Stockfish 19** (GPL-3.0) compiled to WebAssembly was selected.

## References

1. FIDE Laws of Chess (Handbook E.I.01A). <https://handbook.fide.com/chapter/E012023>
2. chess.js documentation. <https://github.com/jhlywa/chess.js>
3. Stockfish.js (WebAssembly build). <https://github.com/nmrugg/stockfish.js>
4. Universal Chess Interface (UCI) protocol specification, S. Meyer-Kahlen.
5. H. J. R. Murray, *A History of Chess*, Oxford, 1913.
