import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../../src/App';
import type { AiPlayer } from '../../src/ai/aiPlayer';
import { SettingsProvider } from '../../src/state/settings';

export function renderApp(aiFactory?: () => AiPlayer) {
  return render(
    <SettingsProvider>
      <App aiFactory={aiFactory} />
    </SettingsProvider>,
  );
}

export const square = (sq: string) => document.querySelector(`[data-square="${sq}"]`) as HTMLElement;

/** Click-to-move through the board's square buttons (the same handler the pieces use). */
export async function clickMove(from: string, to: string) {
  await act(async () => fireEvent.click(square(from)));
  await act(async () => fireEvent.click(square(to)));
}

export function historyText() {
  return screen.getByTestId('move-history').textContent ?? '';
}

export async function startPvp() {
  fireEvent.click(screen.getByTestId('play-now'));
  fireEvent.click(await screen.findByTestId('menu-new-game'));
  fireEvent.click(await screen.findByTestId('mode-pvp'));
  fireEvent.click(screen.getByTestId('mode-next'));
  await screen.findByTestId('chessboard');
}

export function scriptedAi(moves: { from: string; to: string }[]): AiPlayer & { calls: number } {
  const ai = {
    calls: 0,
    engineKind: () => 'stockfish' as const,
    getMove: vi.fn(async () => moves[ai.calls++] as never),
    cancel: vi.fn(),
    dispose: vi.fn(),
  };
  return ai;
}

export { within, screen, act, fireEvent };
