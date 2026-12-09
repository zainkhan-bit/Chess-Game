/**
 * Chessboard module – renders the 8×8 board, pieces and highlights and turns pointer /
 * keyboard input into "square clicked" and "piece dropped" events. It contains no chess
 * rules: legality is decided by the caller (Move Validation module).
 */
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Color, Square, TrackedPiece } from '../../core/types';
import { PIECE_NAMES, pieceImage } from '../ui/PieceIcon';
import { displayPos, FILES, isLightSquare, squareAt, squareFromPoint } from './boardGeometry';

export interface ChessboardProps {
  pieces: TrackedPiece[];
  orientation: Color;
  selected: Square | null;
  targets: Square[];
  lastMove: { from: Square; to: Square } | null;
  checkSquare: Square | null;
  checkmated?: boolean;
  showLegalMoves?: boolean;
  showLastMove?: boolean;
  showCoordinates?: boolean;
  animate?: boolean;
  /** Whether the piece on this square may be picked up by the user right now. */
  canDrag: (square: Square) => boolean;
  onSquareClick: (square: Square) => void;
  onDrop: (from: Square, to: Square) => boolean;
}

interface DragState {
  id: string;
  from: Square;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
}

export function Chessboard(props: ChessboardProps) {
  const { pieces, orientation, selected, targets, lastMove, checkSquare, checkmated, showLegalMoves = true, showLastMove = true, showCoordinates = true, animate = true, canDrag, onSquareClick, onDrop } = props;
  const boardRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  const [drag, setDragState] = useState<DragState | null>(null);
  // Pointer handlers read the drag from a ref: a fast click can deliver pointerup before React has
  // re-rendered with the drag that pointerdown started, and a stale closure would then lose the press.
  const dragRef = useRef<DragState | null>(null);
  const setDrag = (d: DragState | null) => {
    dragRef.current = d;
    setDragState(d);
  };
  const [focus, setFocus] = useState<Square>(orientation === 'w' ? 'e2' : 'e7');
  const squareRefs = useRef(new Map<Square, HTMLButtonElement>());

  useLayoutEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const update = () => setSize(el.getBoundingClientRect().width);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const sq = size / 8;
  const occupied = new Set(pieces.map((p) => p.square));
  const pieceOn = new Map(pieces.map((p) => [p.square, p] as const));

  // ---------- Pointer (drag & drop + click) ----------
  const local = (e: PointerEvent) => {
    const r = boardRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  // A press on a square button that the drag logic handles must not also count as a click on that square.
  // Remember which square and when, so a stale flag can never swallow a later click on another square.
  const suppressClick = useRef<{ square: string; at: number } | null>(null);

  const handlePointerDown = (e: PointerEvent<HTMLElement>, piece: TrackedPiece) => {
    if (e.button !== 0) return;
    const { x, y } = local(e);
    if (!canDrag(piece.square)) {
      // e.g. capturing an opponent piece by clicking it. Use the square under the pointer: a piece that is
      // still sliding into place can be drawn over a neighbouring square.
      onSquareClick(squareFromPoint(x, y, size, orientation) ?? piece.square);
      return;
    }
    if (e.currentTarget.tagName === 'BUTTON') suppressClick.current = { square: piece.square, at: performance.now() }; // the drag logic handles this press
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id: piece.id, from: piece.square, pointerId: e.pointerId, startX: x, startY: y, x, y, moved: false });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { x, y } = local(e);
    const moved = drag.moved || Math.hypot(x - drag.startX, y - drag.startY) > 4;
    if (moved && !drag.moved && selected !== drag.from) onSquareClick(drag.from); // select to show targets while dragging
    setDrag({ ...drag, x, y, moved });
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const { x, y } = local(e);
    setDrag(null);
    if (!d.moved) {
      // A plain click: act on the square under the pointer, which is what the player aimed at, even if
      // the piece they pressed is still animating over it from its previous move.
      onSquareClick(squareFromPoint(x, y, size, orientation) ?? d.from);
      return;
    }
    const to = squareFromPoint(x, y, size, orientation);
    if (to && to !== d.from) onDrop(d.from, to);
  };

  // ---------- Keyboard (accessibility) ----------
  const moveFocus = (dRow: number, dCol: number) => {
    const { row, col } = displayPos(focus, orientation);
    const next = squareAt(Math.min(7, Math.max(0, row + dRow)), Math.min(7, Math.max(0, col + dCol)), orientation);
    setFocus(next);
    squareRefs.current.get(next)?.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const map: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (map[e.key]) {
      e.preventDefault();
      moveFocus(...map[e.key]);
    }
  };
  useEffect(() => {
    if (selected) setFocus(selected);
  }, [selected]);

  const spring = animate ? { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.8 } : { duration: 0 };

  return (
    <div
      ref={boardRef}
      className="relative aspect-square w-full select-none overflow-hidden rounded-xl shadow-[var(--shadow-card)] touch-none"
      role="grid"
      aria-label="Chessboard"
      onKeyDown={onKeyDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => setDrag(null)}
      data-testid="chessboard"
    >
      {/* Squares + background highlights */}
      <div className="absolute inset-0 grid grid-cols-8 grid-rows-8">
        {Array.from({ length: 64 }, (_, i) => {
          const row = Math.floor(i / 8);
          const col = i % 8;
          const square = squareAt(row, col, orientation);
          const light = isLightSquare(square);
          const piece = pieceOn.get(square);
          const isLast = showLastMove && lastMove && (lastMove.from === square || lastMove.to === square);
          const isTarget = targets.includes(square);
          const label = `${square}${piece ? `, ${piece.color === 'w' ? 'white' : 'black'} ${PIECE_NAMES[piece.type]}` : ''}${isTarget ? ', legal move' : ''}`;
          return (
            <button
              key={square}
              ref={(el) => {
                if (el) squareRefs.current.set(square, el);
              }}
              type="button"
              role="gridcell"
              aria-label={label}
              aria-selected={selected === square}
              tabIndex={focus === square ? 0 : -1}
              data-square={square}
              onPointerDown={(e) => {
                // A piece may still be animating back to this square: start the drag from the square itself.
                if (piece && canDrag(square)) handlePointerDown(e, piece);
              }}
              onClick={() => {
                const sup = suppressClick.current;
                suppressClick.current = null;
                if (sup && sup.square === square && performance.now() - sup.at < 1000) return;
                onSquareClick(square);
              }}
              onFocus={() => setFocus(square)}
              className={`relative cursor-pointer outline-none focus-visible:z-30 focus-visible:shadow-[inset_0_0_0_3px_var(--color-gold)] ${light ? 'bg-sq-light' : 'bg-sq-dark'}`}
            >
              {isLast && <span className="absolute inset-0 bg-[#e9c46a]/50" />}
              {selected === square && <motion.span layoutId="selected-square" className="absolute inset-0 bg-[#7fb38a]/75" transition={spring} />}
              {checkSquare === square && (
                <motion.span
                  className="absolute inset-0 rounded-full"
                  style={{ background: 'radial-gradient(circle, rgb(255 40 40 / 0.95) 0%, rgb(230 50 50 / 0.55) 45%, transparent 72%)' }}
                  animate={animate ? { scale: [0.9, 1.08, 0.9], opacity: [0.85, 1, 0.85] } : undefined}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  data-testid="check-indicator"
                />
              )}
              {showCoordinates && col === 0 && (
                <span className={`absolute left-1 top-0.5 text-[10px] font-semibold sm:text-xs ${light ? 'text-sq-dark' : 'text-sq-light'}`}>{square[1]}</span>
              )}
              {showCoordinates && row === 7 && (
                <span className={`absolute bottom-0.5 right-1 text-[10px] font-semibold sm:text-xs ${light ? 'text-sq-dark' : 'text-sq-light'}`}>{square[0]}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Pieces */}
      {size > 0 && (
        <div className="pointer-events-none absolute inset-0">
          <AnimatePresence initial={false}>
            {pieces.map((p) => {
              const { row, col } = displayPos(p.square, orientation);
              const dragging = drag?.id === p.id && drag.moved;
              const x = dragging ? drag!.x - sq / 2 : col * sq;
              const y = dragging ? drag!.y - sq / 2 : row * sq;
              const isMated = checkmated && checkSquare === p.square;
              return (
                <motion.div
                  key={p.id}
                  data-testid={`piece-${p.square}`}
                  data-piece={`${p.color}${p.type}`}
                  className={`pointer-events-auto absolute left-0 top-0 ${canDrag(p.square) ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'} ${dragging ? 'z-40' : 'z-10'}`}
                  style={{ width: sq, height: sq }}
                  initial={animate ? { x, y, scale: 0.6, opacity: 0 } : false}
                  animate={{ x, y, scale: dragging ? 1.12 : selected === p.square ? 1.06 : 1, opacity: 1, rotate: isMated ? [0, -10, 10, -8, 8, -4, 0] : 0 }}
                  exit={animate ? { scale: 0.4, opacity: 0, transition: { duration: 0.22 } } : { opacity: 0, transition: { duration: 0 } }}
                  transition={dragging ? { duration: 0 } : { ...spring, rotate: { duration: 0.7, delay: 0.25 } }}
                  onPointerDown={(e) => handlePointerDown(e, p)}
                >
                  <img src={pieceImage(p.color, p.type)} alt="" draggable={false} className={`h-full w-full p-[3%] ${dragging ? 'drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)]' : 'drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]'}`} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Legal-move hints (above pieces so capture rings are visible) */}
      {showLegalMoves && (
        <div className="pointer-events-none absolute inset-0 z-20 grid grid-cols-8 grid-rows-8">
          {Array.from({ length: 64 }, (_, i) => {
            const square = squareAt(Math.floor(i / 8), i % 8, orientation);
            const isTarget = targets.includes(square);
            const capture = isTarget && occupied.has(square);
            return (
              <div key={square} className="relative grid place-items-center">
                <AnimatePresence>
                  {isTarget && (
                    <motion.span
                      data-testid={`hint-${square}`}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className={capture ? 'absolute inset-[4%] rounded-full border-[5px] border-black/25' : 'h-[30%] w-[30%] rounded-full bg-black/25'}
                    />
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
      <span className="sr-only">Files {FILES.split('').join(' ')}</span>
    </div>
  );
}
