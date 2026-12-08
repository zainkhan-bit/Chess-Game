import type { Color, PieceSymbol } from '../../core/types';
import wK from '../../assets/pieces/wK.svg';
import wQ from '../../assets/pieces/wQ.svg';
import wR from '../../assets/pieces/wR.svg';
import wB from '../../assets/pieces/wB.svg';
import wN from '../../assets/pieces/wN.svg';
import wP from '../../assets/pieces/wP.svg';
import bK from '../../assets/pieces/bK.svg';
import bQ from '../../assets/pieces/bQ.svg';
import bR from '../../assets/pieces/bR.svg';
import bB from '../../assets/pieces/bB.svg';
import bN from '../../assets/pieces/bN.svg';
import bP from '../../assets/pieces/bP.svg';

/** Cburnett piece set (Colin M.L. Burnett, CC BY-SA 3.0 / GPLv2+ / BSD). */
export const PIECE_IMAGES: Record<string, string> = { wK, wQ, wR, wB, wN, wP, bK, bQ, bR, bB, bN, bP };

export const PIECE_NAMES: Record<PieceSymbol, string> = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };

export function pieceImage(color: Color, type: PieceSymbol): string {
  return PIECE_IMAGES[color + type.toUpperCase()];
}

export function PieceIcon({ color, type, className = 'h-6 w-6', title }: { color: Color; type: PieceSymbol; className?: string; title?: string }) {
  return <img src={pieceImage(color, type)} alt={title ?? `${color === 'w' ? 'White' : 'Black'} ${PIECE_NAMES[type]}`} className={className} draggable={false} />;
}
