/**
 * Chess Game Screen (Figma 05/06). Wires the board UI to the game controller; all
 * rule decisions are delegated to the rules engine through the controller.
 */
import { AnimatePresence } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Chessboard } from '../components/board/Chessboard';
import { PromotionDialog } from '../components/board/PromotionDialog';
import { GameOverModal } from '../components/game/GameOverModal';
import { MoveHistory } from '../components/game/MoveHistory';
import { PlayerCard } from '../components/game/PlayerCard';
import { Badge, type BadgeTone } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TopBar } from '../components/ui/TopBar';
import { DIFFICULTIES } from '../ai/difficulty';
import { describeOutcome, isPromotionMove, materialBalance, pieceValue } from '../core/chessRules';
import type { Color, PromotionPiece, Square } from '../core/types';
import { useSettings } from '../state/settings';
import type { ChessGameController } from '../state/useChessGame';

export function GameScreen({ game, onMenu, onSettings }: { game: ChessGameController; onMenu: () => void; onSettings: () => void }) {
  const { settings } = useSettings();
  const { state, chess, turn, inCheck, checkSquare, lastMove, captured, pieces, aiThinking } = game;
  const { config, outcome } = state;
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [confirmResign, setConfirmResign] = useState(false);
  const startedAt = useRef(Date.now());
  const [endedAt, setEndedAt] = useState<number | null>(null);

  // Reset local UI state whenever a new game starts or the position changes.
  useEffect(() => {
    startedAt.current = Date.now();
    setReviewing(false);
    setEndedAt(null);
  }, [state.gameId]);
  useEffect(() => {
    setSelected(null);
    setPromotion(null);
    setConfirmResign(false);
  }, [state.history.length, state.gameId]);
  useEffect(() => {
    if (outcome) setEndedAt(Date.now());
  }, [outcome]);

  const targets = useMemo(() => (selected ? game.targetsFor(selected) : []), [selected, game]);
  const humanCanMove = game.localCanMove;
  const online = game.online;
  const rematchLabel = online ? (game.opponentConnected ? 'Rematch' : 'Opponent left') : 'Play Again';
  const canDrag = (sq: Square) => humanCanMove && chess.get(sq)?.color === turn;

  const attemptMove = (from: Square, to: Square): boolean => {
    if (!game.targetsFor(from).includes(to)) return false;
    if (isPromotionMove(chess, from, to)) {
      if (settings.autoQueen) return game.move({ from, to, promotion: 'q' });
      setPromotion({ from, to });
      return true;
    }
    return game.move({ from, to });
  };

  const onSquareClick = (square: Square) => {
    if (promotion || !humanCanMove) return;
    if (selected && targets.includes(square)) {
      attemptMove(selected, square);
      if (!isPromotionMove(chess, selected, square)) setSelected(null);
      return;
    }
    if (chess.get(square)?.color === turn) setSelected(selected === square ? null : square);
    else setSelected(null);
  };

  const onDrop = (from: Square, to: Square) => {
    const ok = attemptMove(from, to);
    if (ok) setSelected(null);
    return ok;
  };

  const choosePromotion = (p: PromotionPiece) => {
    if (promotion) game.move({ ...promotion, promotion: p });
    setPromotion(null);
    setSelected(null);
  };

  // ---------- Status ----------
  const name = (c: Color) => config.players[c];
  let tone: BadgeTone = 'turn';
  let badge = `${turn === 'w' ? 'White' : 'Black'} to move`;
  let statusText = humanCanMove ? 'Select a piece to see its legal moves. Drag or click to move.' : '';
  if (outcome) {
    const d = describeOutcome(outcome);
    tone = outcome.winner ? 'win' : 'draw';
    badge = d.title;
    statusText = online && !game.opponentConnected ? `${d.detail} Your opponent has left.` : d.detail;
  } else if (online && !game.opponentConnected) {
    tone = 'check';
    badge = 'Opponent left';
    statusText = 'The connection to your opponent was lost. Return to the menu to start a new online game.';
  } else if (online && game.isRemoteTurn) {
    tone = 'info';
    badge = "Opponent's turn";
    statusText = inCheck ? `You gave check. Waiting for ${name(turn)} to move…` : `Waiting for ${name(turn)} to move…`;
  } else if (aiThinking) {
    tone = 'info';
    badge = 'AI thinking…';
    statusText = `${name(turn)} is choosing a move.`;
  } else if (inCheck) {
    tone = 'check';
    badge = 'Check!';
    statusText = `${name(turn)}'s king is in check. Find a move that escapes it.`;
  }

  const balance = materialBalance(chess);
  const capturedValue = (c: Color) => captured[c].reduce((s, p) => s + pieceValue(p), 0);
  const top: Color = state.orientation === 'w' ? 'b' : 'w';
  const bottom: Color = state.orientation;
  const card = (c: Color) => (
    <PlayerCard
      name={name(c)}
      color={c}
      active={!outcome && turn === c}
      thinking={aiThinking && turn === c}
      captured={captured[c]}
      advantage={c === 'w' ? Math.max(0, balance) : Math.max(0, -balance)}
      clockMs={state.clocks ? state.clocks[c] : null}
    />
  );

  const modeLabel = config.mode === 'pvc' ? `Player vs Computer · ${DIFFICULTIES[config.difficulty].label}` : online ? `Online game · you play ${config.humanColor === 'w' ? 'White' : 'Black'}` : 'Player vs Player';
  const duration = Math.max(0, Math.round(((endedAt ?? Date.now()) - startedAt.current) / 1000));
  const durationText = `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')}`;

  return (
    <>
      <TopBar
        onLogo={onMenu}
        center={modeLabel}
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={onMenu} data-testid="game-menu">Menu</Button>
            <Button variant="ghost" size="sm" onClick={onSettings}>Settings</Button>
          </>
        }
      />
      <section className="mx-auto flex w-full max-w-[1240px] flex-col items-center gap-6 px-3 pb-6 sm:px-6 lg:flex-row lg:items-start lg:justify-center lg:gap-8">
        <div className="flex w-full max-w-[680px] flex-col gap-3 lg:w-[min(680px,calc(100dvh-270px))] lg:min-w-[440px]">
          {card(top)}
          <div className="relative">
            <Chessboard
              pieces={pieces}
              orientation={state.orientation}
              selected={selected}
              targets={targets}
              lastMove={lastMove ? { from: lastMove.from, to: lastMove.to } : null}
              checkSquare={checkSquare}
              checkmated={outcome?.kind === 'checkmate'}
              showLegalMoves={settings.showLegalMoves}
              showLastMove={settings.highlightLastMove}
              showCoordinates={settings.showCoordinates}
              animate={settings.animations}
              canDrag={canDrag}
              onSquareClick={onSquareClick}
              onDrop={onDrop}
            />
            <AnimatePresence>{promotion && <PromotionDialog color={turn} onChoose={choosePromotion} onCancel={() => setPromotion(null)} />}</AnimatePresence>
          </div>
          {card(bottom)}
        </div>

        <Card className="flex w-full max-w-[680px] flex-col gap-4 lg:w-[400px]">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-ink">Game status</h2>
            <Badge tone={tone} pulse={aiThinking || (inCheck && !outcome)}>{badge}</Badge>
          </div>
          <p className="min-h-5 text-sm text-muted" aria-live="polite" data-testid="status-text">{statusText}</p>
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            <span>Move history</span>
            <span className="normal-case tracking-normal" data-testid="ply-count">{state.history.length} {state.history.length === 1 ? 'ply' : 'plies'} · {Math.ceil(state.history.length / 2)} {Math.ceil(state.history.length / 2) === 1 ? 'move' : 'moves'}</span>
          </div>
          <MoveHistory history={state.history} />
          <div className="grid grid-cols-3 gap-2">
            <Button variant="secondary" size="sm" onClick={game.undo} disabled={!game.canUndo} data-testid="btn-undo" title="Take back the last move">Undo</Button>
            <Button variant="secondary" size="sm" onClick={game.flip} data-testid="btn-flip" title="Rotate the board">Flip</Button>
            <Button variant="secondary" size="sm" onClick={game.restart} disabled={!game.canRestart} data-testid="btn-restart" title={online ? 'Available when the game is over' : 'Start this match again'}>{online ? 'Rematch' : 'Restart'}</Button>
          </div>
          {outcome ? (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="primary" onClick={game.restart} disabled={!game.canRestart}>{rematchLabel}</Button>
              <Button variant="secondary" onClick={() => setReviewing(false)} disabled={!reviewing}>Show Result</Button>
            </div>
          ) : confirmResign ? (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="danger" onClick={game.resign} data-testid="btn-resign-confirm">Confirm Resign</Button>
              <Button variant="secondary" onClick={() => setConfirmResign(false)}>Cancel</Button>
            </div>
          ) : (
            <Button variant="danger" fullWidth onClick={() => setConfirmResign(true)} disabled={state.history.length === 0 || (config.mode === 'pvc' && game.isAiTurn) || (online && !game.opponentConnected)} data-testid="btn-resign">
              Resign
            </Button>
          )}
          {config.mode === 'pvc' && game.engineKind === 'fallback' && (
            <p className="text-xs text-muted">Stockfish could not be loaded in this browser, so the built-in engine is playing.</p>
          )}
        </Card>
      </section>

      <AnimatePresence>
        {outcome && !reviewing && (
          <GameOverModal
            outcome={outcome}
            winnerName={outcome.winner ? name(outcome.winner) : null}
            moves={Math.ceil(state.history.length / 2)}
            captures={captured.w.length + captured.b.length}
            durationText={durationText}
            onPlayAgain={game.restart}
            playAgainLabel={rematchLabel}
            playAgainDisabled={!game.canRestart}
            onReview={() => setReviewing(true)}
            onMenu={onMenu}
          />
        )}
      </AnimatePresence>
      <span className="sr-only" data-testid="captured-values">{capturedValue('w')}-{capturedValue('b')}</span>
    </>
  );
}
