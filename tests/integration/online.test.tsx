import { act, fireEvent, render, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../src/App';
import { createMemoryLinkPair, type Link } from '../../src/net/link';
import type { OnlineTransport } from '../../src/screens/OnlineLobbyScreen';
import { SettingsProvider } from '../../src/state/settings';

beforeEach(() => localStorage.clear());

/** Two players in one test: a shared in-memory "network" connects their transports. */
function memoryNetwork(code = 'K7Q2MX') {
  const [hostEnd, guestEnd] = createMemoryLinkPair();
  let joined: (l: Link) => void = () => {};
  const opponent = new Promise<Link>((r) => (joined = r));
  const host: OnlineTransport = {
    hostGame: async () => ({ code, opponent, cancel: () => hostEnd.close() }),
    joinGame: () => ({ link: Promise.reject(new Error('n/a')), cancel: () => {} }),
  };
  const guest: OnlineTransport = {
    hostGame: () => Promise.reject(new Error('n/a')),
    joinGame: (c) => {
      if (c !== code) return { link: Promise.reject(new Error('No game found with that code.')), cancel: () => {} };
      joined(hostEnd);
      return { link: Promise.resolve(guestEnd), cancel: () => guestEnd.close() };
    },
  };
  return { host, guest };
}

function renderPlayer(transport: OnlineTransport) {
  const { container } = render(
    <SettingsProvider>
      <App onlineTransport={transport} />
    </SettingsProvider>,
  );
  const ui = within(container);
  const square = (sq: string) => container.querySelector(`[data-square="${sq}"]`) as HTMLElement;
  return {
    ui,
    container,
    history: () => ui.getByTestId('move-history').textContent ?? '',
    move: async (from: string, to: string) => {
      await act(async () => fireEvent.click(square(from)));
      await act(async () => fireEvent.click(square(to)));
    },
  };
}

async function openLobby(p: ReturnType<typeof renderPlayer>, name: string) {
  fireEvent.click(p.ui.getByTestId('play-now'));
  fireEvent.click(await p.ui.findByTestId('menu-new-game'));
  fireEvent.click(await p.ui.findByTestId('mode-online'));
  fireEvent.click(p.ui.getByTestId('mode-next'));
  await p.ui.findByTestId('online-create');
  const nameInput = p.container.querySelector('#online-name') as HTMLInputElement;
  fireEvent.change(nameInput, { target: { value: name } });
}

async function connect() {
  const net = memoryNetwork();
  const host = renderPlayer(net.host);
  const guest = renderPlayer(net.guest);
  await openLobby(host, 'Zain');
  fireEvent.click(within(host.ui.getByRole('radiogroup', { name: 'You play' })).getByRole('radio', { name: 'White' }));
  await act(async () => fireEvent.click(host.ui.getByTestId('online-create')));
  expect(await host.ui.findByTestId('online-code')).toHaveTextContent('K7Q2MX');
  await openLobby(guest, 'Sameer');
  fireEvent.change(guest.ui.getByTestId('join-code'), { target: { value: 'k7q2mx' } });
  await act(async () => fireEvent.click(guest.ui.getByTestId('online-join')));
  await host.ui.findByTestId('chessboard');
  await guest.ui.findByTestId('chessboard');
  return { host, guest };
}

describe('Integration: online play between two players', () => {
  it('IT-13 host creates a code, guest joins with it, names and colours are exchanged', async () => {
    const { host, guest } = await connect();
    expect(host.ui.getByText(/Online game · you play White/)).toBeInTheDocument();
    expect(guest.ui.getByText(/Online game · you play Black/)).toBeInTheDocument();
    expect(host.container.textContent).toContain('Sameer');
    expect(guest.container.textContent).toContain('Zain');
  });

  it('IT-14 moves appear on both boards and each player can only move on their turn', async () => {
    const { host, guest } = await connect();
    await guest.move('e7', 'e5'); // not Black's turn yet
    expect(guest.history()).toMatch(/No moves yet/);
    await host.move('e2', 'e4');
    await waitFor(() => expect(guest.history()).toContain('e4'));
    await host.move('d2', 'd4'); // not White's turn any more
    expect(host.history()).not.toContain('d4');
    await guest.move('e7', 'e5');
    await waitFor(() => expect(host.history()).toContain('e5'));
    expect(host.ui.getByTestId('btn-undo')).toBeDisabled();
  });

  it("IT-15 checkmate ends the game on both sides and rematch swaps colours", async () => {
    const { host, guest } = await connect();
    // Fool's mate: Black (guest) wins.
    await host.move('f2', 'f3');
    await waitFor(() => expect(guest.history()).toContain('f3'));
    await guest.move('e7', 'e5');
    await waitFor(() => expect(host.history()).toContain('e5'));
    await host.move('g2', 'g4');
    await waitFor(() => expect(guest.history()).toContain('g4'));
    await guest.move('d8', 'h4');
    await waitFor(() => expect(host.ui.getByTestId('game-over')).toHaveTextContent('Sameer wins!'));
    expect(guest.ui.getByTestId('game-over')).toHaveTextContent('Sameer wins!');
    await act(async () => fireEvent.click(guest.ui.getByTestId('play-again')));
    await waitFor(() => expect(guest.ui.getByText(/you play White/)).toBeInTheDocument());
    await waitFor(() => expect(host.ui.getByText(/you play Black/)).toBeInTheDocument());
    await waitFor(() => expect(host.history()).toMatch(/No moves yet/));
  });

  it('IT-16 resignation is shared and the other player sees when the opponent leaves', async () => {
    const { host, guest } = await connect();
    await host.move('e2', 'e4');
    await waitFor(() => expect(guest.history()).toContain('e4'));
    fireEvent.click(guest.ui.getByTestId('btn-resign'));
    await act(async () => fireEvent.click(guest.ui.getByTestId('btn-resign-confirm')));
    await waitFor(() => expect(host.ui.getByTestId('game-over')).toHaveTextContent('Zain wins!'));
    await act(async () => fireEvent.click(guest.ui.getAllByRole('button', { name: 'Main Menu' })[0]));
    await waitFor(() => expect(host.ui.getByTestId('play-again')).toHaveTextContent('Opponent left'));
    expect(host.ui.getByTestId('play-again')).toBeDisabled();
    expect(host.ui.getByTestId('status-text')).toHaveTextContent('Your opponent has left.');
  });

  it('IT-17 a wrong code shows a helpful error', async () => {
    const net = memoryNetwork();
    const guest = renderPlayer(net.guest);
    await openLobby(guest, 'Sameer');
    fireEvent.change(guest.ui.getByTestId('join-code'), { target: { value: 'ABC' } });
    await act(async () => fireEvent.click(guest.ui.getByTestId('online-join')));
    expect(guest.ui.getByTestId('join-error')).toHaveTextContent(/6 letters/);
    fireEvent.change(guest.ui.getByTestId('join-code'), { target: { value: 'ZZZZZZ' } });
    await act(async () => fireEvent.click(guest.ui.getByTestId('online-join')));
    expect(await guest.ui.findByTestId('join-error')).toHaveTextContent(/No game found/);
  });
});
