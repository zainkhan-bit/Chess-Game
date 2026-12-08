import { beforeEach, describe, expect, it } from 'vitest';
import { waitFor } from '@testing-library/react';
import { act, clickMove, fireEvent, historyText, renderApp, screen, scriptedAi, square, startPvp } from './helpers';

beforeEach(() => localStorage.clear());

describe('Integration: board + rules engine + state', () => {
  it('IT-01 click-to-move plays a legal move and updates history and turn', async () => {
    renderApp();
    await startPvp();
    await clickMove('e2', 'e4');
    expect(historyText()).toContain('e4');
    expect(screen.getByTestId('piece-e4')).toHaveAttribute('data-piece', 'wp');
    expect(screen.getByRole('status')).toHaveTextContent(/black to move/i);
  });

  it('IT-02 illegal moves are rejected and nothing changes', async () => {
    renderApp();
    await startPvp();
    await clickMove('e2', 'e5');
    expect(historyText()).toMatch(/No moves yet/);
    await clickMove('e7', 'e5'); // not Black's turn
    expect(historyText()).toMatch(/No moves yet/);
  });

  it('IT-03 legal-move hints appear for the selected piece', async () => {
    renderApp();
    await startPvp();
    await act(async () => fireEvent.click(square('g1')));
    expect(screen.getByTestId('hint-f3')).toBeInTheDocument();
    expect(screen.getByTestId('hint-h3')).toBeInTheDocument();
    expect(screen.queryByTestId('hint-e2')).toBeNull();
  });

  it("IT-04 Scholar's mate: check indicator, captured pieces, history and game-over screen stay in sync", async () => {
    renderApp();
    await startPvp();
    for (const [f, t] of [['e2', 'e4'], ['e7', 'e5'], ['d1', 'h5'], ['b8', 'c6'], ['f1', 'c4'], ['g8', 'f6'], ['h5', 'f7']]) await clickMove(f, t);
    expect(historyText()).toContain('Qxf7#');
    expect(screen.getByTestId('captured-w').getAttribute('aria-label')).toMatch(/1$/);
    expect(screen.getByTestId('check-indicator')).toBeInTheDocument();
    const over = await screen.findByTestId('game-over');
    expect(over).toHaveTextContent(/Checkmate/);
    expect(over).toHaveTextContent(/Player 1 wins!/);
  });

  it('IT-05 undo restores the previous position, history and captures', async () => {
    renderApp();
    await startPvp();
    for (const [f, t] of [['e2', 'e4'], ['d7', 'd5'], ['e4', 'd5']]) await clickMove(f, t);
    expect(screen.getByTestId('captured-w').getAttribute('aria-label')).toMatch(/1$/);
    await act(async () => fireEvent.click(screen.getByTestId('btn-undo')));
    expect(historyText()).not.toContain('exd5');
    expect(screen.getByTestId('captured-w').getAttribute('aria-label')).toMatch(/0$/);
    expect(screen.getByTestId('piece-d5')).toHaveAttribute('data-piece', 'bp');
  });

  it('IT-06 restart clears the board and history', async () => {
    renderApp();
    await startPvp();
    await clickMove('e2', 'e4');
    await act(async () => fireEvent.click(screen.getByTestId('btn-restart')));
    expect(historyText()).toMatch(/No moves yet/);
    expect(screen.getByTestId('piece-e2')).toBeInTheDocument();
  });

  it('IT-07 castling moves both king and rook on the board', async () => {
    renderApp();
    await startPvp();
    for (const [f, t] of [['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6'], ['f1', 'c4'], ['g8', 'f6'], ['e1', 'g1']]) await clickMove(f, t);
    expect(historyText()).toContain('O-O');
    expect(screen.getByTestId('piece-g1')).toHaveAttribute('data-piece', 'wk');
    expect(screen.getByTestId('piece-f1')).toHaveAttribute('data-piece', 'wr');
  });

  it('IT-08 en passant removes the captured pawn from the board', async () => {
    renderApp();
    await startPvp();
    for (const [f, t] of [['e2', 'e4'], ['a7', 'a6'], ['e4', 'e5'], ['d7', 'd5'], ['e5', 'd6']]) await clickMove(f, t);
    expect(historyText()).toContain('exd6');
    await waitFor(() => expect(screen.queryByTestId('piece-d5')).toBeNull());
  });

  it('IT-09 promotion dialog lets the player choose a knight', async () => {
    renderApp();
    await startPvp();
    for (const [f, t] of [['h2', 'h4'], ['g7', 'g5'], ['h4', 'g5'], ['g8', 'f6'], ['g5', 'f6'], ['h7', 'h5'], ['f6', 'e7'], ['h5', 'h4']]) await clickMove(f, t);
    await clickMove('e7', 'd8');
    const knight = await screen.findByTestId('promote-n');
    await act(async () => fireEvent.click(knight));
    expect(historyText()).toContain('exd8=N');
    await waitFor(() => expect(screen.getAllByTestId('piece-d8')).toHaveLength(1));
    expect(screen.getByTestId('piece-d8')).toHaveAttribute('data-piece', 'wn');
  });

  it('IT-10 resignation ends the game after confirmation', async () => {
    renderApp();
    await startPvp();
    await clickMove('e2', 'e4');
    fireEvent.click(screen.getByTestId('btn-resign'));
    await act(async () => fireEvent.click(screen.getByTestId('btn-resign-confirm')));
    expect(await screen.findByTestId('game-over')).toHaveTextContent(/Resignation/);
  });
});

describe('Integration: AI and player interaction', () => {
  it('IT-11 the computer replies after the human move and undo takes back both plies', async () => {
    const ai = scriptedAi([{ from: 'e7', to: 'e5' }, { from: 'g8', to: 'f6' }]);
    renderApp(() => ai);
    fireEvent.click(screen.getByTestId('play-now'));
    fireEvent.click(await screen.findByTestId('menu-new-game'));
    fireEvent.click(await screen.findByTestId('mode-pvc'));
    fireEvent.click(screen.getByTestId('mode-next'));
    fireEvent.click(await screen.findByTestId('level-easy'));
    fireEvent.click(screen.getByTestId('start-pvc'));
    await screen.findByTestId('chessboard');
    await clickMove('e2', 'e4');
    await screen.findByText('e5', undefined, { timeout: 3000 });
    expect(ai.getMove).toHaveBeenCalledWith(expect.stringContaining(' b KQkq'), 'easy');
    // Human cannot move while it is the computer's turn: verify by trying a black move before reply (already replied) -> white to move now
    expect(screen.getByRole('status')).toHaveTextContent(/white to move/i);
    await act(async () => fireEvent.click(screen.getByTestId('btn-undo')));
    expect(historyText()).toMatch(/No moves yet/);
  });

  it('IT-12 a saved game can be resumed from the main menu', async () => {
    const { unmount } = renderApp();
    await startPvp();
    await clickMove('d2', 'd4');
    await clickMove('d7', 'd5');
    unmount();
    renderApp();
    fireEvent.click(screen.getByTestId('play-now'));
    const cont = await screen.findByTestId('menu-continue');
    expect(cont).toBeEnabled();
    fireEvent.click(cont);
    await screen.findByTestId('chessboard');
    expect(historyText()).toContain('d4');
    expect(historyText()).toContain('d5');
  });
});
